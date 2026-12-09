/* ===== Maps, part 4: labels, pins, tools, mouse and touch ===== */
const MP_RANK={capital:0,city:1,town:2,village:3,poi:3};
const MP_COLS=['#e0674e','#4e9be0','#6cc067','#e0b84e','#a76ce0','#e07fb0','#4ec9c0','#c98a52','#8c9be0','#a3c24e'];
function mpWaterLab(st){return st.dark?[150,214,236]:st.mono?st.lab:[56,92,128]}
function mpSamples(x,y,a,w,fs){const n=Math.max(1,Math.ceil(w/(fs*.75))),out=[],c=Math.cos(a),sn=Math.sin(a);for(let i=0;i<n;i++){const t=n===1?0:(i/(n-1)-.5)*(w-fs*.5);out.push([x+c*t,y+sn*t,fs*.52])}return out}
function mpSampHit(S,out){for(const a of out)for(const b of S){const d=a[2]+b[2];if((a[0]-b[0])**2+(a[1]-b[1])**2<d*d)return true}return false}
function mpDrawRegionNames(ctx,M,st,ox,oy,k,placed){
 if(!M.rl)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 for(const c of M.rl){const r=M.regions.find(a=>a.id===c.id);if(!r||r.lab===0||!r.n)continue;
  let fs=Math.min(Math.sqrt(c.a)*.085,c.w*.05)*k;fs=Math.max(0,Math.min(fs,40));if(fs<10)continue;
  const x=ox+c.x*k,y=oy+c.y*k;ctx.save();ctx.translate(x,y);ctx.rotate(c.ang||0);
  ctx.font=`700 ${fs}px ${st.font}`;ctx.letterSpacing=(fs*.24)+'px';const t=r.n.toUpperCase(),col=mpHex(r.c&&r.c.length===7?r.c:'#888888'),
   tc=st.dark?mpMix(col,[255,255,255],.55):mpMix(col,[30,20,10],.5);
  ctx.lineWidth=Math.max(2,fs*.2);ctx.strokeStyle=mpRGBA(st.labHalo,.55);ctx.strokeText(t,0,0);ctx.fillStyle=mpRGBA(tc,.88);ctx.fillText(t,0,0);const w0=ctx.measureText(t).width;ctx.restore();(placed.s=placed.s||[]).push(...mpSamples(x,y,c.ang||0,w0,fs))}
 ctx.restore()}
const MP_LRANK={town:0,note:0,sea:1,land:2,mount:3,lake:4,river:5};
function mpDrawLabels(ctx,M,st,ox,oy,k,placed,hits,live){
 const sel=MPS.sel,z=k/MPS.kfit,loc=mpSize(M.size).cls==='local';placed.s=placed.s||[];
 const list=M.labels.slice().sort((a,b)=>(a.a?1:0)-(b.a?1:0)||(MP_LRANK[a.k]||0)-(MP_LRANK[b.k]||0)||b.sz-a.sz);
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 for(const l of list){const fs=l.sz*k*((l.k==='sea'||l.k==='land')?.6:l.k==='lake'?.8:1),minF=l.k==='river'||l.k==='note'?6.5:8;if(fs<minF||fs>170)continue;
  if(l.a&&!loc&&((l.k==='mount'||l.k==='lake')&&z<1.2||l.k==='river'&&z<1.7))continue;
  const x=ox+l.x*k,y=oy+l.y*k;if(x<-300||y<-300||x>MPS.cw+300||y>MPS.ch+300)continue;
  const up=l.k==='sea'||l.k==='land'||l.k==='lake',it=l.k==='sea'||l.k==='lake'||l.k==='river'||l.k==='mount',isSel=sel&&sel.k==='label'&&sel.id===l.id;
  ctx.save();ctx.font=`${it?'italic ':''}${l.k==='town'?700:l.k==='sea'?500:600} ${fs}px ${st.font}`;ctx.letterSpacing=((l.sp||0)*fs)+'px';
  const t=up?String(l.t).toUpperCase():String(l.t),w=ctx.measureText(t).width,sm=mpSamples(x,y,l.rot||0,w,fs);
  if(l.a&&!isSel&&mpSampHit(placed.s,sm)){ctx.restore();continue}
  ctx.translate(x,y);ctx.rotate(l.rot||0);const col=(l.k==='sea'||l.k==='lake'||l.k==='river')?mpWaterLab(st):st.lab;
  ctx.lineWidth=Math.max(2,fs*.2);ctx.strokeStyle=mpRGBA(st.labHalo,st.dark?.8:.85);ctx.strokeText(t,0,0);ctx.fillStyle=mpRGBA(col,1);ctx.fillText(t,0,0);
  if(isSel){ctx.strokeStyle='rgba(255,210,90,.95)';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.strokeRect(-w/2-6,-fs*.62,w+12,fs*1.24);ctx.setLineDash([])}
  ctx.restore();placed.s.push(...sm);
  if(w<fs*7&&!(l.rot&&Math.abs(l.rot)>.35)){placed.push([x-w/2,y-fs*.55,w,fs*1.1])}
  if(live)hits.push({k:'label',id:l.id,x,y,w:w+12,h:fs*1.3,rot:l.rot||0})}
 ctx.restore()}
function mpPinVisible(p,M,z,cls){if(!p.a||cls==='local')return true;const r=MP_RANK[p.t]==null?3:MP_RANK[p.t];return r<=1||(r<=2&&z>=1.05)||z>=(cls==='region'?1.05:1.8)}
function mpPinPx(p,z){return 13*(p.sz||1)*Math.min(1.5,Math.max(.8,Math.pow(Math.max(.2,z),.22)))}
function mpDrawPins(ctx,M,st,ox,oy,k,placed,hits,live){
 const z=k/MPS.kfit,cls=mpSize(M.size).cls,list=M.pins.filter(p=>mpPinVisible(p,M,z,cls)).sort((a,b)=>(MP_RANK[a.t]==null?3:MP_RANK[a.t])-(MP_RANK[b.t]==null?3:MP_RANK[b.t]));
 const sel=MPS.sel,hov=MPS.hover;ctx.save();ctx.textAlign='center';ctx.lineJoin='round';
 const bg=st.pinBg,fg=st.pinFg;
 for(const p of list){const x=ox+p.x*k,y=oy+p.y*k;if(x<-40||y<-40||x>MPS.cw+40||y>MPS.ch+40)continue;
  const r=mpPinPx(p,z),isSel=sel&&sel.k==='pin'&&sel.id===p.id,isHov=hov&&hov.k==='pin'&&hov.id===p.id,cap=p.t==='capital';
  const fill=p.c?mpHex(p.c):bg,ink=p.c?[255,255,255]:fg;
  ctx.save();ctx.shadowColor=st.dark?'rgba(0,0,0,.6)':'rgba(40,24,10,.45)';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
  ctx.beginPath();ctx.arc(x,y,r*(isHov?1.1:1),0,6.283);ctx.fillStyle=mpRGBA(fill,.97);ctx.fill();ctx.restore();
  ctx.lineWidth=cap?2.2:1.5;ctx.strokeStyle=isSel?'rgba(255,214,96,1)':mpRGBA(p.c?mpMix(fill,[0,0,0],.45):fg,.95);ctx.stroke();
  if(cap||isSel){ctx.beginPath();ctx.arc(x,y,r+3,0,6.283);ctx.lineWidth=isSel?2.2:1.2;ctx.strokeStyle=isSel?'rgba(255,214,96,.9)':mpRGBA(st.dark?[238,204,128]:fg,.7);ctx.stroke()}
  const ic=mpIconPath(p.k)||mpIconPath('map-location-dot');
  if(ic){const sc=r*1.18/512;ctx.save();ctx.translate(x-ic.w*sc/2,y-256*sc);ctx.scale(sc,sc);ctx.fillStyle=mpRGBA(ink,1);ctx.fill(ic.p);ctx.restore()}
  if(p.e||p.m){ctx.beginPath();ctx.arc(x+r*.72,y-r*.72,Math.max(3,r*.27),0,6.283);ctx.fillStyle=p.m?'#4e9be0':'#e0b84e';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.stroke()}
  let nameBox=null;
  if(p.n&&p.lab!==0&&(!p.a||cls==='local'||z>=1.05||(MP_RANK[p.t]||3)<=1)){
   const fs=Math.max(10.5,Math.min(21,r*(p.t==='capital'?1.15:1.02)));ctx.font=`${p.t==='capital'||p.t==='city'?700:600} ${fs}px ${st.font}`;ctx.letterSpacing='0px';
   const w=ctx.measureText(p.n).width,bx=x-w/2-2,by=y+r+2,rect=[bx,by,w+4,fs*1.15];
   let hit=false;for(const q of placed){if(rect[0]<q[0]+q[2]&&rect[0]+rect[2]>q[0]&&rect[1]<q[1]+q[3]&&rect[1]+rect[3]>q[1]){hit=true;break}}
   if(!hit&&placed.s)for(const q of placed.s){if(q[0]+q[2]>rect[0]&&q[0]-q[2]<rect[0]+rect[2]&&q[1]+q[2]>rect[1]&&q[1]-q[2]<rect[1]+rect[3]){hit=true;break}}
   if(!hit||isSel||isHov){ctx.textBaseline='top';ctx.lineWidth=Math.max(2.4,fs*.24);ctx.strokeStyle=mpRGBA(st.labHalo,.9);ctx.strokeText(p.n,x,y+r+2);ctx.fillStyle=mpRGBA(st.lab,1);ctx.fillText(p.n,x,y+r+2);placed.push(rect);nameBox=rect}}
  placed.push([x-r,y-r,r*2,r*2]);
  if(live)hits.push({k:'pin',id:p.id,x,y,r:r+4})}
 ctx.restore()}
function mpDrawTool(ctx,M,st,ox,oy,k){
 const m=MPS.mouse,t=MPS.tool,px=1;
 if(MPS.drawing&&MPS.drawing.pts.length){const d=MPS.drawing,pts=d.pts.map(p=>[ox+p[0]*k,oy+p[1]*k]);if(m&&MPS.edit)pts.push([m.sx,m.sy]);
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='rgba(255,220,100,.95)';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.setLineDash([]);
  d.pts.forEach(p=>{ctx.beginPath();ctx.arc(ox+p[0]*k,oy+p[1]*k,4,0,6.283);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='rgba(60,40,10,.9)';ctx.lineWidth=1.5;ctx.stroke()});ctx.restore()}
 if(!m||!MPS.edit||(MPS.drag&&MPS.drag.pan)||MPS.busy)return;
 if(t==='region'||t==='terrain'||t==='sculpt'){const rc=mpBrushR(M)*k;ctx.save();ctx.beginPath();ctx.arc(m.sx,m.sy,rc,0,6.283);
  const reg=t==='region'&&M.regions.find(r=>r.id===MPS.reg),col=reg?reg.c:(t==='terrain'?(MPS.bio>0&&MP_BIO[MPS.bio]?MP_BIO[MPS.bio][3]:'#ffffff'):'#ffffff');
  ctx.fillStyle=mpRGBA(mpHex(col),.2);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=mpRGBA(mpHex(col),.95);ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(m.sx,m.sy,rc+1.5,0,6.283);ctx.lineWidth=1;ctx.strokeStyle='rgba(0,0,0,.4)';ctx.stroke();ctx.restore()}
 else if(t==='pin'){const ic=mpIconPath(MPS.icon);ctx.save();ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(m.sx,m.sy,13*MPS.ps,0,6.283);ctx.fillStyle=mpRGBA(st.pinBg,1);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=mpRGBA(st.pinFg,1);ctx.stroke();
  if(ic){const sc=13*MPS.ps*1.18/512;ctx.translate(m.sx-ic.w*sc/2,m.sy-256*sc);ctx.scale(sc,sc);ctx.fillStyle=mpRGBA(st.pinFg,1);ctx.fill(ic.p)}ctx.restore()}}
function mpBrushR(M){return Math.max(2,MPS.br*M.gw/220)}
/* ----- undo ----- */
function mpSnap(kinds){const M=MPS.M;if(!M)return;kinds=kinds||{};
 const s={meta:JSON.stringify({pins:M.meta.pins,labels:M.meta.labels,regions:M.meta.regions}),paths:JSON.stringify(M.paths),kinds};
 if(kinds.h)s.h=M.h.slice();if(kinds.bio)s.bio=M.bio.slice();if(kinds.reg)s.reg=M.reg.slice();
 MPS.undo.push(s);if(MPS.undo.length>20)MPS.undo.shift();MPS.redo=[];mpUndoBtns()}
function mpRestore(s){const M=MPS.M,k=s.kinds||{};
 const d=JSON.parse(s.meta);M.meta.pins=d.pins;M.meta.labels=d.labels;M.meta.regions=d.regions;M.pins=d.pins;M.labels=d.labels;M.regions=d.regions;M.paths=JSON.parse(s.paths);
 if(s.h)M.h.set(s.h);if(s.bio)M.bio.set(s.bio);if(s.reg)M.reg.set(s.reg);
 if(k.h||k.bio){mpDeriveTerrain(M,true);mpBake(M,M.meta.style,M.meta.season);M.ver++;M.tile=null}
 mpRegBuild(M);if(MPS.sel&&!mpFindSel())MPS.sel=null;mpTouch(true);mpPanels();mpDirty();mpScheduleTile()}
function mpUndo(){const M=MPS.M;if(!M||!MPS.undo.length)return;const s=MPS.undo.pop(),k=s.kinds||{};
 const cur={meta:JSON.stringify({pins:M.meta.pins,labels:M.meta.labels,regions:M.meta.regions}),paths:JSON.stringify(M.paths),kinds:k};if(k.h)cur.h=M.h.slice();if(k.bio)cur.bio=M.bio.slice();if(k.reg)cur.reg=M.reg.slice();
 MPS.redo.push(cur);mpRestore(s);mpUndoBtns()}
function mpRedo(){const M=MPS.M;if(!M||!MPS.redo.length)return;const s=MPS.redo.pop(),k=s.kinds||{};
 const cur={meta:JSON.stringify({pins:M.meta.pins,labels:M.meta.labels,regions:M.meta.regions}),paths:JSON.stringify(M.paths),kinds:k};if(k.h)cur.h=M.h.slice();if(k.bio)cur.bio=M.bio.slice();if(k.reg)cur.reg=M.reg.slice();
 MPS.undo.push(cur);mpRestore(s);mpUndoBtns()}
function mpUndoBtns(){const u=$('#mpundo'),r=$('#mpredo');if(u)u.disabled=!MPS.undo.length;if(r)r.disabled=!MPS.redo.length}
function mpFindSel(){const M=MPS.M,s=MPS.sel;if(!M||!s)return null;
 if(s.k==='pin')return M.pins.find(p=>p.id===s.id);if(s.k==='label')return M.labels.find(p=>p.id===s.id);if(s.k==='region')return M.regions.find(p=>p.id===s.id);if(s.k==='path')return M.paths.find(p=>p.id===s.id);return null}
/* ----- region growing (the "infect" tool) ----- */
function mpGrow(M,rid,cx,cy,rc,mode,over,water){
 const{gw,gh,h,sea,reg}=M,nz=MPS.nz||(MPS.nz=mpNoise('grow'));
 const R=Math.ceil(rc*1.5)+3,x0=Math.max(0,Math.floor(cx-R)),y0=Math.max(0,Math.floor(cy-R)),x1=Math.min(gw,Math.ceil(cx+R)),y1=Math.min(gh,Math.ceil(cy+R));
 let bb=[x0,y0,x1,y1];
 if(mode<0){for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const k=j*gw+i;if(reg[k]!==rid)continue;const d=Math.hypot(i+.5-cx,j+.5-cy);if(d<=rc*(1+.2*nz(i*.07,j*.07)))reg[k]=0}return bb}
 // look for the nearest existing patch so the border can reach out to the click
 let sx=null,sy=null,sd=1e9;const S2=Math.ceil(rc*3.4),a0=Math.max(0,Math.floor(cx-S2)),b0=Math.max(0,Math.floor(cy-S2)),a1=Math.min(gw,Math.ceil(cx+S2)),b1=Math.min(gh,Math.ceil(cy+S2)),st=Math.max(1,Math.floor(rc/10));
 for(let j=b0;j<b1;j+=st)for(let i=a0;i<a1;i+=st){if(reg[j*gw+i]!==rid)continue;const d=Math.hypot(i-cx,j-cy);if(d<sd){sd=d;sx=i;sy=j}}
 const cap=sx!=null&&sd>rc*.85;if(cap){bb=[Math.min(x0,sx-R),Math.min(y0,sy-R),Math.max(x1,sx+R),Math.max(y1,sy+R)].map((v,i)=>i<2?Math.max(0,Math.floor(v)):Math.ceil(v));bb[2]=Math.min(gw,bb[2]);bb[3]=Math.min(gh,bb[3])}
 const X0=bb[0],Y0=bb[1],X1=bb[2],Y1=bb[3],hw=rc*.5;
 for(let j=Y0;j<Y1;j++)for(let i=X0;i<X1;i++){const px=i+.5,py=j+.5;let ok=Math.hypot(px-cx,py-cy)<=rc*(1+.28*nz(i*.07,j*.07));
  if(!ok&&cap){const dx=cx-sx,dy=cy-sy,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-sx)*dx+(py-sy)*dy)/L)),d=Math.hypot(px-(sx+dx*t),py-(sy+dy*t));ok=d<=hw*(1+.35*nz(i*.11,j*.11))}
  if(!ok)continue;const k=j*gw+i;if(!water&&h[k]<sea)continue;if(reg[k]&&reg[k]!==rid&&!over)continue;reg[k]=rid}
 return bb}
function mpGrowSmooth(M,rid,bb,over,water){const{gw,gh,h,sea,reg}=M,[x0,y0,x1,y1]=bb,w=x1-x0,hh=y1-y0,cp=new Uint8Array(w*hh);
 for(let j=0;j<hh;j++)for(let i=0;i<w;i++)cp[j*w+i]=reg[(y0+j)*gw+x0+i];
 for(let j=1;j<hh-1;j++)for(let i=1;i<w-1;i++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&cp[(j+dy)*w+i+dx]===rid)c++;
  const k=(y0+j)*gw+x0+i,cur=cp[j*w+i];
  if(cur===rid&&c<=2)reg[k]=0;else if(cur!==rid&&c>=6&&(water||h[k]>=sea)&&(!cur||over))reg[k]=rid}}
function mpRegLive(bb){const M=MPS.M;mpRegPaint(M,bb[0],bb[1],bb[2],bb[3]);mpDirty();clearTimeout(MPS.rgT);MPS.rgT=setTimeout(()=>{mpDeriveRegions(M);mpRegPaths(M);mpDirty()},110)}
function mpNewRegion(name){const M=MPS.M;let id=1;const used=new Set(M.regions.map(r=>r.id));while(used.has(id)&&id<250)id++;if(id>=250){toast('That is the most regions a map can hold.');return null}
 const r={id,n:name||'Region '+id,c:MP_COLS[(id-1)%MP_COLS.length],lab:1};M.regions.push(r);MPS.reg=id;return r}
/* ----- terrain brushes ----- */
function mpStroke(M,fn,x,y){ // call fn along the path from the last point
 const d=MPS.drag,rc=mpBrushR(M),sp=Math.max(1,rc*.3);let bb=null;
 const dab=(a,b)=>{const q=fn(a,b);if(q)bb=bb?[Math.min(bb[0],q[0]),Math.min(bb[1],q[1]),Math.max(bb[2],q[2]),Math.max(bb[3],q[3])]:q};
 if(!d.last){dab(x,y);d.last=[x,y];return bb}
 const dx=x-d.last[0],dy=y-d.last[1],L=Math.hypot(dx,dy);if(L<sp*.6)return null;const n=Math.max(1,Math.round(L/sp));
 for(let i=1;i<=n;i++)dab(d.last[0]+dx*i/n,d.last[1]+dy*i/n);d.last=[x,y];return bb}
function mpSculpt(M,mode,cx,cy,rc,s,h0){
 const{gw,gh,h,sea}=M,nz=MPS.nz2||(MPS.nz2=mpNoise('sculpt')),R=Math.ceil(rc)+1,x0=Math.max(0,Math.floor(cx-R)),y0=Math.max(0,Math.floor(cy-R)),x1=Math.min(gw,Math.ceil(cx+R)),y1=Math.min(gh,Math.ceil(cy+R)),w=x1-x0,hh=y1-y0;
 let tmp=null;if(mode==='smooth'){tmp=new Float32Array(w*hh);for(let j=0;j<hh;j++)for(let i=0;i<w;i++){let a=0,c=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x0+i+dx,yy=y0+j+dy;if(xx<0||yy<0||xx>=gw||yy>=gh)continue;a+=h[yy*gw+xx];c++}tmp[j*w+i]=a/c}}
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const d=Math.hypot(i+.5-cx,j+.5-cy)/rc;if(d>=1)continue;const k=j*gw+i,f=1-d*d,wgt=f*f,v=h[k];let nv=v;
  switch(mode){
   case'raise':nv=v+wgt*s*.022;break;case'lower':nv=v-wgt*s*.022;break;
   case'smooth':nv=v+(tmp[(j-y0)*w+i-x0]-v)*Math.min(1,wgt*s*1.3);break;
   case'flatten':nv=v+(h0-v)*Math.min(1,wgt*s*.5);break;
   case'mountains':{const rg=1-Math.abs(nz(i*.09,j*.09));nv=v+wgt*s*(.018+.05*rg*rg);break}
   case'hills':{const n=.5+.5*nz(i*.07,j*.07);nv=v+wgt*s*.016*(.4+n);if(nv>sea+.3&&nv>v)nv=Math.max(v,sea+.3);break}
   case'lake':if(d<.92)nv=v+(Math.min(v,sea-.05)-v)*Math.min(1,wgt*s*1.8);break;
   case'sea':nv=v+(Math.min(v,sea-.2)-v)*Math.min(1,wgt*s*1.6);break;
   case'land':if(v<sea+.08)nv=v+(sea+.07+.03*nz(i*.1,j*.1)-v)*Math.min(1,wgt*s*1.6);break;
   case'volcano':{const dd=Math.min(1,d),cone=sea+.62*Math.pow(1-dd,1.45)-(dd<.16?.2*(1-dd/.16):0);if(cone>v)nv=v+(cone-v)*(dd<.9?1:(1-dd)/.1);break}}
  h[k]=Math.max(0,Math.min(1,nv))}
 return[x0,y0,x1,y1]}
function mpPaintBio(M,cx,cy,rc,id){const{gw,gh,h,sea,bio}=M,nz=MPS.nz||(MPS.nz=mpNoise('grow')),R=Math.ceil(rc*1.3)+1,x0=Math.max(0,Math.floor(cx-R)),y0=Math.max(0,Math.floor(cy-R)),x1=Math.min(gw,Math.ceil(cx+R)),y1=Math.min(gh,Math.ceil(cy+R));
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){if(Math.hypot(i+.5-cx,j+.5-cy)>rc*(1+.18*nz(i*.09,j*.09)))continue;bio[j*gw+i]=id}
 return[x0,y0,x1,y1]}
function mpTerrainLive(M,bb){mpUpdateRect(M,bb[0],bb[1],bb[2],bb[3]);M.tdirty=true;mpDirty();clearTimeout(MPS.tfT)}
function mpTerrainDone(){const M=MPS.M;if(!M||!M.tdirty)return;clearTimeout(MPS.tfT);MPS.tfT=setTimeout(()=>{if(MPS.drag)return;mpBusy('Refreshing the map…');setTimeout(()=>{try{mpDeriveTerrain(M,true);mpBake(M,M.meta.style,M.meta.season);M.ver++;M.tile=null;M.tdirty=false}catch(e){console.error(e)}mpBusy('');mpDirty();mpScheduleTile()},30)},420)}
function mpTerrainAction(M,x,y,first){
 const t=MPS.tool,rc=mpBrushR(M),d=MPS.drag;
 if(t==='sculpt'){if(MPS.sc==='volcano'){if(!first)return;const bb=mpSculpt(M,'volcano',x,y,rc*1.6,1,0);mpTerrainLive(M,bb);return}
  if(MPS.sc==='flatten'&&d.h0==null)d.h0=M.h[Math.min(M.gh-1,y|0)*M.gw+Math.min(M.gw-1,x|0)];
  const bb=mpStroke(M,(a,b)=>mpSculpt(M,MPS.sc,a,b,rc,MPS.str,d.h0),x,y);if(bb)mpTerrainLive(M,bb)}
 else if(t==='terrain'){const b=MPS.bio;
  if(typeof b==='string'&&b!=='auto'){const mode={ocean:'sea',lake:'lake',land:'land'}[b];const bb=mpStroke(M,(a,c)=>mpSculpt(M,mode,a,c,rc,Math.max(.7,MPS.str),0),x,y);if(bb)mpTerrainLive(M,bb)}
  else{const id=b==='auto'?0:b;const bb=mpStroke(M,(a,c)=>mpPaintBio(M,a,c,rc,id),x,y);if(bb)mpTerrainLive(M,bb)}}}
/* ----- hit testing ----- */
function mpHit(sx,sy){const hs=MPS.hits;
 for(let i=hs.length-1;i>=0;i--){const q=hs[i];
  if(q.k==='pin'){if(Math.hypot(sx-q.x,sy-q.y)<=q.r)return q}
  else{const dx=sx-q.x,dy=sy-q.y,c=Math.cos(-q.rot),s=Math.sin(-q.rot),lx=dx*c-dy*s,ly=dx*s+dy*c;if(Math.abs(lx)<=q.w/2&&Math.abs(ly)<=q.h/2)return q}}
 // paths
 const M=MPS.M,w=mpS2W(sx,sy),tol=7/MPS.v.k;let best=null,bd=tol;
 for(const p of M.paths){const pts=p.pts;if(!pts||pts.length<2)continue;const n=p.closed?pts.length:pts.length-1;
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((w[0]-a[0])*dx+(w[1]-a[1])*dy)/L)),d=Math.hypot(w[0]-(a[0]+dx*t),w[1]-(a[1]+dy*t));if(d<bd){bd=d;best={k:'path',id:p.id}}}}
 if(best)return best;
 const i=Math.floor(w[0]),j=Math.floor(w[1]);if(i>=0&&j>=0&&i<M.gw&&j<M.gh){const r=M.reg[j*M.gw+i];if(r)return{k:'region',id:r}}
 return null}
function mpCanvasPt(e){const r=$('#mpc').getBoundingClientRect();return{sx:e.clientX-r.left,sy:e.clientY-r.top}}
/* ----- pointer handling ----- */
function mpDown(e){const M=MPS.M;if(!M||MPS.busy)return;const cv=$('#mpc');cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);
 const q=mpCanvasPt(e);MPS.ptrs=MPS.ptrs||new Map();MPS.ptrs.set(e.pointerId,q);
 if(MPS.ptrs.size===2){MPS.drag={pinch:1,d0:0,k0:MPS.v.k};const a=[...MPS.ptrs.values()];MPS.drag.d0=Math.hypot(a[0].sx-a[1].sx,a[0].sy-a[1].sy);return}
 const w=mpS2W(q.sx,q.sy),t=MPS.tool,edit=MPS.edit,pan=e.button===1||e.button===2&&t!=='region'&&t!=='path'||MPS.space;
 MPS.mouse={...q,wx:w[0],wy:w[1]};
 if(pan||!edit||t==='hand'){const hit=!pan&&mpHit(q.sx,q.sy);
  if(hit&&edit&&(hit.k==='pin'||hit.k==='label')&&e.button===0){mpSnap();const o=hit.k==='pin'?M.pins.find(p=>p.id===hit.id):M.labels.find(p=>p.id===hit.id);MPS.drag={move:o,kind:hit.k,ox:o.x-w[0],oy:o.y-w[1],sx:q.sx,sy:q.sy,moved:false,hit};return}
  MPS.drag={pan:1,sx:q.sx,sy:q.sy,vx:MPS.v.x,vy:MPS.v.y,moved:false,hit,btn:e.button};$('#mpc').classList.add('grab');return}
 if(e.button===2&&t==='path'){if(MPS.drawing){MPS.drawing.pts.pop();if(!MPS.drawing.pts.length)MPS.drawing=null;mpDirty()}return}
 if(t==='pin'){mpSnap();const p={id:mpId(),x:w[0],y:w[1],t:'poi',k:MPS.icon,n:'New place',sz:MPS.ps,lab:1};M.pins.push(p);MPS.sel={k:'pin',id:p.id};mpTouch(false);mpPanels(true);mpDirty();return}
 if(t==='label'){mpSnap();const sz=MPS.lsz*M.gw/512*(MPS.lt==='land'||MPS.lt==='sea'?2.6:1),l={id:mpId(),x:w[0],y:w[1],t:MPS.lt==='town'?'New town':MPS.lt==='sea'?'New Sea':MPS.lt==='lake'?'New Lake':MPS.lt==='mount'?'New Mountains':MPS.lt==='river'?'New River':'New label',sz:Math.round(sz*10)/10,rot:0,k:MPS.lt,sp:MPS.lt==='land'||MPS.lt==='sea'||MPS.lt==='lake'?.3:.1};M.labels.push(l);MPS.sel={k:'label',id:l.id};mpTouch(false);mpPanels(true);mpDirty();return}
 if(t==='erase'){const hit=mpHit(q.sx,q.sy);if(hit&&hit.k!=='region'){mpSnap();mpDelete(hit)}return}
 if(t==='path'){const d=MPS.drawing||(MPS.drawing={t:MPS.pt,pts:[]});const last=d.pts[d.pts.length-1];if(last&&Math.hypot(last[0]-w[0],last[1]-w[1])*MPS.v.k<3)return;d.pts.push([w[0],w[1]]);mpDirty();return}
 if(t==='region'){let r=M.regions.find(a=>a.id===MPS.reg);if(!r){r=M.regions[0]||mpNewRegion();MPS.reg=r.id;mpPanels(true)}
  mpSnap({reg:1});const sh=e.button===2||e.altKey?-1:1;MPS.drag={region:1,mode:sh,over:!e.shiftKey,bb:null,last:null};mpRegionAct(e,w);return}
 if(t==='terrain'||t==='sculpt'){mpSnap({h:1,bio:1});MPS.drag={terr:1,last:null,h0:null};mpTerrainAction(M,w[0],w[1],true);return}}
function mpRegionAct(e,w){const M=MPS.M,d=MPS.drag,rc=mpBrushR(M),r=M.regions.find(a=>a.id===MPS.reg);if(!r)return;
 const bb=mpStroke(M,(a,b)=>mpGrow(M,r.id,a,b,rc,d.mode,d.over,!!r.cw),w[0],w[1]);
 if(bb){d.bb=d.bb?[Math.min(d.bb[0],bb[0]),Math.min(d.bb[1],bb[1]),Math.max(d.bb[2],bb[2]),Math.max(d.bb[3],bb[3])]:bb;mpRegLive(bb)}}
function mpMove(e){const M=MPS.M;if(!M)return;const q=mpCanvasPt(e),w=mpS2W(q.sx,q.sy);MPS.mouse={...q,wx:w[0],wy:w[1]};
 if(MPS.ptrs&&MPS.ptrs.has(e.pointerId))MPS.ptrs.set(e.pointerId,q);const d=MPS.drag;
 if(d&&d.pinch&&MPS.ptrs.size>=2){const a=[...MPS.ptrs.values()],dd=Math.hypot(a[0].sx-a[1].sx,a[0].sy-a[1].sy),k=Math.max(MPS.kfit*.3,Math.min(60,d.k0*dd/Math.max(1,d.d0))),cx=(a[0].sx+a[1].sx)/2,cy=(a[0].sy+a[1].sy)/2,ww=mpS2W(cx,cy);MPS.v.k=k;MPS.v.x=ww[0]-(cx-MPS.cw/2)/k;MPS.v.y=ww[1]-(cy-MPS.ch/2)/k;mpDirty();return}
 if(d){
  if(d.pan){const dx=q.sx-d.sx,dy=q.sy-d.sy;if(!d.moved&&Math.hypot(dx,dy)>4)d.moved=true;if(d.moved){MPS.v.x=d.vx-dx/MPS.v.k;MPS.v.y=d.vy-dy/MPS.v.k;mpDirty()}return}
  if(d.move){if(!d.moved&&Math.hypot(q.sx-d.sx,q.sy-d.sy)>3)d.moved=true;if(d.moved){d.move.x=Math.max(0,Math.min(M.gw,w[0]+d.ox));d.move.y=Math.max(0,Math.min(M.gh,w[1]+d.oy));mpDirty()}return}
  if(d.region){mpRegionAct(e,w);return}
  if(d.terr){mpTerrainAction(M,w[0],w[1],false);return}}
 // hover
 const hit=(MPS.tool==='hand'||!MPS.edit||MPS.tool==='erase')?mpHit(q.sx,q.sy):null,h=MPS.hover;
 if((hit&&(!h||h.id!==hit.id||h.k!==hit.k))||(!hit&&h)){MPS.hover=hit;mpTip(hit,e)}else if(hit)mpTip(hit,e);
 $('#mpc').style.cursor=hit?(MPS.edit&&MPS.tool==='hand'&&hit.k!=='region'&&hit.k!=='path'?'move':'pointer'):(MPS.edit&&MPS.tool!=='hand'?(MPS.tool==='erase'?'not-allowed':'crosshair'):'');
 if(MPS.tool==='path'&&MPS.drawing||MPS.edit&&MPS.tool!=='hand')mpDirty();else if(hit!==h)mpDirty()}
function mpUp(e){const M=MPS.M;if(!M)return;if(MPS.ptrs)MPS.ptrs.delete(e.pointerId);const d=MPS.drag;$('#mpc').classList.remove('grab');
 if(d&&d.pinch){if(MPS.ptrs.size<2)MPS.drag=null;mpScheduleTile();mpSaveView();return}
 MPS.drag=null;if(!d)return;
 if(d.pan){if(!d.moved&&d.btn!==2){const hit=d.hit||null;mpSelect(hit)}mpScheduleTile();mpSaveView();return}
 if(d.move){if(d.moved){mpTouch(false);mpPanels(true)}else{MPS.undo.pop();mpUndoBtns();mpSelect(d.hit)}mpDirty();return}
 if(d.region){if(d.bb){const bb=d.bb.slice();const r=M.regions.find(a=>a.id===MPS.reg);if(r){mpGrowSmooth(M,r.id,[Math.max(0,bb[0]-2),Math.max(0,bb[1]-2),Math.min(M.gw,bb[2]+2),Math.min(M.gh,bb[3]+2)],d.over,!!r.cw)}
   clearTimeout(MPS.rgT);mpRegPaint(M,bb[0],bb[1],bb[2],bb[3]);mpDeriveRegions(M);mpRegPaths(M);mpTouch(true);mpDirty()}return}
 if(d.terr){mpTouch(true);mpTerrainDone();return}}
function mpSelect(hit){const sel=hit?{k:hit.k,id:hit.id}:null;MPS.sel=sel;mpPanels(true);mpDirty()}
function mpDelete(hit){const M=MPS.M;if(!hit)return;
 if(hit.k==='pin'){const i=M.pins.findIndex(p=>p.id===hit.id);if(i>=0)M.pins.splice(i,1)}
 else if(hit.k==='label'){const i=M.labels.findIndex(p=>p.id===hit.id);if(i>=0)M.labels.splice(i,1)}
 else if(hit.k==='path'){const i=M.paths.findIndex(p=>p.id===hit.id);if(i>=0)M.paths.splice(i,1);mpTouch(true)}
 if(MPS.sel&&MPS.sel.id===hit.id)MPS.sel=null;mpTouch(false);mpHoverClear();mpPanels(true);mpDirty()}
function mpHoverClear(){MPS.hover=null;const t=$('#mptip');if(t)t.classList.remove('on')}
function mpFinishPath(){const d=MPS.drawing,M=MPS.M;if(!d)return;MPS.drawing=null;if(d.pts.length<2){mpDirty();return}
 mpSnap();const T=d.t,W={road:1.1,street:.9,lane:.55,trail:.6,river:1.2,wall:1.7,rail:1,sea:.7}[T]||1,sc=mpSize(M.size).cls==='local'?1:Math.max(.5,M.gw/520);
 const p={id:mpId(),t:T,pts:d.pts.map(a=>[Math.round(a[0]*100)/100,Math.round(a[1]*100)/100]),w:Math.round(W*(T==='wall'||T==='river'?1:sc)*100)/100};if(T==='wall'&&MPS.closed)p.closed=true;
 M.paths.push(p);MPS.sel={k:'path',id:p.id};mpTouch(true);mpPanels(true);mpDirty()}
function mpWheel(e){if(!MPS.M)return;e.preventDefault();const q=mpCanvasPt(e),f=Math.exp(-e.deltaY*(e.ctrlKey?.012:.0016));mpZoom(f,q.sx,q.sy)}
function mpDbl(e){if(MPS.tool==='path'&&MPS.drawing&&MPS.edit){MPS.drawing.pts.pop();mpFinishPath()}}
function mpTip(hit,e){const t=$('#mptip');if(!t)return;if(!hit||MPS.drag){t.classList.remove('on');return}
 const M=MPS.M;let it=null,sub='';
 if(hit.k==='pin'){it=M.pins.find(p=>p.id===hit.id);if(it){sub=(MP_ICONS.find(a=>a[0]===it.k)||[0,''])[1];if(it.e&&get(it.e))sub+=(sub?' · ':'')+'Codex: '+get(it.e).name}}
 else if(hit.k==='label'){it=M.labels.find(p=>p.id===hit.id);if(it)sub='Label'}
 else if(hit.k==='region'){it=M.regions.find(p=>p.id===hit.id);if(it){sub='Region';if(it.e&&get(it.e))sub+=' · Codex: '+get(it.e).name}}
 else if(hit.k==='path'){it=M.paths.find(p=>p.id===hit.id);if(it)sub=(MP_PATHS.find(a=>a[0]===it.t)||[0,'Path'])[1]}
 if(!it){t.classList.remove('on');return}
 const nm=it.n||it.t||(MP_PATHS.find(a=>a[0]===it.t)||[0,'Path'])[1];
 const note=hit.k==='pin'||hit.k==='region'?(it.note||''):'';
 t.innerHTML=`<b>${esc(nm)}</b>${sub?`<span>${esc(sub)}</span>`:''}${note?`<p>${esc(note.length>140?note.slice(0,138)+'…':note)}</p>`:''}`;
 const r=$('#maps').getBoundingClientRect();let x=e.clientX-r.left+16,y=e.clientY-r.top+16;t.classList.add('on');const w=t.offsetWidth,hh=t.offsetHeight;if(x+w>r.width-10)x=e.clientX-r.left-w-12;if(y+hh>r.height-10)y=e.clientY-r.top-hh-12;t.style.left=Math.max(6,x)+'px';t.style.top=Math.max(6,y)+'px'}
