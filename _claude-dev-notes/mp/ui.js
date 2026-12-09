/* ===== Maps, part 3: the Maps tab (state, saving, camera, drawing) ===== */
const MP_ICONS=[['crown','Capital'],['city','City'],['landmark','Town'],['house','Village'],['tent','Camp'],['campground','Campsite'],['castle','Castle'],['sword','Fort'],['tower-observation','Tower'],['church','Church'],['place-of-worship','Temple'],['torii-gate','Shrine'],['monument','Monument'],['anchor','Port'],['ship','Ship'],['bridge','Bridge'],['store','Market'],['mug-hot','Inn'],['industry','Mill or forge'],['wheat-awn','Farm'],['gem','Mine'],['mountain','Peak'],['volcano','Volcano'],['tree','Forest'],['leaf','Grove'],['water','Spring'],['dungeon','Dungeon'],['door-open','Cave'],['skull','Danger'],['skull-crossbones','Graveyard'],['swords','Battle'],['dragon','Dragon lair'],['ghost','Haunted'],['hat-wizard','Wizard'],['fire','Fire'],['flag','Banner'],['star','Star'],['moon','Moon'],['compass','Compass'],['signs-post','Crossroads'],['route','Route'],['key','Secret'],['scroll','Quest'],['book','Library'],['map-location-dot','Marker'],['coins','Treasure'],['eye','Lookout'],['ring','Relic'],['bell','Bell'],['dove','Peace']];
const MP_PATHS=[['road','Road'],['street','Street'],['lane','Lane'],['trail','Trail'],['river','River'],['wall','Wall'],['rail','Railway'],['sea','Sea route']];
const MP_LABELK=[['land','Land or region'],['sea','Sea'],['lake','Lake'],['town','Town'],['mount','Mountains'],['river','River'],['note','Note']];
const MP_SIZEICON={homestead:'house',hamlet:'campground',village:'church',town:'landmark',city:'city',barony:'castle',region:'tree',kingdom:'crown',continent:'map',world:'earth-americas'};
const MPS={id:null,M:null,tool:'hand',edit:true,br:10,bio:1,sc:'raise',str:.5,icon:'house',ps:1,pt:'road',reg:0,lt:'land',lsz:7,v:{x:0,y:0,k:1},kfit:1,dpr:1,cw:0,ch:0,sel:null,hover:null,mouse:null,undo:[],redo:[],raf:0,drag:null,drawing:null,hits:[],busy:false,nw:null,ly:{reg:1,pin:1,lab:1,road:1,bld:1,grid:0,comp:1},tileT:0,init:false,dirtyBlob:false,dirtyMeta:false,saveT:0,refT:0,pick:''};
const mpMaps=()=>{const w=world();if(!w.maps)w.maps=[];return w.maps};
const mpCur=()=>MPS.M;
const mpPathCache=new Map();
function mpIconPath(k){let p=mpPathCache.get(k);if(!p&&ICONS[k]){p={p:new Path2D(ICONS[k][1]),w:ICONS[k][0]};mpPathCache.set(k,p)}return p}
function mpReset(){MPS.id=null;MPS.M=null;MPS.sel=null;MPS.undo=[];MPS.redo=[];MPS.drawing=null}
/* ----- persistence ----- */
function mpDirty(){if(!MPS.raf)MPS.raf=requestAnimationFrame(mpDraw)}
function mpTouch(blob){MPS.dirtyMeta=true;if(blob)MPS.dirtyBlob=true;clearTimeout(MPS.saveT);MPS.saveT=setTimeout(mpPersist,700)}
async function mpPersist(){const M=MPS.M;if(!M)return;
 if(MPS.dirtyMeta){save();MPS.dirtyMeta=false}
 if(MPS.dirtyBlob){MPS.dirtyBlob=false;try{await IDB.put('mp:'+M.meta.id,await mpPack(M))}catch(e){toast('Could not save the map terrain just now.')}}}
function mpAttach(M,meta){ // wire runtime map to its saved record
 M.meta=meta;M.opts=meta.opts;M.seed=meta.seed;M.size=meta.size;M.sea=meta.sea||.32;M.pins=meta.pins;M.labels=meta.labels;M.regions=meta.regions;M.km=mpSize(meta.size).km;return M}
async function mpLoadMap(id){
 const meta=mpMaps().find(m=>m.id===id);if(!meta)return null;let M=null;
 try{const b=await IDB.get('mp:'+id);if(b){const d=await mpUnpack(b);M={...d,v:MP_V,gw:d.gw,gh:d.gh}}}catch(e){M=null}
 if(!M){const g=mpGenerate({...meta.opts,seed:meta.seed,size:meta.size});M={v:MP_V,gw:g.gw,gh:g.gh,h:g.h,bio:g.bio,reg:g.reg,paths:g.paths,bld:g.bld};toast('The saved terrain was missing, so the map was redrawn from its seed.')}
 M.rscale=mpSize(meta.size).cls==='local'?9:1;mpAttach(M,meta);return M}
function mpPrepare(M){mpDeriveTerrain(M,true);mpBake(M,M.meta.style||'parchment',M.meta.season||'summer');mpRegBuild(M);M.ver=(M.ver||0)+1;M.tile=null}
async function mpOpen(id){
 MPS.busy=true;mpBusy('Opening the map…');await new Promise(r=>setTimeout(r,30));
 try{const M=await mpLoadMap(id);if(!M){MPS.busy=false;mpBusy('');return}
  MPS.id=id;MPS.M=M;MPS.sel=null;MPS.undo=[];MPS.redo=[];MPS.ly=Object.assign({reg:1,pin:1,lab:1,road:1,bld:1,grid:0,comp:1},M.meta.ly||{});mpPrepare(M);mpFit(true);if(M.meta.vw&&M.meta.vw.k){MPS.v.x=M.meta.vw.x;MPS.v.y=M.meta.vw.y;MPS.v.k=M.meta.vw.k}
  const w=world();w.mapOn=id;save()}catch(e){console.error(e);toast('Could not open that map.')}
 MPS.busy=false;mpBusy('');mpPanels();mpDirty();mpScheduleTile()}
async function mpCreate(o){
 MPS.busy=true;mpBusy('Drawing the world…');await new Promise(r=>setTimeout(r,40));
 try{const t0=performance.now();const g=mpGenerate(o);
  const meta={id:'m'+mpId(),name:o.name||g.townName||(mpName(mpRng(g.seed+'nm'),o.culture)+' ('+mpSize(o.size).n+')'),size:o.size,seed:g.seed,opts:{...g.opts},style:o.style||'parchment',season:o.season||'summer',sea:g.sea,pins:g.pins,labels:g.labels,regions:g.regions,created:Date.now()};
  delete meta.opts.gw;delete meta.opts.gh;mpMaps().push(meta);
  const M={v:MP_V,gw:g.gw,gh:g.gh,h:g.h,bio:g.bio,reg:g.reg,paths:g.paths,bld:g.bld,rscale:g.rscale,townName:g.townName};mpAttach(M,meta);MPS.ly=Object.assign({reg:1,pin:1,lab:1,road:1,bld:1,grid:0,comp:1},{});
  MPS.id=meta.id;MPS.M=M;MPS.sel=null;MPS.undo=[];MPS.redo=[];mpPrepare(M);mpFit(true);world().mapOn=meta.id;save();await mpPersistNow();
  console.log('map built in',Math.round(performance.now()-t0),'ms')}catch(e){console.error(e);toast('Something went wrong while drawing the map.')}
 MPS.busy=false;mpBusy('');mpPanels();mpDirty();mpScheduleTile()}
async function mpPersistNow(){MPS.dirtyBlob=true;MPS.dirtyMeta=true;await mpPersist()}
function mpBusy(t){const b=$('#mpbusy');if(!b)return;b.textContent=t||'';b.classList.toggle('on',!!t)}
/* ----- camera ----- */
function mpResize(){const sec=$('#maps'),cv=$('#mpc');if(!sec||!cv)return;const r=sec.getBoundingClientRect();if(!r.width)return;
 const dpr=Math.min(2,window.devicePixelRatio||1)*(ST.lowgfx?.75:1);MPS.dpr=dpr;MPS.cw=r.width;MPS.ch=r.height;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);cv.style.width=r.width+'px';cv.style.height=r.height+'px';if(MPS.M)mpFit(false);mpDirty()}
function mpPads(){const wide=MPS.cw>980;return{l:wide?72:12,r:wide?312:12,t:70,b:wide?60:150}}
function mpFit(reset){const M=MPS.M;if(!M||!MPS.cw)return;const P=mpPads(),aw=MPS.cw-P.l-P.r,ah=MPS.ch-P.t-P.b,k=Math.max(.05,Math.min(aw/M.gw,ah/M.gh)*.96);MPS.kfit=k;
 if(reset||!MPS.v.k){MPS.v.k=k;const cx=P.l+aw/2,cy=P.t+ah/2;MPS.v.x=M.gw/2-(cx-MPS.cw/2)/k;MPS.v.y=M.gh/2-(cy-MPS.ch/2)/k}}
const mpW2S=(x,y)=>[(x-MPS.v.x)*MPS.v.k+MPS.cw/2,(y-MPS.v.y)*MPS.v.k+MPS.ch/2];
const mpS2W=(px,py)=>[(px-MPS.cw/2)/MPS.v.k+MPS.v.x,(py-MPS.ch/2)/MPS.v.k+MPS.v.y];
function mpZoom(f,cx,cy){const v=MPS.v,M=MPS.M;if(!M)return;cx=cx==null?MPS.cw/2:cx;cy=cy==null?MPS.ch/2:cy;const w=mpS2W(cx,cy),k=Math.max(MPS.kfit*.3,Math.min(60,v.k*f));v.k=k;v.x=w[0]-(cx-MPS.cw/2)/k;v.y=w[1]-(cy-MPS.ch/2)/k;mpDirty();mpScheduleTile();mpSaveView()}
function mpSaveView(){const M=MPS.M;if(!M)return;clearTimeout(MPS.vwT);MPS.vwT=setTimeout(()=>{M.meta.vw={x:Math.round(MPS.v.x*10)/10,y:Math.round(MPS.v.y*10)/10,k:Math.round(MPS.v.k*1000)/1000};mpTouch(false)},900)}
/* high-resolution tile for the part of the map you are looking at */
function mpScheduleTile(){clearTimeout(MPS.tileT);MPS.tileT=setTimeout(mpMakeTile,170)}
function mpMakeTile(){const M=MPS.M;if(!M||!M.base||MPS.busy||S.view!=='maps')return;const v=MPS.v,dpr=MPS.dpr;
 if(v.k*dpr<=M.rs*1.05){if(M.tile){M.tile=null;mpDirty()}return}
 const a=mpS2W(-40,-40),b=mpS2W(MPS.cw+40,MPS.ch+40),x0=Math.max(0,a[0]),y0=Math.max(0,a[1]),x1=Math.min(M.gw,b[0]),y1=Math.min(M.gh,b[1]);if(x1<=x0||y1<=y0)return;
 let ppc=v.k*dpr;const maxPx=1.5e6;let W=Math.ceil((x1-x0)*ppc),H=Math.ceil((y1-y0)*ppc);if(W*H>maxPx){const f=Math.sqrt(maxPx/(W*H));ppc*=f;W=Math.ceil((x1-x0)*ppc);H=Math.ceil((y1-y0)*ppc)}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),img=ctx.createImageData(W,H);mpRaster(M,M.st,img,x0,y0,ppc,W,H);ctx.putImageData(img,0,0);mpVec(ctx,M,M.st,ppc,x0,y0,x1,y1,0,0);
 M.tile={cv,x0,y0,w:W/ppc,h:H/ppc,k:v.k,ver:M.ver};mpDirty()}
/* ----- regions overlay ----- */
function mpRegBuild(M){
 const{gw,gh}=M;if(!M.regCv||M.regCv.width!==gw){M.regCv=document.createElement('canvas');M.regCv.width=gw;M.regCv.height=gh;M.regImg=M.regCv.getContext('2d').createImageData(gw,gh)}
 mpRegPaint(M,0,0,gw,gh);mpDeriveRegions(M);mpRegPaths(M)}
function mpRegCol(M){const c={};for(const r of M.regions){const h=r.c||'#888888';c[r.id]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}return c}
function mpRegPaint(M,x0,y0,x1,y1){const{gw,gh}=M,D=M.regImg.data,col=mpRegCol(M);x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(gw,Math.ceil(x1));y1=Math.min(gh,Math.ceil(y1));
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const k=j*gw+i,id=M.reg[k],c=id&&col[id],o=k*4;if(c){D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}else{D[o]=D[o+1]=D[o+2]=D[o+3]=0}}
 M.regCv.getContext('2d').putImageData(M.regImg,0,0,x0,y0,x1-x0,y1-y0)}
function mpRegPaths(M){M.rbp={};for(const id in M.rb){const p=new Path2D();for(const q of M.rb[id])mpPathOf(p,q,q.closed);M.rbp[id]=p}}
/* ----- drawing ----- */
function mpStyleOf(M){return M.st||MP_STY.parchment}
function mpNice(x){const e=Math.pow(10,Math.floor(Math.log10(x))),f=x/e;return(f<1.5?1:f<3.5?2:f<7.5?5:10)*e}
function mpFmtLen(km){return km<1?Math.round(km*1000)+' m':(km>=100?Math.round(km).toLocaleString():+km.toFixed(1))+' km'}
function mpScene(ctx,cw,ch,v,dpr,live){
 const M=MPS.M,st=M.st,k=v.k,ox=cw/2-v.x*k,oy=ch/2-v.y*k,ly=MPS.ly,hits=live?(MPS.hits=[]):[];
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(M.base,ox,oy,M.gw*k,M.gh*k);
 const T=(live||MPS.exporting)&&M.tile;if(T&&T.ver===M.ver&&Math.abs(Math.log(k/T.k))<.14)ctx.drawImage(T.cv,ox+T.x0*k,oy+T.y0*k,T.w*k,T.h*k);
 ctx.setTransform(dpr*k,0,0,dpr*k,ox*dpr,oy*dpr);
 // region wash and borders
 if(ly.reg&&M.regions.length){ctx.save();ctx.globalAlpha=st.regA*(MPS.tool==='region'?1.5:1);ctx.imageSmoothingEnabled=true;ctx.drawImage(M.regCv,0,0,M.gw,M.gh);ctx.restore();
  ctx.lineJoin='round';ctx.lineCap='round';const px=1/k;
  for(const r of M.regions){const p=M.rbp&&M.rbp[r.id];if(!p)continue;const on=MPS.reg===r.id&&MPS.tool==='region'||MPS.sel&&MPS.sel.k==='region'&&MPS.sel.id===r.id,c=r.c||'#888';
   ctx.strokeStyle=c;ctx.globalAlpha=on?.45:.22;ctx.lineWidth=(on?9:6)*px;ctx.stroke(p);ctx.globalAlpha=1;ctx.strokeStyle=st.dark?c:mpRGBA(mpMix(mpHex(c.length===7?c:'#888888'),[40,30,20],.35),1);ctx.lineWidth=(on?2.6:1.7)*px;ctx.setLineDash([7*px,3.5*px]);ctx.stroke(p);ctx.setLineDash([])}}
 if(ly.road){mpDrawPaths(ctx,M,st,k,hits);if(ly.bld&&k>.9)mpDrawBuildings(ctx,M,st,k)}
 if(ly.grid)mpDrawGrid(ctx,M,k);
 // screen-space layers
 ctx.setTransform(dpr,0,0,dpr,0,0);
 mpDrawFrame(ctx,M,st,ox,oy,k,cw,ch);
 if(ly.comp)mpDrawCompass(ctx,M,st,ox,oy,k);
 const placed=[];
 if(ly.reg)mpDrawRegionNames(ctx,M,st,ox,oy,k,placed);
 if(ly.lab)mpDrawLabels(ctx,M,st,ox,oy,k,placed,hits,live);
 if(ly.pin)mpDrawPins(ctx,M,st,ox,oy,k,placed,hits,live);
 if(live)mpDrawTool(ctx,M,st,ox,oy,k);
 // vignette
 if(st.vig>0){const g=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.max(cw,ch)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(${st.dark?'0,0,0':'60,36,10'},${st.vig})`);ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch)}
 if(ly.comp!==0||true)mpDrawScale(ctx,M,st,k,cw,ch,live)}
function mpDraw(){MPS.raf=0;const cv=$('#mpc');if(!cv||!cv.width)return;const ctx=cv.getContext('2d'),M=MPS.M;
 ctx.setTransform(1,0,0,1,0,0);const dk=M&&M.st?M.st.dark:isDark();ctx.fillStyle=dk?'#0a0e16':'#2a2620';ctx.fillRect(0,0,cv.width,cv.height);
 if(!M||!M.base)return;
 try{mpScene(ctx,MPS.cw,MPS.ch,MPS.v,MPS.dpr,true)}catch(e){console.error(e)}}
function mpDrawFrame(ctx,M,st,ox,oy,k){const x=ox,y=oy,w=M.gw*k,h=M.gh*k,c=mpRGBA(st.frame,st.dark?.7:.85);
 ctx.save();ctx.strokeStyle=c;ctx.lineWidth=3;ctx.strokeRect(x-1.5,y-1.5,w+3,h+3);
 if(!st.dark||true){ctx.lineWidth=1;ctx.strokeStyle=mpRGBA(st.frame,.55);ctx.strokeRect(x-8,y-8,w+16,h+16)}ctx.restore()}
function mpDrawCompass(ctx,M,st,ox,oy,k){const s=Math.min(M.gw,M.gh)*.065*k;if(s<18)return;const cx=ox+M.gw*k-Math.min(M.gw*k*.08,s*1.9),cy=oy+Math.min(M.gh*k*.14,s*2.1);
 ctx.save();ctx.translate(cx,cy);const fg=mpRGBA(st.frame,.95),bg=mpRGBA(st.paper||(st.dark?[18,26,40]:[240,230,200]),.0);
 ctx.beginPath();ctx.arc(0,0,s*.92,0,6.283);ctx.strokeStyle=mpRGBA(st.frame,.55);ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(0,0,s*.78,0,6.283);ctx.stroke();
 for(let q=0;q<8;q++){const a=q*Math.PI/4-Math.PI/2,L=q%2?s*.5:s*.95,Wd=q%2?s*.1:s*.16;ctx.save();ctx.rotate(a+Math.PI/2);
  ctx.beginPath();ctx.moveTo(0,-L);ctx.lineTo(Wd,0);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=fg;ctx.fill();ctx.beginPath();ctx.moveTo(0,-L);ctx.lineTo(-Wd,0);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=mpRGBA(st.frame,.4);ctx.fill();ctx.restore()}
 ctx.font=`700 ${Math.max(10,s*.3)}px ${st.font}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText('N',0,-s*1.17);ctx.restore()}
function mpDrawScale(ctx,M,st,k,cw,ch,live){const kmCell=M.km/M.gw,km=mpNice(130/k*kmCell),px=km/kmCell*k,x=live?150:24,y=ch-24,txt=mpFmtLen(km);
 ctx.save();ctx.font=`600 12px ${st.font}`;const tw=ctx.measureText(txt).width,bw=Math.max(px,tw)+22,col=st.dark?[232,232,232]:st.frame;
 ctx.fillStyle=mpRGBA(st.dark?[8,14,24]:[245,238,220],.8);ctx.beginPath();ctx.roundRect?ctx.roundRect(x-11,y-30,bw,44,8):ctx.rect(x-11,y-30,bw,44);ctx.fill();
 ctx.strokeStyle=mpRGBA(col,1);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x,y);ctx.lineTo(x+px,y);ctx.lineTo(x+px,y-5);ctx.moveTo(x+px/2,y);ctx.lineTo(x+px/2,y-3);ctx.stroke();
 ctx.fillStyle=mpRGBA(col,1);ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(txt,x,y-11);ctx.restore()}
function mpDrawGrid(ctx,M,k){const kmCell=M.km/M.gw,km=mpNice(60/k*kmCell),u=km/kmCell,px=1/k;ctx.save();ctx.strokeStyle='rgba(120,120,120,.35)';ctx.lineWidth=px;ctx.beginPath();for(let x=u;x<M.gw;x+=u){ctx.moveTo(x,0);ctx.lineTo(x,M.gh)}for(let y=u;y<M.gh;y+=u){ctx.moveTo(0,y);ctx.lineTo(M.gw,y)}ctx.stroke();ctx.restore()}
/* paths: roads, rivers, walls */
function mpPtsOf(p){if(p._sm&&p._n===p.pts.length)return p._sm;const q=p.pts.length>2&&p.t!=='wall'?mpChaikin(p.pts,2,false):p.pts;p._sm=q;p._n=p.pts.length;return q}
function mpDrawPaths(ctx,M,st,k,hits){
 const loc=mpSize(M.size).cls==='local',px=1/k,sel=MPS.sel,all=M.paths;
 const style=(p)=>{const t=p.t,w=p.w||1;
  if(t==='road')return loc?{c:st.dark?[150,130,90]:[176,140,92],edge:st.dark?[20,18,14]:[84,60,36],w:w,ew:w+.7,dash:null}:{c:st.dark?[226,196,140]:[104,70,38],edge:st.dark?[10,10,10]:[236,224,190],w:Math.max(w,1.1/(k||1)*1.8),ew:0,dash:null,solid:1};
  if(t==='street')return{c:st.dark?[140,124,92]:[190,160,112],edge:st.dark?[20,18,14]:[96,70,44],w:w,ew:w+.55};
  if(t==='lane')return{c:st.dark?[130,114,86]:[200,172,124],edge:st.dark?[20,18,14]:[110,84,56],w:w,ew:w+.45};
  if(t==='trail')return{c:st.dark?[210,180,120]:[110,78,46],w:Math.max(.7,w)/1,ew:0,dash:[3,2.2],solid:1};
  if(t==='river')return{c:mpMix(st.river,[255,255,255],.0),edge:st.riverLine||[60,110,150],w:w,ew:w+.5};
  if(t==='rail')return{c:st.dark?[200,200,210]:[50,46,44],w:Math.max(.5,w*.55),ew:0,dash:null,solid:1,rail:1};
  if(t==='sea')return{c:st.dark?[150,220,230]:[60,86,120],w:.7,ew:0,dash:[1.6,2.4],solid:1};
  return{c:[90,90,90],w:1,ew:0}};
 ctx.lineCap='round';ctx.lineJoin='round';
 // draw order: rivers, roads under walls
 const order=['river','sea','trail','lane','street','road','rail','wall'];
 for(const ty of order)for(const p of all){if(p.t!==ty)continue;
  if(p.t==='wall'){mpDrawWall(ctx,p,st,k);continue}
  const s=style(p),pts=mpPtsOf(p);if(pts.length<2)continue;
  const ww=s.solid?Math.max(s.w,(s.minpx||1.7)*px):s.w;
  // bridges: parts of roads over water
  ctx.beginPath();mpPathOf(ctx,pts,false);
  if(s.ew){ctx.setLineDash([]);ctx.strokeStyle=mpRGBA(s.edge,.92);ctx.lineWidth=Math.max(s.ew,2.2*px);ctx.stroke()}
  if(s.solid&&!s.rail&&p.t==='road'&&!loc){ctx.setLineDash([]);ctx.strokeStyle=mpRGBA(s.edge,.55);ctx.lineWidth=ww+1.8*px;ctx.stroke()}
  ctx.setLineDash(s.dash?s.dash.map(d=>d*Math.max(1,k>2?1:1.4)*px*(loc?3:3.2)):[]);
  ctx.strokeStyle=mpRGBA(s.c,1);ctx.lineWidth=Math.max(ww,1.3*px);ctx.beginPath();mpPathOf(ctx,pts,false);ctx.stroke();ctx.setLineDash([]);
  if(s.rail){ctx.strokeStyle=mpRGBA(s.c,.9);ctx.lineWidth=Math.max(.5,w1(p))*px*3;ctx.setLineDash([.0001,4*px]);ctx.beginPath();mpPathOf(ctx,pts,false);ctx.stroke();ctx.setLineDash([])}
  if(p.t==='road'||p.t==='street'){mpDrawBridges(ctx,M,pts,s,px,loc)}}
 function w1(p){return p.w||1}
 if(MPS.sel&&MPS.sel.k==='path'){const p=all.find(a=>a.id===MPS.sel.id);if(p){ctx.strokeStyle='rgba(255,220,100,.9)';ctx.lineWidth=3*px;ctx.setLineDash([4*px,3*px]);ctx.beginPath();mpPathOf(ctx,mpPtsOf(p),p.closed);ctx.stroke();ctx.setLineDash([])}}}
function mpDrawBridges(ctx,M,pts,s,px,loc){const{gw,gh,h,sea}=M;let run=null;const out=[];
 mpAlong(pts,.8,(x,y,tx,ty)=>{const i=Math.max(0,Math.min(gw-1,x|0)),j=Math.max(0,Math.min(gh-1,y|0)),w=h[j*gw+i]<sea;if(w){if(!run)run={x0:x,y0:y,x1:x,y1:y,tx,ty};run.x1=x;run.y1=y}else if(run){out.push(run);run=null}});if(run)out.push(run);
 for(const r of out){const L=Math.hypot(r.x1-r.x0,r.y1-r.y0);if(L<1.2)continue;const nx=-r.ty,ny=r.tx,hw=Math.max(.9,(s.w||1)*.7)+.5*px*2;ctx.save();ctx.strokeStyle='rgba(60,40,24,.95)';ctx.lineWidth=px*1.6;
  for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(r.x0+nx*hw*sd,r.y0+ny*hw*sd);ctx.lineTo(r.x1+nx*hw*sd,r.y1+ny*hw*sd);ctx.stroke()}
  ctx.strokeStyle='rgba(206,176,126,.95)';ctx.lineWidth=hw*2-px*2;ctx.beginPath();ctx.moveTo(r.x0,r.y0);ctx.lineTo(r.x1,r.y1);ctx.stroke();ctx.restore()}}
function mpDrawWall(ctx,p,st,k){const px=1/k,pts=p.pts;if(pts.length<2)return;const w=p.w||1.7;
 ctx.beginPath();mpPathOf(ctx,pts,p.closed);ctx.strokeStyle=st.dark?'rgba(6,10,16,.95)':'rgba(46,34,24,.96)';ctx.lineWidth=w+.9;ctx.stroke();
 ctx.strokeStyle=st.dark?'rgba(150,170,190,.95)':st.mono?'rgba(250,248,244,1)':'rgba(190,178,158,.98)';ctx.lineWidth=w-.15;ctx.stroke();
 for(const t of p.towers||[]){ctx.beginPath();ctx.arc(t[0],t[1],t[2]*.9,0,6.283);ctx.fillStyle=st.dark?'rgba(120,140,160,1)':st.mono?'rgba(250,248,244,1)':'rgba(176,162,140,1)';ctx.fill();ctx.strokeStyle='rgba(40,30,22,.95)';ctx.lineWidth=Math.max(.5,1.2*px);ctx.stroke()}
 for(const g of p.gates||[]){ctx.save();ctx.translate(g[0],g[1]);ctx.rotate(g[2]);ctx.fillStyle=st.dark?'rgba(30,40,54,1)':'rgba(120,92,60,1)';ctx.fillRect(-2.4,-w*.9,4.8,w*1.8);ctx.restore()}}
function mpDrawBuildings(ctx,M,st,k){
 const B=M.bld;if(!B||!B.length)return;const sx=k*MPS.dpr,v=MPS.v,cw=MPS.cw,ch=MPS.ch,a=mpS2W(-20,-20),b=mpS2W(cw+20,ch+20),px=1/k;
 const roof=(kd,tn)=>{if(st.mono)return[250,248,244];if(st.dark)return kd===2?[70,90,110]:kd===3?[84,104,126]:[40+tn*22,56+tn*20,74+tn*18];
  if(st===MP_STY.watercolour)return kd===2?[200,184,206]:kd===5?[216,196,150]:[232-tn*26,168-tn*18,142-tn*14];
  if(st===MP_STY.parchment)return kd===2?[186,170,176]:kd===3?[170,160,150]:kd===5?[196,170,120]:[206-tn*30,148-tn*26,110-tn*22];
  if(kd===2)return[150,130,170];if(kd===3)return[126,128,138];if(kd===5)return[188,150,92];if(kd===8)return[158,130,90];if(kd===9)return[142,108,72];if(kd===10)return[120,86,56];
  const r=tn;return r<.55?[196-tn*40,86+tn*20,60+tn*10]:r<.85?[112+tn*30,104,100]:[196,160,96]};
 const edge=st.dark?'rgba(140,200,210,.55)':st.mono?'rgba(26,24,22,.95)':'rgba(48,32,22,.7)';
 // shadows
 if(!st.mono&&k>1.4){ctx.fillStyle=st.dark?'rgba(0,0,0,.5)':'rgba(40,24,10,.28)';
  for(const o of B){const x=o[0],y=o[1];if(x<a[0]||x>b[0]||y<a[1]||y>b[1]||o[5]>8)continue;const c=Math.cos(o[4]),s=Math.sin(o[4]);ctx.setTransform(c*sx,s*sx,-s*sx,c*sx,(x+.5)*sx+(MPS.cw/2-v.x*k-0)*MPS.dpr*0+((cw/2-v.x*k)*MPS.dpr),(y+.6)*sx+((ch/2-v.y*k)*MPS.dpr));ctx.fillRect(-o[2]/2,-o[3]/2,o[2],o[3])}}
 for(const o of B){const x=o[0],y=o[1];if(x<a[0]-4||x>b[0]+4||y<a[1]-4||y>b[1]+4)continue;const kd=o[5],c=Math.cos(o[4]),s=Math.sin(o[4]),w=o[2],d=o[3],col=roof(kd,o[6]);
  ctx.setTransform(c*sx,s*sx,-s*sx,c*sx,x*sx+(cw/2-v.x*k)*MPS.dpr,y*sx+(ch/2-v.y*k)*MPS.dpr);
  if(kd===11){ctx.beginPath();ctx.arc(0,0,w/2,0,6.283);ctx.fillStyle=st.dark?'rgba(30,70,100,1)':'rgba(110,160,190,1)';ctx.fill();ctx.lineWidth=.35;ctx.strokeStyle=edge;ctx.stroke();continue}
  if(kd===10){ctx.beginPath();ctx.ellipse(0,0,w/2,d/2,0,0,6.283);ctx.fillStyle=mpRGBA(col,1);ctx.fill();ctx.lineWidth=.3;ctx.strokeStyle=edge;ctx.stroke();continue}
  ctx.fillStyle=mpRGBA(col,1);ctx.fillRect(-w/2,-d/2,w,d);
  if(!st.mono&&kd!==9){ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(-w/2,-d/2,w,d/2)}
  ctx.lineWidth=kd===9?.2:.3;ctx.strokeStyle=edge;ctx.strokeRect(-w/2,-d/2,w,d);
  if(kd===0||kd===1||kd===4||kd===5){ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(w/2,0);ctx.lineWidth=.22;ctx.stroke()}
  if(kd===2){ctx.beginPath();ctx.moveTo(0,-d/2+1);ctx.lineTo(0,d/2-1);ctx.moveTo(-w/3,-d/6);ctx.lineTo(w/3,-d/6);ctx.lineWidth=.45;ctx.stroke()}
  if(kd===3){ctx.strokeRect(-w/2+1.6,-d/2+1.6,w-3.2,d-3.2)}
  if(kd===7){ctx.beginPath();ctx.arc(0,0,w/2*.95,0,6.283);ctx.fillStyle=mpRGBA(col,1);ctx.fill();ctx.stroke()}}
 ctx.setTransform(MPS.dpr,0,0,MPS.dpr,0,0);ctx.setTransform(sx,0,0,sx,(cw/2-v.x*k)*MPS.dpr,(ch/2-v.y*k)*MPS.dpr)}
