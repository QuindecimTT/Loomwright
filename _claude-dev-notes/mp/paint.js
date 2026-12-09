/* ===== Maps, part 2: painting (styles, derived layers, raster, coast, rivers, symbols) ===== */
const MP_STY={
 parchment:{paper:[233,216,176],wdeep:[146,176,172],wshal:[196,206,186],wlake:[176,200,196],landMix:.5,sat:.55,shade:.62,grain:.1,macro:.07,line:[78,52,30],lineA:.95,ripple:[96,84,60],rippleA:.5,glow:0,glowC:[236,230,200],sym:'ink',symC:[84,58,34],lab:[70,44,24],labHalo:[238,224,186],font:'"Cormorant Garamond",Georgia,serif',frame:[78,52,30],shc:[92,60,34],river:[132,164,170],riverLine:[84,70,50],vig:.28,regA:.2,pinBg:[240,226,190],pinFg:[88,56,30],dark:false},
 vivid:{wdeep:[18,66,128],wshal:[72,186,206],wlake:[60,160,196],landMix:0,sat:1.14,shade:1.0,grain:.05,macro:.09,line:[255,255,255],lineA:.0,ripple:[235,250,255],rippleA:.35,glow:.55,glowC:[190,246,240],sym:'color',symC:[40,60,30],lab:[255,248,226],labHalo:[34,30,24],font:'"Cormorant Garamond",Georgia,serif',frame:[240,214,150],shc:[34,28,60],river:[84,176,206],riverLine:[40,110,150],vig:.14,regA:.22,pinBg:[252,244,222],pinFg:[60,40,28],dark:false},
 ink:{paper:[251,249,243],wdeep:[251,249,243],wshal:[251,249,243],wlake:[251,249,243],landMix:.9,sat:0,shade:.2,grain:.035,macro:.02,line:[24,22,20],lineA:1,ripple:[24,22,20],rippleA:.55,glow:0,glowC:[255,255,255],sym:'ink',symC:[28,26,24],lab:[22,20,18],labHalo:[251,249,243],font:'"Cormorant Garamond",Georgia,serif',frame:[24,22,20],shc:[40,38,34],river:[251,249,243],riverLine:[24,22,20],vig:0,regA:.1,pinBg:[251,249,243],pinFg:[24,22,20],dark:false,mono:true},
 night:{wdeep:[6,14,30],wshal:[14,50,72],wlake:[12,44,70],landMix:.0,sat:.55,shade:.95,grain:.04,macro:.07,dim:.42,line:[96,232,214],lineA:.9,ripple:[70,190,190],rippleA:.28,glow:.4,glowC:[60,170,180],sym:'glow',symC:[96,232,214],lab:[238,204,128],labHalo:[8,14,24],font:'"Cormorant Garamond",Georgia,serif',frame:[238,204,128],shc:[4,8,20],river:[40,130,160],riverLine:[96,232,214],vig:.3,regA:.2,pinBg:[16,30,44],pinFg:[238,204,128],dark:true},
 satellite:{wdeep:[7,30,64],wshal:[44,118,146],wlake:[34,100,132],landMix:0,sat:.92,shade:1.25,grain:.09,macro:.11,line:[255,255,255],lineA:0,ripple:[255,255,255],rippleA:0,glow:.5,glowC:[160,224,226],sym:'none',symC:[30,50,30],lab:[255,255,255],labHalo:[12,24,36],font:'"Figtree",system-ui,sans-serif',frame:[255,255,255],shc:[10,20,30],river:[52,128,158],riverLine:[30,90,120],vig:.1,regA:.2,pinBg:[255,255,255],pinFg:[20,40,60],dark:true,forestTex:1},
 watercolour:{paper:[247,242,230],wdeep:[142,186,204],wshal:[190,222,222],wlake:[168,208,216],landMix:.28,sat:.78,shade:.55,grain:.12,macro:.12,line:[80,100,110],lineA:.4,ripple:[120,160,176],rippleA:.35,glow:.3,glowC:[236,248,246],sym:'soft',symC:[70,90,70],lab:[56,66,72],labHalo:[247,242,230],font:'"Cormorant Garamond",Georgia,serif',frame:[110,130,140],shc:[70,70,100],river:[150,198,214],riverLine:[100,150,176],vig:.1,regA:.2,pinBg:[250,246,236],pinFg:[56,66,72],dark:false}};
const mpHex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mpMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
let MP_TEX=null;
function mpTex(){if(MP_TEX)return MP_TEX;const N=256,t=new Float32Array(N*N),r=mpRng(7);
 for(const[f,a]of[[8,.5],[16,.28],[32,.16],[64,.1]]){const g=new Float32Array(f*f);for(let i=0;i<g.length;i++)g[i]=r();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,su=fu*fu*(3-2*fu),sv=fv*fv*(3-2*fv),i1=(i+1)%f,j1=(j+1)%f,i0=i%f,j0=j%f;
   t[y*N+x]+=a*((g[j0*f+i0]*(1-su)+g[j0*f+i1]*su)*(1-sv)+(g[j1*f+i0]*(1-su)+g[j1*f+i1]*su)*sv)}}
 return MP_TEX=t}
function mpTexS(T,x,y){x=((x%256)+256)%256;y=((y%256)+256)%256;const i=x|0,j=y|0,fx=x-i,fy=y-j,i1=(i+1)&255,j1=(j+1)&255;return(T[j*256+i]*(1-fx)+T[j*256+i1]*fx)*(1-fy)+(T[j1*256+i]*(1-fx)+T[j1*256+i1]*fx)*fy}
/* ----- contours (marching squares) ----- */
function mpContours(f,gw,gh,level,x0,y0,x1,y1){
 x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(gw-2,x1|0);y1=Math.min(gh-2,y1|0);
 const segs=[],adj=new Map(),add=(a,b)=>{const s=segs.length;segs.push([a,b]);let l=adj.get(a);if(!l)adj.set(a,l=[]);l.push(s);l=adj.get(b);if(!l)adj.set(b,l=[]);l.push(s)};
 const H=(i,j)=>(j*gw+i)*2,V=(i,j)=>(j*gw+i)*2+1;
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
  const a=f[j*gw+i]>level?1:0,b=f[j*gw+i+1]>level?1:0,c=f[(j+1)*gw+i+1]>level?1:0,d=f[(j+1)*gw+i]>level?1:0,cs=a|(b<<1)|(c<<2)|(d<<3);
  if(cs===0||cs===15)continue;
  const T=H(i,j),R=V(i+1,j),B=H(i,j+1),L=V(i,j);
  switch(cs){case 1:case 14:add(L,T);break;case 2:case 13:add(T,R);break;case 3:case 12:add(L,R);break;case 4:case 11:add(R,B);break;case 6:case 9:add(T,B);break;case 7:case 8:add(L,B);break;
   case 5:{const m=(f[j*gw+i]+f[j*gw+i+1]+f[(j+1)*gw+i+1]+f[(j+1)*gw+i])/4>level;if(m){add(L,B);add(T,R)}else{add(L,T);add(R,B)}break}
   case 10:{const m=(f[j*gw+i]+f[j*gw+i+1]+f[(j+1)*gw+i+1]+f[(j+1)*gw+i])/4>level;if(m){add(L,T);add(R,B)}else{add(L,B);add(T,R)}break}}}
 const pos=k=>{const e=k&1,c=(k-e)/2,i=c%gw,j=(c/gw)|0;if(!e){const a=f[c],b=f[c+1],t=(level-a)/(b-a||1e-9);return[i+t+.5,j+.5]}const a=f[c],b=f[c+gw],t=(level-a)/(b-a||1e-9);return[i+.5,j+t+.5]};
 const used=new Uint8Array(segs.length),out=[];
 for(let s=0;s<segs.length;s++){if(used[s])continue;used[s]=1;const keys=[segs[s][0],segs[s][1]];
  for(let dir=0;dir<2;dir++){for(;;){const end=dir?keys[0]:keys[keys.length-1],l=adj.get(end);let nx=-1;for(const q of l)if(!used[q]){nx=q;break}if(nx<0)break;used[nx]=1;const o=segs[nx][0]===end?segs[nx][1]:segs[nx][0];if(dir)keys.unshift(o);else keys.push(o)}}
  const pts=keys.map(pos);pts.closed=keys[0]===keys[keys.length-1];out.push(pts)}
 return out}
/* ----- derived layers (not style dependent) ----- */
function mpDeriveTerrain(M,full){
 const{gw,gh,h,sea}=M,n=gw*gh,z=mpSize(M.size);
 if(!M.temp||full){const cl=mpClimate(M);M.temp=cl.t;M.moist=cl.m;M.near=cl.near}
 M.slope=mpSlope(M);
 M.hy=mpHydro(M,M.opts.river==null?.5:(z.cls==='local'?M.opts.river*.5:M.opts.river));
 M.bid=mpBiomeMap(M);
 // ocean (1) / lake (2) / land (0)
 const oc=new Uint8Array(n),st=[];
 for(let i=0;i<n;i++){const x=i%gw,y=(i/gw)|0;if(h[i]<sea&&(x===0||y===0||x===gw-1||y===gh-1)){oc[i]=1;st.push(i)}}
 while(st.length){const c=st.pop(),x=c%gw,y=(c/gw)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const q=yy*gw+xx;if(!oc[q]&&h[q]<sea){oc[q]=1;st.push(q)}}}
 for(let i=0;i<n;i++)if(h[i]<sea&&!oc[i])oc[i]=2;
 M.oc=oc;
 // hillshade
 const sh=new Float32Array(n);mpShadeCells(M,sh,null);
 M.shd=mpBlur(sh,gw,gh,1,1);
 // coast and ripples
 const smooth=mpBlur(h,gw,gh,1,1);void smooth;
 M.coast=mpContours(h,gw,gh,sea,0,0,gw,gh).map(p=>{const q=mpChaikin(p,2,p.closed);q.closed=p.closed;return q});
 const lm=new Float32Array(n);for(let i=0;i<n;i++)lm[i]=h[i]>=sea?1:0;
 const R=Math.max(2,Math.round(gw/(z.cls==='local'?36:110)));const lf=mpBlur(lm,gw,gh,R,3);M.lf=lf;M.lf2=mpBlur(lm,gw,gh,R*3,3);
 M.ripples=[.36,.25,.15].map(l=>mpContours(lf,gw,gh,l,0,0,gw,gh).filter(p=>p.length>6).map(p=>{const q=mpChaikin(p,1,p.closed);q.closed=p.closed;return q}));
 // rivers (smooth)
 M.rivP=(M.hy.rivers||[]).map(r=>mpChaikin(r,1,false));
 mpDeriveSymbols(M);mpDeriveRegions(M)}
function mpShadeCells(M,sh,R){
 const{gw,gh,h,sea}=M,z=mpSize(M.size),Z={local:60,region:115,realm:95,world:80}[z.cls]||100,Lx=-.55,Ly=-.55,Lz=.63,ll=Math.hypot(Lx,Ly,Lz);
 const x0=R?Math.max(0,R[0]):0,y0=R?Math.max(0,R[1]):0,x1=R?Math.min(gw,R[2]):gw,y1=R?Math.min(gh,R[3]):gh;
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const k=j*gw+i;if(h[k]<sea){sh[k]=0;continue}
  const a=h[j*gw+Math.max(0,i-1)],b=h[j*gw+Math.min(gw-1,i+1)],c=h[Math.max(0,j-1)*gw+i],d=h[Math.min(gh-1,j+1)*gw+i],dx=(b-a)*.5*Z,dy=(d-c)*.5*Z,nl=Math.hypot(dx,dy,1),v=((-dx)*Lx+(-dy)*Ly+Lz)/(nl*ll)-Lz/ll;
  sh[k]=Math.max(-1,Math.min(1,v*2.6))}}
function mpDeriveRegions(M){
 const{gw,gh}=M,n=gw*gh;M.rl=[];
 const ids=new Set();for(let i=0;i<n;i++)if(M.reg[i])ids.add(M.reg[i]);
 M.rbox={};for(const id of ids)M.rbox[id]=[gw,gh,0,0];
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const id=M.reg[j*gw+i];if(!id)continue;const b=M.rbox[id];if(i<b[0])b[0]=i;if(j<b[1])b[1]=j;if(i>b[2])b[2]=i;if(j>b[3])b[3]=j}
 M.rb={};
 for(const id of ids){const b=M.rbox[id],bx0=Math.max(0,b[0]-3),by0=Math.max(0,b[1]-3),bx1=Math.min(gw-1,b[2]+3),by1=Math.min(gh-1,b[3]+3),w=bx1-bx0+1,hh=by1-by0+1,f=new Float32Array(w*hh);
  for(let j=0;j<hh;j++)for(let i=0;i<w;i++)f[j*w+i]=M.reg[(by0+j)*gw+bx0+i]===id?1:0;
  const bl=mpBlur(f,w,hh,1,1),cs=mpContours(bl,w,hh,.5,0,0,w,hh).map(p=>{const q=p.map(a=>[a[0]+bx0,a[1]+by0]);q.closed=p.closed;return mpChaikin(q,1,p.closed)});
  M.rb[id]=cs;
  const comps=mpComps(k=>{const x=k%w,y=(k/w)|0;return bl[k]>.5},w,hh,6).sort((a,b)=>b.a-a.a);
  if(comps.length){const c=comps[0];M.rl.push({id,x:c.x+bx0,y:c.y+by0,ang:c.el>1.6?c.ang*.7:0,a:c.a,w:Math.max(w,hh)})}}}
function mpDeriveSymbols(M){
 const{gw,gh,h,sea}=M,z=mpSize(M.size),r=mpRng((M.seed||'x')+'sy'),S=[],bm=M.bid,
  base=Math.max(1.5,Math.min(5,gw/(z.cls==='local'?170:z.cls==='world'?150:135)));M.symSize=base;
 const sp=base*.95,nz=mpNoise((M.seed||'x')+'ty');
 for(let gy=sp*.5;gy<gh-1;gy+=sp)for(let gx=sp*.5;gx<gw-1;gx+=sp){
  const x=gx+(r()-.5)*sp*.9,y=gy+(r()-.5)*sp*.9,ci=Math.min(gw-1,x|0),cj=Math.min(gh-1,y|0),k=cj*gw+ci;
  if(h[k]<sea)continue;
  const e=h[k]-sea,b=bm[k],hv=mpSample(h,gw,gh,x,y)-sea;
  if(hv<0)continue;
  const lim=z.cls==='local'?.2:.38;
  if(hv>lim+.08){if(r()<.5)S.push([x,y,'m',base*(1+Math.min(1,(hv-lim)*2.2)*.9),r()]);continue}
  if(hv>lim){if(r()<.4)S.push([x,y,'h',base*.75,r()]);continue}
  if(MP_FOREST.has(b)){const dn=nz(x*.15,y*.15)*.5+.5;if(r()<.2+dn*.5){S.push([x,y,'t'+b,base*(.78+r()*.35),r()])}continue}
  if(b===MP_BID.desert&&r()<.28)S.push([x,y,'d',base*.8,r()]);
  else if(b===MP_BID.swamp&&r()<.5)S.push([x,y,'s',base*.7,r()]);
  else if((b===MP_BID.grass||b===MP_BID.meadow||b===MP_BID.steppe||b===MP_BID.savanna||b===MP_BID.moor)&&r()<.1)S.push([x,y,'g',base*.5,r()]);
  else if(b===MP_BID.tundra&&r()<.1)S.push([x,y,'g',base*.5,r()]);
  else if(b===MP_BID.volcanic&&r()<.3)S.push([x,y,'h',base*.8,r()]);}
 S.sort((a,b)=>a[1]-b[1]);M.sym=S}
/* ----- per-style colours ----- */
function mpBakeColors(M,st,season,rect){
 const{gw,gh,h,sea}=M,n=gw*gh,re=!!(rect&&M.cr&&M.cr.length===n),F=()=>new Float32Array(n),cr=re?M.cr:F(),cg=re?M.cg:F(),cb=re?M.cb:F(),snw=re?M.snw:F(),pwf=re?M.pwf:F(),pwd=re?M.pwd:F(),pwt=re?M.pwt:F(),pwu=re?M.pwu:F(),iw=re?M.iw:F(),T=M.temp,bm=M.bid;
 const RX0=re?Math.max(0,rect[0]):0,RY0=re?Math.max(0,rect[1]):0,RX1=re?Math.min(gw,rect[2]):gw,RY1=re?Math.min(gh,rect[3]):gh;
 const pal=MP_BIO.map(b=>b?mpHex(b[3]):null),rock=[132,128,122],snowC=[244,248,252],paper=st.paper||[236,230,214],nzc=mpNoise((M.seed||'x')+'co'),sea0=sea;
 const veg=new Set([MP_BID.grass,MP_BID.meadow,MP_BID.forest,MP_BID.taiga,MP_BID.blossom,MP_BID.farmland,MP_BID.moor,MP_BID.savanna,MP_BID.steppe,MP_BID.jungle,MP_BID.swamp]);
 const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
 for(let j=RY0;j<RY1;j++)for(let i=RX0;i<RX1;i++){const k=j*gw+i;
  if(h[k]<sea){const t=T[k];
   let w=0;if(season==='winter')w=Math.max(0,Math.min(.9,.7-t*1.5));else w=Math.max(0,Math.min(.6,.1-t));iw[k]=w;cr[k]=0;cg[k]=0;cb[k]=0;continue}
  const b=bm[k]||1;let c=pal[b].slice();const e=h[k]-sea,t=T[k];
  // season
  if(veg.has(b)&&b!==MP_BID.swamp){
   if(season==='spring')c=mpMix(c,[150,214,96],.18);
   else if(season==='autumn'){const f=b===MP_BID.forest||b===MP_BID.blossom?.62:b===MP_BID.taiga||b===MP_BID.jungle?.1:.4,tc=b===MP_BID.forest?[206,112,38]:[200,164,72];c=mpMix(c,tc,f)}
   else if(season==='winter'){}}
  c=mpMix(c,[c[0]*.94,c[1]*.97,c[2]*.9],.0);
  const vn=nzc(i*.07,j*.07);c=[c[0]*(1+vn*.07),c[1]*(1+vn*.07),c[2]*(1+vn*.06)];
  c=mpMix(c,rock,mpSm(.32,.52,e)*(b===MP_BID.glacier||b===MP_BID.snow?0:1));
  if(season==='winter'&&b!==MP_BID.urban){const s=Math.max(.06,Math.min(.9,1.08-t*1.25));c=mpMix(c,snowC,s*(b===MP_BID.desert?.5:1))}
  // style tint
  if(st.sat!==1){const l=lum(c);c=[l+(c[0]-l)*st.sat,l+(c[1]-l)*st.sat,l+(c[2]-l)*st.sat]}
  if(st.landMix)c=mpMix(c,paper,st.landMix);
  if(st.dim){c=[c[0]*st.dim,c[1]*st.dim,c[2]*st.dim*1.05]}
  if(st.mono){const l=lum(c);const q=250-(250-l)*.45;c=[q,q,q*.985]}
  cr[k]=c[0];cg[k]=c[1];cb[k]=c[2];
  const eb=Math.max(0,e);snw[k]=mpSm(.5+(t-.5)*.4,.62+(t-.5)*.4,eb)*(st.mono?.0:1);
  pwf[k]=b===MP_BID.farmland?1:0;pwd[k]=b===MP_BID.desert?1:0;pwt[k]=MP_FOREST.has(b)?1:0;pwu[k]=b===MP_BID.urban?1:b===MP_BID.suburb?.5:0}
 // extend colours into water so bilinear blends never bleed blue
 for(let p=0;p<3;p++){const c2=[cr.slice(),cg.slice(),cb.slice()];
  for(let j=Math.max(0,RY0-2);j<Math.min(gh,RY1+2);j++)for(let i=Math.max(0,RX0-2);i<Math.min(gw,RX1+2);i++){const k=j*gw+i;if(h[k]>=sea)continue;let s=0,rr=0,gg=0,bb=0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=i+dx,y=j+dy;if(x<0||y<0||x>=gw||y>=gh)continue;const q=y*gw+x;if(h[q]>=sea||cr[q]>0||c2[0][q]>0){const w=c2[0][q]>0||h[q]>=sea?1:0;if(w){s++;rr+=c2[0][q];gg+=c2[1][q];bb+=c2[2][q]}}}
   if(s&&!(cr[k]>0)){cr[k]=rr/s;cg[k]=gg/s;cb[k]=bb/s}}}
 M.cr=cr;M.cg=cg;M.cb=cb;M.snw=snw;M.pwf=pwf;M.pwd=pwd;M.pwt=pwt;M.pwu=pwu;M.iw=iw}
/* ----- raster ----- */
function mpRaster(M,st,img,x0,y0,ppc,W,Hh,rx0,ry0,rx1,ry1){
 const gw=M.gw,gh=M.gh,h=M.h,sea=M.sea,cr=M.cr,cg=M.cg,cb=M.cb,shd=M.shd,snw=M.snw,pwf=M.pwf,pwd=M.pwd,pwt=M.pwt,pwu=M.pwu,oc=M.oc,iw=M.iw,lf2=M.lf2,lf1=M.lf,D=img.data,TX=mpTex();
 const wd=st.wdeep,ws=st.wshal,wl=st.wlake,shade=st.shade,gr=st.grain,mc=st.macro,glow=st.glow,gc=st.glowC,shc=st.shc,mono=!!st.mono,ftx=!!st.forestTex;
 const sc=Math.pow(2,(Math.log2(ppc)));const local=mpSize(M.size).cls==='local',ps=local?7:2.6,ca=.5,sa=.866;
 rx0=rx0|0;ry0=ry0|0;rx1=rx1==null?W:rx1;ry1=ry1==null?Hh:ry1;
 const paperC=st.paper;
 for(let py=ry0;py<ry1;py++){const y=y0+(py+.5)/ppc,v=y-.5,j=Math.floor(v),fy=v-j,j0=j<0?0:j>gh-1?gh-1:j,j1=j+1<0?0:j+1>gh-1?gh-1:j+1;
  for(let px=rx0;px<rx1;px++){const x=x0+(px+.5)/ppc,u=x-.5,i=Math.floor(u),fx=u-i,i0=i<0?0:i>gw-1?gw-1:i,i1=i+1<0?0:i+1>gw-1?gw-1:i+1;
   const a=j0*gw+i0,b=j0*gw+i1,c=j1*gw+i0,d=j1*gw+i1,w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
   let hh=h[a]*w00+h[b]*w10+h[c]*w01+h[d]*w11;
   hh+=(mpTexS(TX,x*2.4+13,y*2.4+7)-.5)*.016*(hh>sea-.03&&hh<sea+.03?1:0);
   const gx=x*1.9,gy=y*1.9;let tg=0,tm=0;
   if(gr>0)tg=mpTexS(TX,gx*3.1,gy*3.1)-.5;if(mc>0)tm=mpTexS(TX,x*.55,y*.55)-.5;
   let r,g,bl;const eps=.0045,wl8=hh<sea+eps;
   if(wl8){
    const lake=oc[a]===2,dd=sea-hh,L2=lf2[a]*w00+lf2[b]*w10+lf2[c]*w01+lf2[d]*w11,t0=1-L2/(lake?.3:.36),t1=t0<=0?0:t0>=1?1:t0*t0*(3-2*t0),A=lake?wl:ws,Bc=lake?wl:wd;
    const t2=t1;r=A[0]+(Bc[0]-A[0])*t2;g=A[1]+(Bc[1]-A[1])*t2;bl=A[2]+(Bc[2]-A[2])*t2;
    if(lake){r=ws[0]+(wl[0]-ws[0])*t2;g=ws[1]+(wl[1]-ws[1])*t2;bl=ws[2]+(wl[2]-ws[2])*t2}
    const mod=1+tm*mc*.55+tg*gr*.5;r*=mod;g*=mod;bl*=mod;
    if(glow>0){const L1=lf1[a]*w00+lf1[b]*w10+lf1[c]*w01+lf1[d]*w11,gl=(L1>.12?Math.min(1,(L1-.12)/.38):0)*glow*(dd<.06?1:0);r+=(gc[0]-r)*gl*.55;g+=(gc[1]-g)*gl*.55;bl+=(gc[2]-bl)*gl*.55}
    if(M.iw){const ic=iw[a]*w00+iw[b]*w10+iw[c]*w01+iw[d]*w11;if(ic>.01){const q=ic*(1-Math.min(1,dd/.3));r+=(226-r)*q;g+=(238-g)*q;bl+=(246-bl)*q}}
   }
   if(!wl8||hh>sea-eps){
    // land colour
    let lr=cr[a]*w00+cr[b]*w10+cr[c]*w01+cr[d]*w11,lg=cg[a]*w00+cg[b]*w10+cg[c]*w01+cg[d]*w11,lb=cb[a]*w00+cb[b]*w10+cb[c]*w01+cb[d]*w11;
    const sh=shd[a]*w00+shd[b]*w10+shd[c]*w01+shd[d]*w11,sw=snw[a]*w00+snw[b]*w10+snw[c]*w01+snw[d]*w11;
    const wf=pwf[a]*w00+pwf[b]*w10+pwf[c]*w01+pwf[d]*w11;
    if(wf>.03){const ux=x*ca+y*sa,uy=-x*sa+y*ca,pi=Math.floor(ux/ps),pj=Math.floor(uy/ps),hs=((pi*73856093)^(pj*19349663))>>>0,rr=(hs%1000)/1000,rot=(hs%7)*.45,st2=Math.sin((x*Math.cos(rot)+y*Math.sin(rot))*(local?1.5:5.2)),tone=.9+rr*.2;
     const fr=lr*tone*(1+st2*.045),fg=mono?fr*lg/(lr||1):lg*(.95+rr*.12)*(1+st2*.045),fb=mono?fr*lb/(lr||1):lb*(.9+rr*.12)*(1+st2*.045);lr+=(fr-lr)*wf*.85;lg+=(fg-lg)*wf*.85;lb+=(fb-lb)*wf*.85}
    const wdn=pwd[a]*w00+pwd[b]*w10+pwd[c]*w01+pwd[d]*w11;
    if(wdn>.03){const q=Math.sin((x*.8+y*.33+tm*5)*(local?.7:2.4))*.5+.5,m=1+(q-.5)*.14*wdn;lr*=m;lg*=m;lb*=m}
    if(ftx){const wt=pwt[a]*w00+pwt[b]*w10+pwt[c]*w01+pwt[d]*w11;if(wt>.03){const q=mpTexS(TX,x*3.3,y*3.3);const m=1-wt*(.16+.3*q);lr*=m;lg*=m;lb*=m}}
    const wu=pwu[a]*w00+pwu[b]*w10+pwu[c]*w01+pwu[d]*w11;
    
    // relief
    if(sh<0){const k=-sh*shade*.52;lr+=(shc[0]-lr)*k*.85;lg+=(shc[1]-lg)*k*.85;lb+=(shc[2]-lb)*k*.85}
    else{const k=sh*shade*.3;lr+=(255-lr)*k;lg+=(250-lg)*k;lb+=(236-lb)*k}
    if(sw>.01&&!mono){const q=Math.min(1,sw),sl=.96+sh*.1;lr+=(246*sl-lr)*q;lg+=(250*sl-lg)*q;lb+=(255*sl-lb)*q}
    const mod=1+tm*mc+tg*gr;lr*=mod;lg*=mod;lb*=mod;
    if(wl8){const t=(hh-(sea-eps))/(2*eps);r+=(lr-r)*t;g+=(lg-g)*t;bl+=(lb-bl)*t}else{r=lr;g=lg;bl=lb}
   }
   if(paperC&&(st===MP_STY.parchment||st===MP_STY.watercolour||st===MP_STY.ink)){const pf=mpTexS(TX,x*1.1+40,y*1.1+90)-.5;const q=1+pf*(st===MP_STY.ink?.03:.06);r*=q;g*=q;bl*=q}
   const o=(py*W+px)*4;D[o]=r<0?0:r>255?255:r;D[o+1]=g<0?0:g>255?255:g;D[o+2]=bl<0?0:bl>255?255:bl;D[o+3]=255}}}
/* ----- vector drawing of terrain features ----- */
function mpPathOf(ctx,pts,closed){ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);if(closed)ctx.closePath()}
function mpRGBA(c,a){return`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`}
function mpDrawWater(ctx,M,st,sc,vis){ // ripples + coast + rivers; ctx already has world transform
 const px=1/sc;
 if(st.rippleA>0){ctx.lineCap='round';ctx.lineJoin='round';
  M.ripples.forEach((lv,i)=>{ctx.beginPath();for(const p of lv)mpPathOf(ctx,p,p.closed);ctx.strokeStyle=mpRGBA(st.ripple,st.rippleA*(1-i*.28));ctx.lineWidth=Math.max(.6*px*(st.mono?1.1:1),(st.mono?.7:1.1)*px*(1-i*.15));ctx.stroke()})}
 if(st.lineA>0){ctx.lineCap='round';ctx.lineJoin='round';
  if(st.sym==='glow'){ctx.beginPath();for(const p of M.coast)mpPathOf(ctx,p,p.closed);ctx.strokeStyle=mpRGBA(st.line,.2);ctx.lineWidth=7*px;ctx.stroke()}
  ctx.beginPath();for(const p of M.coast)mpPathOf(ctx,p,p.closed);ctx.strokeStyle=mpRGBA(st.line,st.lineA);ctx.lineWidth=(st.mono?1.9:st.sym==='glow'?1.4:1.6)*px;ctx.stroke()}
 else if(st.glow>0&&st.rippleA<=0){}
 // rivers
 const T=M.hy.T||1,wk=mpSize(M.size).cls==='local'?1.15:.5;
 for(const r of M.rivP){if(r.length<2)continue;
  if(st.riverLine&&sc>.4){ctx.strokeStyle=mpRGBA(st.riverLine,st.mono?1:.85);ctx.lineCap='round';
   for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],w=Math.max(.55*px,(.18+.34*Math.sqrt(a[2]/T))*wk*sc*px*(st.mono?.9:1.0)*.0+((.9+.55*Math.sqrt(a[2]/T))*px*(sc>3?sc/3:1)*(wk>1?1.4:1))*(st.mono?.9:1));ctx.lineWidth=w+(st.mono?0:1.2*px);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
  ctx.strokeStyle=mpRGBA(st.mono?[251,249,243]:st.river,1);ctx.lineCap='round';
  for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],w=Math.max(.55*px,(.9+.55*Math.sqrt(a[2]/T))*px*(sc>3?sc/3:1)*(wk>1?1.4:1)*(st.mono?.9:1));ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}}
function mpTreeCol(st,b){const c=mpHex(MP_BIO[b][3]);return st.sym==='ink'?st.symC:st.sym==='glow'?st.symC:c}
function mpDrawSymbols(ctx,M,st,sc,vx0,vy0,vx1,vy1){
 if(st.sym==='none')return;const S=M.sym,px=1/sc,ink=st.sym==='ink',glow=st.sym==='glow',soft=st.sym==='soft',sc2=st.symC;
 const A=soft?.6:1;let cnt=0;
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const s of S){const x=s[0],y=s[1];if(x<vx0||x>vx1||y<vy0||y>vy1)continue;if(++cnt>26000)break;const k=s[2],z=s[3],tn=s[4];
  if(k==='m'){const w=z*.95,hh=z*1.05;
   if(ink){const pc=st.paper||[240,232,210];ctx.beginPath();ctx.moveTo(x-w,y+hh*.5);ctx.lineTo(x-w*.1,y-hh*.55);ctx.lineTo(x+w*.25,y-hh*.15);ctx.lineTo(x+w*.6,y-hh*.5);ctx.lineTo(x+w,y+hh*.5);ctx.closePath();ctx.fillStyle=mpRGBA(pc,.96);ctx.fill();ctx.strokeStyle=mpRGBA(sc2,.95);ctx.lineWidth=Math.max(1*px,.11*z);ctx.stroke();
    ctx.beginPath();for(let q=0;q<3;q++){const f=(q+1)/4;ctx.moveTo(x-w*.1+w*.3*f,y-hh*.5+hh*.12*q);ctx.lineTo(x-w*.1+w*.7*f+w*.1,y+hh*.5)}ctx.lineWidth=Math.max(.7*px,.06*z);ctx.stroke()}
   else if(glow){ctx.beginPath();ctx.moveTo(x-w,y+hh*.5);ctx.lineTo(x-w*.1,y-hh*.55);ctx.lineTo(x+w*.25,y-hh*.15);ctx.lineTo(x+w*.6,y-hh*.5);ctx.lineTo(x+w,y+hh*.5);ctx.strokeStyle=mpRGBA(sc2,.5);ctx.lineWidth=Math.max(.7*px,.09*z);ctx.stroke()}
   else{ctx.globalAlpha=A;ctx.beginPath();ctx.moveTo(x-w,y+hh*.5);ctx.lineTo(x-w*.1,y-hh*.6);ctx.lineTo(x+w*.25,y-hh*.2);ctx.lineTo(x+w*.6,y-hh*.55);ctx.lineTo(x+w,y+hh*.5);ctx.closePath();ctx.fillStyle='rgb(150,140,128)';ctx.fill();
    ctx.beginPath();ctx.moveTo(x-w*.1,y-hh*.6);ctx.lineTo(x+w*.25,y-hh*.2);ctx.lineTo(x+w*.12,y+hh*.5);ctx.lineTo(x-w*.35,y+hh*.5);ctx.closePath();ctx.fillStyle='rgba(60,52,60,.36)';ctx.fill();
    ctx.beginPath();ctx.moveTo(x-w*.1,y-hh*.6);ctx.lineTo(x-w*.32,y-hh*.2);ctx.lineTo(x-w*.12,y-hh*.12);ctx.lineTo(x+w*.05,y-hh*.28);ctx.lineTo(x+w*.25,y-hh*.2);ctx.closePath();ctx.fillStyle='rgba(250,252,255,.92)';ctx.fill();ctx.globalAlpha=1}}
  else if(k==='h'){const w=z*.9,hh=z*.5;ctx.beginPath();ctx.moveTo(x-w,y+hh*.3);ctx.quadraticCurveTo(x,y-hh*1.1,x+w,y+hh*.3);
   if(ink||glow){ctx.strokeStyle=mpRGBA(sc2,glow?.45:.85);ctx.lineWidth=Math.max(1*px,.1*z);ctx.stroke()}else{ctx.globalAlpha=A;ctx.strokeStyle='rgba(70,56,40,.55)';ctx.lineWidth=Math.max(.7*px,.09*z);ctx.stroke();ctx.globalAlpha=1}}
  else if(k[0]==='t'){const b=+k.slice(1),col=mpTreeCol(st,b),r=z*.55,pine=b===6||b===26,palm=b===7,mush=b===20;
   if(ink||glow){ctx.beginPath();if(pine){ctx.moveTo(x,y-r*1.5);ctx.lineTo(x+r*.8,y+r*.6);ctx.lineTo(x-r*.8,y+r*.6);ctx.closePath()}else{ctx.arc(x,y-r*.3,r*.75,0,6.283)}
    if(ink){ctx.fillStyle=mpRGBA(st.paper||[240,232,210],.95);ctx.fill()}ctx.strokeStyle=mpRGBA(sc2,glow?.4:.9);ctx.lineWidth=Math.max(.95*px,.09*z);ctx.stroke();
    if(ink&&tn>.5){ctx.beginPath();ctx.moveTo(x,y+r*.5);ctx.lineTo(x,y+r*1);ctx.stroke()}}
   else{ctx.globalAlpha=A;const dk=[col[0]*.62,col[1]*.62,col[2]*.62],lt=[Math.min(255,col[0]*1.18+14),Math.min(255,col[1]*1.18+14),Math.min(255,col[2]*1.18+10)];
    ctx.beginPath();ctx.ellipse(x+r*.25,y+r*.55,r*.75,r*.28,0,0,6.283);ctx.fillStyle='rgba(20,30,20,.22)';ctx.fill();
    if(pine){ctx.beginPath();ctx.moveTo(x,y-r*1.7);ctx.lineTo(x+r*.85,y+r*.55);ctx.lineTo(x-r*.85,y+r*.55);ctx.closePath();ctx.fillStyle=mpRGBA(dk,1);ctx.fill();ctx.beginPath();ctx.moveTo(x,y-r*1.7);ctx.lineTo(x-r*.85,y+r*.55);ctx.lineTo(x-r*.1,y+r*.55);ctx.closePath();ctx.fillStyle=mpRGBA(col,1);ctx.fill()}
    else if(mush){ctx.beginPath();ctx.arc(x,y-r*.2,r*.9,Math.PI,0);ctx.fillStyle=mpRGBA(col,1);ctx.fill();ctx.fillStyle='rgba(255,240,255,.8)';ctx.fillRect(x-r*.1,y-r*.2,r*.2,r*.8)}
    else{ctx.beginPath();ctx.arc(x,y-r*.35,r*.82,0,6.283);ctx.fillStyle=mpRGBA(dk,1);ctx.fill();ctx.beginPath();ctx.arc(x-r*.18,y-r*.5,r*.6,0,6.283);ctx.fillStyle=mpRGBA(col,1);ctx.fill();ctx.beginPath();ctx.arc(x-r*.3,y-r*.65,r*.3,0,6.283);ctx.fillStyle=mpRGBA(lt,.85);ctx.fill();
     if(palm){ctx.fillStyle='rgba(30,70,30,.5)';ctx.fillRect(x-r*.08,y-r*.2,r*.16,r*.7)}}
    ctx.globalAlpha=1}}
  else if(k==='d'){ctx.beginPath();ctx.arc(x,y,z*.7,Math.PI*1.1,Math.PI*1.9);ctx.strokeStyle=ink||glow?mpRGBA(sc2,.55):'rgba(150,110,50,.45)';ctx.lineWidth=Math.max(.6*px,.08*z);ctx.stroke()}
  else if(k==='s'){ctx.beginPath();ctx.moveTo(x-z*.3,y+z*.2);ctx.lineTo(x-z*.35,y-z*.3);ctx.moveTo(x,y+z*.2);ctx.lineTo(x,y-z*.45);ctx.moveTo(x+z*.3,y+z*.2);ctx.lineTo(x+z*.38,y-z*.3);ctx.strokeStyle=ink||glow?mpRGBA(sc2,.55):'rgba(40,70,40,.6)';ctx.lineWidth=Math.max(.6*px,.07*z);ctx.stroke()}
  else if(k==='g'){ctx.beginPath();ctx.moveTo(x-z*.4,y+z*.15);ctx.lineTo(x-z*.15,y-z*.25);ctx.moveTo(x,y+z*.2);ctx.lineTo(x,y-z*.35);ctx.moveTo(x+z*.4,y+z*.15);ctx.lineTo(x+z*.15,y-z*.25);ctx.strokeStyle=ink||glow?mpRGBA(sc2,.45):'rgba(50,90,40,.5)';ctx.lineWidth=Math.max(.5*px,.06*z);ctx.stroke()}}}
/* bake: raster + water lines + symbols into one canvas */
function mpPickRes(M){const lo=!!(typeof ST!=='undefined'&&ST.lowgfx),t=lo?1500:2300;return Math.max(2,Math.min(7,Math.round(t/M.gw)))}
function mpBake(M,styleId,season){
 const st=MP_STY[styleId]||MP_STY.parchment;M.st=st;M.styleId=styleId;
 mpBakeColors(M,st,season||'summer');
 const rs=mpPickRes(M),W=M.gw*rs,H=M.gh*rs,cv=M.base&&M.base.width===W&&M.base.height===H?M.base:document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d'),img=ctx.createImageData(W,H);mpRaster(M,st,img,0,0,rs,W,H);ctx.putImageData(img,0,0);
 M.rs=rs;M.base=cv;M.baseImg=img;M.season=season;mpVec(ctx,M,st,rs,0,0,M.gw,M.gh,0,0);return cv}
function mpVec(ctx,M,st,sc,wx0,wy0,wx1,wy1,ox,oy){ctx.save();ctx.setTransform(sc,0,0,sc,-wx0*sc+(ox||0),-wy0*sc+(oy||0));mpDrawWater(ctx,M,st,sc);mpDrawSymbols(ctx,M,st,sc,wx0-3,wy0-3,wx1+3,wy1+3);ctx.restore()}
function mpRepaintRect(M,x0,y0,x1,y1){ // cells; raster only (fast, used while brushing)
 const rs=M.rs,st=M.st;if(!M.baseImg)return;x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(M.gw,Math.ceil(x1));y1=Math.min(M.gh,Math.ceil(y1));
 const W=M.gw*rs,px0=x0*rs,py0=y0*rs,px1=x1*rs,py1=y1*rs;mpRaster(M,st,M.baseImg,0,0,rs,W,M.gh*rs,px0,py0,px1,py1);M.base.getContext('2d').putImageData(M.baseImg,0,0,px0,py0,px1-px0,py1-py0)}

function mpUpdateRect(M,x0,y0,x1,y1){
 x0=Math.max(0,Math.floor(x0)-3);y0=Math.max(0,Math.floor(y0)-3);x1=Math.min(M.gw,Math.ceil(x1)+3);y1=Math.min(M.gh,Math.ceil(y1)+3);
 mpBiomeMap(M,[x0,y0,x1,y1]);mpShadeCells(M,M.shd,[x0,y0,x1,y1]);mpBakeColors(M,M.st,M.season||'summer',[x0,y0,x1,y1]);mpRepaintRect(M,x0,y0,x1,y1)}
