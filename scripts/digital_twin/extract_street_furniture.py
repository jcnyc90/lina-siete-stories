"""Stage 2: Block-Level Street Furniture & Sidewalk Layer Extractor.

Exports `data_reference/digital_twin/street_furniture.json` for the 37th Avenue
(77th–80th Street) corridor by querying NYC Open Data Socrata APIs and
OpenStreetMap Overpass API:
  a) Street Trees: 2015 Street Tree Census (`uvpi-gqnh`) + OSM `natural=tree`
  b) Fire Hydrants: NYCDEP Citywide Hydrants (`5bgh-vtsn`) + OSM `emergency=fire_hydrant`
  c) Bus Stops & Shelters: DOT Bus Stop Shelters (`t4f2-8md7`) + OSM `highway=bus_stop` / `amenity=shelter`
  d) Street Signs & Sidewalk Fixtures: DOT Parking Regulation Signs (`nfid-uabd`)
     + OSM `amenity=bench`, `amenity=bicycle_parking`, `amenity=waste_basket`, `barrier=bollard`
"""
from __future__ import annotations

import json
from typing import Any

from common import (
    CORRIDOR_BBOX,
    OUT_DIR,
    ensure_dirs,
    haversine_m,
    in_bbox,
    overpass_query,
    socrata_query,
    SOURCES,
    fetch_json_cached,
)


def _extract_geom_latlon(row: dict[str, Any]) -> tuple[float | None, float | None]:
    for lat_k, lon_k in (("latitude", "longitude"), ("lat", "lon"), ("y", "x")):
        if row.get(lat_k) not in (None, "") and row.get(lon_k) not in (None, ""):
            try:
                lat, lon = float(row[lat_k]), float(row[lon_k])
                if 40.0 < lat < 41.5 and -74.5 < lon < -73.0:
                    return (lat, lon)
            except ValueError:
                pass
    geom = row.get("the_geom") or row.get("geom") or row.get("point") or row.get("location1")
    if isinstance(geom, dict) and geom.get("type") == "Point":
        coords = geom.get("coordinates", [])
        if len(coords) >= 2:
            return (float(coords[1]), float(coords[0]))
    return (None, None)


def fetch_street_trees() -> list[dict[str, Any]]:
    b = CORRIDOR_BBOX
    rows = socrata_query(
        "uvpi-gqnh",
        {
            "$where": (
                f"zipcode='11372' AND latitude >= {b['south']} AND latitude <= {b['north']} "
                f"AND longitude >= {b['west']} AND longitude <= {b['east']}"
            ),
            "$select": "tree_id,spc_common,spc_latin,tree_dbh,status,health,curb_loc,address,latitude,longitude",
            "$limit": "300",
        },
        "trees_37th_77_80",
    )
    out: list[dict[str, Any]] = []
    for r in rows:
        lat, lon = _extract_geom_latlon(r)
        if lat is None or lon is None:
            continue
        out.append({
            "id": f"nyc_tree_{r.get('tree_id', len(out))}",
            "lat": lat,
            "lon": lon,
            "species_common": r.get("spc_common") or None,
            "species_latin": r.get("spc_latin") or None,
            "trunk_diameter_in": int(float(r["tree_dbh"])) if r.get("tree_dbh") not in (None, "") else None,
            "status": r.get("status") or None,
            "health": r.get("health") or None,
            "curb_location": r.get("curb_loc") or None,
            "nearest_address": r.get("address") or "",
            "source": "NYC 2015 Street Tree Census (uvpi-gqnh)",
        })
    return out


def fetch_fire_hydrants() -> list[dict[str, Any]]:
    b = CORRIDOR_BBOX
    # Try within_box on the_geom first; fallback to lat/lon if schema differs
    where = f"within_box(the_geom, {b['north']}, {b['west']}, {b['south']}, {b['east']})"
    rows = socrata_query("5bgh-vtsn", {"$where": where, "$limit": "200"}, "hydrants_37th_77_80")
    if not rows:
        where_ll = (
            f"latitude >= {b['south']} AND latitude <= {b['north']} "
            f"AND longitude >= {b['west']} AND longitude <= {b['east']}"
        )
        rows = socrata_query("5bgh-vtsn", {"$where": where_ll, "$limit": "200"}, "hydrants_37th_77_80_ll")
    out: list[dict[str, Any]] = []
    for r in rows:
        lat, lon = _extract_geom_latlon(r)
        if lat is None or lon is None:
            continue
        out.append({
            "id": f"nyc_hydrant_{r.get('unitid') or r.get('objectid') or len(out)}",
            "lat": lat,
            "lon": lon,
            "borough": r.get("boro") or None,
            "source": "NYCDEP Citywide Hydrants (5bgh-vtsn)",
        })
    return out


def fetch_bus_shelters() -> list[dict[str, Any]]:
    b = CORRIDOR_BBOX
    # The actual live schema uses location1 (Point); lat/lon columns are text.
    metadata=fetch_json_cached('schema_t4f2_8md7','https://data.cityofnewyork.us/api/views/t4f2-8md7.json')
    fields={c.get('fieldName') for c in (metadata or {}).get('columns',[])}
    if 'location1' not in fields:
        print('[SOURCE UNAVAILABLE] Shelter schema lacks expected location1; zero is not absence.')
        return []
    where = f"within_box(location1, {b['north']}, {b['west']}, {b['south']}, {b['east']})"
    rows = socrata_query("t4f2-8md7", {"$where": where, "$limit": "5000"}, "bus_shelters_37th_77_80_location1")
    out: list[dict[str, Any]] = []
    for r in rows:
        lat, lon = _extract_geom_latlon(r)
        if lat is None or lon is None:
            continue
        out.append({
            "id": f"dot_shelter_{r.get('shelter_id') or len(out)}",
            "lat": lat,
            "lon": lon,
            "location": r.get("location") or r.get("on_street") or "",
            "at_street": r.get("cross_stre") or None,
            "has_shelter": True,
            "has_bench": None,
            "routes": [rt.strip() for rt in str(r.get("routes", "")).split(",") if rt.strip()],
            "source": "NYC DOT Bus Stop Shelters (t4f2-8md7)",
        })
    return out


def fetch_parking_signs() -> list[dict[str, Any]]:
    # DOT Parking Regulation Signs (nfid-uabd) indexed by street name in Queens
    rows = socrata_query(
        "nfid-uabd",
        {
            "$where": (
                "borough='Queens' AND (upper(on_street) like '%37 AVE%' OR upper(on_street) like '%37TH AVE%') "
                "AND (upper(from_street) like '%77%' OR upper(from_street) like '%78%' OR upper(from_street) like '%79%' "
                "OR upper(from_street) like '%80%' OR upper(to_street) like '%77%' OR upper(to_street) like '%78%' OR upper(to_street) like '%79%')"
            ),
            "$limit": "250",
        },
        "dot_signs_37th_77_80",
    )
    out: list[dict[str, Any]] = []
    for r in rows:
        lat, lon = _extract_geom_latlon(r)
        if lat is not None and lon is not None and not in_bbox(lat, lon, CORRIDOR_BBOX, pad=0.0012):
            continue
        out.append({
            "id": f"dot_sign_{r.get('order_number', '')}_{r.get('sign_seq', len(out))}",
            "lat": lat if lat is not None else None,
            "lon": lon if lon is not None else None,
            "on_street": r.get("on_street") or None,
            "from_street": r.get("from_street") or "",
            "to_street": r.get("to_street") or "",
            "side_of_street": r.get("side_of_street") or "",
            "sign_description": r.get("sign_description") or "",
            "source": "NYC DOT Parking Regulation Signs (nfid-uabd)",
        })
    return out


def fetch_osm_street_furniture() -> dict[str, list[dict[str, Any]]]:
    b = CORRIDOR_BBOX
    pad = 0.0
    s, w, n, e = b["south"] - pad, b["west"] - pad, b["north"] + pad, b["east"] + pad
    ql = (
        f"[out:json][timeout:25];("
        f"node[\"natural\"=\"tree\"]({s},{w},{n},{e});"
        f"node[\"emergency\"=\"fire_hydrant\"]({s},{w},{n},{e});"
        f"node[\"highway\"=\"bus_stop\"]({s},{w},{n},{e});"
        f"node[\"amenity\"~\"shelter|bench|bicycle_parking|waste_basket\"]({s},{w},{n},{e});"
        f"node[\"barrier\"=\"bollard\"]({s},{w},{n},{e});"
        f");out body;"
    )
    data = overpass_query(ql, "street_furniture_37th_77_80")
    # Reuse dated legacy observations only as explicitly historical evidence if
    # Overpass is unavailable; never label them as freshly surveyed or complete.
    historical_osm=False
    if not data:
        legacy=OUT_DIR/'cache/overpass_street_furniture_37th_77_79_m1_34a4bd0ce3.json'
        if legacy.is_file():
            data=json.loads(legacy.read_text()); historical_osm=True
            print('[HISTORICAL SOURCE] Overpass unavailable; retaining cached OSM observations with unknown original date and incomplete 77th–80th coverage.')
    buckets: dict[str, list[dict[str, Any]]] = {
        "trees": [],
        "hydrants": [],
        "bus_stops": [],
        "fixtures": [],
    }
    for el in data.get("elements", []):
        lat = float(el.get("lat", 0) or 0)
        lon = float(el.get("lon", 0) or 0)
        if not in_bbox(lat, lon): continue
        tags = el.get("tags", {})
        oid = el.get("id")
        if tags.get("natural") == "tree":
            buckets["trees"].append({
                "id": f"osm_tree_{oid}",
                "lat": lat,
                "lon": lon,
                "species_common": tags.get("species:en") or tags.get("species") or "OSM Tree",
                "species_latin": tags.get("species") or "",
                "trunk_diameter_in": None,
                "status": None,
                "curb_location": "OSM",
                "source": "OpenStreetMap (natural=tree)",
            })
        elif tags.get("emergency") == "fire_hydrant":
            buckets["hydrants"].append({
                "id": f"osm_hydrant_{oid}",
                "lat": lat,
                "lon": lon,
                "source": "OpenStreetMap (emergency=fire_hydrant)",
            })
        elif tags.get("highway") == "bus_stop" or tags.get("amenity") == "shelter":
            route_ref = tags.get("route_ref") or tags.get("ref") or ""
            routes = [r.strip() for r in route_ref.replace(";", ",").split(",") if r.strip()]
            buckets["bus_stops"].append({
                "id": f"osm_bus_{oid}",
                "lat": lat,
                "lon": lon,
                "name": tags.get("name") or "Bus Stop",
                "routes": routes,
                "has_shelter": tags.get("shelter") == "yes" or tags.get("amenity") == "shelter",
                "has_bench": tags.get("bench") == "yes",
                "source": "OpenStreetMap (highway=bus_stop)",
            })
        else:
            ftype = tags.get("amenity") or tags.get("barrier") or "fixture"
            buckets["fixtures"].append({
                "id": f"osm_fixture_{oid}",
                "type": ftype,
                "lat": lat,
                "lon": lon,
                "tags": tags,
                "source": f"OpenStreetMap ({ftype})",
            })
    for bucket in buckets.values():
        for item in bucket:
            item['observation_status']='historical_cache_date_unknown' if historical_osm else 'OSM_source_reported'
    return buckets


def _dedup_points(primary, secondary, radius_m=4.0):
    """Keep independent observations; proximity alone does not prove identity."""
    merged=[]; seen=set()
    for item in primary+secondary:
        if item['id'] not in seen: merged.append(item); seen.add(item['id'])
    return merged


def run_street_furniture() -> dict[str, Any]:
    ensure_dirs()
    nyc_trees = fetch_street_trees()
    nyc_hydrants = fetch_fire_hydrants()
    nyc_shelters = fetch_bus_shelters()
    dot_signs = fetch_parking_signs()
    osm = fetch_osm_street_furniture()

    trees = _dedup_points(nyc_trees, osm["trees"], radius_m=3.5)
    hydrants = _dedup_points(nyc_hydrants, osm["hydrants"], radius_m=4.0)
    bus_stops = _dedup_points(nyc_shelters, osm["bus_stops"], radius_m=10.0)

    # Note: Q32 & Q49 operate on 37th Ave / Roosevelt Ave / 74th-82nd St; Q66 operates strictly on Northern Blvd
    # (preserved as canon note in corridor_buildings_78th_79th_gis.json)
    for group in (trees, hydrants, bus_stops, dot_signs, osm["fixtures"]):
        for item in group:
            item['date'] = '2015 census; current survival/location unverified' if item['id'].startswith('nyc_tree_') else None
            item['confidence'] = 'cached_source_reported' if item.get('observation_status')=='historical_cache_date_unknown' else 'historical_source_reported' if item['id'].startswith('nyc_tree_') else 'source_reported'
            item['field_evidence'] = {k: {'source':item.get('source'), 'date':item['date'], 'confidence':'unknown' if v is None else item['confidence']} for k,v in item.items() if k not in ('source','date','confidence')}
    for tree in trees:
        tree['height_m'] = {'value':None, 'status':'unknown', 'source':None, 'date':None, 'confidence':'unknown'}
        tree['canopy_diameter_m'] = {'value':None, 'status':'unknown', 'source':None, 'date':None, 'confidence':'unknown'}
        tree['dbh_note'] = 'Trunk diameter is not a measurement of height or canopy; no pixel size tier inferred.'
    payload = {
        "corridor": "37th Avenue (77th Street to 80th Street), Jackson Heights, Queens, NY 11372",
        "bounding_box_wgs84": CORRIDOR_BBOX,
        "observation_policy": "Independent source observations retained; apparent duplicates require identity research. No current route claims inferred from legacy shelter data.",
        "historical_transit_note_unverified": (
            "Q66 operates along Northern Blvd (not 37th Ave); Q32/Q49/Q33 serve Roosevelt Ave, 37th Ave, "
            "and nearby 74th/82nd St corridors. Bus stops listed below come strictly from live NYC DOT / OSM records."
        ),
        "coverage_status": {
            "trees":"2015 census plus available OSM observations; current heights/canopies and survival unknown",
            "osm":"Check source_manifest request status and per-record historical_cache_date_unknown; incomplete coverage is not absence",
            "bus_shelters":"Shelter dataset only, not a current bus-stop or route inventory; bench status unknown",
            "zero_count_policy":"Zero matched records or unavailable query never proves no real fixture exists"
        },
        "counts": {
            "street_trees": len(trees),
            "fire_hydrants": len(hydrants),
            "bus_stops_and_shelters": len(bus_stops),
            "dot_parking_signs": len(dot_signs),
            "osm_sidewalk_fixtures": len(osm["fixtures"]),
        },
        "street_trees": trees,
        "fire_hydrants": hydrants,
        "bus_stops_and_shelters": bus_stops,
        "dot_parking_signs": dot_signs,
        "osm_sidewalk_fixtures": osm["fixtures"],
    }
    out_path = OUT_DIR / "street_furniture.json"
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[Stage 2] Wrote street_furniture.json: {payload['counts']}")
    return payload


if __name__ == "__main__":
    run_street_furniture()
