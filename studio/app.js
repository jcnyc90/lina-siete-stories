'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages={home:['Command station','▤'],art:['Art room','◩'],lab:['Case lab','▦'],proof:['Evidence vault','▣']};
let roadmap=[],stages=[],desc=[];
const artsets={
  'Detailed pixel': ['pixel-ref','pixel-live','Pixel-art target','Style 2 · captured game frame','7.0','The street read well. The director wanted more character detail and a stronger Post Office silhouette.'],
  'Painted street':['street','paint-live','Post Office concept','Main studio · captured game frame','—','The main build has a recognizable façade and warm street lighting. Director approval of the full look is pending.'],
  'Cartoon 3D':['toon-ref','toon-live','Cartoon target','Style 3 · captured game frame','4.7','The avatar likeness scored 1.1/10 in the director’s review.'],
  'Low-poly 3D':['low-ref','low-live','Low-poly target','Style 4 · captured game frame','3.5','This trial used an earlier avatar. Its score reflects that version.']
};
let state, report, art='Detailed pixel', cleanup, timer, busy=false;
const active=()=>stages.findIndex((_,i)=>!state.gates[i])<0?stages.length:stages.findIndex((_,i)=>!state.gates[i]);
const page=()=>Object.keys(pages).includes(location.hash.slice(1))?location.hash.slice(1):'home';
const badge=(s,type='')=>'<span class="tag '+type+'">'+esc(s)+'</span>';
const button=(s,what,klass='btn')=>'<button type="button" class="'+klass+'" data-act="'+what+'">'+s+'</button>';
const doc=(text,url)=>'<a href="'+url+'" target="_blank" rel="noopener">'+text+' <span aria-hidden="true">↗</span></a>';
function notify(text){const t=$('#toast');clearTimeout(timer);t.hidden=false;t.textContent=text;timer=setTimeout(()=>t.hidden=true,4200)}
function title(k,name,desc=''){return '<header class="top"><div><div class="eyeline">'+k+'</div><h1>'+name+'</h1>'+(desc?'<p class="sub">'+desc+'</p>':'')+'</div></header>'}
function go(where){if(page()===where){render();return}location.hash=where}
function route(){
  const cur=active();
  return '<section class="panel"><div class="spread"><h2>Eight-slice production route</h2>'+badge(cur+' of 8 slices approved','ok')+'</div><ol class="route">'+stages.map((s,i)=>{
    const done=i<cur,now=i===cur;
    return '<li class="'+(done?'done':now?'now':'next')+'"><button class="station" data-act="stage-'+i+'" aria-label="'+s+', '+(done?'complete':now?'current':'upcoming')+'"><span class="dot">'+(done?'✓':i===7?'⚑':i+1)+'</span><strong>'+s+'</strong><small>'+(done?'COMPLETE':now?'YOU ARE HERE':'UPCOMING')+'</small></button></li>'
  }).join('')+'</ol></section>'
}
function home(){
 const cur=active(),total=report.checks.standard+report.checks.adversarial;
 return title('Studio overview','Command station')+
 '<section class="hero"><div class="heroText"><div class="cap">Game destination · Godot 4</div><h2>A seamless 2.5D Queens</h2><p>Investigate neighborhood cases as Jusselia Molina, a CUNY Law student, with Spencer, her small light-brown poodle. Begin on one Jackson Heights block.</p></div><div class="heroArt pivotArt" role="img" aria-label="Pixel-art intersection concept"><span class="stamp">Pixel-art street target</span></div></section>'+
 route()+'<div class="grid"><section class="card"><div class="cap">'+(cur===8?'Terminal milestone':'Current slice · '+String(cur+1).padStart(2,'0'))+'</div><h2>'+(cur===8?'Eight slices reviewed':stages[cur])+'</h2><p>'+(cur===8?'The eight-slice roadmap is complete. Choose the next case through a fresh director decision.':desc[cur])+'</p><div class="actions">'+button(cur===8?'Read decision →':'Open '+stages[cur].toLowerCase()+' →','stage-'+Math.min(cur,7),'btn primary')+button('Try the fixed camera','art','smalllink')+'</div></section>'+
 '<section class="card"><div class="spread"><div class="cap">Recovery check</div>'+badge('Verified','ok')+'</div><div class="metricarea"><div class="ring" aria-label="'+total+' passing checks">'+total+'</div><div><strong>Godot checks passed</strong><p>'+report.checks.standard+' standard · '+report.checks.adversarial+' adversarial<br>'+report.verified_files+' restored files</p></div></div>'+button('Inspect recovery evidence →','proof','smalllink')+'</section></div>'+
 '<section class="panel"><div class="spread"><h2>Art review</h2>'+button('Open art room →','art','smalllink')+'</div><div class="strip">'+[['Pixel prototype','pixel-live','7.0'],['Cartoon 3D','toon-live','4.7'],['Low-poly 3D','low-live','3.5']].map(([n,img,score])=>'<button class="thumb" data-act="artset-'+n+'"><img src="/assets/'+img+'.jpg" alt="'+n+' prototype capture"><span>'+n+' <b>'+score+'/10</b></span></button>').join('')+'</div><div class="quiet" style="margin-top:8px">Historical scores · the oblique 2.5D direction is locked</div></section><details class="horizon"><summary>World boundary · later slices</summary><p>Jackson Heights, East Elmhurst and Corona connect on one plane, extending three to four blocks south, southwest and southeast of Roosevelt Avenue. District expansion opens in Slice 7.</p></details>'
}
function artPage(){
 const [ref,live,rc,lc,score,note]=artsets[art];
 return title('Visual development','Art room','Review Jusselia, Spencer and the street from the chosen oblique angle. The Godot slice requires its own moving proof.')+
 '<section class="panel compact"><div class="spread"><h2>Oblique Post Office study</h2>'+badge('Playable study','ok')+'</div><div class="framing"><span class="quiet">Same sprites and route · two camera distances</span><div class="pills"><button class="pill" data-framing="1" aria-pressed="true">Street view</button><button class="pill" data-framing="1.65" aria-pressed="false">Closer view</button></div></div><canvas id="walk" width="520" height="182" tabindex="0" aria-label="Playable fixed camera street. Use left and right arrows, or the walk buttons below."></canvas><div class="actions">'+button('← Walk','walk-left').replace('data-act="walk-left"','data-walk="left"')+button('Walk →','walk-right').replace('data-act="walk-right"','data-walk="right"')+'<button id="notice-button" class="btn primary" data-act="lab" disabled>Read the notice →</button><span id="talk-hint" class="quiet">Walk toward the blue mailbox</span></div><p class="scope">Hold a walk button, or focus the street and use the arrow keys. This browser study reuses prototype sprites and adds an illustrative roof and side wall. Spencer is a visual reference here. His party role begins in Slice 5.</p></section>'+
 '<section class="panel"><div class="spread"><div><div class="cap">Director notebook</div><h2>Framing review</h2></div>'+button(state.framing?'Edit observation':'Record observation','framing','btn')+'</div><p>'+(state.framing?esc(state.framing.view)+' · '+esc(state.framing.note):'Which distance makes the student, Spencer and the Post Office easiest to recognize?')+'</p></section>'+
 '<section class="panel"><div class="spread"><h2>Reference and capture</h2>'+badge(score==='—'?'Awaiting review':score+'/10 · director')+'</div><div class="pills">'+Object.keys(artsets).map(n=>'<button class="pill" data-compare="'+n+'" aria-pressed="'+(n===art)+'">'+n+'</button>').join('')+'</div><div class="pair"><figure><img src="/assets/'+ref+'.jpg" alt="'+rc+'"><figcaption>'+rc+'</figcaption></figure><figure><img src="/assets/'+live+'.jpg" alt="'+lc+'"><figcaption>'+lc+'</figcaption></figure></div><blockquote>'+note+'</blockquote></section><section class="panel"><details><summary>Character turnaround · student and Spencer</summary><figure><img src="/assets/character-ref.jpg" alt="Director character turnaround reference"><figcaption>Character concept reference</figcaption></figure></details>'+button('Open Slice 1 review →','stage-0','smalllink')+'</section>'
}
function lab(){
 const c=state.case;
 const pieces=[['notice','Clinic notice','Appointments with the fictional clinic are free.'],['receipt','Payment receipt','Alba paid $40 for “appointment help.”']];
 return title('Game design','Case lab','Archived design experiment for Slice 2. Play a fictional case and test how the witness responds. Progress saves after each choice.')+
 '<div class="grid"><section class="card"><div class="casevisual"><span class="stamp">Street concept</span></div><div class="cap">Case 01 · 37th Avenue</div><h2>The appointment fee</h2><p>Outside the Post Office, Alba folds a receipt into her pocket. “They said I needed to pay to get a clinic appointment. Can we check?”</p>'+
 (c.message?'<div class="scene" role="status">'+esc(c.message)+'</div>':'')+
 (!c.listened?button('Listen to Alba →','listen','btn primary'):c.resolved?badge('Resolved · Alba has a next step','ok'):
 c.clues.length<2?pieces.filter(([id])=>!c.clues.includes(id)).map(([id,name])=>button('Examine '+name.toLowerCase()+' →','collect-'+id,'btn choice')).join(''):
 '<h3>What do the documents support?</h3>'+button('Alba paid for help securing an appointment the clinic offers free.','claim-paid','btn choice')+button('The clinic itself charged Alba and knowingly misled her.','claim-guilty','btn choice'))+
 '</section><section class="card"><div class="cap">Player notebook</div><h2>Evidence board</h2><p>'+c.clues.length+' of 2 pieces collected</p><div class="caseboard">'+pieces.map(([id,name,line])=>'<div class="'+(c.clues.includes(id)?'found':'empty')+'"><strong>'+name+'</strong><br>'+(c.clues.includes(id)?line:'Undiscovered')+'</div>').join('')+'</div><div class="facts"><div class="fact"><span>Inference attempts</span><b>'+c.tries+'</b></div><div class="fact"><span>Case status</span><b>'+(c.resolved?'Resolved':c.listened?'Investigating':'New')+'</b></div></div><div class="actions">'+button('Restart case','reset','smalllink')+button('Back to street →','art','smalllink')+'</div></section></div>'
}
function proofs(){
 return title('Production records','Evidence vault','Test receipts, decisions and the recoverable local baseline.')+
 '<div class="grid"><section class="card"><div class="cap">Verified restore · main f52608e</div><h2>Runtime recovery</h2><div class="facts">'+[['Files verified',report.verified_files],['Standard smoke test','33 / 33'],['Adversarial checks','31 / 31'],['Earlier Git-only restore','22 / 33'],['Run mode','Headless']].map(([a,b])=>'<div class="fact"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div><p class="scope">The local archive covers the playable 3D runtime and its QA runners. Editable studio sources still live in the original projects.</p><div class="evidenceList">'+doc('Recovery manifest and digest','/docs/restore.json')+doc('Standard results','/docs/restore-standard.json')+doc('Adversarial results','/docs/restore-adversarial.json')+'</div></section>'+
 '<section class="card"><div class="cap">Continuity</div><h2>Independent copy</h2><p>'+ (state.backup?'Director’s recorded restore receipt: '+esc(state.backup):'The verified recovery bundle is on this Mac. A restore from independent storage is still open.')+'</p><div class="quiet">Bundle in the workspace’s archive folder<br>main-runtime-f52608e.zip</div><div class="actions">'+button('Record external restore','backup','btn')+'</div><hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><h3>Studio state</h3><p class="scope">Approvals, drafts, playtest notes and case progress are stored in state/studio-state.json.</p><a class="btn" href="/download/state" download>Export state ↓</a></section></div>'+
 '<div class="grid"><section class="card"><h2>Source records</h2><div class="evidenceList">'+doc('Studio audit and 2.5D handoff · PDF','/docs/2.5D-plan.pdf')+doc('Historical 3D audit · PDF','/docs/audit.pdf')+doc('Audit test receipts · ZIP','/docs/audit-receipts.zip')+doc('Phase 0 charter','/docs/charter.txt')+doc('Paper case verification','/docs/case-tests.txt')+doc('Art provenance','/docs/provenance.json')+'</div></section><section class="card"><h2>Decision history</h2><ul class="history">'+state.log.slice().reverse().map(e=>'<li>'+esc(e.text)+'<time>'+esc(new Date(e.at).toLocaleString())+'</time></li>').join('')+'<li>Director chose a seamless Godot 4 RPG drawn in fixed-angle 2.5D pixel art.<time>2 December 2026 · owner decision</time></li><li>3D runtime restored and tested.<time>2 December 2026 · engineer verification</time></li></ul></section></div>'
}
function render(){
 if(cleanup){cleanup();cleanup=null}
 const p=page();$('#nav').innerHTML=Object.entries(pages).map(([k,[label,icon]])=>'<button class="navitem '+(p===k?'active':'')+'" data-act="'+k+'" '+(p===k?'aria-current="page"':'')+'><span class="ico" aria-hidden="true">'+icon+'</span>'+label+'</button>').join('');
 $('#view').innerHTML=({home,art:artPage,lab,proof:proofs}[p])();if(p==='art')cleanup=window.mountWalk();
 window.webkit?.messageHandlers?.studioReady?.postMessage((active()===8?'Roadmap complete':'Slice '+(active()+1)+' of 8')+' · '+pages[p][0]);
}
const fields=Array.from({length:8},()=>[['proof','Godot build or capture · file or URL','text'],['test','What happened in the required test?','area'],['art','Director’s visual and gameplay verdict','area']]);
function show(html){const d=$('#dialog');$('#dialogbody').innerHTML=html+'<div id="form-error" class="error" role="alert"></div>';if(!d.open)d.showModal()}
function dh(name){return '<div class="spread"><div class="cap">Production route</div>'+button('Close','close','smalllink')+'</div><h2 style="margin-top:10px">'+name+'</h2>'}
function stage(i){
 const cur=active(),closed=i<cur;
 let html=dh('Slice '+(i+1)+' · '+roadmap[i].title)+'<p>'+desc[i]+'</p><details open><summary>What to keep and test</summary><p><b>Reuse.</b> '+esc(roadmap[i].keep)+'</p><p><b>Tools.</b> '+esc(roadmap[i].tools)+'</p><p><b>Pass when.</b> '+esc(roadmap[i].test)+'</p></details>';
 if(i>cur)html+='<div class="notice">Upcoming · finish '+stages[cur].toLowerCase()+' first.</div><h3>What this stage needs</h3><ul>'+fields[i].map(f=>'<li>'+esc(f[1])+'</li>').join('')+'</ul>';
 else if(closed)html+='<div class="facts">'+fields[i].map(([k,l])=>'<div class="fact"><span>'+esc(l)+'</span><b>'+esc(state.gates[i][k])+'</b></div>').join('')+'</div>'+button('Reopen this stage','reopen-'+i,'btn');
 else{
  const draft=state.drafts[i]||{};
  html+='<div class="notice">Record a tested Godot build and your verdict before opening the next slice.</div>';
  html+='<form id="gate-form" data-stage="'+i+'" class="form">'+fields[i].map(([k,l,type,def])=>{
    const v=draft[k]??def??'';
    let input=Array.isArray(type)?'<select name="'+k+'" required>'+(!def?'<option value="">Choose…</option>':'')+type.map(o=>'<option '+(v===o?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':
    type==='area'?'<textarea name="'+k+'" maxlength="1500" required>'+esc(v)+'</textarea>':'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" '+(type==='number'?'step=".1" min=".1" max="240"':'maxlength="1500"')+' required>';
    return '<label class="field">'+esc(l)+input+'</label>'}).join('')+'<div class="actions">'+button('Save draft','draft','btn')+'<button type="submit" class="btn primary">Approve '+stages[i].toLowerCase()+' →</button></div></form>';
 }
 show(html);
}
async function act(action,data={}){
 if(busy)return false;busy=true;$('#save').textContent='Saving…';
 try{
  const r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:state.revision,action,data})});
  const res=await r.json();
  if(!r.ok){if(r.status===409){state=await (await fetch('/api/state')).json();render()}throw Error(res.error||'Update failed.')}
  state=res;render();$('#save').textContent='Saved on this Mac';return true;
 }catch(e){const msg=e.message;$('#save').textContent='Update needs review';if($('#dialog').open&&$('#form-error'))$('#form-error').textContent=msg;else notify(msg);return false}
 finally{busy=false}
}
function close(){if($('#dialog').open)$('#dialog').close()}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.compare){art=b.dataset.compare;render();return}
 const cmd=b.dataset.act;if(!cmd)return;
 if(pages[cmd]){close();go(cmd);return}
 if(cmd.startsWith('artset-')){art=cmd.slice(7)==='Pixel prototype'?'Detailed pixel':cmd.slice(7);go('art');requestAnimationFrame(()=>document.querySelector('[data-compare]')?.scrollIntoView({block:'center'}));return}
 if(cmd.startsWith('stage-')){stage(Number(cmd.slice(6)));return}
 if(cmd==='close'){close();return}
 if(cmd==='draft'){const form=$('#gate-form');if(await act('draft',{stage:Number(form.dataset.stage),fields:Object.fromEntries(new FormData(form))})){close();notify('Review draft saved.')}return}
 if(cmd==='framing'){
 const prior=state.framing||{};
 const select=(key,label,options)=>'<label class="field">'+label+'<select name="'+key+'" required><option value="">Choose…</option>'+options.map(v=>'<option '+(prior[key]===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
 show(dh('Framing observation')+'<form class="form" id="framing-form">'+select('view','Preferred framing',['Street view','Closer view'])+['student','spencer','street'].map(k=>select(k,({student:'Student likeness',spencer:'Spencer',street:'Post Office and sidewalk'})[k],['Reads clearly','Needs work'])).join('')+'<label class="field">What caught your eye?<textarea name="note" maxlength="1500" required>'+esc(prior.note||'')+'</textarea></label><button class="btn primary">Save observation</button></form>');return;
 }
 if(cmd==='backup'){show(dh('External restore receipt')+'<form class="form" id="backup-form"><label class="field">Storage location and result of the restore test<textarea name="receipt" required maxlength="1500">'+esc(state.backup)+'</textarea></label><button class="btn primary">Save receipt</button></form>');return}
 if(cmd.startsWith('reopen-')){const n=Number(cmd.slice(7));show(dh('Reopen '+stages[n]+'?')+'<p>This returns this stage and later approvals to drafts. Earlier stages stay complete.</p><div class="actions">'+button('Keep approvals','close')+button('Reopen for review','confirm-reopen-'+n,'btn primary')+'</div>');return}
 if(cmd.startsWith('confirm-reopen-')){if(await act('reopen',{stage:Number(cmd.slice(15))})){close();notify('Stage reopened.')}return}
 if(cmd==='reset'){show(dh('Restart this case?')+'<p>This clears the current paper-case choices and evidence. Director decisions stay saved.</p><div class="actions">'+button('Keep playing','close')+button('Restart case','yes-reset','btn primary')+'</div>');return}
 if(cmd==='yes-reset'){if(await act('case',{action:'restart'}))close();return}
 if(cmd==='listen')await act('case',{action:'listen'});
 if(cmd.startsWith('collect-'))await act('case',{action:'collect',clue:cmd.slice(8)});
 if(cmd.startsWith('claim-'))await act('case',{action:'infer',claim:cmd.slice(6)});
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target, data=Object.fromEntries(new FormData(f));
 if(f.id==='gate-form'&&await act('approve',{...data,stage:Number(f.dataset.stage)})){close();notify('Director decision saved. Production route updated.')}
 if(f.id==='framing-form'&&await act('framing',data)){close();notify('Framing observation saved.')}
 if(f.id==='backup-form'&&await act('backup',data)){close();notify('Receipt saved.')}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
(async()=>{try{
 [state,report,roadmap]=await Promise.all(['/api/state','/api/report','/roadmap.json'].map(async u=>{const r=await fetch(u);if(!r.ok)throw Error('Workspace unavailable');return r.json()}));
 stages=roadmap.map(s=>s.name);desc=roadmap.map(s=>s.goal);$('#save').textContent='Saved on this Mac';render();
}catch(e){$('#view').textContent='Open Lina Siete Studio.command from the workspace to connect to the project.';$('#save').textContent='Workspace unavailable'}})();
