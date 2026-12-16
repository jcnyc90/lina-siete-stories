"""Source validation and physical geometry for 37th Avenue, 77th–80th Streets.

No camera, inferred floor heights, per-building compression, or runtime writes.
"""
from __future__ import annotations
import json
import math
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from typing import Any
from common import (ROOT, DATA_REF, OUT_DIR, BUILDINGS_DIR, CORRIDOR_BBOX, SOURCES,
    ensure_dirs, fetch_json_cached, socrata_query, find_archive_root, local_source,
    polygon_parts, polygon_area_and_centroid_wgs84, to_world_m, frame_contract,
    point_geometry_distance_m, address_parts, identifier, number, evidence)

DATASET='5zhs-2jue'
SOURCE='https://data.cityofnewyork.us/resource/5zhs-2jue.json'
REQUIRED_FIELDS={'the_geom','bin','ground_elevation','height_roof','base_bbl','mappluto_bbl','construction_year','doitt_id','feature_code'}
ANCHORS={'4029892':('P.S. 69Q Jackson Heights','77-02 37 AVENUE'),
         '4029915':('United States Post Office — Jackson Heights Station','78-02 37 AVENUE'),
         '4029968':('Robert Morris Apartments','37-06 80 STREET')}

def audit_schema(metadata: dict[str,Any]) -> dict[str,Any]:
    columns={c['fieldName']: {k:c.get(k) for k in ('name','dataTypeName','description')} for c in metadata.get('columns',[]) if not c['fieldName'].startswith(':')}
    missing=sorted(REQUIRED_FIELDS-set(columns))
    if missing: raise ValueError('NYC schema changed; required fields missing: '+str(missing))
    return {'dataset':DATASET,'source':'https://data.cityofnewyork.us/api/views/5zhs-2jue.json',
        'rows_updated_at_unix':metadata.get('rowsUpdatedAt'), 'all_columns':columns,
        'field_mapping':{'ground_elevation_ft':'ground_elevation','roof_height_ft':'height_roof','year_built':'construction_year','base_bbl':'base_bbl','mappluto_bbl':'mappluto_bbl'},
        'rejected_legacy_fields':['groundelev','heightroof','cnstrct_yr','mpluto_bbl'],
        'legacy_origin':'NYC metadata lists shapefile aliases GROUNDELEV/HEIGHTROOF/CNSTRCT_YR/MPLUTO_BBL; these are not the Socrata API field names.',
        'metadata_documentation':'https://github.com/CityOfNewYork/nyc-geo-metadata/blob/master/Metadata/Metadata_BuildingFootprints.md',
        'source_date_note':'Retrieval and record edit dates are not field survey dates.'}

def normalize_building_fields(row: dict[str,Any]) -> dict[str,Any]:
    date=row.get('last_edited_date')
    out={}
    for key in ('ground_elevation','height_roof','construction_year'):
        v=number(row.get(key),positive=key!='ground_elevation')
        out[key]=evidence(v,SOURCE,date,units='ft' if key!='construction_year' else 'year',date_kind='record_last_edited; measurement_date_unknown',source_field=key)
    for key in ('base_bbl','mappluto_bbl','bin'):
        v=identifier(row.get(key))
        out[key]=evidence(v or None,SOURCE,date,source_field=key)
    return out

def anchor_identity(bin_id: str, address: str) -> tuple[str,str]:
    # Address resemblance alone cannot relabel an unrelated BIN as the school.
    return ANCHORS.get(bin_id,('',address))

def fetch_nyc_building_footprints() -> list[dict[str,Any]]:
    b=CORRIDOR_BBOX
    polygon=f"POLYGON(({b['west']} {b['south']},{b['east']} {b['south']},{b['east']} {b['north']},{b['west']} {b['north']},{b['west']} {b['south']}))"
    rows=socrata_query(DATASET,{'$where':f"intersects(the_geom, '{polygon}')",'$limit':'5000'},'77_80_intersecting_footprints')
    if not rows: raise RuntimeError('Required NYC footprint query unavailable or empty; no synthetic fallback.')
    anchors=socrata_query(DATASET,{'$where':"bin in ('4029892','4029915','4029968')",'$limit':'100'},'anchor_identity')
    if set(ANCHORS)-{identifier(r.get('bin')) for r in anchors}: raise RuntimeError('Anchor BIN query incomplete.')
    bbls=sorted({identifier(r.get('mappluto_bbl') or r.get('base_bbl')) for r in anchors}-{''})
    lots=socrata_query(DATASET,{'$where':"mappluto_bbl in ("+','.join("'"+b+"'" for b in bbls)+")",'$limit':'5000'},'complete_anchor_lots')
    if not lots: raise RuntimeError('Anchor-lot expansion unavailable; cannot claim complete lot member coverage.')
    # Individual features, including building parts with the same BIN, remain intact.
    unique={str(r.get('doitt_id') or json.dumps(r['the_geom'],sort_keys=True)):r for r in rows+anchors+lots}
    return list(unique.values())

def load_local_mappluto() -> tuple[list[dict[str,Any]],dict[str,Any]]:
    archive=find_archive_root()
    path=archive/'building_photo_collector/cache/mappluto_wider.json' if archive else None
    if path and path.is_file(): return json.loads(path.read_text()),local_source(path)
    return [],{'source':None,'date':None,'confidence':'unknown'}

def load_osm_tags() -> dict[str,dict[str,str]]:
    path=DATA_REF/'gis/osm_78th_79th_37th_ave_footprints.osm'
    out={}
    if path.exists():
        for way in ET.parse(path).getroot().findall('way'):
            tags={t.attrib['k']:t.attrib['v'] for t in way.findall('tag')}
            bn=identifier(tags.get('nycdoitt:bin'))
            if bn: out[bn]=tags
    return out

def match_mappluto(row, lots):
    # No nearest-centroid lot assignment. Base BBL and MapPLUTO BBL may differ.
    bbl=identifier(row.get('mappluto_bbl'))
    if not bbl: bbl=identifier(row.get('base_bbl'))
    hits=[r for r in lots if identifier(r.get('bbl'))==bbl]
    return hits[0] if len(hits)==1 else {}

def storefront_match(rec: dict[str,Any], building: dict[str,Any]) -> dict[str,Any] | None:
    """BIN, or BBL+street+actual polygon proximity, or exact address+edge proximity.

    Conflicting BIN/BBL/address rejects a join. Shared-lot ambiguity is handled
    globally by assign_storefronts, never by assigning to every lot member.
    """
    rb,bb=identifier(rec.get('bin')),identifier(building.get('bin'))
    rl,bl=identifier(rec.get('bbl')),identifier(building.get('bbl'))
    rh,rs=address_parts(rec.get('address','')); bh,bs=address_parts(building.get('address',''))
    if rb and rb!=bb: return None
    if rl and bl and rl!=bl: return None
    streets=building.get('frontage_streets') or ([bs] if bs else [])
    if rs and streets and rs not in streets: return None
    lat,lon=number(rec.get('lat')),number(rec.get('lon'))
    dist=point_geometry_distance_m(lat,lon,building['geometry']) if lat is not None and lon is not None else None
    if rb and rb==bb: method='BIN'+('+normalized_street' if rs else '')
    elif rl and rl==bl and rs and rs in streets and dist is not None and dist<=3: method='BBL+normalized_street+polygon_edge_3m'
    elif rh and rh==bh and rs and rs in streets and dist is not None and dist<=3: method='exact_normalized_address+polygon_edge_3m'
    else: return None
    return {'method':method,'edge_distance_m':dist,'confidence':'source_identity_matched','point_tolerance_m':3 if '3m' in method else None,'source_point_status':'unknown' if dist is None else 'outside_footprint_tolerance' if dist>3 else 'within_or_near_footprint','location_note':'A BIN match establishes a source identity candidate; it does not validate a facade bay or resolve a conflicting geocode.'}

def assign_storefronts(records, buildings):
    for b in buildings: b['retail_records']=[]; b['civic_program_records']=[]
    unresolved=[]
    for rec in records:
        candidates=[(b,storefront_match(rec,b)) for b in buildings]
        candidates=[(b,m) for b,m in candidates if m]
        # If same BIN spans multiple geometry features, retain the association at
        # identity level without asserting which facade bay hosts the tenant.
        identities={(b['bin'] or b['id']) for b,m in candidates}
        if len(identities)!=1:
            unresolved.append({**rec,'match_status':'ambiguous' if candidates else 'unmatched','candidate_ids':[b['id'] for b,m in candidates]}); continue
        field='civic_program_records' if rec['record_kind']=='civic_program' else 'retail_records'
        for b,m in candidates: b[field].append({**rec,'match':m,'facade_bay':None,'tenant_valid_on_reference_date':None})
    return unresolved

def fetch_storefront_inventory():
    path=DATA_REF/'gis/verified_storefront_catalog_78th_79th.json'
    local=json.loads(path.read_text()).get('records',[]) if path.exists() else []
    prov=local_source(path) if path.exists() else {}
    records=[]
    for i,r in enumerate(local):
        civic=r.get('cat') in ('facility','education','school') or 'FacDB' in r.get('src','')
        records.append({'id':f'local_{i}','name':r.get('name'),'category':r.get('cat'),'address':r.get('addr',''),'bin':r.get('bin'),'bbl':r.get('bbl'),'lat':r.get('lat'),'lon':r.get('lon'),'record_kind':'civic_program' if civic else 'retail_candidate','source':r.get('src'),'date':None,'confidence':'cached_source_reported','provenance':prov,'tenant_date_status':'unknown'})
    b=CORRIDOR_BBOX
    where=f"latitude >= {b['south']} AND latitude <= {b['north']} AND longitude >= {b['west']} AND longitude <= {b['east']}"
    for ds in ('43nn-pn8j','w7w3-xahh'):
        rows=socrata_query(ds,{'$where':where,'$limit':'5000'},'77_80_tenant_inventory')
        seen=set()
        for r in rows:
            name=r.get('dba') or r.get('business_name_2') or r.get('business_name')
            addr=' '.join([str(r.get('building') or r.get('address_building') or ''),r.get('street') or r.get('address_street_name') or '']).strip()
            key=(name,addr,identifier(r.get('bin')),identifier(r.get('bbl')))
            if not name or key in seen: continue
            seen.add(key)
            records.append({'id':ds+'_'+str(len(records)),'name':name,'category':r.get('cuisine_description') or r.get('industry'),'address':addr,'bin':identifier(r.get('bin')),'bbl':identifier(r.get('bbl')),'lat':number(r.get('latitude')),'lon':number(r.get('longitude')),'record_kind':'retail_candidate','source':'https://data.cityofnewyork.us/resource/'+ds+'.json','date':None,'confidence':'source_reported','source_record_date':r.get('inspection_date') or r.get('license_creation_date'),'tenant_date_status':'not_verified_for_reference_date'})
    return records

def run_extraction():
    ensure_dirs()
    metadata=fetch_json_cached('schema_5zhs_2jue','https://data.cityofnewyork.us/api/views/5zhs-2jue.json')
    if not isinstance(metadata,dict): raise RuntimeError('Required live schema unavailable.')
    schema=audit_schema(metadata)
    (OUT_DIR/'building_schema_audit.json').write_text(json.dumps(schema,indent=2)+'\n')
    rows=fetch_nyc_building_footprints(); lots,lot_source=load_local_mappluto(); osm=load_osm_tags()
    buildings=[]
    for row in rows:
        geom=row['the_geom']; parts=polygon_parts(geom)
        if not parts: raise ValueError('Missing footprint geometry')
        bn=identifier(row.get('bin')); lot=match_mappluto(row,lots); tags=osm.get(bn,{})
        osm_addr=' '.join(filter(None,[tags.get('addr:housenumber'),tags.get('addr:street')]))
        addr=lot.get('address') or osm_addr or ''
        name,addr=anchor_identity(bn,addr)
        fields=normalize_building_fields(row)
        roof=fields['height_roof']['value']; elev=fields['ground_elevation']['value']
        projected=[[[list(to_world_m(*p)) for p in ring] for ring in poly] for poly in parts]
        # Area subtracts holes; all parts are retained. Extents are not facade-bay dimensions.
        areas=[]; centroid=[]
        for poly in parts:
            area,clat,clon=polygon_area_and_centroid_wgs84(poly[0]); areas.append(area-sum(polygon_area_and_centroid_wgs84(h)[0] for h in poly[1:])); centroid.append((area,clat,clon))
        weight=sum(c[0] for c in centroid)
        clat=sum(a*lat for a,lat,lon in centroid)/weight; clon=sum(a*lon for a,lat,lon in centroid)/weight
        pts=[p for poly in projected for ring in poly for p in ring]
        ident=bn+'_'+identifier(row.get('doitt_id'))
        bbl=identifier(row.get('mappluto_bbl') or row.get('base_bbl'))
        buildings.append({'schema_version':2,'id':ident,'display_name':name or tags.get('name') or addr or ('BIN '+bn),
            'frontage_streets': ['37 AVE','80 ST'] if bn=='4029968' else ['37 AVE','78 ST','79 ST'] if bn=='4029915' else ['37 AVE','77 ST','78 ST'] if bn=='4029892' else ([address_parts(addr)[1]] if addr else []),
            'frontage_street_evidence': {'source':'https://s-media.nyc.gov/agencies/lpc/lp/1831.pdf', 'date':'1993 designation; frontage identity only, current bays unverified'} if bn in ANCHORS else None,
            'address':addr,'bin':bn,'bbl':bbl,'geometry':geom,'metric_geometry':projected,
            'geoposition':{'centroid_lat':clat,'centroid_lon':clon,'ground_elevation_ft':elev,'ground_elevation_m':None if elev is None else elev*0.3048,'roof_height_ft':roof,'roof_height_m':None if roof is None else roof*0.3048,'floor_count':number(lot.get('numfloors'),True),'year_built':fields['construction_year']['value'], 'vertical_datum':'NAVD88 typical for modern source methods; record-specific datum unconfirmed'},
            'field_evidence':{**fields,'geometry':evidence(geom,SOURCE,row.get('last_edited_date'),source_geometry_method=row.get('geom_source')), 'address':evidence(addr or None,'verified anchor identity' if bn in ANCHORS else lot_source.get('source') if lot else str(DATA_REF/'gis/osm_78th_79th_37th_ave_footprints.osm'),None,'source_reported'), 'floor_count':evidence(number(lot.get('numfloors'),True),lot_source.get('source'),None,scope='tax_lot; individual building unconfirmed'),'lot_area_sqft':evidence(number(lot.get('lotarea'),True),lot_source.get('source'),None)},
            'feature_status':{'feature_code':row.get('feature_code'),'geometry_method':row.get('geom_source'),'last_status_type':row.get('last_status_type'),'limitations':'Placeholder and manual geometries, if present, require research; source polygons are not survey evidence.'},
            'physical_geometry':{'footprint_area_m2':sum(areas),'along_avenue_extent_m':max(p[0] for p in pts)-min(p[0] for p in pts),'cross_street_extent_m':max(p[1] for p in pts)-min(p[1] for p in pts),'roof_height_m':None if roof is None else roof*0.3048,'door_dimensions_m':None,'facade_bays':None,'camera_scale':None},
            'identity_notes':{'base_bbl':identifier(row.get('base_bbl')),'mappluto_bbl':identifier(row.get('mappluto_bbl')),'lot_join':'exact_BBL' if lot else 'unmatched','lot_source':lot_source,'address_is_lot_primary':bool(lot) and bn not in ANCHORS},
            'rendering':{'status':'pending_scope_2','compression':None,'style_anchor_use':'pixel craft and lighting only; not architectural geometry'}})
    records=fetch_storefront_inventory(); unresolved=assign_storefronts(records,buildings)
    for b in buildings: (BUILDINGS_DIR/(b['id']+'.json')).write_text(json.dumps(b,indent=2)+'\n')
    coverage={}
    for bn,(name,addr) in ANCHORS.items():
        anchor=next(b for b in buildings if b['bin']==bn)
        members=[b for b in buildings if b['bbl']==anchor['bbl']]
        coverage[bn]={'name':name,'bbl':anchor['bbl'],'lot_member_ids':[b['id'] for b in members],'complete_source_lot_query':True,'architectural_completeness':'unverified; footprints do not resolve facade bays, additions by construction phase, or every entrance'}
    index={'schema_version':2,'corridor':'37th Avenue, 77th–80th Street','bounding_box_wgs84':CORRIDOR_BBOX,'coordinate_frame':frame_contract(),'building_count':len(buildings),'anchor_lot_coverage':coverage,'reference_date':None,'buildings':[{'id':b['id'],'display_name':b['display_name'],'address':b['address'],'bin':b['bin'],'bbl':b['bbl'],'dossier_file':'buildings/'+b['id']+'.json','art_brief_file':'buildings/'+b['id']+'_art_brief.md'} for b in buildings]}
    (OUT_DIR/'corridor_index.json').write_text(json.dumps(index,indent=2)+'\n')
    (OUT_DIR/'storefront_inventory.json').write_text(json.dumps({'records':records,'unresolved':unresolved,'reference_date':None,'policy':'Records are candidates, not verified present-day tenants or permission to erase signs. Civic programs are separate from retail. Absence of a match is not proof of vacancy.'},indent=2)+'\n')
    (OUT_DIR/'metric_world.json').write_text(json.dumps({'schema_version':1,'coordinate_frame':frame_contract(),'buildings':[{'id':b['id'],'bin':b['bin'],'bbl':b['bbl'],'polygons_m':b['metric_geometry'],'roof_height_m':b['physical_geometry']['roof_height_m'],'ground_elevation_m':b['geoposition']['ground_elevation_m'],'vertical_datum':b['geoposition']['vertical_datum']} for b in buildings],'camera_transform':None},indent=2)+'\n')
    print(f'[Stage 1] {len(buildings)} full footprint features, {len(records)} identity candidates, {len(unresolved)} unresolved; no pixel geometry.')
    return index

if __name__=='__main__': run_extraction()
