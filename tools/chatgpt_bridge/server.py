#!/opt/homebrew/bin/python3
"""
Lina Siete Studio Local Folder Bridge (MCP Streamable HTTP Server)
-------------------------------------------------------------
Zero-dependency Python 3 MCP server scoped strictly to:
  /Users/computer/Desktop/Lina Siete Studio

Designed to be exposed privately via Tailscale Funnel using a
256-bit secret URL path (/mcp/<SECRET_TOKEN>) for ChatGPT custom
MCP connectors ("No authentication" mode, secret-URL protected).
"""

from __future__ import annotations

import fnmatch
import json
import os
import secrets
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

ROOT_DIR = Path(
    os.environ.get("PASEO_BRIDGE_ROOT", "/Users/computer/Desktop/Lina Siete Studio")
).resolve()
HOST = os.environ.get("PASEO_BRIDGE_HOST", "127.0.0.1")
PORT = int(os.environ.get("PASEO_BRIDGE_PORT", "18250"))
SECRET_FILE = Path(__file__).resolve().parent / ".bridge_secret"
PROTOCOL_VERSION = "2025-03-26"

# Protected paths that remote ChatGPT edits cannot modify or overwrite
PROTECTED_PREFIXES = (
    ".git",
    "game",
    "data_reference",
    "state/studio-state.json",
    "tools/chatgpt_bridge/.bridge_secret",
)
SKIP_DIRS = {".git", ".godot", "__pycache__", "node_modules", ".venv"}
MAX_READ_BYTES = 250_000
MAX_SEARCH_MATCHES = 80


def load_or_create_secret() -> str:
    if SECRET_FILE.exists():
        token = SECRET_FILE.read_text(encoding="utf-8").strip()
        if len(token) >= 24:
            return token
    token = secrets.token_urlsafe(32)
    SECRET_FILE.write_text(token + "\n", encoding="utf-8")
    os.chmod(SECRET_FILE, 0o600)
    return token


SECRET_TOKEN = load_or_create_secret()
ALLOWED_PATH = f"/mcp/{SECRET_TOKEN}"


def resolve_safe_path(rel_path: str) -> Path:
    cleaned = (rel_path or ".").strip().lstrip("/")
    target = (ROOT_DIR / cleaned).resolve()
    try:
        target.relative_to(ROOT_DIR)
    except ValueError as exc:
        raise ValueError("Path escapes Lina Siete Studio root directory.") from exc
    return target


def check_writable(target: Path) -> None:
    rel = target.relative_to(ROOT_DIR).as_posix()
    for prefix in PROTECTED_PREFIXES:
        if rel == prefix or rel.startswith(prefix + "/"):
            raise PermissionError(
                f"Write blocked: '{rel}' is a protected Lina Siete Studio path."
            )


def tool_list_dir(args: dict[str, Any]) -> str:
    target = resolve_safe_path(args.get("path", "."))
    if not target.exists():
        raise FileNotFoundError(f"Directory not found: {args.get('path', '.')}")
    if not target.is_dir():
        raise NotADirectoryError(f"Not a directory: {args.get('path', '.')}")
    entries = []
    for item in sorted(target.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
        if item.name in SKIP_DIRS or item.name == ".bridge_secret":
            continue
        kind = "dir" if item.is_dir() else "file"
        size = item.stat().st_size if item.is_file() else None
        rel = item.relative_to(ROOT_DIR).as_posix()
        entries.append({"path": rel, "type": kind, "size": size})
    return json.dumps(entries, indent=2)


def tool_read_file(args: dict[str, Any]) -> str:
    rel_path = args.get("path", "")
    if not rel_path:
        raise ValueError("'path' is required.")
    target = resolve_safe_path(rel_path)
    if target.name == ".bridge_secret":
        raise PermissionError("Cannot read bridge secret.")
    if not target.is_file():
        raise FileNotFoundError(f"File not found: {rel_path}")
    raw = target.read_bytes()
    if len(raw) > MAX_READ_BYTES and not (args.get("start_line") or args.get("end_line")):
        text = raw[:MAX_READ_BYTES].decode("utf-8", errors="replace")
        return text + "\n\n[Truncated at 250KB; pass start_line/end_line to read specific lines.]"
    text = raw.decode("utf-8", errors="replace")
    lines = text.splitlines()
    start = max(1, int(args.get("start_line") or 1))
    end = int(args.get("end_line") or len(lines))
    sliced = lines[start - 1 : end]
    numbered = [f"{i}: {line}" for i, line in enumerate(sliced, start=start)]
    return "\n".join(numbered)


def tool_find_files(args: dict[str, Any]) -> str:
    pattern = args.get("pattern", "*")
    base = resolve_safe_path(args.get("path", "."))
    matches = []
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [d for d in sorted(dirnames) if d not in SKIP_DIRS]
        for fname in sorted(filenames):
            if fname == ".bridge_secret":
                continue
            if fnmatch.fnmatch(fname.lower(), pattern.lower()):
                rel = (Path(dirpath) / fname).relative_to(ROOT_DIR).as_posix()
                matches.append(rel)
                if len(matches) >= 150:
                    return json.dumps({"matches": matches, "truncated": True}, indent=2)
    return json.dumps({"matches": matches, "truncated": False}, indent=2)


def tool_search_text(args: dict[str, Any]) -> str:
    query = (args.get("query") or "").strip()
    if not query:
        raise ValueError("'query' is required.")
    base = resolve_safe_path(args.get("path", "."))
    q_low = query.lower()
    results = []
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [d for d in sorted(dirnames) if d not in SKIP_DIRS]
        for fname in sorted(filenames):
            if fname == ".bridge_secret":
                continue
            fpath = Path(dirpath) / fname
            try:
                if fpath.stat().st_size > 1_000_000:
                    continue
                content = fpath.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            for idx, line in enumerate(content.splitlines(), start=1):
                if q_low in line.lower():
                    rel = fpath.relative_to(ROOT_DIR).as_posix()
                    results.append(f"{rel}:{idx}: {line[:220]}")
                    if len(results) >= MAX_SEARCH_MATCHES:
                        results.append("[Truncated at 80 matches]")
                        return "\n".join(results)
    return "\n".join(results) if results else "No matches found."


def tool_write_file(args: dict[str, Any]) -> str:
    rel_path = args.get("path", "")
    content = args.get("content")
    if not rel_path or content is None:
        raise ValueError("'path' and 'content' are required.")
    target = resolve_safe_path(rel_path)
    check_writable(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(str(content), encoding="utf-8")
    return f"Wrote {len(str(content))} characters to {target.relative_to(ROOT_DIR).as_posix()}"


def tool_replace_in_file(args: dict[str, Any]) -> str:
    rel_path = args.get("path", "")
    old_text = args.get("old_text")
    new_text = args.get("new_text")
    if not rel_path or old_text is None or new_text is None:
        raise ValueError("'path', 'old_text', and 'new_text' are required.")
    target = resolve_safe_path(rel_path)
    check_writable(target)
    if not target.is_file():
        raise FileNotFoundError(f"File not found: {rel_path}")
    current = target.read_text(encoding="utf-8")
    count = current.count(old_text)
    if count == 0:
        raise ValueError("old_text not found in file.")
    updated = current.replace(old_text, new_text, 1)
    target.write_text(updated, encoding="utf-8")
    return f"Updated {target.relative_to(ROOT_DIR).as_posix()} (1 of {count} occurrence replaced)."


TOOLS = [
    {
        "name": "list_dir",
        "description": "List files and subfolders inside the Lina Siete Studio folder.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Relative path inside Lina Siete Studio (default '.').",
                }
            },
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False},
    },
    {
        "name": "read_file",
        "description": "Read a text file inside Lina Siete Studio with optional start_line and end_line.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Relative file path inside Lina Siete Studio."},
                "start_line": {"type": "integer", "description": "1-based start line (optional)."},
                "end_line": {"type": "integer", "description": "1-based end line (optional)."},
            },
            "required": ["path"],
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False},
    },
    {
        "name": "find_files",
        "description": "Find files by filename glob pattern (e.g. '*.md', '*slice1*') inside Lina Siete Studio.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "pattern": {"type": "string", "description": "Glob pattern (default '*')."},
                "path": {"type": "string", "description": "Relative subfolder to search (default '.')."},
            },
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False},
    },
    {
        "name": "search_text",
        "description": "Case-insensitive text search across files in Lina Siete Studio.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Text to search for."},
                "path": {"type": "string", "description": "Relative subfolder to search (default '.')."},
            },
            "required": ["query"],
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False},
    },
    {
        "name": "write_file",
        "description": "Create or overwrite a non-protected text file inside Lina Siete Studio.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Relative file path inside Lina Siete Studio."},
                "content": {"type": "string", "description": "Full text content to write."},
            },
            "required": ["path", "content"],
        },
        "annotations": {"readOnlyHint": False, "destructiveHint": False},
    },
    {
        "name": "replace_in_file",
        "description": "Replace an exact text snippet inside a non-protected file in Lina Siete Studio.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Relative file path inside Lina Siete Studio."},
                "old_text": {"type": "string", "description": "Exact existing text to replace."},
                "new_text": {"type": "string", "description": "Replacement text."},
            },
            "required": ["path", "old_text", "new_text"],
        },
        "annotations": {"readOnlyHint": False, "destructiveHint": False},
    },
]

TOOL_HANDLERS = {
    "list_dir": tool_list_dir,
    "read_file": tool_read_file,
    "find_files": tool_find_files,
    "search_text": tool_search_text,
    "write_file": tool_write_file,
    "replace_in_file": tool_replace_in_file,
}


def handle_rpc(msg: dict[str, Any]) -> dict[str, Any] | None:
    req_id = msg.get("id")
    method = msg.get("method", "")
    params = msg.get("params") or {}

    if method == "notifications/initialized" or (req_id is None and method.startswith("notifications/")):
        return None

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": params.get("protocolVersion") or PROTOCOL_VERSION,
                "capabilities": {"tools": {"listChanged": False}},
                "serverInfo": {"name": "lina_siete-studio-bridge", "version": "1.0.0"},
            },
        }

    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}

    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}

    if method == "tools/call":
        name = params.get("name")
        arguments = params.get("arguments") or {}
        handler = TOOL_HANDLERS.get(name)
        if not handler:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32601, "message": f"Unknown tool: {name}"},
            }
        try:
            output = handler(arguments)
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": output}],
                    "isError": False,
                },
            }
        except Exception as exc:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": f"Error: {exc}"}],
                    "isError": True,
                },
            }

    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "error": {"code": -32601, "message": f"Method not found: {method}"},
    }


class MCPHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write(f"[lina_siete-bridge] {self.address_string()} {self.command} (redacted)\n")

    def _send_json(self, status: int, payload: Any) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept, Mcp-Session-Id")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, DELETE, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _check_path(self) -> bool:
        path_only = self.path.split("?", 1)[0].rstrip("/")
        return secrets.compare_digest(path_only, ALLOWED_PATH)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept, Mcp-Session-Id")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, DELETE, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(200, {"status": "ok", "root": str(ROOT_DIR)})
            return
        if not self._check_path():
            self._send_json(404, {"error": "Not found"})
            return
        self._send_json(405, {"error": "Use POST for MCP Streamable HTTP requests."})

    def do_DELETE(self) -> None:
        if not self._check_path():
            self._send_json(404, {"error": "Not found"})
            return
        self._send_json(200, {"status": "session closed"})

    def do_POST(self) -> None:
        if not self._check_path():
            self._send_json(404, {"error": "Not found"})
            return
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b""
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(
                400,
                {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Invalid JSON"}},
            )
            return

        if isinstance(payload, list):
            responses = [r for r in (handle_rpc(item) for item in payload) if r is not None]
            if not responses:
                self.send_response(202)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self._send_json(200, responses)
            return

        resp = handle_rpc(payload)
        if resp is None:
            self.send_response(202)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        self._send_json(200, resp)


def main() -> None:
    if not ROOT_DIR.exists():
        print(f"ERROR: Root directory does not exist: {ROOT_DIR}", file=sys.stderr)
        sys.exit(1)
    server = ThreadingHTTPServer((HOST, PORT), MCPHandler)
    print(f"Lina Siete Studio MCP Bridge listening on {HOST}:{PORT}", flush=True)
    print(f"Root folder: {ROOT_DIR}", flush=True)
    print(f"Protected paths (read-only): {', '.join(PROTECTED_PREFIXES)}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
