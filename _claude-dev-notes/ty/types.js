/* ---------- Entry types ---------- */
/* Every entry type belongs to one of four kinds. The kind decides which details
   it starts with; any detail from the catalogue can be added or removed later. */
const ARCH=[
 {k:'character',n:'Being',c:'#5fb4ff',ic:'user-tie',blurb:'A person, creature, god or anyone with a life and a story.',eg:'Heroes, villains, monsters, deities',has:'Birth, death, family, allies, abilities'},
 {k:'place',n:'Place',c:'#55d68f',ic:'globe',blurb:'Anywhere that can be visited, ruled, built or lost.',eg:'Cities, planets, realms, ruins',has:'Founding, ruler, destruction, wars'},
 {k:'thing',n:'Thing',c:'#ffd166',ic:'cube',blurb:'An object that is made, carried, owned or fought over.',eg:'Weapons, ships, potions, artifacts',has:'Crafted by, owned by, materials, powers'},
 {k:'misc',n:'Anything',c:'#c78bff',ic:'infinity',blurb:'Events, ideas, groups, spells. Every detail is on offer.',eg:'Wars, orders, religions, magic',has:'Every detail in the catalogue'}];
const ARCH_IC=Object.fromEntries(ARCH.map(a=>[a.k,a.ic]));
const archName=k=>(ARCH.find(a=>a.k===k)||ARCH[3]).n;
const ARCH_OF={character:'character',race:'character',location:'place',item:'thing',power:'misc',faction:'misc'};
const typeArch=k=>BASE[k]?(ARCH_OF[k]||'misc'):((world().types||[]).find(d=>d.id===k)||{}).arch||'misc';
const AL='Lawful good,Neutral good,Chaotic good,Lawful neutral,True neutral,Chaotic neutral,Lawful evil,Neutral evil,Chaotic evil';
/* [key, label, type, core]  ·  type: text, long, date, sel:a,b, or ref:@kind (resolved when the type is saved)
   core = ticked by default for that kind. Keys match the built-in types so the Timeline, ages and family trees keep working. */
const CAT=[
 {a:'character',t:'Basics',f:[['aka','Also known as','text',1],['role','Role or title','text',1],['kind','Species or kind','text'],['gender','Gender and pronouns','text'],['age','Age','text',1],['status','Status','sel:Alive,Deceased,Missing,Unknown',1],['align','Alignment','sel:'+AL,1],['occupation','Occupation','text'],['titles','Titles and honors','text'],['languages','Languages spoken','text']]},
 {a:'character',t:'Appearance',f:[['height','Height','text'],['build','Build','text'],['hair','Hair','text'],['eyes','Eyes','text'],['skin','Skin, fur or scales','text'],['marks','Distinguishing marks','text'],['clothing','Clothing and gear','text'],['appearance','Appearance','long',1]]},
 {a:'character',t:'Life',f:[['born','Born','date',1],['birthplace','Birthplace','ref:@place'],['died','Died','date',1],['deathcause','Cause of death','text'],['resting','Resting place','ref:@place'],['home','Home','ref:@place',1]]},
 {a:'character',t:'Family and bonds',f:[['race','Race','ref:@race',1],['parents','Parents','ref:@self',1],['partners','Partners','ref:@self',1],['mentor','Mentor','ref:@self'],['allies','Allies','ref:@self'],['rivals','Rivals','ref:@self'],['enemies','Enemies','ref:@self'],['companions','Companions and pets','ref:@self']]},
 {a:'character',t:'Allegiance',f:[['faction','Faction','ref:@group',1],['superior','Reports to','ref:@self'],['religion','Religion or faith','text']]},
 {a:'character',t:'Abilities',f:[['power','Power','ref:@power',1],['item','Carries','ref:@thing',1],['skills','Skills','text'],['strengths','Strengths','long'],['weaknesses','Weaknesses','long']]},
 {a:'character',t:'Mind and story',f:[['personality','Personality','long',1],['motivation','Goals and motives','long'],['fears','Fears','long'],['secrets','Secrets','long'],['bio','Biography','long',1],['trivia','Notes and trivia','long',1]]},
 {a:'place',t:'Basics',f:[['aka','Also known as','text',1],['kind','Kind','sel:City,Town,Village,Region,Realm,Landmark,Fortress,Dungeon,World,Plane,Wilds,Sea',1],['state','Condition','sel:Thriving,Declining,Ruined,Lost,Hidden'],['population','Population','text',1],['size','Size or area','text']]},
 {a:'place',t:'Geography',f:[['parent','Part of','ref:@self',1],['inside','Located in','ref:@place'],['climate','Climate','text'],['terrain','Terrain','text'],['resources','Resources','text'],['hazards','Dangers','text'],['landmarks','Landmarks and sights','long']]},
 {a:'place',t:'Society',f:[['ruler','Ruler','ref:@character',1],['government','Government','text'],['inhabitants','Inhabitants','ref:@race'],['controlledby','Controlled by','ref:@group'],['economy','Economy and trade','text'],['culture','Culture and customs','long'],['defenses','Defenses','long']]},
 {a:'place',t:'History',f:[['founded','Founded','date',1],['founder','Founded by','ref:@character'],['destroyed','Destroyed or abandoned','date'],['fate','Fate','text'],['wars','Wars and conflicts','long']]},
 {a:'place',t:'Story',f:[['desc','Description','long',1],['history','History','long',1],['secrets','Secrets','long'],['trivia','Notes and trivia','long']]},
 {a:'thing',t:'Basics',f:[['aka','Also known as','text',1],['kind','Kind of thing','text',1],['rarity','Rarity','sel:Common,Uncommon,Rare,Legendary,Artifact',1],['value','Value or price','text'],['condition','Condition','sel:Pristine,Worn,Damaged,Broken,Lost']]},
 {a:'thing',t:'Physical',f:[['dims','Dimensions','text'],['weight','Weight','text'],['material','Made of','text']]},
 {a:'thing',t:'Provenance',f:[['crafter','Crafted by','ref:@character',1],['created','Created','date',1],['origin','Origin','ref:@place',1],['owner','Owner','ref:@character',1],['previous','Previous owners','ref:@character'],['location','Current location','ref:@place'],['belongsto','Belongs to','ref:@group']]},
 {a:'thing',t:'Properties',f:[['abilities','Properties and abilities','long'],['requirements','Requirements to use','text'],['curse','Curse or drawback','text'],['cost','Cost or limits','text']]},
 {a:'thing',t:'Story',f:[['desc','Description','long',1],['history','History','long',1],['legends','Legends and rumors','long'],['secrets','Secrets','long'],['trivia','Notes and trivia','long']]},
 {a:'misc',t:'Group or organization',f:[['leader','Leader','ref:@character'],['goal','Goal','text'],['members','Members','ref:@character'],['base','Headquarters','ref:@place'],['parentorg','Parent organization','ref:@self'],['headcount','Size of the group','text'],['foes','Rival groups','ref:@group']]},
 {a:'misc',t:'Event',f:[['when','When it happened','date'],['duration','Duration','text'],['where','Where','ref:@place'],['participants','Who took part','ref:@character'],['cause','Cause','long'],['outcome','Outcome','long'],['consequences','Consequences','long']]},
 {a:'misc',t:'Idea or magic',f:[['source','Source','text'],['rules','Rules and effects','long'],['practitioners','Known practitioners','ref:@character'],['tags','Tags','text']]}];
const CATF=(()=>{const seen=new Set(),out=[];CAT.forEach(g=>g.f.forEach(f=>{if(!seen.has(f[0])){seen.add(f[0]);out.push(f)}}));return out})();
/* a few details are shared by every kind */
const CATKEYS=new Set(CATF.map(f=>f[0]));
/* a key can be defined differently per kind (e.g. 'kind'); use the definition of the type's own kind first */
const defFor=(k,arch)=>{const g=CAT.find(g=>g.a===arch&&g.f.some(f=>f[0]===k))||CAT.find(g=>g.f.some(f=>f[0]===k));return g.f.find(f=>f[0]===k)};
const RT={character:'character',place:'location',thing:'item',race:'race',group:'faction',power:'power'};
const LNK={character:'a being',place:'a place',thing:'a thing',race:'a race',group:'a group',power:'a power',self:'its own kind'};
function refTo(m,selfId,selfArch){
 if(m==='self')return selfId;
 if(T[RT[m]])return RT[m];
 const d=(world().types||[]).find(x=>x.arch===m&&x.id!==selfId);
 return d?d.id:(selfArch===m?selfId:null)}
const resolveDef=(f,selfId,selfArch)=>{let[k,l,ty]=f;if(ty.startsWith('ref:@')){const t=refTo(ty.slice(5),selfId,selfArch);ty=t?'ref:'+t:'text'}return[k,l,ty]};
const tyHint=ty=>ty==='long'?'long text':ty==='date'?'date':ty.startsWith('sel:')?'choice':ty.startsWith('ref:@')?'link to '+LNK[ty.slice(5)]:ty.startsWith('ref:')?'link':'short text';
const archDefaults=a=>a==='misc'?CATF.map(f=>f[0]):[...new Set(CAT.filter(g=>g.a===a).flatMap(g=>g.f.filter(f=>f[3]).map(f=>f[0])))];
/* the groups to show for a kind: its own first, everything else under "more" */
function catView(arch,lock){
 const seen=new Set(lock),mk=g=>({keys:null,t:(arch==='misc'||g.a===arch||g.a==='misc'?'':archName(g.a)+' · ')+g.t,f:g.f.filter(f=>!seen.has(f[0])&&(seen.add(f[0]),true))}),own=[],more=[];
 CAT.forEach(g=>{if(arch==='misc'||g.a===arch)own.push(mk(g))});
 if(arch!=='misc')CAT.forEach(g=>{if(g.a!==arch)more.push(mk(g))});
 const rest=CATF.filter(f=>!seen.has(f[0]));if(rest.length)(arch==='misc'?own:more).push({t:'Shared details',f:rest});
 return{own:own.filter(g=>g.f.length),more:more.filter(g=>g.f.length)}}

let TE=null;
const tyName=ty=>ty==='long'?'long text':ty==='date'?'date':ty.startsWith('sel:')?'choice list':ty.startsWith('ref:')?'link to '+((T[ty.slice(4)]||{}).l||'entry').toLowerCase():'short text';
const toRow=f=>{const[k,l,ty]=f;if(ty.startsWith('sel:'))return{key:k,l,ty:'sel',opts:ty.slice(4)};if(ty.startsWith('ref:'))return{key:k,l,ty:'ref',ref:ty.slice(4)};return{key:k,l,ty}};
const toTuple=r=>[r.key,r.l.trim(),r.ty==='sel'?'sel:'+(r.opts||'').split(',').map(x=>x.trim()).filter(Boolean).join(','):r.ty==='ref'?'ref:'+r.ref:r.ty];
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,20)||'f';
function teFrom(o,tuples){o.pick=new Set();o.defs=new Map();o.rows=[];tuples.forEach(t=>{if(CATKEYS.has(t[0])){o.pick.add(t[0]);o.defs.set(t[0],t)}else o.rows.push(toRow(t))});return o}
/* a short description for each header (kept in world().tdesc[typeId]) */
function tDesc(k){return ((world().tdesc||{})[k]||'').trim()}
function setTDesc(k,v){const w=world();v=(v||'').trim().slice(0,600);if(v){(w.tdesc=w.tdesc||{})[k]=v}else if(w.tdesc)delete w.tdesc[k]}
function typeEditor(id){
 const w=world();
 if(!id)TE={mode:'new',step:1,id:'t'+uid().slice(1),name:'',desc:'',c:['#e07a5f','#81b29a','#f2cc8f','#9d8cff','#4cc9f0','#f72585','#b5e48c'][(w.types||[]).length%7],arch:null,pick:new Set(),defs:new Map(),rows:[]};
 else if(BASE[id])TE=teFrom({mode:'base',step:2,id,desc:tDesc(id),name:BASE[id].p,c:T[id]?T[id].c:BASE[id].c,arch:typeArch(id)},(w.xf&&w.xf[id])||[]);
 else{const d=(w.types||[]).find(x=>x.id===id);if(!d)return;TE=teFrom({mode:'custom',step:2,id,desc:tDesc(id),name:d.p||d.l,c:d.c,arch:d.arch||'misc'},d.f)}
 renderTE()}
function renderTE(){
 const o=TE,box=$('#mbox'),keep=box?box.scrollTop:0;
 if(o.step===1){
  mdl(`<h2>New entry type</h2><p>What kind of thing will these entries describe? This sets the details each entry starts with. You can add or remove any detail afterwards.</p><div class="arc">${ARCH.map(a=>`<button type="button" class="arb" data-arch="${a.k}" style="--c:${a.c}"><span class="ari">${icon(a.ic)}</span><b>${a.n}</b><em>${a.blurb}</em><small>${a.has}</small><i>${a.eg}</i></button>`).join('')}</div><div class="row"><button class="btn" data-mclose>Cancel</button></div>`,teClick,teInput);
  return}
 const lock=o.mode==='base'?BASE[o.id].f.map(f=>f[0]):[],v=catView(o.arch,lock);
 const tgt=Object.entries(T).filter(([k])=>k!==o.id).map(([k,t])=>[k,t.p]);if(o.mode!=='base')tgt.push([o.id,(o.name||'This type')+' (same type)']);
 const row=(r,i)=>`<div class="tfr" data-ti="${i}"><input data-tf="l" value="${esc(r.l)}" placeholder="Detail name" aria-label="Detail name"><select data-tf="ty" aria-label="Detail type">${FTY.map(([x,n])=>`<option value="${x}" ${x===r.ty?'selected':''}>${n}</option>`).join('')}</select>${r.ty==='sel'?`<input data-tf="opts" value="${esc(r.opts||'')}" placeholder="Option A, Option B, …" aria-label="Options">`:r.ty==='ref'?`<select data-tf="ref" aria-label="Link target">${tgt.map(([k,n])=>`<option value="${k}" ${k===r.ref?'selected':''}>${esc(n)}</option>`).join('')}</select>`:'<span></span>'}<button class="x2" data-tfu="${i}" title="Move up" aria-label="Move up">↑</button><button class="x2" data-tfd="${i}" title="Move down" aria-label="Move down">↓</button><button class="x2" data-tfx="${i}" title="Remove" aria-label="Remove">×</button></div>`;
 const grp=g=>`<section class="tg" data-keys="${g.f.map(f=>f[0]).join(',')}"><header><b>${esc(g.t)}</b><span><button type="button" class="tgb" data-tga>All</button><button type="button" class="tgb" data-tgn>None</button></span></header><div class="tgl">${g.f.map(f=>`<label class="tgi" data-lbl="${esc((f[1]+' '+f[0]).toLowerCase())}"><input type="checkbox" data-tpick="${f[0]}" ${o.pick.has(f[0])?'checked':''}><span>${esc(f[1])}</span><small>${tyHint(f[2])}</small></label>`).join('')}</div></section>`;
 const a=ARCH.find(x=>x.k===o.arch)||ARCH[3],morePicked=v.more.some(g=>g.f.some(f=>o.pick.has(f[0])));
 const used=S.entries.filter(e=>e.type===o.id).length;
 mdl(`<h2>${o.mode==='new'?'Create a new '+esc(a.n.toLowerCase())+' type':o.mode==='base'?'Details for '+esc(o.name):'Edit '+esc(o.name||'this type')}</h2>
 ${o.mode==='base'?`<p>The built-in details stay as they are. Tick any extra details you would like entries of this type to have.</p><div class="tbi"><b>Built in</b>${BASE[o.id].f.map(f=>`<span>${esc(f[1])}</span>`).join('')}</div>`
  :`<p>Name the header, pick a colour, then tick the details each entry should have.</p><div class="tnh"><input id="te-l" value="${esc(o.name)}" placeholder="Name, e.g. Planets" maxlength="40" aria-label="Name of the header"><input type="color" id="te-c" value="${esc(o.c)}" aria-label="Colour"><button type="button" class="tka" data-tearch style="--c:${a.c}">${icon(a.ic)}<span><b>${a.n}</b><small>Change kind</small></span></button></div>`}
 <label class="tdl" for="te-d">Description <small>optional. What does this type mean in your world?</small></label><textarea id="te-d" class="tdesc" rows="3" maxlength="600" placeholder="For example: Magic that anyone can learn, but that always costs something." aria-label="Description">${esc(o.desc||'')}</textarea>
 <div class="tbar2"><input type="search" id="te-q" placeholder="Find a detail…" aria-label="Find a detail" autocomplete="off"><span id="te-n" class="ten"></span></div>
 <div id="te-g">${v.own.map(grp).join('')}${v.more.length?`<details class="tmore" ${morePicked?'open':''}><summary>More details from other kinds <small>${v.more.reduce((n,g)=>n+g.f.length,0)} more</small></summary>${v.more.map(grp).join('')}</details>`:''}<p class="tnone" id="te-none" hidden>No detail matches that.</p></div>
 <h3 class="tcust">Your own details</h3>${o.rows.map(row).join('')}
 <button class="btn" data-tfadd>＋ Add your own detail</button>
 <p id="te-err" style="color:#e5586e;margin:10px 0 0"></p>
 <div class="row">${o.mode!=='new'?`<button class="btn danger" data-tedel title="${used?'Deletes the header and every entry in it':'Delete this header'}">${used?'Delete header and '+used+(used===1?' entry':' entries'):'Delete header'}</button>`:''}<button class="btn" data-mclose>Cancel</button><button class="btn pri" data-tesave>${o.mode==='new'?'Create entry type':'Save'}</button></div>`,teClick,teInput);
 const b2=$('#mbox');if(b2)b2.scrollTop=keep;teCount()}
function teCount(){const n=$('#te-n');if(!n)return;const m=TE.pick.size+TE.rows.filter(r=>r.l.trim()).length;n.textContent=m+(m===1?' detail':' details')+' chosen'}
function teFilter(q){q=q.trim().toLowerCase();let any=0;
 document.querySelectorAll('#te-g .tgi').forEach(l=>{const h=!!q&&!l.dataset.lbl.includes(q);l.hidden=h;if(!h)any++});
 document.querySelectorAll('#te-g .tg').forEach(s=>{s.hidden=!!q&&![...s.querySelectorAll('.tgi')].some(l=>!l.hidden)});
 const d=document.querySelector('#te-g .tmore');if(d&&q)d.open=true;
 const z=$('#te-none');if(z)z.hidden=any>0||!q}
function teClick(ev){
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.arch){TE.arch=d.arch;if(TE.mode==='new'){TE.pick=new Set(archDefaults(d.arch));TE.defs=new Map()}TE.step=2;renderTE();const n=$('#te-l');if(n&&!n.value)n.focus()}
 else if('tearch' in d){TE.step=1;renderTE()}
 else if('tga' in d||'tgn' in d){const s=b.closest('.tg'),on='tga' in d;s.dataset.keys.split(',').forEach(k=>on?TE.pick.add(k):TE.pick.delete(k));s.querySelectorAll('input[data-tpick]').forEach(i=>i.checked=on);teCount()}
 else if('tfadd' in d){TE.rows.push({key:'',l:'',ty:'text'});renderTE();const i=document.querySelectorAll('.tfr[data-ti]');i.length&&i[i.length-1].querySelector('input').focus()}
 else if(d.tfx!==undefined){TE.rows.splice(+d.tfx,1);renderTE()}
 else if(d.tfu!==undefined){const i=+d.tfu;if(i>0){[TE.rows[i-1],TE.rows[i]]=[TE.rows[i],TE.rows[i-1]];renderTE()}}
 else if(d.tfd!==undefined){const i=+d.tfd;if(i<TE.rows.length-1){[TE.rows[i+1],TE.rows[i]]=[TE.rows[i],TE.rows[i+1]];renderTE()}}
 else if('tesave' in d)saveTE();
 else if('tedel' in d){const used=S.entries.filter(e=>e.type===TE.id).length;if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent=used?'Click again. This deletes '+used+(used===1?' entry':' entries')+' for good':'Click again to delete'}else delType(TE.id)}}
function teInput(ev){const t=ev.target;
 if(t.id==='te-l')TE.name=t.value;else if(t.id==='te-c')TE.c=t.value;else if(t.id==='te-d')TE.desc=t.value;
 else if(t.id==='te-q')teFilter(t.value);
 else if(t.dataset.tpick){if(t.checked)TE.pick.add(t.dataset.tpick);else TE.pick.delete(t.dataset.tpick);teCount()}
 else if(t.dataset.tf){const i=+t.closest('.tfr').dataset.ti,r=TE.rows[i];if(!r)return;
  if(t.dataset.tf==='ty'){r.ty=t.value;if(r.ty==='ref'&&!r.ref)r.ref=Object.keys(T).find(k=>k!==TE.id)||TE.id;renderTE()}
  else{r[t.dataset.tf]=t.value;if(t.dataset.tf==='l')teCount()}}}
function delType(id){
 const w=world(),gone=new Set(S.entries.filter(e=>e.type===id).map(e=>e.id));
 S.entries.filter(e=>gone.has(e.id)).forEach(e=>(e.imgs||[]).forEach(i=>i.startsWith('http')||IDB.del(i).catch(()=>{})));
 S.entries=S.entries.filter(e=>!gone.has(e.id));
 S.entries.forEach(x=>{(x.ev||[]).forEach(v=>{if(gone.has(v.ref))v.ref=''});for(const k in x.f){if(Array.isArray(x.f[k]))x.f[k]=x.f[k].filter(i=>!gone.has(i));else if(gone.has(x.f[k]))x.f[k]=''}});
 if(w.loom&&w.loom.pins)w.loom.pins=w.loom.pins.filter(i=>!gone.has(i));
 S.tabs=S.tabs.filter(i=>!gone.has(i));if(gone.has(S.sel))S.sel=S.entries[0]?.id||null;if(gone.has(S.split))S.split=null;if(gone.has(S.tr.focus))S.tr.focus=null;if(gone.has(S.tr.org))S.tr.org='';S.at=S.tabs.indexOf(S.sel);
 if(BASE[id]){w.gone=w.gone||[];if(!w.gone.includes(id))w.gone.push(id);if(w.xf)delete w.xf[id]}else w.types=(w.types||[]).filter(x=>x.id!==id);
 if(w.tic)delete w.tic[id];if(w.tdesc)delete w.tdesc[id];delete ST.colors[id];saveST();applyTypes();save();mclose();pos.clear();
 const wasHere=S.view==='type'&&S.tk===id;if(wasHere)S.tk=null;
 renderAll();if(wasHere)setView('loom');else if(S.view==='settings')renderSettings();else refreshView();toast('Header deleted.')}
function restoreType(id){const w=world();w.gone=(w.gone||[]).filter(x=>x!==id);applyTypes();save();renderAll();if(S.view==='settings')renderSettings()}
function saveTE(){
 const o=TE,w=world(),err=$('#te-err');
 if(o.mode!=='base'){const name=($('#te-l').value||'').trim();
  if(!name){err.textContent='Please give the header a name, for example Planets.';return}
  if(Object.entries(T).some(([k,t])=>k!==o.id&&(t.p.toLowerCase()===name.toLowerCase()||t.l.toLowerCase()===name.toLowerCase()))){err.textContent='There is already a header with that name.';return}
  o.name=name;o.c=$('#te-c').value}
 const lock=o.mode==='base'?BASE[o.id].f.map(f=>f[0]):[];
 const picked=CATF.filter(f=>o.pick.has(f[0])&&!lock.includes(f[0])).map(f=>o.defs.get(f[0])||resolveDef(defFor(f[0],o.arch),o.id,o.arch));
 const rows=o.rows.filter(r=>r.l.trim()),used=new Set([...lock,...picked.map(t=>t[0]),...o.rows.map(r=>r.key).filter(Boolean)]);
 rows.forEach(r=>{if(!r.key){let k='x_'+slug(r.l),n=2;while(used.has(k))k='x_'+slug(r.l)+'_'+n++;r.key=k;used.add(k)}});
 const tuples=picked.concat(rows.map(toTuple));
 if(o.mode!=='base'){w.types=w.types||[];const d={id:o.id,l:o.name,p:o.name,c:o.c,f:tuples,arch:o.arch},i=w.types.findIndex(x=>x.id===o.id);if(i>=0)w.types[i]=d;else w.types.push(d);delete ST.colors[o.id];saveST();w.tic=w.tic||{};if(!w.tic[o.id])w.tic[o.id]=ARCH_IC[o.arch]}
 else{w.xf=w.xf||{};if(tuples.length)w.xf[o.id]=tuples;else delete w.xf[o.id]}
 setTDesc(o.id,($('#te-d')||{}).value);
 applyTypes();save();mclose();renderAll();
 if(o.mode==='new'){S.tk=o.id;setView('type')}else if(S.view==='settings')renderSettings();else refreshView()}

/* ---------- Browse a whole type (click a header) ---------- */
S.tk=null;S.tvw='cards';S.tso='az';S.tpq='';
const TSORT=[['az','A to Z'],['za','Z to A'],['links','Most connected'],['new','Newest first'],['old','Oldest first']];
const tLetter=e=>{const c=(e.name||'').trim().charAt(0).toUpperCase();return/[A-Z]/.test(c)?c:'#'};
function tpList(k){
 const q=(S.tpq||'').trim().toLowerCase(),all=live().filter(e=>e.type===k),idx=new Map(all.map((e,i)=>[e.id,i]));
 let l=all.filter(e=>!q||(e.name||'').toLowerCase().includes(q)||Object.values(e.f||{}).some(v=>typeof v==='string'&&v.length<80&&v.toLowerCase().includes(q)));
 const by=(a,b)=>(a.name||'').localeCompare(b.name||'');
 if(S.tso==='za')l.sort((a,b)=>by(b,a));else if(S.tso==='links')l.sort((a,b)=>conns(b).length-conns(a).length||by(a,b));else if(S.tso==='new')l.sort((a,b)=>idx.get(b.id)-idx.get(a.id));else if(S.tso==='old')l.sort((a,b)=>idx.get(a.id)-idx.get(b.id));else l.sort(by);
 return{all,list:l}}
function tpFacts(e){
 const t=T[e.type],tg=TAG[e.type]||['role','kind','rarity','goal'].find(x=>t.f.some(y=>y[0]===x)),out=[];
 for(const f of t.f){if(out.length>=2)break;if(f[0]===tg||!isShort(f[2]))continue;const v=e.f[f[0]];if(typeof v==='string'&&v&&!fsec(e,f[0]))out.push([f[1],v])}
 return out.length?`<dl class="tpf">${out.map(([l,v])=>`<div><dt>${esc(l)}</dt><dd>${esc(v.length>34?v.slice(0,33)+'…':v)}</dd></div>`).join('')}</dl>`:''}
function tpCard(e,i){
 const im=(e.imgs||[])[0],n=conns(e).length,tg=tag(e);
 return`<article class="tpc" data-nav="${e.id}" data-ltr="${tLetter(e)}" tabindex="0" role="link" aria-label="${esc(e.name||'Untitled')}" style="--i:${Math.min(i,28)}"><div class="tpm">${im?`<img data-img="${esc(im)}" alt="">`:`<span class="tpmi">${eIcon(e)?icon(eIcon(e)):`<b>${esc(ini(e.name))}</b>`}</span>`}${im&&eIcon(e)?`<i class="tpbd">${icon(eIcon(e))}</i>`:''}</div><div class="tpt"><h3>${esc(e.name||'Untitled')}</h3>${tg?`<p>${esc(tg)}</p>`:''}${tpFacts(e)}</div><footer><span>${n} ${n===1?'link':'links'}</span>${e.story?'<span class="tps">Has a story</span>':''}</footer></article>`}
function tpGrid(k,anim){
 const{all,list}=tpList(k),t=T[k],az=(S.tso==='az'||S.tso==='za')&&all.length>6;
 const letters=[...new Set(list.map(tLetter))];
 const strip=az?`<nav class="tpaz" aria-label="Jump to a letter">${letters.map(c=>`<button type="button" data-tvaz="${c}">${c}</button>`).join('')}</nav>`:'';
 const body=!all.length?`<div class="tpe"><span>${icon(tIcon(k))}</span><h2>Nothing here yet</h2><p>This page fills up as you add ${esc(t.p.toLowerCase())}. Each one gets its own card.</p>${S.player?'':`<button class="btn pri" data-lnew="${k}">＋ Create the first ${esc(tOne(t)==='entry'?'entry':t.l.toLowerCase())}</button>`}</div>`
  :!list.length?`<div class="tpe"><span>${icon('search')||''}</span><h2>No match</h2><p>Nothing in ${esc(t.p.toLowerCase())} matches “${esc(S.tpq)}”.</p></div>`
  :`<div class="tpg${anim?' in':''}" data-l="${S.tvw}">${list.map(tpCard).join('')}</div>`;
 return strip+body}
function tpStats(k){const all=live().filter(e=>e.type===k),pic=all.filter(e=>(e.imgs||[]).length).length,st=all.filter(e=>e.story).length;
 return all.length?`${all.length} ${all.length===1?esc(T[k].l):esc(T[k].p)} in ${esc(world().name)}`+(pic?` · ${pic} with pictures`:'')+(st?` · ${st} with a story`:''):`No ${esc(T[k].p.toLowerCase())} in ${esc(world().name)} yet`}
function renderType(fresh){
 chFlush();const el=$('#loomsheet');if(!el)return;
 const k=S.tk,t=T[k];if(!t){S.tk=null;setView('loom');return}
 const keep=fresh?0:el.scrollTop;
 el.innerHTML=`<div class="wk tp" style="--c:${t.c}">
 <div class="wa2"><button class="btn" data-tvhome>← The Loom</button><span class="sp"></span>${S.player?'':`<button class="btn" data-tvedit>Edit details</button><button class="btn pri" data-lnew="${k}">＋ New ${esc(tOne(t))}</button>`}</div>
 <header class="tph"><span class="tpwm" aria-hidden="true">${icon(tIcon(k))}</span><div class="tpo" aria-hidden="true"><span>${icon(tIcon(k))}</span></div><div class="tpx"><span class="lmk">${esc(archName(typeArch(k)))}${BASE[k]?'':' · your own type'}</span><h1>${esc(t.p)}</h1><p id="tpst">${tpStats(k)}</p><div id="tpdw">${tpDesc(k)}</div></div></header>
 ${live().some(e=>e.type===k)?`<div class="tpbar"><input type="search" id="tpq" data-tvq value="${esc(S.tpq)}" placeholder="Search ${esc(t.p.toLowerCase())}…" aria-label="Search" autocomplete="off"><select data-tvs aria-label="Sort">${TSORT.map(([v,n])=>`<option value="${v}" ${v===S.tso?'selected':''}>${n}</option>`).join('')}</select><div class="seg" role="group" aria-label="Layout">${[['cards','Cards'],['list','List'],['wall','Wall']].map(([v,n])=>`<button type="button" data-tvl="${v}" class="${v===S.tvw?'on':''}">${n}</button>`).join('')}</div><button type="button" class="btn" data-tvsurp title="Open a random one">✦ Surprise me</button></div>`:''}
 <div id="tpgw">${tpGrid(k,true)}</div></div>`;
 hydrate(el);el.scrollTop=keep;sceneSync(el)}
function tpDesc(k,edit){const d=tDesc(k);
 if(edit)return `<textarea id="tpdt" class="tdesc" rows="3" maxlength="600" placeholder="What does ${esc(T[k].p.toLowerCase())} mean in your world?" aria-label="Description">${esc(d)}</textarea><div class="tpdb"><button class="btn pri" data-tdsave>Save</button><button class="btn" data-tdcancel>Cancel</button></div>`;
 if(d)return S.player?`<p class="tpd">${esc(d)}</p>`:`<p class="tpd" data-tdesc tabindex="0" role="button" title="Click to edit the description">${esc(d)}</p>`;
 return S.player?'':`<button type="button" class="tpda" data-tdesc>＋ Add a description</button>`}
function tpRegrid(anim){const k=S.tk,w=$('#tpgw');if(!w)return;w.innerHTML=tpGrid(k,anim);hydrate(w);const s=$('#tpst');if(s)s.innerHTML=tpStats(k)}
(function(){
 const sh=$('#loomsheet');
 sh.addEventListener('click',ev=>{if(S.view!=='type')return;const b=ev.target.closest('button,[data-tdesc]');if(!b)return;const d=b.dataset;
  if('tvhome' in d)setView('loom');
  else if('tvedit' in d)typeEditor(S.tk);
  else if('tdesc' in d){const w=$('#tpdw');if(w){w.innerHTML=tpDesc(S.tk,true);const t=$('#tpdt');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}}
  else if('tdsave' in d){setTDesc(S.tk,($('#tpdt')||{}).value);save();const w=$('#tpdw');if(w)w.innerHTML=tpDesc(S.tk);if(S.view==='loom')renderLoom()}
  else if('tdcancel' in d){const w=$('#tpdw');if(w)w.innerHTML=tpDesc(S.tk)}
  else if(d.tvl){S.tvw=d.tvl;sh.querySelectorAll('[data-tvl]').forEach(x=>x.classList.toggle('on',x===b));tpRegrid(true)}
  else if('tvsurp' in d){const{list}=tpList(S.tk);if(list.length)openEntry(list[Math.floor(Math.random()*list.length)].id,{})}
  else if(d.tvaz){const c=sh.querySelector('.tpc[data-ltr="'+d.tvaz+'"]');if(c)c.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}});
 sh.addEventListener('input',ev=>{if(S.view==='type'&&ev.target.dataset.tvq!==undefined){S.tpq=ev.target.value;tpRegrid(false)}});
 sh.addEventListener('change',ev=>{if(S.view==='type'&&ev.target.dataset.tvs!==undefined){S.tso=ev.target.value;tpRegrid(true)}});
 sh.addEventListener('pointermove',ev=>{if(S.view!=='type'||RM||ev.pointerType==='touch')return;const c=ev.target.closest('.tpc');if(!c||S.tvw!=='cards')return;const r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;c.style.setProperty('--rx',((.5-y)*8).toFixed(2)+'deg');c.style.setProperty('--ry',((x-.5)*10).toFixed(2)+'deg');c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%')});
 sh.addEventListener('pointerout',ev=>{const c=ev.target.closest&&ev.target.closest('.tpc');if(c&&!c.contains(ev.relatedTarget)){c.style.removeProperty('--rx');c.style.removeProperty('--ry')}});
 sh.addEventListener('keydown',ev=>{if(S.view==='type'&&ev.key==='Enter'&&ev.target.dataset&&ev.target.dataset.tdesc!==undefined){ev.preventDefault();ev.target.click();return}
  if(S.view==='type'&&(ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('tpc')){ev.preventDefault();openEntry(ev.target.dataset.nav,ev)}});
})();
/* ---------- /Entry types ---------- */
