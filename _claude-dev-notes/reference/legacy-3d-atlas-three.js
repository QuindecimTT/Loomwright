/* LEGACY, NOT USED BY THE APP. The original three.js 3D Atlas, copied verbatim from commit 080b931 (Loomwright 0.9.3) index.html.
   It needs the global THREE (three.js 0.128.0, `npm i three@0.128.0`, file build/three.min.js) and the old Atlas CSS/HTML from the same commit.
   The live Atlas (since 0.9.4) is Canvas2D in at/atlas.js and does not use three.js. Kept only as a reference. */
/* ---------- Atlas (3D) ---------- */
let R,sc,cam,G,stars,lines,halo,sphereGeo,raycaster,edgeList=[],meshes=[],dark=true,hov=null,th=.8,ph=1.15,rad=42,idle=0;
const nodes=new Map(),pos=new Map(),hid=new Set();let tgt,zero,V;
const LIGHT_THEMES=['light','inkwell'];
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?!LIGHT_THEMES.includes(t):matchMedia('(prefers-color-scheme:dark)').matches};
function initMap(){
 if(typeof THREE==='undefined'){$('#map').insertAdjacentHTML('beforeend','<div class="blank"><h2>Atlas could not load</h2><p>The 3D engine did not download. Check your connection and reload.</p></div>');return false}
 tgt=new THREE.Vector3();zero=new THREE.Vector3();V=new THREE.Vector3();
 R=new THREE.WebGLRenderer({antialias:!ST.lowgfx,alpha:true,powerPreference:ST.lowgfx?'low-power':'default'});R.setPixelRatio(ST.lowgfx?1:Math.min(devicePixelRatio,2));
 const cv=R.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';$('#map').prepend(cv);
 sc=new THREE.Scene();cam=new THREE.PerspectiveCamera(55,1,.1,600);G=new THREE.Group();sc.add(G);
 sc.add(new THREE.AmbientLight(0xffffff,.65));const pl=new THREE.PointLight(0xffffff,1.1);pl.position.set(25,35,25);sc.add(pl);
 sphereGeo=new THREE.SphereGeometry(1,32,24);raycaster=new THREE.Raycaster();
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);halo=new THREE.CanvasTexture(c);
 const sp=new Float32Array(2100);for(let i=0;i<700;i++){const v=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(130+Math.random()*90);sp.set([v.x,v.y,v.z],i*3)}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
 stars=new THREE.Points(sg,new THREE.PointsMaterial({size:1.3,transparent:true,depthWrite:false}));sc.add(stars);
 themeScene();
 let ptrs=new Map(),moved=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);moved=0;idle=0});
 cv.addEventListener('pointermove',e=>{
  if(ptrs.has(e.pointerId)){
   const p=ptrs.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];idle=0;moved+=Math.abs(dx)+Math.abs(dy);
   if(ptrs.size===1){th-=dx*.006;ph=Math.min(Math.PI-.15,Math.max(.15,ph-dy*.006))}
   else{const o=[...ptrs.values()],d0=Math.hypot(o[0][0]-o[1][0],o[0][1]-o[1][1]);ptrs.set(e.pointerId,[e.clientX,e.clientY]);const n=[...ptrs.values()],d1=Math.hypot(n[0][0]-n[1][0],n[0][1]-n[1][1]);rad=Math.min(130,Math.max(8,rad*d0/(d1||d0)))}
   ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  }else{const id=hit(e);if(id!==hov){hov=id;cv.style.cursor=id?'pointer':'grab'}}
 });
 const up=e=>{const was=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);if(was&&moved<6&&ptrs.size===0&&e.type==='pointerup'){S.sel=hit(e)||null;AF.depth?dirty=true:focus()}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();idle=0;rad=Math.min(130,Math.max(8,rad*(1+e.deltaY*.0012)))},{passive:false});
 new ResizeObserver(resize).observe($('#map'));resize();requestAnimationFrame(frame);return true;
}
function hit(e){const r=R.domElement.getBoundingClientRect();raycaster.setFromCamera({x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1},cam);const h=raycaster.intersectObjects(meshes,false)[0];return h?h.object.userData.id:null}
function resize(){const el=$('#map'),w=el.clientWidth,h=el.clientHeight;if(!R||!w)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function themeScene(){dark=isDark();if(!R)return;try{stars.material.color.set(getComputedStyle(document.documentElement).getPropertyValue('--star').trim()||(dark?'#cfe0ff':'#7b92a8'))}catch(e){stars.material.color.set(dark?0xcfe0ff:0x7b92a8)}stars.material.opacity=dark?.8:.55;dirty=true}
const AF={q:'',depth:0,group:'none',edges:'sel',hideRel:new Set(),open:true};
let clusters=[],elabs=[];
const relLabel=(e,k)=>{const f=T[e.type].f.find(f=>f[0]===k);return f?f[1]:k};
function groupFn(){
 if(AF.group==='none')return null;if(AF.group==='type')return e=>e.type;
 const lab=AF.group.slice(2);return e=>{const f=T[e.type].f.find(f=>f[1]===lab&&f[2].startsWith('ref:'));if(!f)return null;return vals(e,f[0]).find(get)||null};
}
const groupMeta=k=>AF.group==='type'?{name:T[k].p,c:T[k].c}:(get(k)?{name:get(k).name||'Untitled',c:T[get(k).type].c}:{name:'',c:'#888888'});
function rebuild(){
 dirty=false;dark=isDark();G.clear();$('#labels').innerHTML='';nodes.clear();meshes=[];clusters=[];elabs=[];
 let vis=live().filter(e=>!hid.has(e.type));
 const ids0=new Set(vis.map(e=>e.id)),all=[];
 vis.forEach(e=>refs(e).forEach(([to,k])=>{if(ids0.has(to)&&to!==e.id){const lab=relLabel(e,k);if(!AF.hideRel.has(lab))all.push([e.id,to,lab])}}));
 const q=AF.q.trim().toLowerCase();
 if(q){const m=new Set(vis.filter(e=>(e.name||'').toLowerCase().includes(q)).map(e=>e.id)),keep=new Set(m);all.forEach(([a,b])=>{if(m.has(a))keep.add(b);if(m.has(b))keep.add(a)});vis=vis.filter(e=>keep.has(e.id))}
 if(AF.depth>0&&S.sel&&vis.some(e=>e.id===S.sel)){
  const adj=new Map();all.forEach(([a,b])=>{(adj.get(a)||adj.set(a,[]).get(a)).push(b);(adj.get(b)||adj.set(b,[]).get(b)).push(a)});
  const seen=new Set([S.sel]);let fr=[S.sel];for(let i=0;i<AF.depth;i++){const nx=[];fr.forEach(x=>(adj.get(x)||[]).forEach(y=>{if(!seen.has(y)){seen.add(y);nx.push(y)}}));fr=nx}
  vis=vis.filter(e=>seen.has(e.id));
 }
 const ids=new Set(vis.map(e=>e.id)),deg={};edgeList=all.filter(([a,b])=>ids.has(a)&&ids.has(b));
 edgeList.forEach(([a,b])=>{deg[a]=(deg[a]||0)+1;deg[b]=(deg[b]||0)+1});
 vis.forEach(e=>{
  if(!pos.has(e.id))pos.set(e.id,new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(22));
  const t=T[e.type],col=new THREE.Color(t.c),r=.8+Math.min(deg[e.id]||0,7)*.17;
  const m=new THREE.Mesh(sphereGeo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:dark?.45:.25,roughness:.35,transparent:true}));
  m.scale.setScalar(r);m.userData.id=e.id;
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:col,transparent:true,depthWrite:false,blending:dark?THREE.AdditiveBlending:THREE.NormalBlending}));h.scale.setScalar(5.5);m.add(h);
  G.add(m);meshes.push(m);
  const lab=document.createElement('div');lab.className='lab';lab.style.setProperty('--c',t.c);lab.innerHTML=`<i class="dot"></i>${esc(e.name||'Untitled')}`;$('#labels').appendChild(lab);
  nodes.set(e.id,{m,h,lab,r});
 });
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(edgeList.length*6),3));
 lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:getComputedStyle(document.documentElement).getPropertyValue('--edge').trim()||'#7f9cc4',transparent:true,opacity:.5}));lines.frustumCulled=false;G.add(lines);
 const gk=groupFn();layout(vis,gk);
 if(gk){const m=new Map();vis.forEach(e=>{const k=gk(e);if(!k)return;(m.get(k)||m.set(k,[]).get(k)).push(e)});
  m.forEach((es,k)=>{const c=new THREE.Vector3();es.forEach(e=>c.add(pos.get(e.id)));c.multiplyScalar(1/es.length);const meta=groupMeta(k);
   const lab=document.createElement('div');lab.className='cl';lab.textContent=meta.name;$('#labels').appendChild(lab);
   const h=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:new THREE.Color(meta.c),transparent:true,depthWrite:false,opacity:dark?.2:.14,blending:dark?THREE.AdditiveBlending:THREE.NormalBlending}));h.position.copy(c);h.scale.setScalar(9+es.length*3.2);G.add(h);
   clusters.push({c,lab})})}
 edgeList.forEach(([a,b,lab])=>{const el=document.createElement('div');el.className='el';el.textContent=lab;el.style.opacity=0;$('#labels').appendChild(el);elabs.push({a,b,el})});
 focus();
}
function layout(vis,gk){
 const P=vis.map(e=>pos.get(e.id)),ix=new Map(vis.map((e,i)=>[e.id,i])),n=P.length>80?70:260,d=new THREE.Vector3();let C=null;
 if(gk){const keys=[...new Set(vis.map(gk).filter(Boolean))],R=12+7*Math.sqrt(keys.length),cen=new Map(keys.map((k,i)=>{const y=keys.length>1?1-2*(i+.5)/keys.length:0,r=Math.sqrt(1-y*y),a=i*2.399963;return[k,new THREE.Vector3(Math.cos(a)*r*R,y*R,Math.sin(a)*r*R)]}));C=vis.map(e=>{const k=gk(e);return k?cen.get(k):null})}
 for(let it=0;it<n;it++){
  const a=1-it/n,F=P.map(()=>new THREE.Vector3());
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){d.subVectors(P[i],P[j]);d.multiplyScalar(30/Math.max(d.lengthSq(),.5));F[i].add(d);F[j].sub(d)}
  edgeList.forEach(([x,y])=>{const i=ix.get(x),j=ix.get(y);d.subVectors(P[j],P[i]);const l=d.length();d.normalize().multiplyScalar((l-9)*(C?.03:.05));F[i].add(d);F[j].sub(d)});
  P.forEach((p,i)=>{F[i].addScaledVector(p,-.012);if(C&&C[i])F[i].addScaledVector(d.subVectors(C[i],p),.05);p.add(F[i].clampLength(0,1.5).multiplyScalar(.3+a))});
 }
}
function relLabels(){const s=new Set();live().forEach(e=>T[e.type].f.forEach(([k,l,ty])=>{if(ty.startsWith('ref:'))s.add(l)}));return[...s].sort()}
function renderAF(){
 const rl=relLabels(),gr=[['none','No grouping'],['type','By entry type'],...rl.map(l=>['f:'+l,'By '+l.toLowerCase()])];
 $('#afil').innerHTML=`<div class="afh" data-afo><span>Filters and layout</span><span>${AF.open?'▾':'▸'}</span></div>${AF.open?`<div class="afs"><input type="search" id="af-q" placeholder="Find a name…" value="${esc(AF.q)}" aria-label="Find in the Atlas">
 <label class="afk">Show<select id="af-d" aria-label="How much to show">${[[0,'Everything'],[1,'Selected + 1 step'],[2,'Selected + 2 steps'],[3,'Selected + 3 steps']].map(([v,n])=>`<option value="${v}" ${AF.depth===v?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="afk">Group<select id="af-g" aria-label="Group nodes">${gr.map(([v,n])=>`<option value="${esc(v)}" ${AF.group===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 <label class="afk">Link names<select id="af-e" aria-label="Link names">${[['sel','Near the selection'],['all','On every link'],['off','Hidden']].map(([v,n])=>`<option value="${v}" ${AF.edges===v?'selected':''}>${n}</option>`).join('')}</select></label>
 <div><small>Kinds of link to show</small><div class="afl">${rl.map(l=>`<label><input type="checkbox" data-afr="${esc(l)}" ${AF.hideRel.has(l)?'':'checked'}> ${esc(l)}</label>`).join('')||'<small>No links yet</small>'}</div></div></div>`:''}`;
}
(function(){
 const el=$('#afil');
 el.addEventListener('click',ev=>{if(ev.target.closest('[data-afo]')){AF.open=!AF.open;renderAF()}});
 el.addEventListener('input',ev=>{if(ev.target.id==='af-q'){AF.q=ev.target.value;dirty=true}});
 el.addEventListener('change',ev=>{const t=ev.target;
  if(t.id==='af-d'){AF.depth=+t.value;dirty=true}else if(t.id==='af-g'){AF.group=t.value;dirty=true}else if(t.id==='af-e')AF.edges=t.value;
  else if(t.dataset.afr!==undefined){t.checked?AF.hideRel.delete(t.dataset.afr):AF.hideRel.add(t.dataset.afr);dirty=true}});
})();
function focus(){
 const sel=S.sel&&nodes.has(S.sel)?S.sel:null,nb=new Set([sel]);
 edgeList.forEach(([a,b])=>{if(a===sel)nb.add(b);if(b===sel)nb.add(a)});
 const fq=AF.q.trim().toLowerCase();
 nodes.forEach((n,id)=>{const ee=get(id),dim=sel?!nb.has(id):(!!fq&&!(ee&&(ee.name||'').toLowerCase().includes(fq)));n.dim=dim;n.m.material.opacity=dim?.3:1;n.h.material.opacity=dim?.1:(dark?.6:.4);n.lab.classList.toggle('sel',id===sel)});
 card();
}
function card(){
 const e=get(S.sel),c=$('#card');
 if(!e||!nodes.has(e.id)){c.classList.remove('on');return}
 const t=T[e.type],rows=t.f.filter(([k,,ty])=>ty!=='long'&&!fsec(e,k)&&(ty.startsWith('ref:')?vals(e,k).some(get):e.f[k])).map(([k,l,ty])=>`<div class="r"><span>${l}</span><b>${esc(ty.startsWith('ref:')?vals(e,k).map(get).filter(Boolean).map(x=>x.name).join(', '):e.f[k])}</b></div>`).join('');
 const lf=t.f.find(f=>f[2]==='long'&&!fsec(e,f[0])),tx=lf&&e.f[lf[0]]?e.f[lf[0]]:'';
 c.innerHTML=`<span class="badge" style="--c:${t.c}"><i class="dot"></i>${esc(t.l)}</span><h2>${esc(e.name)}</h2>${rows}${tx?`<p class="bl">${esc(tx.length>170?tx.slice(0,170)+'…':tx)}</p>`:''}<h4>Connected to</h4><div class="chips">${conns(e).map(chip).join('')||'<em style="color:var(--mut)">No links yet</em>'}</div><button class="btn pri" data-open="${e.id}">Open in Codex</button>`;
 c.classList.add('on');
}
$('#card').onclick=ev=>{const b=ev.target.closest('[data-nav],[data-open]');if(!b)return;if(b.dataset.open){setView('codex')}else{S.sel=b.dataset.nav;AF.depth?dirty=true:focus()}};
function legend(){$('#legend').innerHTML=Object.entries(T).map(([k,t])=>`<div class="lg ${hid.has(k)?'off':''}" data-t="${k}" style="--c:${t.c}"><i class="dot"></i>${esc(t.p)}</div>`).join('')}
$('#legend').onclick=ev=>{const l=ev.target.closest('.lg');if(!l)return;const k=l.dataset.t;hid.has(k)?hid.delete(k):hid.add(k);dirty=true;legend()};
function frame(t){
 requestAnimationFrame(frame);
 if(S.view!=='map'||!R)return;
 if(dirty)rebuild();
 idle++;if(idle>240&&!S.sel&&ST.autoRotate&&!ST.calm)th+=.0015;
 stars.rotation.y+=.0002;
 const sn=S.sel&&nodes.get(S.sel);tgt.lerp(sn?sn.m.position:zero,.05);
 cam.position.set(tgt.x+rad*Math.sin(ph)*Math.sin(th),tgt.y+rad*Math.cos(ph),tgt.z+rad*Math.sin(ph)*Math.cos(th));cam.lookAt(tgt);cam.updateMatrixWorld();
 const w=$('#map').clientWidth,h=$('#map').clientHeight;let i=0;
 nodes.forEach((n,id)=>{
  const p=pos.get(id);n.m.position.set(p.x,p.y+(ST.float&&!ST.calm?Math.sin(t/900+i)*.22:0),p.z);i++;
  n.m.scale.setScalar(n.r*(id===hov?1.25:id===S.sel?1.3:1));
  V.copy(n.m.position).project(cam);
  const dist=cam.position.distanceTo(n.m.position),op=Math.max(.25,Math.min(1,1.6-dist/(rad*1.3)))*(n.dim?.3:1);
  n.lab.style.opacity=V.z>1||(!ST.labels&&id!==S.sel)?0:op;n.lab.style.transform=`translate(${(V.x*.5+.5)*w}px,${(-V.y*.5+.5)*h}px)`;
 });
 clusters.forEach(c=>{V.copy(c.c).project(cam);c.lab.style.opacity=V.z>1?0:.8;c.lab.style.transform=`translate(${(V.x*.5+.5)*w}px,${(-V.y*.5+.5)*h}px)`});
 elabs.forEach(l=>{const a=nodes.get(l.a),b=nodes.get(l.b);if(!a||!b)return;const on=AF.edges==='all'||(AF.edges==='sel'&&(l.a===S.sel||l.b===S.sel||l.a===hov||l.b===hov));V.copy(a.m.position).add(b.m.position).multiplyScalar(.5).project(cam);l.el.style.opacity=on&&V.z<1?1:0;l.el.style.transform=`translate(${(V.x*.5+.5)*w}px,${(-V.y*.5+.5)*h}px) translate(-50%,-50%)`});
 if(lines){const a=lines.geometry.attributes.position;edgeList.forEach(([x,y],k)=>{const p=nodes.get(x).m.position,q=nodes.get(y).m.position;a.array.set([p.x,p.y,p.z,q.x,q.y,q.z],k*6)});a.needsUpdate=true}
 R.render(sc,cam);
}
function showMap(){if(!R&&!initMap())return false;resize();return true}

