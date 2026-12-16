"""ChatGPT: repeatable native visual-goal evidence pipeline with strict artifact checks.
Graphics checks run serially so telemetry isn't measured against another game instance.
"""
import argparse, hashlib, json, shutil, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
GODOT='/Applications/Godot.app/Contents/MacOS/Godot'
parser=argparse.ArgumentParser();parser.add_argument('--out',required=True);parser.add_argument('--resume-from',choices=['extended','motion']);args=parser.parse_args()
OUT=Path(args.out).resolve();OUT.mkdir(parents=True,exist_ok=True)
INPUTS=['scripts/build_ghibli_foliage_textures.py','assets/props_textures/po_window_glass_sky.png','assets/props_textures/po_window_glass_tree.png','assets/props_textures/po_window_glass_warm.png','scripts/build_post_office_ghibli.py','scripts/post_office_botanical_mesh.py','assets/props_textures/po_living_botanical_palette.png','scripts/build_lina_siete_audio.py','scripts/build_ghibli_characters_stage2.py','scripts/student_craft_forms.py','game/scripts/lina_siete_game.gd','game/assets/cuny_law_student.glb','game/assets/hero_neighbor_post_office.glb','game/assets/landmark_jh_post_office.glb']
PROBES=['scripts/audit_lina_siete_adversarial.gd','scripts/review_post_office_walk.gd','scripts/review_post_office_lobby_gate.gd','scripts/review_visual_goal_checkpoint.gd','scripts/review_sprint2_checkpoint.gd','scripts/record_post_office_walk.gd','scripts/record_post_office_walk_video.py','scripts/review_walk_video.swift']
def probe_hashes():return {p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in PROBES}
frozen_probes=probe_hashes()
if args.resume_from:
 assert json.loads((OUT/'VERIFICATION_TOOLS.json').read_text())==frozen_probes,'Cannot resume: verification tools changed'
else:(OUT/'VERIFICATION_TOOLS.json').write_text(json.dumps(frozen_probes,indent=2))
def hashes():return {p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in INPUTS}
frozen=hashes()
if args.resume_from:
 previous=json.loads((OUT/'FINAL_INPUTS.json').read_text());assert previous==frozen,'Cannot resume: production inputs changed'
else:(OUT/'FINAL_INPUTS.json').write_text(json.dumps(frozen,indent=2))
summary={}
def run(name,command):
 print('START',name,flush=True)
 with (OUT/(name+'.log')).open('w') as log:subprocess.run(command,cwd=ROOT,stdout=log,stderr=subprocess.STDOUT,check=True,timeout=600)
 print('FINISHED',name,flush=True)
def native(label,script,folder):
 destination=OUT/folder
 if (args.resume_from=='extended' and label in ['benchmark_final','adversarial_final','fence_final']) or (args.resume_from=='motion' and label in ['benchmark_final','adversarial_final','extended_final','lobby_final']):
  print('REUSING VERIFIED UNCHANGED INPUTS',label,flush=True);return destination
 run(label,[GODOT,'--path',str(ROOT/'game'),'--resolution','1280x760','--fixed-fps','30','-s',str(ROOT/'scripts'/script),'--','--out='+str(destination)])
 return destination
bench=native('benchmark_final','review_visual_goal_checkpoint.gd','verified_benchmark')
standard=json.loads((bench/'lina_siete_godot_qa_audit.json').read_text());assert standard['all_passed'];summary['standard_checks']=len(standard['checks'])
audit=native('adversarial_final','audit_lina_siete_adversarial.gd','final_live')
a=json.loads((audit/'adversarial_audit.json').read_text());assert a['all_passed'];summary['adversarial_all_passed']=True
fence=native('fence_final','review_post_office_walk.gd','fence_walk')
positions=json.loads((fence/'positions.json').read_text());summary['fence_stop_z']=positions[-1]['student_m'][2];assert 14.6<=summary['fence_stop_z']<=14.8
extended=native('extended_final','review_sprint2_checkpoint.gd','extended')
sweeps=json.loads((extended/'checkpoint_audit.json').read_text())['sun_sweeps'];summary['solar_max_steps']=[row['max_15min_degrees'] for row in sweeps];assert max(summary['solar_max_steps'])<3.5
lobby=native('lobby_final','review_post_office_lobby_gate.gd','lobby')
l=json.loads((lobby/'lobby_gate.json').read_text());assert l['all_passed'];summary['lobby_checks']=len(l['checks'])
run('video_record',['python3',str(ROOT/'scripts/record_post_office_walk_video.py')])
for name in ['lina_siete_post_office_sidewalk_walk.mp4','lina_siete_post_office_walk_storyboard.jpg','stage2_student_turnaround.jpg']:
 shutil.copy2(ROOT/'prototypes'/name,OUT/name)
run('video_decode',['swift','-module-cache-path','/tmp/lina_siete-review-swift',str(ROOT/'scripts/review_walk_video.swift'),str(OUT/'lina_siete_post_office_sidewalk_walk.mp4'),str(OUT/'walk_decoded')])
video=json.loads((OUT/'walk_decoded/video_audit.json').read_text());assert video['decoded_frames']>=240;summary['decoded_frames']=video['decoded_frames'];summary['retained_samples']=len(video['samples'])
assert hashes()==frozen,'Source or asset changed during evidence run'
assert probe_hashes()==frozen_probes,'Verification tools changed during evidence run'
summary['inputs_unchanged']=True
(OUT/'VERIFICATION_SUMMARY.json').write_text(json.dumps(summary,indent=2))
print('VERIFIED',json.dumps(summary),flush=True)
subprocess.run(['python3',str(ROOT/'sync_status.py')],cwd=ROOT,check=True)
