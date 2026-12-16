#!/usr/bin/env python3
"""Read-only local production board for Lina Siete Studio.

The approval state and relay handoff remain the sources of truth. This server
reads them on every page request and never writes project state.
"""

from __future__ import annotations

import argparse
from datetime import datetime
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import secrets
import socket
from typing import Optional
from urllib.parse import urlparse
import webbrowser
from production_activity import public_activity


ROOT = Path(__file__).resolve().parents[1]
STATE = ROOT / "state/studio-state.json"
RELAY = ROOT / "studio_data/relay_handoff.json"
MEDIA_FALLBACK = {
    "/media/latest": "proofs/slice1/earthbound_3q_block/wo3/candidate_06_actor_scale_qa.png",
    "/media/approved": "proofs/slice1/earthbound_3q_block/wo3/post_office_frontage_candidate_06.png",
}
STAGES = [
    "Walk the block",
    "Investigate the case",
    "Battle and recovery",
    "Shops and wardrobe",
    "Spencer and saving",
    "Case boss and outcome",
    "Connected Queens core",
    "Audio, polish, credits",
]


def read_json(path: Path) -> dict:
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError(f"Expected a JSON object: {path}")
    return value


def approval_count(gates: dict) -> int:
    # The project's gate record uses stringified zero-based slice keys.
    return sum(1 for i in range(8) if bool(gates.get(str(i))))


def media_file(path: str) -> Optional[Path]:
    """Resolve only image proofs under the project proofs directory."""
    if path not in MEDIA_FALLBACK and path != "/media/activity":
        return None
    if path == "/media/activity":
        rel = public_activity().get("artifact")
        if not rel:
            return None
    else:
        board = read_json(RELAY).get("director_board") or {}
        key = "latest_proof" if path == "/media/latest" else "approved_proof"
        rel = board.get(key) or MEDIA_FALLBACK[path]
    candidate = (ROOT / str(rel)).resolve()
    proofs = (ROOT / "proofs").resolve()
    if proofs not in candidate.parents or candidate.suffix.lower() not in {".png", ".jpg", ".jpeg"}:
        return None
    return candidate if candidate.is_file() else None


def revision() -> str:
    return f"{STATE.stat().st_mtime_ns}:{RELAY.stat().st_mtime_ns}"


def live_payload() -> dict:
    return {"revision": revision(), "activity": public_activity()}


def robot_svg(gates: dict) -> str:
    """Eight literal approval lights, drawn as one factory-style robot."""
    parts = [
        '<rect x="77" y="33" width="86" height="67" rx="16"/>',
        '<circle cx="103" cy="67" r="9"/>',
        '<circle cx="137" cy="67" r="9"/>',
        '<rect x="69" y="107" width="102" height="81" rx="15"/>',
        '<rect x="28" y="116" width="30" height="70" rx="11"/>',
        '<rect x="182" y="116" width="30" height="70" rx="11"/>',
        '<path d="M83 194h29v54H83z M128 194h29v54h-29z"/>',
        '<path d="M120 126c-12-15-34 0 0 29 34-29 12-44 0-29z"/>',
    ]
    current = next((i for i in range(8) if not gates.get(str(i))), 8)
    groups = []
    for i, shape in enumerate(parts):
        status = "approved" if gates.get(str(i)) else "current" if i == current else "queued"
        groups.append(f'<g class="robot-part {status}"><title>Slice {i+1}: {escape(STAGES[i])} — {status}</title>{shape}</g>')
    return '<svg viewBox="0 0 240 260" role="img" aria-label="Eight-part Episode 1 robot, with approved slices lit up"><path class="robot-wire" d="M120 15v18M69 146H57m114 0h11M96 188v6m48-6v6"/>' + "".join(groups) + '</svg>'


def render_board(base_path: str = "") -> str:
    state = read_json(STATE)
    relay = read_json(RELAY)
    approved = approval_count(state.get("gates", {}))
    current = next((i for i in range(8) if not state.get("gates", {}).get(str(i))), 8)
    board = relay.get("director_board") or {}
    updated = datetime.fromtimestamp(RELAY.stat().st_mtime).strftime("%b %-d, %Y · %-I:%M %p")

    def field(key: str, fallback: str) -> str:
        return escape(str(board.get(key) or fallback))

    stage_cards = []
    for i, name in enumerate(STAGES):
        status = "approved" if state.get("gates", {}).get(str(i)) else "current" if i == current else "queued"
        label = "Approved" if status == "approved" else "Current station" if status == "current" else "Later"
        stage_cards.append(
            f'<li class="station {status}"><span class="station-no">{i + 1:02}</span>'
            f'<strong>{escape(name)}</strong><small>{label}</small></li>'
        )
    recent = board.get("recent_deliverables") or []
    if not isinstance(recent, list):
        recent = []
    recent_html = "".join(f"<li>{escape(str(item))}</li>" for item in recent[:4]) or "<li>No recent deliverable recorded.</li>"

    html = TEMPLATE
    replacements = {
        "__UPDATED__": escape(updated),
        "__APPROVED__": str(approved),
        "__CURRENT_NUMBER__": str(min(current + 1, 8)),
        "__CURRENT_NAME__": escape(STAGES[current] if current < 8 else "All stations approved"),
        "__STAGES__": "".join(stage_cards),
        "__CURRENT_WORK__": field("current_work", "See the latest handoff for the current task."),
        "__LAST_FINISHED__": field("last_finished", "No recent finished item recorded."),
        "__UP_NEXT__": field("up_next", "See the latest handoff for the next deliverable."),
        "__NEEDS_JOSH__": field("needs_josh", "No decision requested now."),
        "__STOP_CONDITION__": field("stop_condition", "Show a normal-size playable result and run agent checks before asking for a slice decision."),
        "__RECENT__": recent_html,
        "__LATEST_NOTE__": field("latest_proof_note", "Latest visible proof supplied by the current handoff."),
        "__APPROVED_LABEL__": field("approved_proof_label", "Approved proof"),
        "__FIRST_BLOCK__": "Ready for director approval" if state.get("gates", {}).get("0") else "In progress · Slice 1",
        "__CASE__": "Ready" if approved >= 6 else f"{min(approved, 6)} of 6 slices approved",
        "__V1__": "Ready" if approved == 8 else f"{approved} of 8 slices approved",
        "__REVISION__": revision(),
        "__ROBOT__": robot_svg(state.get("gates", {})),
        "__BASE_PATH__": escape(base_path),
    }
    for marker, value in replacements.items():
        html = html.replace(marker, value)
    return html


TEMPLATE = """<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="__BASE_PATH__/">
<meta http-equiv="Cache-Control" content="no-store"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><title>Lina Siete Production Board</title>
<style>
:root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#f5eee3;background:#101923}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% -10%,#2b4651 0,#101923 40%)}
main{max-width:1440px;margin:auto;padding:24px}a{color:#b9e7e3;text-decoration:none}a:hover{text-decoration:underline}
header{display:flex;justify-content:space-between;gap:20px;align-items:start;margin:10px 0 24px}.eyebrow{text-transform:uppercase;letter-spacing:.15em;color:#8ed8cd;font-weight:800;font-size:.78rem}h1{font-size:clamp(2.1rem,5vw,4.2rem);line-height:1.02;margin:9px 0}.lede{color:#bac9cd;max-width:67ch;line-height:1.45;margin:0}.stamp{color:#b9c7cb;font-size:.85rem;text-align:right;white-space:nowrap}
.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:16px;margin-bottom:16px}.panel,.card{background:#1b2a35;border:1px solid #38505a;border-radius:18px;box-shadow:0 12px 35px #08101750}.panel{padding:22px}.card{padding:18px}.now{border-color:#e9ad76;background:linear-gradient(130deg,#473626,#263946)}
.robot-view{text-align:center;border-radius:14px;background:radial-gradient(circle,#283f4e,#162933 70%);border:1px solid #4c6470;margin:14px 0 10px}.robot-view svg{height:190px;width:auto;max-width:100%;overflow:visible}.robot-part{stroke-width:5;stroke-linejoin:round}.robot-part.queued{fill:#344b5c;stroke:#607b89}.robot-part.current{fill:#344b5c;stroke:#ffc37b;stroke-dasharray:7 5}.robot-part.approved{fill:#57ac8b;stroke:#a8f3c4}.robot-wire{fill:none;stroke:#7d9dab;stroke-width:6;stroke-linecap:round}.robot-caption{font-size:.81rem;color:#a9c3ca;margin:0 0 4px;text-align:center}
.label{font-size:.78rem;letter-spacing:.11em;text-transform:uppercase;font-weight:800;color:#93d8cf}.big{font-size:clamp(1.7rem,3vw,2.7rem);line-height:1.1;margin:10px 0;color:#fff4d8}.muted{color:#b9c9cd;line-height:1.45}.metric{font-size:3.3rem;font-weight:900;line-height:1;color:#f6c48d}.metric small{font-size:1.1rem;color:#bfd2d2}.card h2,.panel h2{margin:0 0 12px;font-size:1.3rem}.card p{line-height:1.45;margin:0}.pulse{display:inline-block;background:#405d4f;color:#dcffe3;border-radius:100px;padding:7px 12px;font-weight:800;font-size:.82rem}
.work{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}.work .card{min-height:155px}.work strong{display:block;font-size:1.05rem;line-height:1.4;margin-top:8px}.josh{border-color:#65815f;background:#253b34}
.factory{margin:16px 0;border-color:#6d6683;background:linear-gradient(145deg,#192936,#252a3d)}.factory-top{display:flex;justify-content:space-between;gap:12px;align-items:center}.signal{border-radius:99px;padding:7px 12px;background:#35414f;color:#c5d2dd;font-size:.85rem;font-weight:800}.signal.live{background:#31584b;color:#c5ffdb;box-shadow:0 0 15px #63d8a44d}.factory-sub{color:#b8c9cf;line-height:1.45;margin:4px 0 20px}.machine-line{display:grid;grid-template-columns:repeat(5,1fr);gap:9px;position:relative}.machine-line:before{content:"";position:absolute;left:3%;right:3%;height:11px;top:74px;background:repeating-linear-gradient(90deg,#6b7d83 0 20px,#364b56 20px 35px);border:2px solid #8aa1a7;border-radius:20px}.machine{z-index:1;min-height:154px;border:1px solid #55707a;background:#1d313d;border-radius:14px;padding:14px;text-align:center;position:relative}.machine:after{content:"";display:block;position:absolute;left:50%;top:64px;width:14px;height:14px;border-radius:50%;background:#788e96;border:3px solid #152a34;transform:translateX(-50%)}.machine.active{background:#61432d;border-color:#ffc083;box-shadow:0 0 23px #e9ae6866}.machine.active:after{background:#ffc66e;box-shadow:0 0 13px #ffc66e}.machine.passed{border-color:#66987a}.machine small{display:block;color:#a9bdc4;margin-top:5px}.machine strong{display:block;margin-top:68px;font-size:.95rem}.machine .tool{font-size:1.5rem;line-height:1;position:absolute;left:50%;top:16px;transform:translateX(-50%)}.machine.active .tool{animation:workbeat .55s infinite alternate}.factory.live .machine-line:before{animation:belt 1s linear infinite}.live-detail{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}.live-detail>div{background:#172732;border:1px solid #415663;border-radius:11px;padding:14px}.live-detail strong{display:block;margin-bottom:7px}.live-detail p{margin:0;color:#d1e1e2;line-height:1.45}.feed{list-style:none;padding:0;margin:5px 0 0;max-height:155px;overflow:auto}.feed li{padding:5px 0;border-bottom:1px solid #324953;color:#c4d4d8;font-size:.88rem}.factory-note{color:#91aeb7;font-size:.82rem;margin:12px 0 0}@keyframes workbeat{to{transform:translateX(-50%) rotate(16deg) scale(1.18)}}@keyframes belt{to{background-position:35px 0}}
.route{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0;padding:0}.station{padding:16px;min-height:112px;border:1px solid #405764;border-radius:13px;background:#172630;display:flex;flex-direction:column}.station-no{font-size:.78rem;color:#8fb2ba;font-weight:800}.station strong{margin:8px 0 3px}.station small{color:#97abb0}.station.current{border-color:#efb783;background:#423323}.station.current small{color:#f8c991}.station.approved{border-color:#77af8c;background:#203c31}.station.approved small{color:#a5efbb}
.below{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}.milestones{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.milestone{padding:14px;border:1px solid #405764;border-radius:12px;background:#172630}.milestone strong{display:block;margin-bottom:8px}.milestone small{color:#c7d1cf}.proof{width:100%;border-radius:12px;border:1px solid #56636b;display:block;margin:12px 0}.recent{padding-left:20px;line-height:1.65;color:#d1dddd}.rule{border-left:3px solid #efb783;padding:8px 14px;background:#27313a;border-radius:0 8px 8px 0;margin-top:12px}.footer{margin:20px 0;color:#b7c8cb;font-size:.9rem;line-height:1.55}.links{display:flex;gap:14px;flex-wrap:wrap;margin-top:14px}.links a{background:#29434d;border:1px solid #4c6b72;border-radius:10px;padding:9px 12px}
@media(max-width:900px){.hero,.below{grid-template-columns:1fr}.work{grid-template-columns:repeat(2,1fr)}.route{grid-template-columns:repeat(2,1fr)}.machine-line{grid-template-columns:repeat(3,minmax(0,1fr))}.machine-line:before{display:none}.live-detail{grid-template-columns:1fr}}@media(max-width:570px){main{padding:16px}.work,.route,.milestones{grid-template-columns:1fr}header{display:block}.stamp{text-align:left;margin-top:12px}.machine-line{grid-template-columns:repeat(2,minmax(0,1fr))}.machine:last-child{grid-column:1/-1}}
</style>
<main>
<header><div><div class="eyebrow">Lina Siete Studio · Production floor</div><h1>See the game getting built.</h1><p class="lede">One route to the first release. Agents handle the technical work; Josh steps in for visible creative decisions and formal slice approval.</p></div><div class="stamp">From this Mac's project files<br>Handoff updated __UPDATED__<br>Live work checks every 2 seconds</div></header>
<section class="hero"><div class="panel now"><div class="label">Current station · __CURRENT_NUMBER__ of 8</div><div class="big">__CURRENT_NAME__</div><p class="muted">__CURRENT_WORK__</p><div class="rule"><b>Finish line for this work:</b> __STOP_CONDITION__</div></div><div class="panel"><div class="label">Episode 1 assembly</div><div class="robot-view">__ROBOT__</div><p class="robot-caption">Each robot part lights up only after its slice is approved.</p><div class="metric">__APPROVED__ <small>/ 8 slices approved</small></div><p class="muted">A playable prototype and approved visual proofs are progress. This counter does not erase work already done.</p></div></section>
<section class="panel factory" id="factory" aria-label="Live production factory"><div class="factory-top"><h2>Live work line</h2><span class="signal" id="live-signal">Checking local agent…</span></div><p class="factory-sub">The highlighted machine follows real reported work. Its motion pauses when the agent stops sending updates.</p><div class="machine-line"><div class="machine" data-step="research"><span class="tool">⌕</span><strong>Research</strong><small>Check sources</small></div><div class="machine" data-step="build"><span class="tool">◆</span><strong>Make</strong><small>Build or compose</small></div><div class="machine" data-step="verify"><span class="tool">✓</span><strong>Check</strong><small>Run QA</small></div><div class="machine" data-step="package"><span class="tool">▣</span><strong>Package</strong><small>Record proof</small></div><div class="machine" data-step="review"><span class="tool">◇</span><strong>Review</strong><small>Visible decision</small></div></div><div class="live-detail"><div><strong id="live-task">Waiting for a local work signal</strong><p id="live-detail">No agent step is currently reported.</p><p class="factory-note" id="live-age"></p><a id="live-artifact" href="media/activity" target="_blank" hidden>Open work-in-progress image ↗</a></div><div><strong>Activity feed</strong><ul class="feed" id="live-feed"><li>Signals appear when a local agent reports work.</li></ul></div></div><p class="factory-note">This line shows reported local agent activity, not a guessed percentage of the game. Gemini web work appears here only after an agent with local access records it.</p></section>
<section class="work" aria-label="Production flow"><div class="card"><div class="label">Just finished</div><strong>__LAST_FINISHED__</strong></div><div class="card"><div class="label">Agent work next</div><strong>__UP_NEXT__</strong></div><div class="card josh"><div class="label">Josh needed?</div><strong>__NEEDS_JOSH__</strong></div><div class="card"><div class="label">Schedule truth</div><strong>No reliable v1 date yet.</strong><p class="muted">First measure the time to an approved Slice 1 and repeatable asset production, then forecast from evidence.</p></div></section>
<section class="panel"><h2>Eight production stations</h2><ol class="route">__STAGES__</ol></section>
<section class="below"><div class="panel"><h2>What “done” means</h2><div class="milestones"><div class="milestone"><strong>First playable block</strong><small>__FIRST_BLOCK__</small></div><div class="milestone"><strong>First complete case</strong><small>__CASE__</small></div><div class="milestone"><strong>v1 Episode 1</strong><small>__V1__</small></div></div><p class="muted">Slice 1 needs a walkable block, a working Post Office doorway and return, cohesive art at playing size, grounded geography, and Josh’s approval of the moving Godot result. The case and release milestones follow the eight-slice plan.</p><div class="links"><a href="media/approved" target="_blank">__APPROVED_LABEL__ ↗</a><a href="media/latest" target="_blank">Open latest proof ↗</a></div><h2 style="margin-top:26px">Recent movement</h2><ul class="recent">__RECENT__</ul></div><div class="panel"><h2>Latest visible proof</h2><a href="media/latest" target="_blank"><img class="proof" src="media/latest" alt="Latest visible Lina Siete Studio proof"></a><p class="muted">__LATEST_NOTE__</p><div class="rule"><b>Production rule:</b> Agents keep working through routine source, build, test, and review steps. They ask Josh only for a real creative tradeoff, a scope/gate decision, or approval of a visible result.</div></div></section>
<p class="footer">Read-only board. It reads approvals from <code>state/studio-state.json</code>, current work from <code>studio_data/relay_handoff.json</code>, and short-lived activity signals from this Mac's temp directory. It cannot approve a slice or change game files. Close the Terminal window to stop the board.</p>
</main><script>
const REVISION="__REVISION__";
const cells=[...document.querySelectorAll('.machine')];
async function syncFactory(){
  try{
    const response=await fetch('api/live',{cache:'no-store'});
    if(!response.ok)throw Error('connection lost');
    const data=await response.json();
    if(data.revision!==REVISION){location.reload();return;}
    const a=data.activity, live=!!a.live;
    document.getElementById('factory').classList.toggle('live',live);
    const signal=document.getElementById('live-signal');
    signal.classList.toggle('live',live);
    signal.textContent=live?'Agent working · '+(a.agent||'local'):a.status==='finished'?'Work package finished':a.status==='stale'?'Paused · no recent signal':'No local agent work reported';
    cells.forEach(c=>{const active=live&&c.dataset.step===a.step;c.classList.toggle('active',active);c.classList.toggle('passed',live&&cells.indexOf(c)<cells.findIndex(x=>x.dataset.step===a.step));});
    document.getElementById('live-task').textContent=a.task||'Waiting for a local work signal';
    document.getElementById('live-detail').textContent=a.detail||'No agent step is currently reported.';
    document.getElementById('live-age').textContent=a.age_seconds==null?'':`Last signal ${a.age_seconds} seconds ago`;
    const artifact=document.getElementById('live-artifact');artifact.hidden=!a.artifact;
    const feed=document.getElementById('live-feed');feed.replaceChildren();
    if(!a.events.length){const li=document.createElement('li');li.textContent='No local activity reported yet.';feed.append(li);}
    for(const event of [...a.events].reverse()){
      const li=document.createElement('li');const time=event.at?new Date(event.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'';
      li.textContent=`${time} · ${event.step||event.status}: ${event.detail||''}`;feed.append(li);
    }
  }catch(error){const signal=document.getElementById('live-signal');signal.classList.remove('live');signal.textContent='Factory connection paused';document.getElementById('factory').classList.remove('live');}
}
syncFactory();setInterval(syncFactory,2000);
</script></html>"""


class Handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        request_path = urlparse(self.path).path
        share_prefix = getattr(self.server, "share_prefix", "")
        if share_prefix:
            if request_path == share_prefix:
                path = "/"
            elif request_path.startswith(share_prefix + "/"):
                path = request_path[len(share_prefix):]
            else:
                self.send_error(404)
                return
        else:
            path = request_path
        try:
            if path == "/" or path == "/index.html":
                body = render_board(share_prefix).encode("utf-8")
                mime = "text/html; charset=utf-8"
            elif path == "/api/live":
                body = json.dumps(live_payload(), ensure_ascii=False).encode("utf-8")
                mime = "application/json; charset=utf-8"
            elif (path in MEDIA_FALLBACK or path == "/media/activity") and (asset := media_file(path)) is not None:
                body = asset.read_bytes()
                mime = "image/png" if asset.suffix.lower() == ".png" else "image/jpeg"
            elif path == "/health":
                body = b"ok"
                mime = "text/plain; charset=utf-8"
            else:
                self.send_error(404)
                return
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            self.send_error(500, str(exc))
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args: object) -> None:
        pass


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Validate sources and render without starting a server")
    parser.add_argument("--render", type=Path, help="Write a one-time HTML snapshot for offline inspection")
    parser.add_argument("--open", action="store_true", help="Open the board in the default browser")
    parser.add_argument("--share", action="store_true", help="Offer a read-only, token-protected board on this Mac's local network")
    args = parser.parse_args()
    if args.check:
        page = render_board()
        print(f"Board ready: {len(page)} HTML characters; sources valid")
        return
    if args.render:
        args.render.write_text(render_board(), encoding="utf-8")
        print(args.render)
        return
    host = "127.0.0.1"
    share_prefix = ""
    if args.share:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as route_probe:
            route_probe.connect(("192.0.2.1", 1))
            host = route_probe.getsockname()[0]
        if host.startswith("127.") or host == "0.0.0.0":
            parser.error("Could not find a local IPv4 address for the read-only phone view")
        share_prefix = "/share/" + secrets.token_urlsafe(24)
    server = ThreadingHTTPServer((host, 0), Handler)
    server.share_prefix = share_prefix
    url = f"http://{host}:{server.server_port}{share_prefix}/"
    if args.share:
        print("Lina Siete Production Board · read-only local-network view")
        print(f"Open this private link on an iPhone connected to the same Wi-Fi: {url}")
        print("Anyone with this link on your local network can view the board and its proof images. Stop sharing with Ctrl-C.", flush=True)
    else:
        print(f"Lina Siete Production Board: {url}\nKeep this window open while viewing the board. Press Ctrl-C to stop.", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever(poll_interval=0.5)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
