/* ---------- Atlas (canvas, no 3D library) ---------- */
/* A drifting star chart. Every entry is a star, every link a thread of light. Drawn on a plain 2D canvas with
   its own little 3D camera, so it can zoom far out, be dragged around and glow N steps away from the selection. */
let dark=true,hov=null;
const nodes=new Map(),pos=new Map(),hid=new Set();
let edgeList=[],clusters=[];
const AT={cv:null,c:null,w:0,h:0,dpr:1,th:.8,ph:1.15,rad:60,rg:60,tg:{x:0,y:0,z:0},cen:{x:0,y:0,z:0},pan:{x:0,y:0,z:0},idle:0,fit:true,stars:null,bound:30,lastSel:null,
 ptrs:new Map(),moved:0,btn:0,pan0:false,dist:new Map(),glowE:[],bright:null,adj:new Map(),raf:0,sprites:new Map(),font:'system-ui,sans-serif',pal:{}};
const AF={q:'',depth:0,group:'type',edges:'sel',glow:1,hideRel:new Set(),open:true};
const LIGHT_THEMES=['light','inkwell'];
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?!LIGHT_THEMES.includes(t):matchMedia('(prefers-color-scheme:dark)').matches};
const atRGB=h=>{h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16)||0;return[n>>16&255,n>>8&255,n&255]};
const atMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const atRGBA=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
function atSprite(c){const k=c.map(Math.round).join(',');let s=AT.sprites.get(k);if(s)return s;
 s=document.createElement('canvas');s.width=s.height=96;const x=s.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,`rgba(${k},1)`);g.addColorStop(.22,`rgba(${k},.55)`);g.addColorStop(.55,`rgba(${k},.14)`);g.addColorStop(1,`rgba(${k},0)`);x.fillStyle=g;x.fillRect(0,0,96,96);AT.sprites.set(k,s);return s}
function initMap(){
 const cv=document.createElement('canvas');cv.id='atc';$('#map').prepend(cv);AT.cv=cv;AT.c=cv.getContext('2d');
 const rs=getComputedStyle(document.body).fontFamily;if(rs)AT.font=rs;
 const sr=rngA(11);AT.stars=Array.from({length:ST.lowgfx?260:620},()=>{const a=sr()*6.2832,z=sr()*2-1,r=Math.sqrt(1-z*z);return{x:Math.cos(a)*r,y:z,z:Math.sin(a)*r,s:.4+sr()*1.2,p:sr()*6.28,c:sr()<.2?[255,214,170]:sr()<.4?[170,200,255]:[255,255,255]}});
 themeScene();
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);AT.ptrs.set(e.pointerId,[e.clientX,e.clientY]);AT.moved=0;AT.idle=0;AT.btn=e.button;AT.pan0=e.button!==0||e.shiftKey||e.altKey;if(AT.pan0)cv.style.cursor='move'});
 cv.addEventListener('pointermove',e=>{
  const p=AT.ptrs.get(e.pointerId);
  if(p){const dx=e.clientX-p[0],dy=e.clientY-p[1];AT.idle=0;AT.moved+=Math.abs(dx)+Math.abs(dy);
   if(AT.ptrs.size===1){if(AT.pan0)atPan(dx,dy);else{AT.th-=dx*.006;AT.ph=Math.min(Math.PI-.15,Math.max(.15,AT.ph-dy*.006))}AT.ptrs.set(e.pointerId,[e.clientX,e.clientY])}
   else{const o=[...AT.ptrs.entries()],q=o.find(([id])=>id!==e.pointerId),d0=Math.hypot(p[0]-q[1][0],p[1]-q[1][1]);AT.ptrs.set(e.pointerId,[e.clientX,e.clientY]);const d1=Math.hypot(e.clientX-q[1][0],e.clientY-q[1][1]);atZoom(d0/(d1||d0));atPan(dx/2,dy/2)}
  }else{const id=atHit(e);if(id!==hov){hov=id;cv.style.cursor=id?'pointer':'grab'}}});
 const up=e=>{const was=AT.ptrs.has(e.pointerId);AT.ptrs.delete(e.pointerId);cv.style.cursor=hov?'pointer':'grab';
  if(was&&AT.moved<6&&AT.ptrs.size===0&&e.type==='pointerup'&&e.button===0&&!AT.pan0){const id=atHit(e);S.sel=id||null;if(id)AT.pan.x=AT.pan.y=AT.pan.z=0;AF.depth?dirty=true:focus()}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('dblclick',e=>{if(!atHit(e))atFit(true)});
 cv.addEventListener('wheel',e=>{e.preventDefault();AT.idle=0;atZoom(1+Math.max(-.5,Math.min(.5,e.deltaY*(e.ctrlKey?.01:.0012))))},{passive:false});
 document.addEventListener('keydown',e=>{if(S.view!=='map'||e.ctrlKey||e.metaKey||e.altKey)return;const t=document.activeElement&&document.activeElement.tagName;if(/INPUT|TEXTAREA|SELECT/.test(t||'')||(document.activeElement&&document.activeElement.isContentEditable))return;
  const k=e.key.toLowerCase(),st=AT.rad*.06;let h=true;
  if(k==='arrowleft'||k==='a')atPanW(-st,0);else if(k==='arrowright'||k==='d')atPanW(st,0);else if(k==='arrowup'||k==='w')atPanW(0,st);else if(k==='arrowdown'||k==='s')atPanW(0,-st);
  else if(k==='+'||k==='=')atZoom(.85);else if(k==='-'||k==='_')atZoom(1.18);else if(k==='0')atFit(true);else h=false;
  if(h){e.preventDefault();AT.idle=0}});
 $('#atool').addEventListener('click',e=>{const b=e.target.closest('[data-az]');if(!b)return;const a=b.dataset.az;if(a==='in')atZoom(.7);else if(a==='out')atZoom(1.45);else atFit(true);AT.idle=0});
 new ResizeObserver(resize).observe($('#map'));resize();AT.raf=requestAnimationFrame(frame);return true;
}
function rngA(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const atMaxRad=()=>Math.max(420,AT.bound*8);
function atZoom(f){AT.rg=Math.min(atMaxRad(),Math.max(6,AT.rg*f))}
function atPanW(x,y){const r=AT.r,u=AT.u;if(!r)return;AT.pan.x+=r.x*x+u.x*y;AT.pan.y+=r.y*x+u.y*y;AT.pan.z+=r.z*x+u.z*y}
function atPan(dx,dy){const s=2*AT.rad*Math.tan(27.5*Math.PI/180)/Math.max(1,AT.h);atPanW(-dx*s,dy*s)}
function atFit(now){
 AT.pan.x=AT.pan.y=AT.pan.z=0;
 const asp=AT.w/Math.max(1,AT.h);AT.rg=Math.min(atMaxRad(),Math.max(28,AT.bound*2.35*Math.max(1,1.15/Math.max(.55,asp))));if(now===2)AT.rad=AT.rg}
function atHit(e){const r=AT.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bz=1e9;
 nodes.forEach((n,id)=>{if(n.z<1||n.sh)return;const d=Math.hypot(n.sx-x,n.sy-y);if(d<=Math.max(n.rp+5,10)&&n.z<bz){bz=n.z;best=id}});return best}
function resize(){const el=$('#map'),w=el.clientWidth,h=el.clientHeight;if(!AT.cv||!w)return;AT.dpr=ST.lowgfx?1:Math.min(devicePixelRatio||1,2);AT.w=w;AT.h=h;AT.cv.width=Math.round(w*AT.dpr);AT.cv.height=Math.round(h*AT.dpr)}
function atDpr(){resize()}
function themeScene(){dark=isDark();const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim();
 AT.pal={bg:g('--bg')||(dark?'#080d15':'#e6ecf2'),tx:g('--tx')||(dark?'#e6edf6':'#18222e'),mut:g('--mut')||'#8aa',edge:atRGB(g('--edge').startsWith('#')?g('--edge'):(dark?'#7f9cc4':'#5d7898'))};dirty=true}
const relLabel=(e,k)=>{const f=T[e.type].f.find(f=>f[0]===k);return f?f[1]:k};
function groupFn(){
 if(AF.group==='none')return null;if(AF.group==='type')return e=>e.type;
 const lab=AF.group.slice(2);return e=>{const f=T[e.type].f.find(f=>f[1]===lab&&f[2].startsWith('ref:'));if(!f)return null;return vals(e,f[0]).find(get)||null};
}
const groupMeta=k=>AF.group==='type'?{name:T[k].p,c:T[k].c}:(get(k)?{name:get(k).name||'Untitled',c:T[get(k).type].c}:{name:'',c:'#888888'});
function rebuild(){
 dirty=false;dark=isDark();nodes.clear();clusters=[];AT.sprites.clear();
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
 const gk=groupFn(),fresh=vis.some(e=>!pos.has(e.id));
 const cen=gk?atCentres(vis,gk):null;
 vis.forEach(e=>{
  if(!pos.has(e.id)){const c=cen&&cen.get(gk(e));const j=()=>(Math.random()-.5)*(c?9:22);pos.set(e.id,{x:(c?c.x:0)+j(),y:(c?c.y:0)+j(),z:(c?c.z:0)+j()})}
  const t=T[e.type],rgb=atRGB(t.c);
  nodes.set(e.id,{id:e.id,e,t,rgb,r:.8+Math.min(deg[e.id]||0,8)*.14,deg:deg[e.id]||0,sx:0,sy:0,sz:0,z:0,rp:4,dim:false,sh:false,ph:Math.random()*6.28,name:e.name||'Untitled'})});
 atLayout(vis,gk,cen,fresh);
 if(gk){const m=new Map();vis.forEach(e=>{const k=gk(e);if(!k)return;(m.get(k)||m.set(k,[]).get(k)).push(e)});
  m.forEach((es,k)=>{const c={x:0,y:0,z:0};es.forEach(e=>{const p=pos.get(e.id);c.x+=p.x;c.y+=p.y;c.z+=p.z});c.x/=es.length;c.y/=es.length;c.z/=es.length;
   let rr=0;es.forEach(e=>{const p=pos.get(e.id);rr=Math.max(rr,Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z))});const meta=groupMeta(k);
   clusters.push({c,name:meta.name,rgb:atRGB(meta.c),r:rr+7,n:es.length,sx:0,sy:0,z:0})})}
 AT.adj=new Map();edgeList.forEach(([a,b])=>{(AT.adj.get(a)||AT.adj.set(a,[]).get(a)).push(b);(AT.adj.get(b)||AT.adj.set(b,[]).get(b)).push(a)});
 // centre and size of the whole chart
 const c0={x:0,y:0,z:0};let n0=0;nodes.forEach((n,id)=>{const p=pos.get(id);c0.x+=p.x;c0.y+=p.y;c0.z+=p.z;n0++});
 if(n0){c0.x/=n0;c0.y/=n0;c0.z/=n0}AT.cen=c0;let b=10;nodes.forEach((n,id)=>{const p=pos.get(id);b=Math.max(b,Math.hypot(p.x-c0.x,p.y-c0.y,p.z-c0.z))});AT.bound=b+4;
 if(AT.fit&&AT.w){atFit(2);AT.fit=false;AT.tg={x:c0.x,y:c0.y,z:c0.z}}
 AT.rings=null;
 focus();
}
function atCentres(vis,gk){const keys=[...new Set(vis.map(gk).filter(Boolean))],R=16+11*Math.sqrt(keys.length);
 return new Map(keys.map((k,i)=>{const y=keys.length>1?1-2*(i+.5)/keys.length:0,r=Math.sqrt(1-y*y),a=i*2.399963;return[k,{x:Math.cos(a)*r*R,y:y*R*.8,z:Math.sin(a)*r*R}]}))}
function atLayout(vis,gk,cen,fresh){
 const P=vis.map(e=>pos.get(e.id)),n=P.length,ix=new Map(vis.map((e,i)=>[e.id,i]));
 const iters=n>900?50:n>400?90:n>150?150:260,its=fresh?iters:Math.round(iters*.35);
 const C=gk&&cen?vis.map(e=>{const k=gk(e);return k?cen.get(k):null}):null;
 const F=P.map(()=>({x:0,y:0,z:0}));
 for(let it=0;it<its;it++){
  const a=1-it/its;F.forEach(f=>{f.x=f.y=f.z=0});
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let dx=P[i].x-P[j].x,dy=P[i].y-P[j].y,dz=P[i].z-P[j].z;const l=dx*dx+dy*dy+dz*dz+1.5,s=40/(l*Math.sqrt(l));dx*=s;dy*=s;dz*=s;F[i].x+=dx;F[i].y+=dy;F[i].z+=dz;F[j].x-=dx;F[j].y-=dy;F[j].z-=dz}
  edgeList.forEach(([x,y])=>{const i=ix.get(x),j=ix.get(y);if(i==null||j==null)return;let dx=P[j].x-P[i].x,dy=P[j].y-P[i].y,dz=P[j].z-P[i].z;const l=Math.hypot(dx,dy,dz)||1,s=(l-8)*(C?.014:.05)/l;dx*=s;dy*=s;dz*=s;F[i].x+=dx;F[i].y+=dy;F[i].z+=dz;F[j].x-=dx;F[j].y-=dy;F[j].z-=dz});
  for(let i=0;i<n;i++){const p=P[i],f=F[i];f.x-=p.x*.02;f.y-=p.y*.02;f.z-=p.z*.02;if(C&&C[i]){f.x+=(C[i].x-p.x)*.06;f.y+=(C[i].y-p.y)*.06;f.z+=(C[i].z-p.z)*.06}
   const l=Math.hypot(f.x,f.y,f.z),m=l>1.5?1.5/l:1,k=(.3+a)*m;p.x+=f.x*k;p.y+=f.y*k;p.z+=f.z*k}
 }
}
function relLabels(){const s=new Set();live().forEach(e=>T[e.type].f.forEach(([k,l,ty])=>{if(ty.startsWith('ref:'))s.add(l)}));return[...s].sort()}
function renderAF(){
 const rl=relLabels(),gr=[['none','No grouping'],['type','By entry type'],...rl.map(l=>['f:'+l,'By '+l.toLowerCase()])];
 const st=n=>n===0?'':`Selected + ${n} step${n>1?'s':''}`;
 $('#afil').innerHTML=`<div class="afh" data-afo><span>Filters and layout</span><span>${AF.open?'▾':'▸'}</span></div>${AF.open?`<div class="afs"><input type="search" id="af-q" placeholder="Find a name…" value="${esc(AF.q)}" aria-label="Find in the Atlas">
 <label class="afk">Show<select id="af-d" aria-label="How much to show">${[0,1,2,3,4,5].map(v=>`<option value="${v}" ${AF.depth===v?'selected':''}>${v?st(v):'Everything'}</option>`).join('')}</select></label>
 <label class="afk">Glowing links<select id="af-w" aria-label="How far the glowing links reach">${[0,1,2,3,4,5].map(v=>`<option value="${v}" ${AF.glow===v?'selected':''}>${v?st(v):'Off'}</option>`).join('')}</select></label>
 <label class="afk">Group<select id="af-g" aria-label="Group nodes">${gr.map(([v,n])=>`<option value="${esc(v)}" ${AF.group===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 <label class="afk">Link names<select id="af-e" aria-label="Link names">${[['sel','Near the selection'],['all','On every link'],['off','Hidden']].map(([v,n])=>`<option value="${v}" ${AF.edges===v?'selected':''}>${n}</option>`).join('')}</select></label>
 <div><small>Kinds of link to show</small><div class="afl">${rl.map(l=>`<label><input type="checkbox" data-afr="${esc(l)}" ${AF.hideRel.has(l)?'':'checked'}> ${esc(l)}</label>`).join('')||'<small>No links yet</small>'}</div></div></div>`:''}`;
}
(function(){
 const el=$('#afil');
 el.addEventListener('click',ev=>{if(ev.target.closest('[data-afo]')){AF.open=!AF.open;renderAF()}});
 el.addEventListener('input',ev=>{if(ev.target.id==='af-q'){AF.q=ev.target.value;dirty=true}});
 el.addEventListener('change',ev=>{const t=ev.target;
  if(t.id==='af-d'){AF.depth=+t.value;dirty=true}else if(t.id==='af-w'){AF.glow=+t.value;focus()}else if(t.id==='af-g'){AF.group=t.value;dirty=true;AT.fit=true}else if(t.id==='af-e')AF.edges=t.value;
  else if(t.dataset.afr!==undefined){t.checked?AF.hideRel.delete(t.dataset.afr):AF.hideRel.add(t.dataset.afr);dirty=true}});
})();
/* who is lit up: the selection, and everything within the glow reach. Links within reach glow, fading with distance */
function focus(){
 const sel=S.sel&&nodes.has(S.sel)?S.sel:null,reach=Math.max(1,AF.glow),dist=new Map();
 if(sel){dist.set(sel,0);let fr=[sel];for(let i=1;i<=reach;i++){const nx=[];fr.forEach(x=>(AT.adj.get(x)||[]).forEach(y=>{if(!dist.has(y)){dist.set(y,i);nx.push(y)}}));fr=nx}}
 AT.dist=dist;AT.glowE=[];
 if(sel&&AF.glow>0)edgeList.forEach(([a,b,lab])=>{const da=dist.get(a),db=dist.get(b);if(da==null||db==null)return;const m=Math.min(da,db);if(m<AF.glow)AT.glowE.push({a,b,lab,k:1-.58*m/AF.glow,from:da<=db?a:b})});
 const fq=AF.q.trim().toLowerCase();
 nodes.forEach((n,id)=>{n.dim=sel?!dist.has(id):(!!fq&&!(n.name||'').toLowerCase().includes(fq));n.lv=sel?(dist.has(id)?1-(dist.get(id)/(reach+1))*.45:0):1});
 AT.sel=sel;card();
}
function card(){
 const e=get(S.sel),c=$('#card');
 if(!e||!nodes.has(e.id)){c.classList.remove('on');return}
 const t=T[e.type],rows=t.f.filter(([k,,ty])=>ty!=='long'&&!fsec(e,k)&&(ty.startsWith('ref:')?vals(e,k).some(get):e.f[k])).map(([k,l,ty])=>`<div class="r"><span>${l}</span><b>${esc(ty.startsWith('ref:')?vals(e,k).map(get).filter(Boolean).map(x=>x.name).join(', '):e.f[k])}</b></div>`).join('');
 const lf=t.f.find(f=>f[2]==='long'&&!fsec(e,f[0])),tx=lf&&e.f[lf[0]]?e.f[lf[0]]:'';
 c.innerHTML=`<span class="badge" style="--c:${t.c}"><i class="dot"></i>${esc(t.l)}</span><h2>${esc(e.name)}</h2>${rows}${tx?`<p class="bl">${esc(tx.length>170?tx.slice(0,170)+'…':tx)}</p>`:''}<h4>Connected to</h4><div class="chips">${conns(e).map(chip).join('')||'<em style="color:var(--mut)">No links yet</em>'}</div><button class="btn pri" data-open="${e.id}">Open in Codex</button>`;
 c.classList.add('on');
}
$('#card').onclick=ev=>{const b=ev.target.closest('[data-nav],[data-open]');if(!b)return;if(b.dataset.open){setView('codex')}else{S.sel=b.dataset.nav;AT.pan.x=AT.pan.y=AT.pan.z=0;AF.depth?dirty=true:focus()}};
function legend(){$('#legend').innerHTML=Object.entries(T).map(([k,t])=>`<div class="lg ${hid.has(k)?'off':''}" data-t="${k}" style="--c:${t.c}"><i class="dot"></i>${esc(t.p)}</div>`).join('')}
$('#legend').onclick=ev=>{const l=ev.target.closest('.lg');if(!l)return;const k=l.dataset.t;hid.has(k)?hid.delete(k):hid.add(k);dirty=true;legend()};
/* ---- drawing ---- */
function atCam(){
 const sx=Math.sin(AT.ph)*Math.sin(AT.th),cy=Math.cos(AT.ph),sz=Math.sin(AT.ph)*Math.cos(AT.th),tg=AT.tg;
 AT.cp={x:tg.x+AT.rad*sx,y:tg.y+AT.rad*cy,z:tg.z+AT.rad*sz};
 const f={x:-sx,y:-cy,z:-sz};let rx=-f.z,rz=f.x;const rl=Math.hypot(rx,rz)||1;const r={x:rx/rl,y:0,z:rz/rl};
 AT.f=f;AT.r=r;AT.u={x:r.y*f.z-r.z*f.y,y:r.z*f.x-r.x*f.z,z:r.x*f.y-r.y*f.x};AT.F=(AT.h/2)/Math.tan(27.5*Math.PI/180)}
function atP(p,o){const c=AT.cp,f=AT.f,r=AT.r,u=AT.u,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;o.z=dx*f.x+dy*f.y+dz*f.z;
 if(o.z<.5){o.sx=o.sy=-9999;o.k=0;return o}const k=AT.F/o.z;o.k=k;o.sx=AT.w/2+(dx*r.x+dy*r.y+dz*r.z)*k;o.sy=AT.h/2-(dx*u.x+dy*u.y+dz*u.z)*k;return o}
function frame(t){
 AT.raf=requestAnimationFrame(frame);
 if(S.view!=='map'||!AT.cv||!AT.w)return;
 if(dirty)rebuild();
 const c=AT.c,w=AT.w,h=AT.h,RMo=RM||ST.calm;
 AT.idle++;if(AT.idle>240&&!S.sel&&ST.autoRotate&&!RMo)AT.th+=.0015;
 if(S.sel!==AT.lastSel){AT.lastSel=S.sel;AT.pan.x=AT.pan.y=AT.pan.z=0;if(S.sel&&nodes.has(S.sel))focus()}
 const sn=S.sel&&nodes.get(S.sel),sp=sn&&pos.get(S.sel),g=sp||AT.cen;
 const gx=g.x+AT.pan.x,gy=g.y+AT.pan.y,gz=g.z+AT.pan.z,tg=AT.tg;tg.x+=(gx-tg.x)*.08;tg.y+=(gy-tg.y)*.08;tg.z+=(gz-tg.z)*.08;
 AT.rad+=(AT.rg-AT.rad)*(RMo?1:.16);
 atCam();
 c.setTransform(AT.dpr,0,0,AT.dpr,0,0);c.clearRect(0,0,w,h);
 const add=dark?'lighter':'source-over',span=Math.max(24,AT.bound)*1.7;
 atStars(c,t,dark);
 atRings(c,t);
 // positions on screen
 nodes.forEach((n,id)=>{const p=pos.get(id);const fl=ST.float&&!RMo?Math.sin(t/900+n.ph)*.22:0;n.wx=p.x;n.wy=p.y+fl;n.wz=p.z;atP({x:n.wx,y:n.wy,z:n.wz},n);
  n.rp=Math.max(2.2,n.r*.62*n.k*(id===hov?1.22:id===S.sel?1.3:1));const dz=(n.z-AT.rad)/span;n.fade=Math.max(.2,Math.min(1,1-dz*.7));n.sh=n.z<1||n.sx<-60||n.sx>w+60||n.sy<-60||n.sy>h+60});
 // nebulae behind the clusters
 clusters.forEach(cl=>{atP(cl.c,cl);if(cl.z<1)return;const rr=Math.max(30,cl.r*cl.k*1.25);c.globalCompositeOperation=add;c.globalAlpha=dark?(AT.sel?.07:.12):.1;const sp2=atSprite(cl.rgb);c.drawImage(sp2,cl.sx-rr,cl.sy-rr,rr*2,rr*2)});
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 // base links
 const sel=AT.sel,baseA=sel?(dark?.07:.08):(dark?.24:.3);
 c.lineWidth=1;
 edgeList.forEach(([a,b])=>{const A=nodes.get(a),B=nodes.get(b);if(!A||!B||A.z<1||B.z<1||(A.sh&&B.sh))return;
  const f=Math.min(A.fade,B.fade),m=atMix(A.rgb,B.rgb,.5),mix=atMix(m,AT.pal.edge,.55);
  c.strokeStyle=atRGBA(mix,baseA*f*(A.dim&&B.dim&&AT.sel?.6:1));c.beginPath();c.moveTo(A.sx,A.sy);c.lineTo(B.sx,B.sy);c.stroke()});
 // glowing links
 if(sel&&AT.glowE.length){
  c.globalCompositeOperation=add;c.lineCap='round';
  AT.glowE.forEach(ge=>{const A=nodes.get(ge.a),B=nodes.get(ge.b);if(!A||!B||A.z<1||B.z<1)return;
   const ca=dark?A.rgb:atMix(A.rgb,[0,0,0],.25),cb=dark?B.rgb:atMix(B.rgb,[0,0,0],.25),k=ge.k*Math.min(1,.55+Math.min(A.fade,B.fade)*.45);
   const gr=c.createLinearGradient(A.sx,A.sy,B.sx,B.sy);
   [[9,.1],[3.6,.28],[1.3,.9]].forEach(([lw,al],i)=>{gr.addColorStop(0,atRGBA(ca,al*k));gr.addColorStop(1,atRGBA(cb,al*k));c.strokeStyle=gr;c.lineWidth=lw*(dark?1:.7);c.beginPath();c.moveTo(A.sx,A.sy);c.lineTo(B.sx,B.sy);c.stroke()});
  });
  if(!RMo)AT.glowE.forEach((ge,i)=>{if(i>260)return;const from=nodes.get(ge.from),to=nodes.get(ge.from===ge.a?ge.b:ge.a);if(!from||!to||from.z<1||to.z<1)return;
   const u=((t*.00026*(.8+(i%5)*.13)+i*.371)%1),x=from.sx+(to.sx-from.sx)*u,y=from.sy+(to.sy-from.sy)*u,col=atMix(from.rgb,to.rgb,u),s=atSprite(dark?atMix(col,[255,255,255],.35):atMix(col,[0,0,0],.2)),r=(7+ge.k*5)*Math.min(1.6,Math.max(.5,from.k*.9));c.globalAlpha=Math.sin(u*Math.PI)*.95*ge.k;c.drawImage(s,x-r,y-r,r*2,r*2)});
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
 }
 // stars (the entries), far ones first
 const order=[...nodes.values()].filter(n=>!n.sh).sort((a,b)=>b.z-a.z);
 order.forEach(n=>{const lv=sel?(n.dim?.22:1):(n.dim?.25:1),al=lv*n.fade,hl=n.id===hov||n.id===sel;
  const col=dark?n.rgb:atMix(n.rgb,[0,0,0],.12),gs=n.rp*(hl?6.5:4.8);
  c.globalCompositeOperation=add;c.globalAlpha=al*(dark?(sel&&!n.dim?.95:.62):.4)*(hl?1:.9);c.drawImage(atSprite(col),n.sx-gs,n.sy-gs,gs*2,gs*2);
  c.globalCompositeOperation='source-over';c.globalAlpha=al;
  const g2=c.createRadialGradient(n.sx-n.rp*.3,n.sy-n.rp*.3,n.rp*.1,n.sx,n.sy,n.rp);g2.addColorStop(0,atRGBA(atMix(col,[255,255,255],dark?.7:.45),1));g2.addColorStop(.55,atRGBA(col,1));g2.addColorStop(1,atRGBA(atMix(col,[0,0,0],.35),1));
  c.fillStyle=g2;c.beginPath();c.arc(n.sx,n.sy,n.rp,0,6.2832);c.fill()});
 c.globalAlpha=1;
 // ring round the selection
 if(sn&&!sn.sh){c.save();c.translate(sn.sx,sn.sy);c.rotate(RMo?0:t*.0006);c.strokeStyle=atRGBA(dark?[160,240,220]:[20,120,110],.8);c.lineWidth=1.4;c.setLineDash([5,7]);c.beginPath();c.arc(0,0,sn.rp+8,0,6.2832);c.stroke();c.restore()}
 atLabels(c,t,span);
 AT.hudT=t;
}
function atStars(c,t,dk){
 const r=AT.r,u=AT.u,f=AT.f,F=AT.F,w=AT.w,h=AT.h;if(!dk){c.fillStyle='rgba(90,110,140,.35)';}
 AT.stars.forEach(s=>{const z=s.x*f.x+s.y*f.y+s.z*f.z;if(z<.08)return;const x=w/2+(s.x*r.x+s.y*r.y+s.z*r.z)/z*F*.9,y=h/2-(s.x*u.x+s.y*u.y+s.z*u.z)/z*F*.9;if(x<-4||x>w+4||y<-4||y>h+4)return;
  const tw=RM?1:.6+.4*Math.sin(t*.0014+s.p);if(dk){c.fillStyle=`rgba(${s.c[0]},${s.c[1]},${s.c[2]},${.22+.5*tw*Math.min(1,s.s)})`}else c.fillStyle=`rgba(80,100,130,${.14+.2*tw})`;c.fillRect(x,y,s.s,s.s)})}
/* faint chart rings on the ground, like an old star map */
function atRings(c,t){
 const R0=AT.bound*1.35,step=(()=>{const raw=R0/5,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p})(),cen=AT.cen,o={},o2={};
 const a=AT.sel?(dark?.05:.07):(dark?.1:.12);c.strokeStyle=dark?`rgba(150,185,235,${a})`:`rgba(60,80,110,${a})`;c.lineWidth=1;
 for(let r=step;r<=R0+step*.5;r+=step){c.beginPath();let pen=false;for(let i=0;i<=72;i++){const an=i/72*6.2832;atP({x:cen.x+Math.cos(an)*r,y:cen.y,z:cen.z+Math.sin(an)*r},o);if(o.k===0){pen=false;continue}if(pen)c.lineTo(o.sx,o.sy);else{c.moveTo(o.sx,o.sy);pen=true}}c.stroke()}
 const rr=Math.floor(R0/step+.5)*step;c.beginPath();for(let i=0;i<12;i++){const an=i/12*6.2832;atP(cen,o);atP({x:cen.x+Math.cos(an)*rr,y:cen.y,z:cen.z+Math.sin(an)*rr},o2);if(o.k===0||o2.k===0)continue;c.moveTo(o.sx,o.sy);c.lineTo(o2.sx,o2.sy)}c.stroke()}
/* names, placed so they do not pile on top of each other */
function atLabels(c,t,span){
 const w=AT.w,h=AT.h,placed=[],tx=dark?'#e8eefb':'#1b2736',halo=dark?'rgba(5,8,18,.85)':'rgba(240,244,250,.9)';
 const fits=(x,y,tw,th)=>{for(const r of placed)if(x<r[0]+r[2]&&x+tw>r[0]&&y<r[1]+r[3]&&y+th>r[1])return false;return true};
 // cluster names
 c.textBaseline='middle';c.textAlign='center';
 clusters.forEach(cl=>{if(cl.z<1)return;const rr=Math.max(26,cl.r*cl.k),y=cl.sy-rr*.9-6;if(cl.sx<-80||cl.sx>w+80||y<0||y>h)return;
  if(!(()=>{c.font='700 13px serif';const m=c.measureText(cl.name.toUpperCase()).width*1.25;return fits(cl.sx-m/2,y-11,m,22)})())return;
  c.font=`700 ${Math.max(13,Math.min(22,13+cl.k*cl.r*.04))}px "Cormorant Garamond",Georgia,serif`;const nm=cl.name.toUpperCase().split('').join(' ');
  c.lineWidth=4;c.strokeStyle=halo;c.fillStyle=atRGBA(dark?atMix(cl.rgb,[255,255,255],.35):atMix(cl.rgb,[0,0,0],.3),AT.sel?.45:.88);c.strokeText(nm,cl.sx,y);c.fillText(nm,cl.sx,y);const m=c.measureText(nm);placed.push([cl.sx-m.width/2,y-11,m.width,22])});
 c.textAlign='left';
 const cand=[];
 nodes.forEach(n=>{if(n.sh||n.z<1)return;const hl=n.id===S.sel||n.id===hov,near=AT.dist.has(n.id)&&AT.sel;
  if(!ST.labels&&!hl)return;
  const pr=hl?1e6:near?1e5-(AT.dist.get(n.id)||0)*1e3:(n.deg*3+n.r*8)*n.fade*n.k*.6+n.k*40;
  cand.push({n,pr,hl,near})});
 cand.sort((a,b)=>b.pr-a.pr);
 const cap=cand.length>70?46:70;let count=0;
 for(const k of cand){const n=k.n;if(!k.hl&&!k.near&&(count>=cap||n.fade<.3||n.dim&&AT.sel))continue;
  const fs=k.hl?14:Math.max(10.5,Math.min(13.5,10+n.k*.35));c.font=`${k.hl?'700':'500'} ${fs}px ${AT.font}`;
  const tw=c.measureText(n.name).width,x=n.sx+n.rp+7,y=n.sy-fs*.55;
  if(!k.hl&&!fits(x-2,y-2,tw+4,fs+4))continue;
  placed.push([x-2,y-2,tw+4,fs+4]);count++;
  c.globalAlpha=k.hl?1:Math.min(1,.4+n.fade*.6)*(n.dim&&AT.sel?.4:1);c.lineWidth=3.5;c.strokeStyle=halo;c.strokeText(n.name,x,n.sy);c.fillStyle=tx;c.fillText(n.name,x,n.sy);c.globalAlpha=1}
 // link names
 if(AF.edges!=='off'){
  c.textAlign='center';c.font=`500 11px ${AT.font}`;
  const each=ge=>{const A=nodes.get(ge.a),B=nodes.get(ge.b);if(!A||!B||A.z<1||B.z<1)return;const x=(A.sx+B.sx)/2,y=(A.sy+B.sy)/2;if(x<0||x>w||y<0||y>h)return;const tw=c.measureText(ge.lab).width+12;if(!fits(x-tw/2,y-8,tw,16))return;placed.push([x-tw/2,y-8,tw,16]);
   c.fillStyle=dark?'rgba(8,12,24,.82)':'rgba(240,244,250,.9)';c.strokeStyle=dark?'rgba(150,180,230,.4)':'rgba(60,90,130,.35)';c.lineWidth=1;c.beginPath();c.roundRect?c.roundRect(x-tw/2,y-8,tw,16,8):c.rect(x-tw/2,y-8,tw,16);c.fill();c.stroke();c.fillStyle=dark?'#b9c7de':'#4a5b70';c.fillText(ge.lab,x,y+.5)};
  if(AF.edges==='all')edgeList.slice(0,400).forEach(([a,b,lab])=>each({a,b,lab}));
  else{const keep=new Set([S.sel,hov].filter(Boolean));edgeList.forEach(([a,b,lab])=>{if(keep.has(a)||keep.has(b))each({a,b,lab})})}
 }
 c.textAlign='left';c.textBaseline='alphabetic';
}
function showMap(){if(!AT.cv&&!initMap())return false;resize();if(!AT.raf)AT.raf=requestAnimationFrame(frame);return true}
/* ---------- /Atlas ---------- */
