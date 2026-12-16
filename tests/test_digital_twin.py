"""Source identity, explicit unknowns, geometry and preservation regressions."""
import json
import math
from pathlib import Path
import sys
import unittest
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts/digital_twin'))
import common as c
import extract_corridor_dossiers as ex
import map_street_props_to_world as mp

def geom(points):
    return {'type':'Polygon','coordinates':[[[lon,lat] for lat,lon in points]]}

class TestSourceMetricRepairs(unittest.TestCase):
    def test_live_schema_mapping_and_all_columns(self):
        report=json.loads((c.OUT_DIR/'building_schema_audit.json').read_text())
        self.assertTrue(ex.REQUIRED_FIELDS <= set(report['all_columns']))
        self.assertEqual(report['field_mapping']['year_built'],'construction_year')
        row={'ground_elevation':'65','height_roof':'76.12','construction_year':'1930','base_bbl':'4012870001','mappluto_bbl':'4012870001'}
        v=ex.normalize_building_fields(row)
        self.assertEqual(v['ground_elevation']['value'],65)
        self.assertAlmostEqual(v['height_roof']['value'],76.12)
        self.assertEqual(v['construction_year']['value'],1930)
        for field in v.values(): self.assertTrue({'source','date','confidence'}<=field.keys())

    def test_schema_drift_stops_instead_of_inventing(self):
        with self.assertRaisesRegex(ValueError,'required fields'): ex.audit_schema({'columns':[{'fieldName':'groundelev'}]})

    def test_missing_data_and_legacy_fields_do_not_become_facts(self):
        values=ex.normalize_building_fields({'groundelev':'52','heightroof':'24','cnstrct_yr':'1930'})
        for k in ('ground_elevation','height_roof','construction_year'):
            self.assertIsNone(values[k]['value']); self.assertEqual(values[k]['confidence'],'unknown')
        self.assertIsNone(ex.normalize_building_fields({'height_roof':'0'})['height_roof']['value'])
        self.assertIsNone(c.number('nan'))

    def test_wrong_bin_school_override_rejected(self):
        self.assertEqual(ex.anchor_identity('4029936','77-02 37 AVENUE'),('', '77-02 37 AVENUE'))
        self.assertIn('P.S. 69',ex.anchor_identity('4029892','unknown')[0])

    def test_exact_bbl_match_and_no_nearest_lot(self):
        lots=[{'bbl':'4012900001','latitude':c.ORIGIN_LAT,'longitude':c.ORIGIN_LON}]
        self.assertEqual(ex.match_mappluto({'mappluto_bbl':'4012900001'},lots),lots[0])
        self.assertEqual(ex.match_mappluto({'base_bbl':'4012900999'},lots),{})

    def test_street_identity_normalization(self):
        self.assertEqual(c.address_parts('79-02 37th Avenue'),('79-02','37 AVE'))
        self.assertEqual(c.address_parts('37-06 77 Street'),('37-06','77 ST'))
        self.assertNotEqual(c.address_parts('37-06 77 Street'),c.address_parts('37-06 80 Street'))

    def building(self):
        lat,lon=c.ORIGIN_LAT,c.ORIGIN_LON
        return {'id':'rm','bin':'4029968','bbl':'4012900001','address':'37-06 80 STREET','frontage_streets':['37 AVE','80 ST'],'geometry':geom([(lat,lon),(lat,lon+.0002),(lat-.0002,lon+.0002),(lat-.0002,lon),(lat,lon)])}

    def test_wrong_street_join_rejected_even_nearby(self):
        b=self.building()
        rec={'address':'37-06 77 Street','bin':b['bin'],'bbl':b['bbl'],'lat':c.ORIGIN_LAT,'lon':c.ORIGIN_LON}
        self.assertIsNone(ex.storefront_match(rec,b))
        rec['address']='37-06 80 Street'; self.assertIsNotNone(ex.storefront_match(rec,b))

    def test_polygon_edge_and_shared_lot_ambiguity(self):
        b=self.building()
        rec={'id':'tenant','name':'tenant','address':'79-02 37 Ave','bbl':b['bbl'],'lat':c.ORIGIN_LAT,'lon':c.ORIGIN_LON+.0001,'record_kind':'retail_candidate'}
        self.assertIsNotNone(ex.storefront_match(rec,b))
        rec['lat']+=.0001; self.assertIsNone(ex.storefront_match(rec,b))
        rec['lat']=c.ORIGIN_LAT
        b2={**b,'id':'rm2','bin':'9999999'}
        self.assertEqual(len(ex.assign_storefronts([rec],[b,b2])),1)
        self.assertEqual(b['retail_records'],[])

    def test_civic_programs_are_not_storefronts(self):
        b=self.building(); rec={'address':'37-06 80 STREET','bin':b['bin'],'record_kind':'civic_program'}
        self.assertEqual(ex.assign_storefronts([rec],[b]),[])
        self.assertEqual(len(b['civic_program_records']),1); self.assertEqual(b['retail_records'],[])

    def test_edge_distance_not_vertex_distance(self):
        lat,lon=c.ORIGIN_LAT,c.ORIGIN_LON
        a=[(lat,lon),(lat,lon+.001),(lat-.0001,lon+.001),(lat-.0001,lon)]
        b=[(lat-.00012,lon+.0004),(lat-.00012,lon+.0005),(lat-.0002,lon+.0005),(lat-.0002,lon+.0004)]
        self.assertLess(c.min_polygon_distance_m(a,b),2.3)
        self.assertGreater(min(c.haversine_m(*x,*y) for x in a for y in b),30)

    def test_projection_uniform_without_screen_breaks(self):
        lat=c.ORIGIN_LAT
        points=[c.to_world_m(lat,c.ORIGIN_LON+i*.0001) for i in range(32)]
        steps=[math.dist(a,b) for a,b in zip(points,points[1:])]
        self.assertLess(max(steps)-min(steps),1e-7)
        for ll in ((40.74936,-73.88816),(40.7494656,-73.8871001)):
            self.assertAlmostEqual(math.hypot(*c.to_world_m(*ll)),math.hypot(*c.tangent_m(*ll)),places=7)

    def test_all_source_props_keep_exact_gps_and_zero_displacement(self):
        sf=json.loads((c.OUT_DIR/'street_furniture.json').read_text())
        out=mp.build_prop_manifest(sf)
        source={r['id']:r for bucket in ('street_trees','fire_hydrants','bus_stops_and_shelters','dot_parking_signs','osm_sidewalk_fixtures') for r in sf[bucket]}
        self.assertEqual(len(source),len(out['props'])+len(out['unlocated_records']))
        for p in out['props']:
            self.assertEqual(p['source_wgs84'],{k:source[p['id']][k] for k in ('lat','lon')})
            self.assertEqual(p['placement_adjustment_m'],[0,0])
            self.assertEqual((p['position_m']['along_avenue'],p['position_m']['cross_south']),c.to_world_m(p['lat'],p['lon']))
            self.assertIsNone(p['screen_position_px'])

    def test_height_canopy_unknown_not_dbh_caps(self):
        sf=json.loads((c.OUT_DIR/'street_furniture.json').read_text())
        for t in sf['street_trees']:
            self.assertIsNone(t['height_m']['value']); self.assertIsNone(t['canopy_diameter_m']['value'])
            self.assertNotIn('size_tier',t)

    def test_active_dossiers_have_no_height_compression(self):
        idx=json.loads((c.OUT_DIR/'corridor_index.json').read_text())
        self.assertEqual(idx['corridor'],'37th Avenue, 77th–80th Street')
        for ent in idx['buildings']:
            d=json.loads((c.OUT_DIR/ent['dossier_file']).read_text())
            self.assertNotIn('rpg_25d_translation',d)
            self.assertIsNone(d['physical_geometry']['camera_scale'])
            self.assertEqual(d['field_evidence']['height_roof']['value'],d['geoposition']['roof_height_ft'])
            for p in d['retail_records']: self.assertIsNone(p['tenant_valid_on_reference_date'])

    def test_roads_share_frame_and_preserve_source_nodes(self):
        world=json.loads((c.OUT_DIR/'metric_world.json').read_text())
        self.assertEqual(len(world['street_centerlines']),5)
        for road in world['street_centerlines']:
            self.assertEqual(len(road['wgs84_lat_lon']),len(road['polyline_m']))
            for ll,xy in zip(road['wgs84_lat_lon'],road['polyline_m']):
                self.assertEqual(list(c.to_world_m(*ll)),xy)
            self.assertIsNone(road['curb_geometry']); self.assertIsNone(road['width_m'])

    def test_bin_match_reports_geocode_conflict(self):
        b=self.building()
        rec={'bin':b['bin'],'address':'79-06 37 AVENUE','lat':40.751,'lon':-73.887}
        match=ex.storefront_match(rec,b)
        self.assertEqual(match['source_point_status'],'outside_footprint_tolerance')

    def test_door_diagnostic_is_arithmetic_not_world_geometry(self):
        m=json.loads((ROOT/'studio_data/world_metrics.json').read_text())
        for actual,ratio in zip(m['architecture']['door_height_px_range'],m['architecture']['door_to_hero_ratio_range']): self.assertAlmostEqual(actual,m['hero_actor']['displayed_height_px']*ratio)
        self.assertIsNone(m['metric_world']['actor_height_m']); self.assertIsNone(m['metric_world']['camera_transform'])

if __name__=='__main__': unittest.main()
