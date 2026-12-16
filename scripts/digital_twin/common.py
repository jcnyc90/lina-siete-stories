"""Shared geospatial, caching, and Jackson Heights corridor utilities for the Digital Twin pipeline."""
from __future__ import annotations

import hashlib
import json
import math
import re
import ssl
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA_REF = ROOT / "data_reference"
OUT_DIR = DATA_REF / "digital_twin"
BUILDINGS_DIR = OUT_DIR / "buildings"
CACHE_DIR = OUT_DIR / "cache"

# Read-only cached archive locations (checked in priority order, NEVER written to)
ARCHIVE_CANDIDATES = [
    Path("/Users/computer/Desktop/Jackson_Heights_3D_Studio"),
    Path("/Users/computer/Desktop/Lina Siete_Archive_Staging/Game inspiration/Jackson_Heights_3D_Studio"),
]

# Source-query envelope; full intersecting footprints and anchor tax-lot members retained.
# Tight 37th Ave corridor bounding box (77th St to 80th St, both north & south blockfronts)
# South: 40.74855 (captures full P.S. 69Q H-footprint + Post Office + 37th Ave south blockfronts)
# North: 40.75015 (captures opposite north-side commercial blockfronts on 37th Ave)
# West:  -73.88940 (77th St west curb)
# East:  -73.88595 (beyond 80th St; query envelope, not a surveyed curb)
CORRIDOR_BBOX = {
    "south": 40.74855,
    "north": 40.75015,
    "west": -73.88940,
    "east": -73.88595,
}

ALLOWED_OPEN_LICENSES = (
    "public domain",
    "cc0",
    "cc-by",
    "cc by",
    "cc-by-sa",
    "cc by-sa",
    "pd-",
    "usgov",
)


def find_archive_root() -> Path | None:
    for cand in ARCHIVE_CANDIDATES:
        if cand.exists() and cand.is_dir():
            return cand
    return None


def ensure_dirs() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    BUILDINGS_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "_", text.strip().lower()).strip("_")
    return s or "building"


def normalize_addr(addr: str) -> str:
    s = (addr or "").upper().strip()
    s = re.sub(r"\s+", " ", s)
    s = s.replace("AVENUE", "AVE").replace("STREET", "ST").replace("BOULEVARD", "BLVD")
    s = re.sub(r"(\d+)(ST|ND|RD|TH)\b", r"\1", s)
    s = re.sub(r"\bAV\b", "AVE", s)
    return s


def extract_house_number(addr: str) -> str:
    m = re.match(r"^\s*(\d+[-\s]?\d*[A-Z]?)\b", (addr or "").upper().strip())
    if not m:
        return ""
    return m.group(1).replace(" ", "-")


def in_bbox(lat: float, lon: float, bbox: dict[str, float] | None = None, pad: float = 0.0) -> bool:
    b = bbox or CORRIDOR_BBOX
    return (b["south"] - pad) <= lat <= (b["north"] + pad) and (b["west"] - pad) <= lon <= (b["east"] + pad)


def haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2.0) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2.0) ** 2
    return 2.0 * r * math.asin(min(1.0, math.sqrt(a)))


# Scope 1: one measured horizontal frame, no camera or sprite coordinates.
from datetime import datetime, timezone
SOURCES: list[dict[str, Any]] = []
ORIGIN_LAT, ORIGIN_LON = 40.7492642, -73.8890297  # OSM node 42816022, 77th/37th
END_LAT, END_LON = 40.749562, -73.8861768  # OSM node 42816032, 80th/37th

def tangent_m(lat: float, lon: float) -> tuple[float, float]:
    """WGS84 local tangent approximation, meters east/north at a single origin."""
    a, e2 = 6378137.0, 0.0066943799901413165
    phi = math.radians(ORIGIN_LAT)
    denom = 1 - e2 * math.sin(phi) ** 2
    n = a / math.sqrt(denom)
    m = a * (1 - e2) / denom ** 1.5
    return (math.radians(lon - ORIGIN_LON) * n * math.cos(phi), math.radians(lat - ORIGIN_LAT) * m)

_dx, _dy = tangent_m(END_LAT, END_LON)
_norm = math.hypot(_dx, _dy)
AVENUE_EAST = (_dx / _norm, _dy / _norm)
CROSS_SOUTH = (AVENUE_EAST[1], -AVENUE_EAST[0])

def to_world_m(lat: float, lon: float) -> tuple[float, float]:
    e, n = tangent_m(lat, lon)
    return (e * AVENUE_EAST[0] + n * AVENUE_EAST[1], e * CROSS_SOUTH[0] + n * CROSS_SOUTH[1])

def frame_contract() -> dict[str, Any]:
    return {"units": "meters", "horizontal_crs": "WGS84 local tangent plane, rotated",
            "origin_wgs84": [ORIGIN_LAT, ORIGIN_LON], "origin_osm_node": 42816022,
            "heading_end_wgs84": [END_LAT, END_LON], "heading_end_osm_node": 42816032,
            "avenue_east_en": list(AVENUE_EAST), "cross_south_en": list(CROSS_SOUTH),
            "axis_source": "https://www.openstreetmap.org/way/670330452",
            "axis_source_date": "2026-12-11 retrieval; survey date unknown",
            "camera_transform": None, "actor_physical_height_m": None,
            "limitations": "Tangent approximation at this corridor; map data are not a surveyed curb or doorway. No ground-grade flattening, screen partitions or prop nudges."}

def number(v: Any, positive: bool = False) -> float | None:
    try:
        n = float(v)
        return n if math.isfinite(n) and (not positive or n > 0) else None
    except (TypeError, ValueError):
        return None

def identifier(v: Any) -> str:
    return str(v or "").split(".")[0].strip()

def evidence(value: Any, source: str | None, date: str | None = None, confidence: str = "source_reported", **extra: Any) -> dict[str, Any]:
    return {"value": value, "source": source, "date": date,
            "confidence": confidence if value is not None else "unknown", **extra}

def local_source(path: Path) -> dict[str, Any]:
    return {"source": str(path), "date": None, "confidence": "cached_source_reported",
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "date_note": "Original retrieval/observation date unknown; filesystem mtime is not evidence of observation."}

def polygon_parts(geom: dict[str, Any]) -> list[list[list[tuple[float, float]]]]:
    coords = geom.get("coordinates", [])
    polys = coords if geom.get("type") == "MultiPolygon" else [coords] if geom.get("type") == "Polygon" else []
    return [[[(float(lat), float(lon)) for lon, lat, *_ in ring] for ring in poly] for poly in polys]

def point_segment_distance(p, a, b) -> float:
    vx, vy = b[0]-a[0], b[1]-a[1]
    length2 = vx*vx+vy*vy
    t = max(0.0, min(1.0, ((p[0]-a[0])*vx+(p[1]-a[1])*vy)/length2)) if length2 else 0.0
    return math.hypot(p[0]-a[0]-t*vx, p[1]-a[1]-t*vy)

def inside_ring(p, ring) -> bool:
    inside = False
    for a,b in zip(ring, ring[1:]+ring[:1]):
        if point_segment_distance(p,a,b) < 1e-8: return True
        if (a[1]>p[1]) != (b[1]>p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:
            inside = not inside
    return inside

def point_geometry_distance_m(lat: float, lon: float, geom: dict[str, Any]) -> float:
    p = to_world_m(lat, lon)
    best = float("inf")
    for poly in polygon_parts(geom):
        rings = [[to_world_m(*v) for v in ring] for ring in poly]
        if not rings: continue
        if inside_ring(p,rings[0]) and not any(inside_ring(p,h) for h in rings[1:]): return 0.0
        for ring in rings:
            for a,b in zip(ring,ring[1:]+ring[:1]): best = min(best, point_segment_distance(p,a,b))
    return best

def _orient(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])

def min_polygon_distance_m(poly_a, poly_b) -> float:
    """Edge-to-edge, including crossing edges and containment; never just vertices."""
    a,b = [[to_world_m(*p) for p in poly] for poly in (poly_a,poly_b)]
    if not a or not b: return float("inf")
    if inside_ring(a[0],b) or inside_ring(b[0],a): return 0.0
    best=float("inf")
    for p,q in zip(a,a[1:]+a[:1]):
        for u,v in zip(b,b[1:]+b[:1]):
            if _orient(p,q,u)*_orient(p,q,v)<0 and _orient(u,v,p)*_orient(u,v,q)<0: return 0.0
            best=min(best,point_segment_distance(p,u,v),point_segment_distance(q,u,v),point_segment_distance(u,p,q),point_segment_distance(v,p,q))
    return best

def address_parts(addr: str) -> tuple[str,str]:
    s = normalize_addr(addr).replace(".","")
    m = re.match(r"^(\d+(?:-\d+)?[A-Z]?)\s+(.+)$",s)
    return (m.group(1),m.group(2)) if m else ("",s)

def fetch_json_cached(cache_key: str, url: str, post_data: bytes | None = None, timeout: int = 15, headers=None) -> Any:
    """Cache by exact request, with separate retrieval provenance. Failure stays explicit."""
    ensure_dirs()
    digest=hashlib.sha256(url.encode()+(post_data or b"")).hexdigest()[:16]
    path=CACHE_DIR/(slugify(cache_key)[:60]+"_v2_"+digest+".json")
    meta_path=path.with_suffix(".meta.json")
    if path.exists() and meta_path.exists():
        meta=json.loads(meta_path.read_text())
        if hashlib.sha256(path.read_bytes()).hexdigest() != meta["sha256"]: raise ValueError(f"Cache hash mismatch: {path}")
        SOURCES.append({**meta,"cache":str(path.relative_to(ROOT)),"access":"cache"})
        return json.loads(path.read_text())
    req=urllib.request.Request(url,data=post_data,headers=headers or {"User-Agent":"Lina SieteStudio-source-validation/2.0","Accept":"application/json"})
    try:
        with urllib.request.urlopen(req,timeout=timeout) as response:
            data=json.loads(response.read().decode("utf-8"))
        raw=json.dumps(data,indent=2).encode()
        meta={"url":url,"retrieved_at_utc":datetime.now(timezone.utc).isoformat(),"sha256":hashlib.sha256(raw).hexdigest(),"status":"retrieved","observation_date":None}
        path.write_bytes(raw); meta_path.write_text(json.dumps(meta,indent=2)+"\n")
        SOURCES.append({**meta,"cache":str(path.relative_to(ROOT)),"access":"live"})
        return data
    except (urllib.error.URLError,TimeoutError,json.JSONDecodeError,OSError) as exc:
        SOURCES.append({"url":url,"status":"unavailable","error":str(exc),"retrieved_at_utc":None})
        print(f"[SOURCE UNAVAILABLE] {cache_key}: {exc}")
        return None

def socrata_query(dataset_id: str, params: dict[str,str], cache_label: str) -> list[dict[str,Any]]:
    data=fetch_json_cached("socrata_"+dataset_id+"_"+cache_label,"https://data.cityofnewyork.us/resource/"+dataset_id+".json?"+urllib.parse.urlencode(params))
    if not isinstance(data,list): return []
    if len(data)>=int(params.get("$limit",1000)): raise ValueError(f"Possibly truncated query: {dataset_id}/{cache_label}")
    return data

def overpass_query(ql: str, cache_label: str) -> dict[str,Any]:
    payload=urllib.parse.urlencode({"data":ql}).encode()
    data=fetch_json_cached("overpass_"+cache_label,"https://overpass-api.de/api/interpreter",post_data=payload)
    return data if isinstance(data,dict) and "elements" in data else {}


def polygon_area_and_centroid_wgs84(coords):
    """Area and centroid computed in the same fixed local metric frame as all geometry."""
    pts=[to_world_m(*p) for p in coords]
    if len(pts)<3: raise ValueError("A polygon needs at least three vertices")
    twice=0.0; cx=0.0; cy=0.0
    for a,b in zip(pts,pts[1:]+pts[:1]):
        cross=a[0]*b[1]-b[0]*a[1]; twice+=cross
        cx+=(a[0]+b[0])*cross; cy+=(a[1]+b[1])*cross
    if abs(twice)<1e-9: raise ValueError("Degenerate source footprint")
    x,y=cx/(3*twice),cy/(3*twice)
    east=x*AVENUE_EAST[0]+y*CROSS_SOUTH[0]
    north=x*AVENUE_EAST[1]+y*CROSS_SOUTH[1]
    e_degree,n_degree=tangent_m(ORIGIN_LAT+1,ORIGIN_LON+1)
    return abs(twice)/2, ORIGIN_LAT+north/n_degree, ORIGIN_LON+east/e_degree
