#!/usr/bin/env python3
"""
Lina Siete Stories — Phase 0: Real-World Jackson Heights GIS -> 2.5D Chunk Builder
Fetches official NYC Open Data (Building Footprints, MapPLUTO, CSCL Streets),
projects to local metric coordinates centered on 37th Ave & 78th St, and outputs:
  1. slice1_37th_ave.glb       (Merged glTF 2.0 3D chunk, real-world meter UVs, ~12 draw calls)
  2. slice1_37th_ave_meta.json (2D sliding-collision footprints, streets, crosswalks, hero landmarks)
  3. slice1_37th_ave_qa.png    (Top-down metric architectural QA blueprint)

100% free & open-source dependencies: requests, numpy, shapely, matplotlib.
"""

import json
import math
import os
import struct
import sys
from collections import defaultdict

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MplPolygon
import numpy as np
import requests
from shapely.geometry import LineString, Polygon, MultiPolygon, shape
from shapely.ops import unary_union

# ---------------------------------------------------------------------------
# Configuration: Phase 1 Vertical Slice (37th Ave, 77th St – 79th St + Buffer)
# ---------------------------------------------------------------------------
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"
}

# Bounding box covering 76th St -> 80th St and ~Roosevelt/37th Rd -> 35th Ave
# so the 2-block walkable corridor (77th-79th St on 37th Ave) has full framing.
BBOX = {
    "min_lat": 40.7479,
    "max_lat": 40.7509,
    "min_lon": -73.8902,
    "max_lon": -73.8856,
}

# Local metric origin (0, 0, 0) = 37th Ave & 78th St intersection
ORIGIN_LAT = 40.749420
ORIGIN_LON = -73.887820

METERS_PER_DEG_LAT = 111132.92
METERS_PER_DEG_LON = 111319.49 * math.cos(math.radians(ORIGIN_LAT))
FEET_TO_METERS = 0.3048
TILE_SIZE_M = 3.2  # 1 facade window bay = 3.2m x 3.2m (prevents UV stretching)

# Verified Phase 1 Hero Landmarks (matched by official NYC BIN)
HERO_BINS = {
    "4029892": {
        "id": "ps69_ext",
        "name": "P.S. 69Q (The Jackson Heights School)",
        "address": "77-02 37th Ave",
        "material": "hero_ps69q",
        "awning": False,
        "side": "south",
    },
    "4029588": {
        "id": "lety_bakery",
        "name": "Lety's Bakery & Cafe",
        "address": "77-07 37th Ave",
        "material": "hero_lety_bakery",
        "awning": True,
        "side": "north",
    },
    "4029915": {
        "id": "post_office_ext",
        "name": "78-02 Post Office (USPS Jackson Heights)",
        "address": "78-02 37th Ave",
        "material": "hero_post_office",
        "awning": False,
        "side": "south",
    },
    "4029670": {
        "id": "parva_corner",
        "name": "Parva Cafe (79th St Corner Anchor)",
        "address": "79-01 37th Ave (IRL Parva: 82-01 Northern Blvd)",
        "material": "hero_parva_corner",
        "awning": True,
        "side": "north",
    },
}

# Warm Ghibli/Queens base colors (RGBA 0..1) for untextured preview before Phase 1 atlases
MATERIAL_COLORS = {
    "hero_ps69q":           [0.72, 0.33, 0.26, 1.0],
    "hero_lety_bakery":     [0.86, 0.67, 0.44, 1.0],
    "hero_post_office":     [0.82, 0.62, 0.45, 1.0],
    "hero_parva_corner":    [0.84, 0.56, 0.38, 1.0],
    "mod_civic_brick":      [0.68, 0.36, 0.30, 1.0],
    "mod_commercial_strip": [0.79, 0.57, 0.42, 1.0],
    "mod_garden_apt":       [0.65, 0.38, 0.32, 1.0],
    "mod_art_deco":         [0.86, 0.80, 0.69, 1.0],
    "mod_prewar_brick":     [0.74, 0.44, 0.34, 1.0],
    "mod_rowhouse":         [0.78, 0.65, 0.54, 1.0],
    "roof_trim":            [0.44, 0.38, 0.43, 1.0],
    "roof_cap":             [0.52, 0.46, 0.50, 1.0],
    "awning_fabric":        [0.24, 0.47, 0.37, 1.0],
    "street_asphalt":       [0.32, 0.30, 0.36, 1.0],
    "sidewalk_concrete":    [0.80, 0.76, 0.71, 1.0],
}


def lonlat_to_xz(lon: float, lat: float):
    """Project WGS84 (lon, lat) to local metric (x=East, z=South) in meters."""
    x = (lon - ORIGIN_LON) * METERS_PER_DEG_LON
    z = -(lat - ORIGIN_LAT) * METERS_PER_DEG_LAT
    return x, z


def bbox_wkt(b):
    return (
        f"POLYGON(({b['min_lon']} {b['min_lat']}, "
        f"{b['max_lon']} {b['min_lat']}, "
        f"{b['max_lon']} {b['max_lat']}, "
        f"{b['min_lon']} {b['max_lat']}, "
        f"{b['min_lon']} {b['min_lat']}))"
    )


# ---------------------------------------------------------------------------
# 1. Fetch Official NYC Open Data
# ---------------------------------------------------------------------------
def fetch_footprints():
    print("[1/3] Fetching NYC Open Data Building Footprints (5zhs-2jue)...")
    url = "https://data.cityofnewyork.us/resource/5zhs-2jue.geojson"
    params = {
        "$where": f"intersects(the_geom, '{bbox_wkt(BBOX)}')",
        "$limit": 1000,
    }
    r = requests.get(url, params=params, headers=HEADERS, timeout=30)
    r.raise_for_status()
    feats = r.json().get("features", [])
    print(f"      -> Retrieved {len(feats)} building footprints.")
    return feats


def fetch_mappluto(bbls):
    print(f"[2/3] Fetching NYC MapPLUTO (64uk-42ks) for {len(bbls)} unique BBLs...")
    pluto = {}
    bbl_list = sorted(set(b for b in bbls if b))
    # Query in batches of 40 BBLs
    for i in range(0, len(bbl_list), 40):
        batch = bbl_list[i : i + 40]
        in_clause = ",".join(f"'{b}'" for b in batch)
        url = "https://data.cityofnewyork.us/resource/64uk-42ks.json"
        params = {
            "$where": f"bbl in ({in_clause})",
            "$select": "bbl,address,bldgclass,landuse,numfloors,yearbuilt,histdist,zonedist1",
            "$limit": 200,
        }
        r = requests.get(url, params=params, headers=HEADERS, timeout=30)
        if r.status_code == 200:
            for row in r.json():
                raw_bbl = str(row.get("bbl", "")).split(".")[0]
                if raw_bbl:
                    pluto[raw_bbl] = row
    print(f"      -> Enriched {len(pluto)} tax lots from MapPLUTO.")
    return pluto


def fetch_streets():
    print("[3/3] Fetching NYC CSCL Street Centerlines (inkn-q76z)...")
    url = "https://data.cityofnewyork.us/resource/inkn-q76z.geojson"
    params = {
        "$where": f"intersects(the_geom, '{bbox_wkt(BBOX)}')",
        "$limit": 300,
    }
    r = requests.get(url, params=params, headers=HEADERS, timeout=30)
    r.raise_for_status()
    feats = r.json().get("features", [])
    print(f"      -> Retrieved {len(feats)} street centerline segments.")
    return feats


# ---------------------------------------------------------------------------
# 2. Classify Building Archetype
# ---------------------------------------------------------------------------
def classify_building(bin_id: str, props: dict, pluto_row: dict, height_m: float):
    if bin_id in HERO_BINS:
        h = HERO_BINS[bin_id]
        return h["material"], h["awning"]

    bldgclass = (pluto_row.get("bldgclass") or "").upper()
    landuse = str(pluto_row.get("landuse") or "")
    histdist = (pluto_row.get("histdist") or "").strip()
    try:
        year = int(float(pluto_row.get("yearbuilt") or props.get("construction_year") or 0))
    except (ValueError, TypeError):
        year = 0

    # Civic / Schools / Institutional
    if bldgclass.startswith(("W", "Z", "P", "M", "Y")) or landuse == "8":
        return "mod_civic_brick", False

    # Commercial / Mixed-use retail strips (K = stores, O = offices, C7/S = mixed residential+retail)
    if bldgclass.startswith(("K", "O", "S")) or bldgclass in ("C7", "D6", "D7") or landuse in ("4", "5"):
        return "mod_commercial_strip", True

    # Historic District Garden Apartments (elevated/walk-up multi-family pre-1945)
    if histdist and bldgclass.startswith(("C", "D")) and 1915 <= year <= 1945:
        if 1933 <= year <= 1945 and height_m >= 16.0:
            return "mod_art_deco", False
        return "mod_garden_apt", False

    # Art Deco / Mid-century taller buildings
    if 1930 <= year <= 1955 and height_m >= 15.0:
        return "mod_art_deco", False

    # Small 1-2 family Queens rowhouses
    if bldgclass.startswith(("A", "B")) or height_m < 9.5:
        return "mod_rowhouse", False

    return "mod_prewar_brick", False


# ---------------------------------------------------------------------------
# 3. Mesh Builder Helpers (Merged Buffers per Material)
# ---------------------------------------------------------------------------
class MeshBucket:
    def __init__(self):
        self.positions = []
        self.normals = []
        self.uvs = []
        self.indices = []

    def add_quad(self, p0, p1, p2, p3, n, uv0, uv1, uv2, uv3):
        base = len(self.positions)
        self.positions.extend([p0, p1, p2, p3])
        self.normals.extend([n, n, n, n])
        self.uvs.extend([uv0, uv1, uv2, uv3])
        self.indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    def add_tri(self, p0, p1, p2, n, uv0, uv1, uv2):
        base = len(self.positions)
        self.positions.extend([p0, p1, p2])
        self.normals.extend([n, n, n])
        self.uvs.extend([uv0, uv1, uv2])
        self.indices.extend([base, base + 1, base + 2])


def ear_clip_triangulate(ring_2d):
    """Simple, reliable ear-clipping triangulation for a 2D CCW simple polygon."""
    pts = list(ring_2d)
    if len(pts) < 3:
        return []
    # Ensure CCW in (x, z) -> signed area > 0
    area = 0.0
    for i in range(len(pts)):
        x1, z1 = pts[i]
        x2, z2 = pts[(i + 1) % len(pts)]
        area += (x1 * z2 - x2 * z1)
    if area < 0:
        pts.reverse()

    idxs = list(range(len(pts)))
    tris = []

    def cross(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    def pt_in_tri(p, a, b, c):
        c1 = cross(a, b, p)
        c2 = cross(b, c, p)
        c3 = cross(c, a, p)
        return (c1 >= -1e-9) and (c2 >= -1e-9) and (c3 >= -1e-9)

    guard = len(idxs) * len(idxs) + 20
    while len(idxs) > 3 and guard > 0:
        guard -= 1
        ear_found = False
        n = len(idxs)
        for i in range(n):
            i_prev = idxs[(i - 1) % n]
            i_curr = idxs[i]
            i_next = idxs[(i + 1) % n]
            a, b, c = pts[i_prev], pts[i_curr], pts[i_next]
            if cross(a, b, c) <= 1e-8:
                continue
            contains = False
            for j in idxs:
                if j in (i_prev, i_curr, i_next):
                    continue
                if pt_in_tri(pts[j], a, b, c):
                    contains = True
                    break
            if not contains:
                tris.append((pts[i_prev], pts[i_curr], pts[i_next]))
                idxs.pop(i)
                ear_found = True
                break
        if not ear_found:
            break

    if len(idxs) == 3:
        tris.append((pts[idxs[0]], pts[idxs[1]], pts[idxs[2]]))
    return tris


def extrude_building(buckets, ring_xz, height_m: float, mat_name: str, add_awning: bool):
    """Extrude footprint with metric UVs, 0.4m overhanging roof cornice, and optional awnings."""
    if len(ring_xz) < 3:
        return
    # Ensure CCW in (x, z) so outward normals point cleanly away from building center
    area = sum(
        ring_xz[i][0] * ring_xz[(i + 1) % len(ring_xz)][1]
        - ring_xz[(i + 1) % len(ring_xz)][0] * ring_xz[i][1]
        for i in range(len(ring_xz))
    )
    pts = list(ring_xz)
    if area < 0:
        pts.reverse()

    wall_bucket = buckets[mat_name]
    trim_bucket = buckets["roof_trim"]
    roof_bucket = buckets["roof_cap"]
    awning_bucket = buckets["awning_fabric"]

    v_top = height_m / TILE_SIZE_M
    n_pts = len(pts)

    # 1. Exterior walls + 0.4m parapet cornice rim
    cornice_h = 0.55
    cornice_out = 0.35
    for i in range(n_pts):
        x0, z0 = pts[i]
        x1, z1 = pts[(i + 1) % n_pts]
        dx, dz = x1 - x0, z1 - z0
        seg_len = math.hypot(dx, dz)
        if seg_len < 0.25:
            continue
        # Outward normal for CCW polygon in (x, z) with Y up:
        # edge = (dx, 0, dz), up = (0, 1, 0) -> cross(up, edge) or cross(edge, up)
        # Check: if CCW in (x,z), interior is to the left (+90 deg). Outward is right: (dz, 0, -dx)
        nx, nz = dz / seg_len, -dx / seg_len
        u_len = seg_len / TILE_SIZE_M

        p0 = (x0, 0.0, z0)
        p1 = (x1, 0.0, z1)
        p2 = (x1, height_m, z1)
        p3 = (x0, height_m, z0)
        wall_bucket.add_quad(
            p0, p1, p2, p3,
            (nx, 0.0, nz),
            (0.0, 0.0), (u_len, 0.0), (u_len, v_top), (0.0, v_top),
        )

        # Overhanging 3D cornice band at roofline (breaks flat GIS prism look)
        cx0, cz0 = x0 + nx * cornice_out, z0 + nz * cornice_out
        cx1, cz1 = x1 + nx * cornice_out, z1 + nz * cornice_out
        trim_bucket.add_quad(
            (cx0, height_m - cornice_h, cz0),
            (cx1, height_m - cornice_h, cz1),
            (cx1, height_m + 0.25, cz1),
            (cx0, height_m + 0.25, cz0),
            (nx, 0.0, nz),
            (0.0, 0.0), (u_len, 0.0), (u_len, 0.25), (0.0, 0.25),
        )

        # Slanted 3D storefront awning on ground floor of commercial frontages >= 4m wide
        if add_awning and seg_len >= 4.0 and height_m >= 3.8:
            # Place awning inset 0.5m from wall corners, 2.7m..3.4m high, projecting 1.1m out
            t0, t1 = 0.5 / seg_len, 1.0 - 0.5 / seg_len
            ax0, az0 = x0 + dx * t0, z0 + dz * t0
            ax1, az1 = x0 + dx * t1, z0 + dz * t1
            proj = 1.1
            an_len = math.hypot(nx, 0.65)
            an = (nx / an_len, 0.65 / an_len, nz / an_len)
            awning_bucket.add_quad(
                (ax0 + nx * proj, 2.65, az0 + nz * proj),
                (ax1 + nx * proj, 2.65, az1 + nz * proj),
                (ax1, 3.35, az1),
                (ax0, 3.35, az0),
                an,
                (0.0, 0.0), (u_len, 0.0), (u_len, 1.0), (0.0, 1.0),
            )

    # 2. Roof cap (triangulated)
    tris = ear_clip_triangulate(pts)
    for a, b, c in tris:
        # Note: in Three.js Y-up, (a -> c -> b) faces +Y when a,b,c is CCW in (x,z)
        roof_bucket.add_tri(
            (a[0], height_m, a[1]),
            (c[0], height_m, c[1]),
            (b[0], height_m, b[1]),
            (0.0, 1.0, 0.0),
            (a[0] / TILE_SIZE_M, a[1] / TILE_SIZE_M),
            (c[0] / TILE_SIZE_M, c[1] / TILE_SIZE_M),
            (b[0] / TILE_SIZE_M, b[1] / TILE_SIZE_M),
        )


def add_ground_and_streets(buckets, street_lines):
    """Create sidewalk base plane (Y=0.15m) and recessed asphalt road ribbons (Y=0.02m)."""
    # Sidewalk base covering the full chunk
    min_x, max_z = lonlat_to_xz(BBOX["min_lon"], BBOX["min_lat"])
    max_x, min_z = lonlat_to_xz(BBOX["max_lon"], BBOX["max_lat"])
    sw = buckets["sidewalk_concrete"]
    u_w = (max_x - min_x) / 4.0
    v_h = (max_z - min_z) / 4.0
    sw.add_quad(
        (min_x, 0.0, min_z),
        (min_x, 0.0, max_z),
        (max_x, 0.0, max_z),
        (max_x, 0.0, min_z),
        (0.0, 1.0, 0.0),
        (0.0, 0.0), (0.0, v_h), (u_w, v_h), (u_w, 0.0),
    )

    # Asphalt street ribbons slightly raised above base for crisp road separation in Phase 0
    road = buckets["street_asphalt"]
    for st in street_lines:
        pts = st["points"]
        half_w = st["width_m"] * 0.5
        for i in range(len(pts) - 1):
            x0, z0 = pts[i]
            x1, z1 = pts[i + 1]
            dx, dz = x1 - x0, z1 - z0
            seg_len = math.hypot(dx, dz)
            if seg_len < 0.2:
                continue
            px, pz = -dz / seg_len * half_w, dx / seg_len * half_w
            u_l = seg_len / 6.0
            road.add_quad(
                (x0 - px, 0.03, z0 - pz),
                (x0 + px, 0.03, z0 + pz),
                (x1 + px, 0.03, z1 + pz),
                (x1 - px, 0.03, z1 - pz),
                (0.0, 1.0, 0.0),
                (0.0, 0.0), (1.0, 0.0), (1.0, u_l), (0.0, u_l),
            )


# ---------------------------------------------------------------------------
# 4. Self-Contained Binary glTF 2.0 (.glb) Writer
# ---------------------------------------------------------------------------
def write_glb(buckets: dict, out_path: str):
    bin_chunks = bytearray()
    buffer_views = []
    accessors = []
    materials = []
    primitives = []

    def append_buffer(raw_bytes: bytes, target: int):
        # 4-byte align
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)
        offset = len(bin_chunks)
        bin_chunks.extend(raw_bytes)
        bv_idx = len(buffer_views)
        buffer_views.append({
            "buffer": 0,
            "byteOffset": offset,
            "byteLength": len(raw_bytes),
            "target": target,
        })
        return bv_idx

    total_tris = 0
    for mat_name, bucket in buckets.items():
        if not bucket.indices:
            continue

        pos_arr = np.array(bucket.positions, dtype=np.float32)
        nrm_arr = np.array(bucket.normals, dtype=np.float32)
        uv_arr = np.array(bucket.uvs, dtype=np.float32)
        idx_arr = np.array(bucket.indices, dtype=np.uint32)
        total_tris += len(idx_arr) // 3

        bv_pos = append_buffer(pos_arr.tobytes(), 34962)
        bv_nrm = append_buffer(nrm_arr.tobytes(), 34962)
        bv_uv = append_buffer(uv_arr.tobytes(), 34962)
        bv_idx = append_buffer(idx_arr.tobytes(), 34963)

        acc_pos = len(accessors)
        accessors.append({
            "bufferView": bv_pos,
            "componentType": 5126,
            "count": len(pos_arr),
            "type": "VEC3",
            "min": pos_arr.min(axis=0).tolist(),
            "max": pos_arr.max(axis=0).tolist(),
        })
        acc_nrm = len(accessors)
        accessors.append({
            "bufferView": bv_nrm,
            "componentType": 5126,
            "count": len(nrm_arr),
            "type": "VEC3",
        })
        acc_uv = len(accessors)
        accessors.append({
            "bufferView": bv_uv,
            "componentType": 5126,
            "count": len(uv_arr),
            "type": "VEC2",
        })
        acc_idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5125,
            "count": len(idx_arr),
            "type": "SCALAR",
        })

        mat_idx = len(materials)
        rgba = MATERIAL_COLORS.get(mat_name, [0.75, 0.72, 0.68, 1.0])
        materials.append({
            "name": mat_name,
            "pbrMetallicRoughness": {
                "baseColorFactor": rgba,
                "metallicFactor": 0.0,
                "roughnessFactor": 0.95,
            },
            "doubleSided": True,
        })

        primitives.append({
            "attributes": {
                "POSITION": acc_pos,
                "NORMAL": acc_nrm,
                "TEXCOORD_0": acc_uv,
            },
            "indices": acc_idx,
            "material": mat_idx,
        })

    while len(bin_chunks) % 4 != 0:
        bin_chunks.append(0)

    gltf = {
        "asset": {"version": "2.0", "generator": "Lina Siete Stories build_world.py"},
        "scene": 0,
        "scenes": [{"name": "Slice1_37thAve", "nodes": [0]}],
        "nodes": [{"name": "JacksonHeights_Slice1", "mesh": 0}],
        "meshes": [{"name": "Slice1_Batched", "primitives": primitives}],
        "materials": materials,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}],
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    with open(out_path, "wb") as f:
        # GLB Header
        f.write(struct.pack("<4sII", b"glTF", 2, total_len))
        # JSON Chunk
        f.write(struct.pack("<I4s", len(json_bytes), b"JSON"))
        f.write(json_bytes)
        # BIN Chunk
        f.write(struct.pack("<I4s", len(bin_chunks), b"BIN\x00"))
        f.write(bin_chunks)

    return len(primitives), total_tris, total_len


# ---------------------------------------------------------------------------
# 5. Visual QA Architectural Blueprint Plot
# ---------------------------------------------------------------------------
def render_qa_blueprint(buildings_meta, street_lines, crosswalks, out_png):
    fig, ax = plt.subplots(figsize=(11, 9), dpi=160)
    fig.patch.set_facecolor("#1A1622")
    ax.set_facecolor("#241F2E")

    # Draw streets
    for st in street_lines:
        pts = np.array(st["points"])
        lw = max(4.0, st["width_m"] * 0.9)
        ax.plot(pts[:, 0], pts[:, 1], color="#3A3447", linewidth=lw, solid_capstyle="butt", zorder=1)
        ax.plot(pts[:, 0], pts[:, 1], color="#59506B", linewidth=0.7, linestyle="--", zorder=2)

    # Draw crosswalk markers
    for cw in crosswalks:
        ax.scatter(cw["x"], cw["z"], s=110, marker="s", color="#F4C15D", edgecolor="#1A1622", linewidth=1.2, zorder=5)
        ax.text(cw["x"], cw["z"] - 4.5, cw["label"], color="#F4C15D", fontsize=7.5, fontweight="bold", ha="center", zorder=6)

    # Draw buildings
    for b in buildings_meta:
        poly = b["polygon"]
        mat = b["material"]
        rgba = MATERIAL_COLORS.get(mat, [0.7, 0.7, 0.7, 1.0])
        is_hero = mat.startswith("hero_")
        edge = "#FFF7E8" if is_hero else "#1A1622"
        lw = 2.0 if is_hero else 0.7
        patch = MplPolygon(poly, closed=True, facecolor=rgba[:3], edgecolor=edge, linewidth=lw, alpha=0.95 if is_hero else 0.78, zorder=4 if is_hero else 3)
        ax.add_patch(patch)
        if is_hero:
            cx, cz = b["centroid"]
            ax.text(
                cx, cz,
                f"{b['heroName']}\n({b['height_m']:.1f}m)",
                color="#FFF7E8",
                fontsize=7.2,
                fontweight="bold",
                ha="center",
                va="center",
                bbox=dict(boxstyle="round,pad=0.25", facecolor="#1A1622", edgecolor="#F4C15D", alpha=0.88),
                zorder=8,
            )

    # Highlight Phase 1 2-block walkable corridor (77th St to 79th St along 37th Ave)
    ax.set_xlim(-175, 175)
    ax.set_ylim(135, -135)  # Invert Z so North (-Z) is UP on the map!
    ax.set_aspect("equal")
    ax.grid(color="#362F45", linestyle=":", linewidth=0.6, alpha=0.6)
    ax.tick_params(colors="#C5B9D6", labelsize=8)
    ax.set_xlabel("Meters East of 37th Ave & 78th St  (+X)", color="#E6DCF2", fontsize=9)
    ax.set_ylabel("Meters South of 37th Ave & 78th St  (+Z, North is Up)", color="#E6DCF2", fontsize=9)
    ax.set_title(
        "Lina Siete Stories — Phase 0 Real-World Metric Chunk QA\n"
        "37th Ave (77th–79th St) · Official NYC Building Footprints + MapPLUTO + CSCL Streets",
        color="#F4C15D",
        fontsize=11,
        fontweight="bold",
        pad=12,
    )

    plt.tight_layout()
    plt.savefig(out_png, dpi=160)
    plt.close(fig)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out_dir, exist_ok=True)

    footprints = fetch_footprints()
    bbls = [
        f["properties"].get("mappluto_bbl") or f["properties"].get("base_bbl")
        for f in footprints
    ]
    pluto = fetch_mappluto(bbls)
    street_feats = fetch_streets()

    # Process streets
    street_lines = []
    named_lines = defaultdict(list)
    for sf in street_feats:
        props = sf.get("properties", {})
        name = (props.get("stname_label") or props.get("full_street_name") or "").strip().upper()
        if not name or name == "ALLEY":
            continue
        geom = shape(sf["geometry"])
        lines = [geom] if geom.geom_type == "LineString" else list(geom.geoms)
        # Approximate real Queens streetbed widths (curb-to-curb)
        width_m = 11.5 if "AVE" in name or "BLVD" in name else 9.0
        for ln in lines:
            pts = [lonlat_to_xz(lon, lat) for lon, lat in ln.coords]
            street_lines.append({"name": name, "width_m": width_m, "points": pts})
            named_lines[name].append(LineString(pts))

    # Compute real intersection crosswalks along 37th Ave
    crosswalks = []
    ave_lines = [l for k, ls in named_lines.items() if "37 AVE" in k for l in ls]
    for st_key, label in [("77 ST", "77 ST"), ("78 ST", "78 ST"), ("79 ST", "79 ST")]:
        st_lines = [l for k, ls in named_lines.items() if st_key in k for l in ls]
        pts_found = []
        for al in ave_lines:
            for sl in st_lines:
                inter = al.intersection(sl)
                if not inter.is_empty:
                    if inter.geom_type == "Point":
                        pts_found.append((inter.x, inter.y))
                    elif inter.geom_type == "MultiPoint":
                        pts_found.extend((p.x, p.y) for p in inter.geoms)
        if pts_found:
            cx = float(np.mean([p[0] for p in pts_found]))
            cz = float(np.mean([p[1] for p in pts_found]))
            crosswalks.append({"id": f"cw_{st_key.replace(' ', '_').lower()}", "label": f"37 AVE / {label}", "x": round(cx, 2), "z": round(cz, 2)})

    # Process buildings
    buckets = defaultdict(MeshBucket)
    add_ground_and_streets(buckets, street_lines)

    buildings_meta = []
    archetype_counts = defaultdict(int)
    hero_records = []

    for feat in footprints:
        props = feat.get("properties", {})
        bin_id = str(props.get("bin") or "").strip()
        bbl = str(props.get("mappluto_bbl") or props.get("base_bbl") or "").split(".")[0]
        pluto_row = pluto.get(bbl, {})

        # Real height in meters
        try:
            h_ft = float(props.get("height_roof") or 0)
        except (ValueError, TypeError):
            h_ft = 0.0
        if h_ft > 3.0:
            height_m = h_ft * FEET_TO_METERS
        else:
            try:
                floors = float(pluto_row.get("numfloors") or 2.0)
            except (ValueError, TypeError):
                floors = 2.0
            height_m = max(4.2, floors * 3.4)

        geom = shape(feat["geometry"])
        polys = [geom] if isinstance(geom, Polygon) else (list(geom.geoms) if isinstance(geom, MultiPolygon) else [])
        mat_name, add_awning = classify_building(bin_id, props, pluto_row, height_m)

        for poly in polys:
            # Project outer ring to local meters and simplify slightly (0.15m)
            ring_m = [lonlat_to_xz(lon, lat) for lon, lat in poly.exterior.coords]
            mpoly = Polygon(ring_m).simplify(0.15, preserve_topology=True)
            if mpoly.is_empty or mpoly.area < 12.0:
                continue
            coords = list(mpoly.exterior.coords)[:-1]
            if len(coords) < 3:
                continue

            extrude_building(buckets, coords, height_m, mat_name, add_awning)
            archetype_counts[mat_name] += 1

            c = mpoly.centroid
            minx, minz, maxx, maxz = mpoly.bounds
            rec = {
                "bin": bin_id,
                "bbl": bbl,
                "material": mat_name,
                "height_m": round(height_m, 2),
                "year": pluto_row.get("yearbuilt") or props.get("construction_year") or "",
                "address": pluto_row.get("address") or "",
                "centroid": [round(c.x, 2), round(c.y, 2)],
                "aabb": [round(minx, 2), round(minz, 2), round(maxx, 2), round(maxz, 2)],
                "polygon": [[round(p[0], 2), round(p[1], 2)] for p in coords],
            }
            if bin_id in HERO_BINS:
                hinfo = HERO_BINS[bin_id]
                rec["heroId"] = hinfo["id"]
                rec["heroName"] = hinfo["name"]
                hero_records.append({
                    "id": hinfo["id"],
                    "name": hinfo["name"],
                    "address": hinfo["address"],
                    "bin": bin_id,
                    "bbl": bbl,
                    "side": hinfo["side"],
                    "height_m": round(height_m, 2),
                    "centroid": rec["centroid"],
                    "aabb": rec["aabb"],
                })
            buildings_meta.append(rec)

    glb_path = os.path.join(out_dir, "slice1_37th_ave.glb")
    meta_path = os.path.join(out_dir, "slice1_37th_ave_meta.json")
    qa_path = os.path.join(out_dir, "slice1_37th_ave_qa.png")

    draw_calls, total_tris, glb_bytes = write_glb(buckets, glb_path)

    meta = {
        "chunkId": "slice1_37th_ave",
        "origin": {
            "label": "37th Ave & 78th St, Jackson Heights, Queens, NY",
            "lat": ORIGIN_LAT,
            "lon": ORIGIN_LON,
            "metersPerDegLat": round(METERS_PER_DEG_LAT, 4),
            "metersPerDegLon": round(METERS_PER_DEG_LON, 4),
        },
        "stats": {
            "buildingCount": len(buildings_meta),
            "streetSegmentCount": len(street_lines),
            "drawCalls": draw_calls,
            "triangleCount": total_tris,
            "glbSizeKB": round(glb_bytes / 1024, 1),
            "archetypes": dict(archetype_counts),
        },
        "heroLandmarks": hero_records,
        "crosswalks": crosswalks,
        "streets": street_lines,
        "collisionPolygons": [
            {"bin": b["bin"], "aabb": b["aabb"], "poly": b["polygon"]}
            for b in buildings_meta
        ],
    }
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, separators=(",", ":"))

    render_qa_blueprint(buildings_meta, street_lines, crosswalks, qa_path)

    print("\n=== PHASE 0 BUILD COMPLETE ===")
    print(f"Buildings extruded : {len(buildings_meta)}")
    print(f"Hero landmarks     : {len(hero_records)} / {len(HERO_BINS)}")
    for h in hero_records:
        print(f"  - {h['name']} (BIN {h['bin']}, h={h['height_m']}m, center={h['centroid']})")
    print(f"Crosswalks found   : {[c['label'] for c in crosswalks]}")
    print(f"Merged draw calls  : {draw_calls}")
    print(f"Total triangles    : {total_tris}")
    print(f"GLB size           : {glb_bytes / 1024:.1f} KB")
    print(f"Meta JSON size     : {os.path.getsize(meta_path) / 1024:.1f} KB")
    print(f"Archetype mix      : {dict(archetype_counts)}")


if __name__ == "__main__":
    main()
