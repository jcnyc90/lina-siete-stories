#!/usr/bin/env python3
"""Build stable project-local graph IDs from Lina Siete's archived compact geometry.

No input is mutated. IDs generated here are derived project IDs, never OSM IDs.
"""
from __future__ import annotations
import csv, hashlib, json, math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "proofs/opening/the_letter_v1_2026-12-13/runtime/data"
WORLD = DATA / "world.json"
INV = DATA / "neighborhood_inventory.json"
PED = DATA / "pedestrian_network.json"
RECEIPT = DATA / "source_receipt.json"
PLACES = ROOT / "proofs/opening/the_letter_v1_2026-12-13/evidence/whole_neighborhood_places_2026-12-13/place_observations.csv"
MANHOLES = DATA / "manhole_placeholders.json"
OUT = ROOT / "data_reference/digital_twin/derived_network_graph_2026-12-14.json"


def digest_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def stable_id(prefix: str, value) -> str:
    payload = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode()
    return f"{prefix}-{hashlib.sha256(payload).hexdigest()[:16]}"


def xy(point):
    x, y = (float(point[0]), float(point[1]))
    return (0.0 if x == 0 else x, 0.0 if y == 0 else y)


def token(point):
    return json.dumps(list(xy(point)), separators=(",", ":"), ensure_ascii=True)


class DSU:
    def __init__(self): self.parent = {}
    def find(self, x):
        self.parent.setdefault(x, x)
        if self.parent[x] != x: self.parent[x] = self.find(self.parent[x])
        return self.parent[x]
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a != b: self.parent[b] = a
    def components(self): return len({self.find(x) for x in self.parent}) if self.parent else 0


def point_in_extent(p, extent):
    x0, y0, x1, y1 = extent
    x, y = xy(p)
    return x0 <= x <= x1 and y0 <= y <= y1


def segment_intersects_extent(a, b, extent):
    # Liang-Barsky rectangle clipping; reports intersection only, never modifies geometry.
    x0, y0, x1, y1 = extent
    ax, ay = xy(a); bx, by = xy(b)
    dx, dy = bx-ax, by-ay
    lo, hi = 0.0, 1.0
    for p, q in ((-dx, ax-x0), (dx, x1-ax), (-dy, ay-y0), (dy, y1-ay)):
        if p == 0:
            if q < 0: return False
        else:
            r = q/p
            if p < 0: lo = max(lo, r)
            else: hi = min(hi, r)
            if lo > hi: return False
    return True


def main():
    raw_world, raw_inv, raw_ped, raw_receipt, raw_places, raw_manholes = [p.read_bytes() for p in (WORLD, INV, PED, RECEIPT, PLACES, MANHOLES)]
    world, inv, ped, receipt, manholes = [json.loads(b) for b in (raw_world, raw_inv, raw_ped, raw_receipt, raw_manholes)]
    canonical_place_count = sum(1 for _ in csv.DictReader(raw_places.decode("utf-8").splitlines()))
    synthetic_manhole_count = len(manholes.get("placements", []))
    origin = world["origin"]
    extent = [float(v) for v in world["extent"]]
    frame_id = f"equirectangular-east-south-origin-{origin['lat']}-{origin['lon']}"

    road_vertex_ways = defaultdict(set)
    road_vertex_edges = defaultdict(set)
    road_name_index = defaultdict(list)
    roads, road_edges = [], []
    road_dsu = DSU()
    for index, r in enumerate(world["roads"]):
        source_record = {"name": r.get("n", ""), "highway": r.get("h", ""), "o_raw": r.get("o"), "points": [list(xy(p)) for p in r["p"]]}
        source_fingerprint = digest_bytes(json.dumps(source_record, sort_keys=True, separators=(",", ":")).encode())
        rid = f"RWAY-{index:04d}-{source_fingerprint[:12]}"
        pts = [xy(p) for p in r["p"]]
        node_ids = [stable_id("RNODE", {"frame": frame_id, "xy": list(p)}) for p in pts]
        road_dsu.find(node_ids[0]) if node_ids else None
        for p in pts: road_vertex_ways[token(p)].add(rid)
        edge_ids = []
        for seg_i, (a, b) in enumerate(zip(pts, pts[1:])):
            aid, bid = node_ids[seg_i], node_ids[seg_i+1]
            eid = f"REDGE-{index:04d}-{seg_i:04d}"
            road_edges.append({"id": eid, "road_feature_id": rid, "segment_index": seg_i,
                "from_node_id": aid, "to_node_id": bid,
                "length_m_approx": round(math.dist(a, b), 3),
                "intersects_mapped_extent": segment_intersects_extent(a, b, extent)})
            road_vertex_edges[token(a)].add(eid); road_vertex_edges[token(b)].add(eid)
            road_dsu.union(aid, bid); edge_ids.append(eid)
        if r.get("n"):
            road_name_index[r["n"]].append(rid)
        roads.append({"id": rid, "source_record_index": index, "source_record_sha256": source_fingerprint,
            "name": r.get("n", ""), "highway": r.get("h", ""),
            "directionality_raw_export_value": r.get("o"), "directionality_interpretation": "unknown_not_assumed",
            "coordinate_precision_in_source": "0.1 local map units", "coordinates": [list(p) for p in pts],
            "node_ids_in_source_order": node_ids, "edge_ids": edge_ids,
            "intersects_mapped_extent": any(segment_intersects_extent(a,b,extent) for a,b in zip(pts,pts[1:]))})

    road_nodes = []
    token_to_road_node = {}
    for t in sorted(road_vertex_ways):
        p = json.loads(t)
        ways = sorted(road_vertex_ways[t])
        nid = stable_id("RNODE", {"frame": frame_id, "xy": p})
        token_to_road_node[t] = nid
        names = sorted({x["name"] for x in roads if x["id"] in set(ways) and x["name"]})
        road_nodes.append({"id": nid, "position": p, "incident_road_feature_ids": ways,
            "incident_source_segment_ids": sorted(road_vertex_edges[t]),
            "shared_exact_source_vertex": len(ways) > 1,
            "distinct_name_junction_candidate": len(names) > 1,
            "incident_street_name_labels": names,
            "inside_mapped_extent": point_in_extent(p, extent),
            "topology_note": "Candidate only; exact shared vertex in the 0.1-unit compact source representation, not a surveyed or grade-checked intersection." if len(ways)>1 else "Source vertex on one road feature."})

    ped_raw_nodes = defaultdict(set)
    ped_dsu = DSU()
    ped_edges, gap_spans = [], []
    links = inv["links"]
    for kind in ("footpath", "sidewalk", "crossing"):
        for i, seg in enumerate(links[kind]):
            a, b = xy(seg[0]), xy(seg[1])
            aid = stable_id("PNODE", {"frame": frame_id, "xy": list(a)})
            bid = stable_id("PNODE", {"frame": frame_id, "xy": list(b)})
            eid = f"PEDGE-{kind.upper()}-{i:05d}"
            ped_raw_nodes[token(a)].add(eid); ped_raw_nodes[token(b)].add(eid)
            ped_dsu.union(aid,bid)
            ped_edges.append({"id": eid, "kind": kind, "source_segment_index": i,
                "from_node_id": aid, "to_node_id": bid, "coordinates": [list(a),list(b)],
                "length_m_approx": round(math.dist(a,b),3), "source_status": "archived_planning_geometry_not_field_survey"})
    for i, seg in enumerate(links.get("evidence_gap", [])):
        gap_spans.append({"id": f"GAP-{i:04d}", "coordinates": [list(xy(p)) for p in seg],
            "status": "evidence_gap_not_walkable_edge"})
    ped_nodes = []
    token_to_ped_node = {}
    for t in sorted(ped_raw_nodes):
        p = json.loads(t); nid = stable_id("PNODE", {"frame": frame_id, "xy": p})
        token_to_ped_node[t] = nid
        ped_nodes.append({"id":nid,"position":p,"incident_pedestrian_segment_ids":sorted(ped_raw_nodes[t]),
            "inside_mapped_extent":point_in_extent(p,extent)})

    road_coords = set(road_vertex_ways); ped_coords = set(ped_raw_nodes)
    shared_coords = sorted(road_coords & ped_coords)
    shared_layer_relations = [{"coordinate": json.loads(t), "road_node_id": token_to_road_node[t],
        "pedestrian_node_id": token_to_ped_node[t], "relation_status": "exact_numeric_coordinate_match_only",
        "warning": "Does not establish curb-level access, a safe crossing, ramp geometry, or collision continuity."} for t in shared_coords]
    # Road geometry is serialized to 0.1 local units while pedestrian data retains finer
    # precision. Keep quantized proximity as a review queue; never turn it into an edge.
    def coarse_key(p): return (round(float(p[0]), 1), round(float(p[1]), 1))
    road_coarse, ped_coarse = defaultdict(list), defaultdict(list)
    for t, nid in token_to_road_node.items(): road_coarse[coarse_key(json.loads(t))].append(nid)
    for t, nid in token_to_ped_node.items(): ped_coarse[coarse_key(json.loads(t))].append(nid)
    precision_candidates = []
    for key in sorted(set(road_coarse) & set(ped_coarse)):
        for rnode in sorted(road_coarse[key]):
            rp = next(n["position"] for n in road_nodes if n["id"] == rnode)
            for pnode in sorted(ped_coarse[key]):
                pp = next(n["position"] for n in ped_nodes if n["id"] == pnode)
                dist = math.dist(rp,pp)
                if dist > 0:
                    precision_candidates.append({"road_node_id":rnode,"pedestrian_node_id":pnode,
                        "road_position":rp,"pedestrian_position":pp,"distance_m_approx":round(dist,4),
                        "relation_status":"quantized_to_0.1_candidate_only_not_connected"})
    road_by_coarse = defaultdict(list)
    ped_by_coarse = defaultdict(list)
    for key, ids in road_coarse.items(): road_by_coarse[key].extend(ids)
    for key, ids in ped_coarse.items(): ped_by_coarse[key].extend(ids)
    crossing_points = []
    for i, p0 in enumerate(inv.get("crossings", [])):
        p = xy(p0); t = token(p); q=coarse_key(p)
        crossing_points.append({"id":f"XPOINT-{i:04d}-{stable_id('H',list(p))[-8:]}","position":list(p),
            "road_node_id":token_to_road_node.get(t),"pedestrian_node_id":token_to_ped_node.get(t),
            "road_precision_candidate_node_ids":sorted(road_by_coarse.get(q,[])),
            "pedestrian_precision_candidate_node_ids":sorted(ped_by_coarse.get(q,[])),
            "relation_status":"exact_numeric_coordinate_match_only" if t in road_coords or t in ped_coords else "unlinked_exactly; quantized candidates remain unconnected"})

    area_relations = []
    for b in sorted(inv["blocks"], key=lambda x:x["id"]):
        for name in b.get("frontage_streets", []):
            area_relations.append({"area_id":b["id"],"street_name_label":name,
                "candidate_road_feature_ids_by_global_name":road_name_index.get(name,[]),
                "relation_status":"name_only_not_spatial_face_to_segment_join" if road_name_index.get(name) else "unmatched_name_unknown"})

    prov = ped.get("provisional_joins", [])
    provisional = [{"id":f"PJOIN-{i:03d}","coordinates":[list(xy(p)) for p in j["points"]],
        "length_m":j.get("length_m"),"status":"provisional_not_in_archived_source_graph"} for i,j in enumerate(prov)]
    summaries = inv["summary"]
    graph = {
      "schema":"lina_siete.derived_network_graph.v1", "status":"derived_candidate_needs_independent_review",
      "provenance":{"created_utc":"2026-12-14","creator":"scripts/digital_twin/build_derived_network_graph.py",
        "source_files":{"world_json":{"path":"proofs/opening/the_letter_v1_2026-12-13/runtime/data/world.json","sha256":digest_bytes(raw_world)},
          "neighborhood_inventory":{"path":"proofs/opening/the_letter_v1_2026-12-13/runtime/data/neighborhood_inventory.json","sha256":digest_bytes(raw_inv)},
          "pedestrian_network":{"path":"proofs/opening/the_letter_v1_2026-12-13/runtime/data/pedestrian_network.json","sha256":digest_bytes(raw_ped)},
          "source_receipt":{"path":"proofs/opening/the_letter_v1_2026-12-13/runtime/data/source_receipt.json","sha256":digest_bytes(raw_receipt)},
          "canonical_place_observations":{"path":"proofs/opening/the_letter_v1_2026-12-13/evidence/whole_neighborhood_places_2026-12-13/place_observations.csv","sha256":digest_bytes(raw_places)},
          "synthetic_manhole_placeholders":{"path":"proofs/opening/the_letter_v1_2026-12-13/runtime/data/manhole_placeholders.json","sha256":digest_bytes(raw_manholes)}},
        "upstream_osm_snapshot_sha256_from_receipt_only":receipt["sources"]["3d_studio_osm"]["sha256"],
        "upstream_osm_file_accessed":False,"attribution":"© OpenStreetMap contributors",
        "license":"Open Database License (ODbL) 1.0","license_url":"https://www.openstreetmap.org/copyright",
        "method":"Internal road and pedestrian feature IDs are deterministic hashes/ordinals derived from the current project-contained compact geometry. These are not upstream OSM IDs."},
      "coordinate_frame":{"id":frame_id,"units":"approximate meters","axis":"east-positive, south-positive",
        "origin_wgs84":{"latitude":origin["lat"],"longitude":origin["lon"]},"world_extent":extent,
        "method":"Local equirectangular conversion documented in opening source scripts; retain source coordinates without rescaling.",
        "precision_warning":"Road vertices are rounded to 0.1 local units; pedestrian geometry has finer serialized precision. Cross-layer joins use exact numeric coordinate equality only; no distance snap."},
      "limitations":["The compact road export omits upstream way/node IDs and edit timestamps; derived IDs are stable only for these exact source file hashes.",
        "Exact shared source vertices create candidate joins only; no interior-line intersections, near misses, grade separation, curb, or ramp status are inferred.",
        "Street-name relations to block IDs are label-only; they do not identify which same-name road segment borders a block.",
        "Pedestrian links are archived planning geometry, not a field survey; evidence gaps and five provisional joins are separate and do not become walkable links.",
        "The graph does not set camera/world-to-screen transform or approve render geometry."],
      "summary":{"road_features":len(roads),"road_source_vertices":sum(len(r["coordinates"]) for r in roads),"road_nodes":len(road_nodes),
        "road_segments":len(road_edges),"road_shared_exact_vertex_nodes":sum(n["shared_exact_source_vertex"] for n in road_nodes),
        "road_distinct_name_junction_candidates":sum(n["distinct_name_junction_candidate"] for n in road_nodes),
        "road_connected_components_exact_vertices":road_dsu.components(),"road_features_intersecting_mapped_extent":sum(r["intersects_mapped_extent"] for r in roads),
        "pedestrian_nodes":len(ped_nodes),"pedestrian_segments":len(ped_edges),"pedestrian_components_without_provisional_joins":ped_dsu.components(),
        "evidence_gap_spans":len(gap_spans),"provisional_joins_separate":len(provisional),"archived_crossing_points":len(crossing_points),
        "crossing_points_exact_linked_to_road_nodes":sum(bool(x["road_node_id"]) for x in crossing_points),
        "crossing_points_exact_linked_to_pedestrian_nodes":sum(bool(x["pedestrian_node_id"]) for x in crossing_points),
        "crossing_points_with_0.1_quantized_road_candidates_not_connected":sum(bool(x["road_precision_candidate_node_ids"]) for x in crossing_points),
        "crossing_points_with_0.1_quantized_pedestrian_candidates_not_connected":sum(bool(x["pedestrian_precision_candidate_node_ids"]) for x in crossing_points),
        "exact_road_pedestrian_coordinate_relations":len(shared_layer_relations),
        "road_pedestrian_precision_candidates_not_connected":len(precision_candidates),
        "area_ids":len(inv["blocks"]),"area_ids_materialized":len(inv["blocks"]),"area_frontage_name_relations":len(area_relations),
        "area_ids_with_at_least_one_frontage_label":sum(bool(b.get("frontage_streets")) for b in inv["blocks"]),
        "archived_building_footprints":summaries["archived_buildings"],"canonical_place_observations":canonical_place_count,
        "synthetic_manhole_placeholders":synthetic_manhole_count},
      "road_features":roads,"road_nodes":road_nodes,"road_edges":road_edges,
      "pedestrian_nodes":ped_nodes,"pedestrian_edges":ped_edges,"crossing_points":crossing_points,
      "road_pedestrian_exact_coordinate_relations":shared_layer_relations,
      "road_pedestrian_precision_candidates_not_connected":precision_candidates,
      "area_ids":sorted(b["id"] for b in inv["blocks"]),
      "area_frontage_name_relations":area_relations,"evidence_gap_spans":gap_spans,"provisional_joins_separate":provisional
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(graph, indent=2, ensure_ascii=False)+"\n")
    print(json.dumps({"output":str(OUT.relative_to(ROOT)),"summary":graph["summary"],"sha256":digest_bytes(OUT.read_bytes())},indent=2))

if __name__ == "__main__": main()
