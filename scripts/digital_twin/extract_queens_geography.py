#!/usr/bin/env python3
"""Elevation evidence summary. Building base minima do not determine street grade."""
from __future__ import annotations
import json
from common import OUT_DIR

def build_geography_dossier():
    index=json.loads((OUT_DIR/'corridor_index.json').read_text())
    buildings=[json.loads((OUT_DIR/b['dossier_file']).read_text()) for b in index['buildings']]
    rows=[{'id':b['id'],'bin':b['bin'],'ground_elevation_ft':b['geoposition']['ground_elevation_ft'],'evidence':b['field_evidence']['ground_elevation']} for b in buildings]
    values=[r['ground_elevation_ft'] for r in rows if r['ground_elevation_ft'] is not None]
    return {'schema_version':2,'corridor':'37th Avenue, 77th–80th Street','building_base_elevations':rows,'known_count':len(values),'unknown_count':len(rows)-len(values),'range_ft':[min(values),max(values)] if values else None,'street_grade':{'value':None,'source':None,'date':None,'confidence':'unknown','note':'Footprint ground_elevation is the lowest building ground level, not sidewalk samples. Do not infer flatness, curb heights or camera ground bands from this range.'},'vertical_datum':'Modern NYC sources generally NAVD88; record-specific method/date must be reconciled before combining with surveyed or USGS values.','legacy_epqs':'Previous named query points were not validated entrances/centroids. Retained only in scope1_legacy; not reused as named-place measurements.','geology_and_lore_status':'Legacy unsourced interpretation retired from active geometry; separate research needed.'}

def main():
    data=build_geography_dossier()
    (OUT_DIR/'queens_geography.json').write_text(json.dumps(data,indent=2)+'\n')
    (OUT_DIR/'QUEENS_GEOGRAPHY.md').write_text('# Queens elevation evidence — Scope 1\n\n'+f"Known building-base elevations: {data['known_count']}; unknown: {data['unknown_count']}; source range: {data['range_ft']} ft.\n\n"+data['street_grade']['note']+'\n\n'+data['vertical_datum']+'\n\n'+data['legacy_epqs']+'\n')
    print(f"[Geography] {data['known_count']} source base elevations; street grade unknown.")
    return data

if __name__=='__main__': main()
