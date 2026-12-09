/* ===== Maps, part 1: engine (seeded noise, sizes, terrain, rivers, names, towns, roads, realms) ===== */
const MP_V=1;
function mpHash(s){let h=2166136261>>>0;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mpRng(seed){let a=(typeof seed==='string'?mpHash(seed):seed)>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function mpNoise(seed){
 const r=mpRng(seed),p=new Uint8Array(512),perm=[];for(let i=0;i<256;i++)perm.push(i);
 for(let i=255;i>0;i--){const j=(r()*(i+1))|0;const t=perm[i];perm[i]=perm[j];perm[j]=t}
 for(let i=0;i<512;i++)p[i]=perm[i&255];
 const gr=[[1,1],[-1,1],[1,-1],[-1,-1],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]],F2=.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6;
 return function(x,y){
  const s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),t=(i+j)*G2,x0=x-(i-t),y0=y-(j-t);
  const i1=x0>y0?1:0,j1=x0>y0?0:1,x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;
  let n=0,tt=.5-x0*x0-y0*y0;
  if(tt>0){const g=gr[p[ii+p[jj]]&7];tt*=tt;n+=tt*tt*(g[0]*x0+g[1]*y0)}
  tt=.5-x1*x1-y1*y1;if(tt>0){const g=gr[p[ii+i1+p[jj+j1]]&7];tt*=tt;n+=tt*tt*(g[0]*x1+g[1]*y1)}
  tt=.5-x2*x2-y2*y2;if(tt>0){const g=gr[p[ii+1+p[jj+1]]&7];tt*=tt;n+=tt*tt*(g[0]*x2+g[1]*y2)}
  n*=62;return n>1?1:n<-1?-1:n}}
function mpFbm(n,x,y,o,lac,gain){let a=1,f=1,s=0,m=0;lac=lac||2;gain=gain||.5;for(let i=0;i<o;i++){s+=a*n(x*f,y*f);m+=a;a*=gain;f*=lac}return s/m}
const mpClamp=(v,a,b)=>v<a?a:v>b?b:v;
const mpSm=(a,b,x)=>{x=mpClamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const mpLerp=(a,b,t)=>a+(b-a)*t;
/* ----- sizes ----- */
const MP_SIZES=[
 {id:'homestead',n:'Homestead',km:.4,gw:240,gh:176,cls:'local',ds:'One farm, its barn and fields',ex:'a farm'},
 {id:'hamlet',n:'Hamlet',km:1.2,gw:256,gh:192,cls:'local',ds:'A handful of cottages and a green',ex:'a few homes'},
 {id:'village',n:'Village',km:3,gw:288,gh:208,cls:'local',ds:'Lanes, a church and a market cross',ex:'a village'},
 {id:'town',n:'Town',km:7,gw:320,gh:240,cls:'local',ds:'Walls, gates, markets and districts',ex:'a walled town'},
 {id:'city',n:'City',km:16,gw:384,gh:288,cls:'local',ds:'A great city, its walls and farmland',ex:'a great city'},
 {id:'barony',n:'Barony',km:70,gw:384,gh:288,cls:'region',ds:'A lord’s lands: villages, roads and woods',ex:'a lord’s lands'},
 {id:'region',n:'Region',km:300,gw:448,gh:320,cls:'region',ds:'A duchy or province with several towns',ex:'a province'},
 {id:'kingdom',n:'Kingdom',km:1200,gw:512,gh:384,cls:'realm',ds:'A whole realm of cities, rivers and ranges',ex:'a kingdom'},
 {id:'continent',n:'Continent',km:5000,gw:640,gh:448,cls:'realm',ds:'Many kingdoms and a long coastline',ex:'a continent'},
 {id:'world',n:'World',km:24000,gw:768,gh:384,cls:'world',ds:'The whole planet, pole to pole',ex:'a world'}];
const MP_KINDS=[['river','River valley'],['coast','Harbour on the coast'],['lake','Lakeside'],['hill','Hilltop'],['plain','Open farmland'],['woods','Forest clearing'],['marsh','Marshland'],['crossroads','Crossroads']];
const MP_SHAPES=[['continent','Continent'],['island','Single island'],['archipelago','Archipelago'],['pangaea','Great landmass'],['twin','Two continents'],['inland','Inland sea'],['peninsula','Peninsula'],['coast','Coastline'],['highlands','Highlands'],['lowlands','Lowlands and fens'],['atoll','Ring of islands']];
const MP_CLIMATES=[['temperate','Temperate'],['tropical','Tropical'],['arid','Arid'],['cold','Cold'],['varied','Varied']];
const MP_LAND0={continent:.42,island:.22,archipelago:.27,pangaea:.62,twin:.38,inland:.5,peninsula:.5,coast:.55,highlands:.93,lowlands:.95,atoll:.16};
function mpSize(id){return MP_SIZES.find(s=>s.id===id)||MP_SIZES[6]}
function mpDefaults(sizeId){
 const z=mpSize(sizeId),o={size:z.id,name:'',seed:'',climate:'temperate',land:.5,mount:.5,wet:.5,river:.5,towns:true,realms:z.cls==='region'?z.id==='region':z.cls!=='local',style:'parchment',season:'summer',culture:'human',roads:true};
 if(z.cls==='local'){o.kind='river';o.climate='temperate'}else{o.shape={barony:'coast',region:'peninsula',kingdom:'continent',continent:'continent',world:'archipelago'}[z.id]||'continent'}
 if(z.id==='world'){o.shape='twin';o.climate='varied';o.land=.45}
 return o}
const MP_STYLES=[['parchment','Old Parchment','Ink, vellum and hand-drawn symbols'],['vivid','Vivid Realm','Rich painted colour and deep relief'],['ink','Ink and Quill','Black and white, ready for a book'],['night','Midnight Arcana','Dark slate with glowing gold and teal'],['satellite','Satellite','Natural colour from above'],['watercolour','Watercolour','Soft washes on rough paper']];
const MP_SEASONS=[['spring','Spring'],['summer','Summer'],['autumn','Autumn'],['winter','Winter']];
/* ----- names ----- */
const MP_CULT={
 human:{n:'Human',p:['Ash','Bram','Cor','Dun','El','Fen','Glen','Hal','Iron','King','Lang','Mar','North','Oak','Pen','Red','Silver','Thorn','Wen','West','Whit','Black','Stone','Raven','Hollow','Brook','Marsh','Wolf','Green','High','Low','Old','Amber','Gold','Elder','Frost','Cold','Sun','Mill','Bell'],s:['ford','ton','wick','mere','bury','haven','vale','field','wood','stead','bridge','gate','crest','hollow','mouth','minster','holm','combe','worth','ley','by','dale','fell','moor','port','cross','watch','reach','den','ham']},
 elven:{n:'Elven',p:['Ae','Cal','El','Fae','Gal','Ith','Lor','Mel','Nim','Sil','Thal','Vael','Eri','Ila','Lae','Naer','Syl','Tir','Ara','Cele'],m:['an','el','il','ar','en','or','ae','ith','ia','am'],s:['ion','ael','indor','lorien','wen','thil','riel','dell','anor','iel','essa','oth','mir','vale','ethil']},
 dwarven:{n:'Dwarven',p:['Bar','Dur','Khaz','Mor','Thor','Brom','Gim','Dwal','Kaz','Orm','Bel','Grun','Hord','Dun','Ak'],m:['in','ak','um','ol','ad','ur'],s:['gard','heim','dun','delve','hold','forge','kar','bek','drum','mar','durn','zad','thrim','khul']},
 orcish:{n:'Orcish',p:['Gor','Krag','Zug','Mog','Uruk','Gash','Skar','Gru','Naz','Dro','Ug','Thrak','Bol','Mur'],m:['ak','ug','ol','uk','ash','og'],s:['gash','mok','dum','nak','rot','gar','maw','bol','zul','thak','gul']},
 nordic:{n:'Nordic',p:['Skjol','Hrafn','Vik','Fjall','Gard','Sol','Eld','Ulf','Bjorn','Rag','Stor','Tyr','Hel','Frost','Kald','Jar','Sven','Thor'],s:['heim','fjord','vik','stad','borg','holm','by','gard','ness','dal','fors','hamn','ey','vang','sund']},
 desert:{n:'Desert',p:['Al','Qas','Zah','Bar','Khar','Sah','Ras','Tal','Umm','Wadi','Dar','Nur','Sha','Jab','Ma','Ibn'],m:['ra','ma','di','far','zi','ba'],s:['bad','ar','ir','esh','ud','han','qar','shir','mat','ahn','dun','zar','nah']},
 eastern:{n:'Eastern',p:['Shin','Kai','Ryu','Han','Min','Tao','Yan','Su','Lin','Mei','Jin','Xu','Hana','Sora','Aki'],m:['ra','shi','ko','ma','wa','ta'],s:['gawa','mori','jima','shan','jing','dao','zaki','yama','hara','ling','an','saki']},
 fey:{n:'Fey',p:['Bri','Wil','Pix','Thistle','Moss','Dew','Fern','Lun','Twi','Glim','Pip','Bram','Nim','Elder'],m:['ber','wick','ling','mer','tle','glo'],s:['hollow','glade','bloom','dell','wyn','shade','spark','mere','thorn','whisper']}};
function mpPick(r,a){return a[(r()*a.length)|0]}
function mpFix(s){s=s.replace(/(.)\1\1+/g,'$1$1').replace(/([aeiou])\1\1/gi,'$1$1');return s.charAt(0).toUpperCase()+s.slice(1)}
function mpName(r,cult){
 const c=MP_CULT[cult]||MP_CULT.human;let s=mpPick(r,c.p);
 if(c.m&&r()<.45)s+=mpPick(r,c.m);s+=mpPick(r,c.s);
 return mpFix(s.toLowerCase().replace(/(.)\1\1/g,'$1$1'))}
const MP_ADJ=['Verdant','Gilded','Shattered','Silent','Amber','Crimson','Pale','Hollow','Iron','Storm','Ashen','Radiant','Forgotten','Frozen','Burning','Whispering','Sunken','Golden','Emerald','Veiled'];
function mpRealmName(r,cult){const N=mpName(r,cult),a=r();
 return a<.2?N:a<.34?'Kingdom of '+N:a<.46?N+' Reach':a<.56?'Duchy of '+N:a<.66?'The '+mpPick(r,MP_ADJ)+' '+mpPick(r,['Marches','Reaches','Vale','Coast','Dominion','Expanse','Lowlands']):a<.76?'The '+N+' Concord':a<.86?'Empire of '+N:N+'land'}
function mpFeatName(r,cult,kind){const N=mpName(r,cult),a=r();
 switch(kind){
 case'sea':return a<.4?'The '+N+' Sea':a<.7?N+' Ocean':'The '+mpPick(r,MP_ADJ)+' Deep';
 case'bay':return a<.5?N+' Bay':'Gulf of '+N;
 case'lake':return a<.5?'Lake '+N:N+' Mere';
 case'river':return a<.6?N+' River':'River '+N;
 case'mount':return a<.4?'Mount '+N:a<.7?N+' Peaks':'The '+mpPick(r,MP_ADJ)+' Spine';
 case'forest':return a<.5?N+' Forest':'The '+mpPick(r,MP_ADJ)+' Wood';
 case'desert':return a<.5?'The '+N+' Wastes':N+' Desert';
 case'isles':return 'The '+N+' Isles';
 case'ice':return a<.5?'The '+mpPick(r,['Frozen','White','Pale','Bitter'])+' Waste':N+' Glacier';
 case'swamp':return a<.5?N+' Fen':'The '+mpPick(r,MP_ADJ)+' Mire';
 case'hills':return N+' Downs';
 default:return N}}
/* ----- heap ----- */
function mpHeap(){const k=[],v=[];return{get n(){return k.length},push(key,val){let i=k.length;k.push(key);v.push(val);while(i>0){const p=(i-1)>>1;if(k[p]<=k[i])break;[k[p],k[i]]=[k[i],k[p]];[v[p],v[i]]=[v[i],v[p]];i=p}},
 pop(){const rk=k[0],rv=v[0],lk=k.pop(),lv=v.pop();if(k.length){k[0]=lk;v[0]=lv;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;if(l<k.length&&k[l]<k[m])m=l;if(r<k.length&&k[r]<k[m])m=r;if(m===i)break;[k[m],k[i]]=[k[i],k[m]];[v[m],v[i]]=[v[i],v[m]];i=m}}return[rk,rv]}}}
/* ----- grid helpers ----- */
function mpBlur(src,gw,gh,r,passes){ // box blur (separable), returns new Float32Array
 let a=Float32Array.from(src),b=new Float32Array(a.length);
 for(let p=0;p<(passes||1);p++){
  for(let y=0;y<gh;y++){let s=0,o=y*gw;for(let x=-r;x<=r;x++)s+=a[o+mpClamp(x,0,gw-1)];for(let x=0;x<gw;x++){b[o+x]=s/(2*r+1);s+=a[o+Math.min(gw-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
  for(let x=0;x<gw;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[mpClamp(y,0,gh-1)*gw+x];for(let y=0;y<gh;y++){a[y*gw+x]=s/(2*r+1);s+=b[Math.min(gh-1,y+r+1)*gw+x]-b[Math.max(0,y-r)*gw+x]}}}
 return a}
function mpSample(a,gw,gh,x,y){ // bilinear at world coords (cell centres at +.5)
 x-=.5;y-=.5;const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,i0=mpClamp(i,0,gw-1),i1=mpClamp(i+1,0,gw-1),j0=mpClamp(j,0,gh-1),j1=mpClamp(j+1,0,gh-1);
 return (a[j0*gw+i0]*(1-fx)+a[j0*gw+i1]*fx)*(1-fy)+(a[j1*gw+i0]*(1-fx)+a[j1*gw+i1]*fx)*fy}
/* ----- terrain ----- */
function mpTerrain(o,gw,gh){
 const z=mpSize(o.size),sea=.32,seed=o.seed,n1=mpNoise(seed+'a'),n2=mpNoise(seed+'b'),n3=mpNoise(seed+'c'),n4=mpNoise(seed+'d'),rg=mpRng(seed+'g');
 const h=new Float32Array(gw*gh),asp=gw/gh;
 if(z.cls==='local')return mpLocalTerrain(o,gw,gh,sea,n1,n2,n3,rg);
 const shape=o.shape||'continent',lf0=MP_LAND0[shape]||.4,s=mpClamp(o.land==null?.5:o.land,0,1);
 let land=mpLerp(lf0*.55,Math.min(.97,lf0*1.55),s);if(shape==='highlands'||shape==='lowlands')land=mpLerp(.75,.98,s);
 const blobs=[];const add=(cx,cy,rx,ry,w)=>blobs.push([cx,cy,rx,ry,w||1]);
 const J=()=>rg()-.5;
 if(shape==='continent'){add(J()*.1,J()*.1,.62,.56);const k=2+((rg()*3)|0);for(let i=0;i<k;i++){const a=rg()*6.28;add(Math.cos(a)*.42,Math.sin(a)*.34,.3+rg()*.15,.26+rg()*.12,.75)}}
 else if(shape==='island'){add(J()*.1,J()*.1,.42,.5);for(let i=0;i<3;i++){const a=rg()*6.28;add(Math.cos(a)*.62,Math.sin(a)*.5,.1+rg()*.08,.1+rg()*.08,.7)}}
 else if(shape==='archipelago'){const k=14+((rg()*8)|0);for(let i=0;i<k;i++)add(J()*1.5,J()*1.1,.11+rg()*.2,.1+rg()*.17,.45+rg()*.55)}
 else if(shape==='pangaea'){add(0,0,.9,.82);add(J()*.4,J()*.4,.6,.6,.9)}
 else if(shape==='twin'){add(-.5+J()*.12,J()*.2,.44,.62);add(.5+J()*.12,J()*.2,.42,.58);add(J()*.1,.62,.22,.18,.6)}
 else if(shape==='inland'){add(0,0,.8,.8);}
 else if(shape==='peninsula'){add(-.7,J()*.2,.82,.95);add(.1,J()*.2,.52,.2,.9)}
 else if(shape==='atoll'){}
 const ang=rg()*6.28,ca=Math.cos(ang),sa=Math.sin(ang),minDim=Math.min(1,asp);
 const raw=new Float32Array(gw*gh),fr=(z.cls==='world'?3.1:z.cls==='realm'?2.6:2.1);
 let mn=1e9,mx=-1e9;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
  const nx=(i+.5)/gw,ny=(j+.5)/gh;
  const wx=nx+.16*n1(nx*1.7,ny*1.7)+.05*n1(nx*5,ny*5+9),wy=ny+.16*n2(nx*1.7+7,ny*1.7)+.05*n2(nx*5+3,ny*5);
  const x=(wx-.5)*2,y=(wy-.5)*2;let m=0;
  if(shape==='coast'||shape==='highlands'||shape==='lowlands'){
   const d=x*ca+y*sa;m=shape==='coast'?mpSm(-.55,.55,-d*1.0+.1)*1.1:1}
  else if(shape==='atoll'){m=Math.max(0,1-Math.abs(Math.hypot(x*.85,y)-.62)/.2)}
  else{for(const b of blobs){const bx=b[0],by=b[1],d=Math.hypot((x-bx)/b[2],(y-by)/b[3]);if(d<1){const v=(1-d)*b[4];if(v>m)m=v}}
   if(shape==='inland'){const d=Math.hypot((x+.02)/.3,(y)/.26);if(d<1)m=Math.max(0,m-(1-d)*1.8)}}
  let e=m;
  if(shape==='archipelago')e=m*.8+.2*(n3(nx*4,ny*4)*.5+.5)*(m>0?1:0);
  const det=mpFbm(n3,nx*fr*2.2,ny*fr*2.2/asp*asp,6,2.05,.52)*.5+.5;
  let v=e*.62+det*.4*(.25+.75*Math.min(1,e*1.6));
  if(shape!=='coast'&&shape!=='highlands'&&shape!=='lowlands'&&shape!=='peninsula'){const ed=Math.min(nx,1-nx,ny,1-ny);v*=mpSm(0,.07,ed)}
  else if(shape==='peninsula'){const ed=Math.min(1-nx,ny,1-ny);v*=mpSm(0,.07,ed)}
  else if(shape==='coast'){const ed=Math.min(ny,1-ny);v*=.55+.45*mpSm(0,.08,ed)}
  raw[j*gw+i]=v;if(v<mn)mn=v;if(v>mx)mx=v}
 const srt=Float32Array.from(raw).sort(),t=srt[Math.min(srt.length-1,Math.floor((1-land)*srt.length))],gam=shape==='lowlands'?1.9:1.25;
 const ridgeF=z.cls==='world'?2.6:z.cls==='realm'?2.2:1.7,mt=mpClamp(o.mount==null?.5:o.mount,0,1)*(shape==='lowlands'?.35:1);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
  const k=j*gw+i,v=raw[k];let e;
  if(v<=t)e=sea*Math.pow(mpClamp((v-mn)/(t-mn+1e-6),0,1),.85);
  else{const u=mpClamp((v-t)/(mx-t+1e-6),0,1);e=sea+(1-sea)*Math.pow(u,gam)*.78;
   const nx=(i+.5)/gw,ny=(j+.5)/gh,r1=1-Math.abs(mpFbm(n4,nx*ridgeF*2.4,ny*ridgeF*2.4/asp*asp,3,2.1,.5)),rd=Math.pow(Math.max(0,r1),3.2);
   const inl=mpSm(.04,.3,e-sea);e+=rd*mt*.34*inl*(.45+.55*u);
   if(e>1)e=1}
  h[k]=e}
 mpCarveLakes(h,gw,gh,sea,rg,z.cls==='world'?.5:1);
 return h}
function mpLocalTerrain(o,gw,gh,sea,n1,n2,n3,rg){
 const h=new Float32Array(gw*gh),kind=o.kind||'river',asp=gw/gh;
 const base=(nx,ny)=>sea+.09+.06*(n1(nx*2.2,ny*2.2)*.5+.5)+.03*(n2(nx*6,ny*6)*.5+.5)+.003*n3(nx*22,ny*22);
 // river centre line
 const rp=[],ph=rg()*6.28,side=rg()<.5;
 for(let t=0;t<=1.0001;t+=.01){const x=t,y=.5+.17*Math.sin(t*Math.PI*1.6+ph)+.1*n2(t*3,3.3);rp.push(side?[x*gw,y*gh]:[y*gw,x*gh])}
 const rd=(px,py)=>{let b=1e9;for(let i=0;i<rp.length;i++){const d=Math.hypot(rp[i][0]-px,rp[i][1]-py);if(d<b)b=d}return b};
 const cside=rg()*6.28,cdx=Math.cos(cside),cdy=Math.sin(cside);
 const lx=.3+rg()*.4,ly=.3+rg()*.4,lr=.2+rg()*.08,hx=.42+rg()*.16,hy=.42+rg()*.16;
 const ponds=[];for(let i=0;i<26;i++)ponds.push([rg()*gw,rg()*gh,gw*(.012+rg()*.03)]);
 const rw0=gw*.018;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
  const nx=(i+.5)/gw,ny=(j+.5)/gh;let e=base(nx,ny);
  if(kind==='river'||kind==='crossroads'&&false){const d=rd(i,j),w=rw0*(.85+.3*Math.sin(nx*9));e-= .5*mpSm(w*2.6,w*.4,d);e+=.05*mpSm(w*3.5,w*1.8,d)*mpSm(w*.7,w*1.7,d)}
  else if(kind==='coast'){const yc=.74+.08*n1(nx*3,3)+.03*n2(nx*9,1)-(Math.abs(nx-.5)<.12?.08*mpSm(.12,0,Math.abs(nx-.5)):0),dd=ny-yc;if(dd>0)e=sea-.025-mpSm(0,.26,dd)*.28;else e+=mpSm(0,-.07,dd)*-.02+.02*mpSm(.05,0,-dd)}
  else if(kind==='lake'){const d=Math.hypot((nx-lx)*asp,(ny-ly))/lr*(1+.25*n2(nx*6,ny*6));if(d<1.15)e-=.45*mpSm(1.12,.35,d)}
  else if(kind==='hill'){const d=Math.hypot((nx-hx)*asp,ny-hy);e+=.38*Math.exp(-d*d*9)}
  else if(kind==='marsh'){e=sea+.025+.025*(n1(nx*5,ny*5)*.5+.5);for(const p of ponds){const d=Math.hypot(i-p[0],j-p[1]);if(d<p[2])e=Math.min(e,sea-.02*(1-d/p[2]))}}
  else if(kind==='woods'){e+=.02*n1(nx*10,ny*10)}
  h[j*gw+i]=e}
 return h}
function mpCarveLakes(h,gw,gh,sea,rg,amt){
 const H=mpHydro({gw,gh,h,sea,wet:.5},0),n=gw*gh,fill=H.fill,mark=new Uint8Array(n);
 for(let i=0;i<n;i++)if(h[i]>=sea&&fill[i]-h[i]>.006)mark[i]=1;
 const seen=new Uint8Array(n),minA=Math.max(3,Math.round(gw*gh/16000));
 for(let s=0;s<n;s++){if(!mark[s]||seen[s])continue;const st=[s],comp=[];seen[s]=1;
  while(st.length){const c=st.pop();comp.push(c);const x=c%gw,y=(c/gw)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const q=yy*gw+xx;if(mark[q]&&!seen[q]){seen[q]=1;st.push(q)}}}
  if(comp.length<minA||rg()>amt)continue;
  for(const c of comp)h[c]=sea-.012-Math.min(.03,(fill[c]-h[c])*.6)}
}
/* ----- hydrology ----- */
function mpHydro(M,rivDensity){
 const gw=M.gw,gh=M.gh,h=M.h,sea=M.sea,n=gw*gh,fill=new Float32Array(n),done=new Uint8Array(n),order=new Int32Array(n);let on=0;
 const hp=mpHeap();
 for(let i=0;i<n;i++){const x=i%gw,y=(i/gw)|0;if(h[i]<sea||x===0||y===0||x===gw-1||y===gh-1){fill[i]=h[i];done[i]=1;hp.push(h[i],i)}}
 const dx=[1,-1,0,0,1,1,-1,-1],dy=[0,0,1,-1,1,-1,1,-1];
 while(hp.n){const[k,c]=hp.pop();order[on++]=c;const x=c%gw,y=(c/gw)|0;
  for(let d=0;d<8;d++){const xx=x+dx[d],yy=y+dy[d];if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const q=yy*gw+xx;if(done[q])continue;done[q]=1;const f=Math.max(h[q],fill[c]+(d<4?1e-5:1.4e-5));fill[q]=f;hp.push(f,q)}}
 const out={fill,order,on};
 if(rivDensity===0)return out;
 const dir=new Int32Array(n).fill(-1),acc=new Float32Array(n);
 for(let i=0;i<n;i++){if(h[i]<sea){continue}const x=i%gw,y=(i/gw)|0;let best=-1,bf=fill[i];
  for(let d=0;d<8;d++){const xx=x+dx[d],yy=y+dy[d];if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const q=yy*gw+xx,f=fill[q]+(d>=4?.0000004:0);if(f<bf){bf=f;best=q}}
  dir[i]=best}
 const wet=M.moist;for(let i=0;i<n;i++)acc[i]=h[i]<sea?0:(.55+(wet?wet[i]:.5));
 for(let k=on-1;k>=0;k--){const c=order[k];if(h[c]<sea)continue;const d=dir[c];if(d>=0)acc[d]+=acc[c]}
 out.dir=dir;out.acc=acc;
 const T=Math.max(14,n*.0016/(.25+(rivDensity==null?.5:rivDensity)*1.5)*(M.rscale||1));out.T=T;
 const isR=i=>h[i]>=sea&&acc[i]>=T,indeg=new Uint8Array(n);
 for(let i=0;i<n;i++)if(isR(i)&&dir[i]>=0&&isR(dir[i]))indeg[dir[i]]++;
 const used=new Uint8Array(n),rivers=[];
 const srcs=[];for(let i=0;i<n;i++)if(isR(i)&&!indeg[i])srcs.push(i);
 srcs.sort((a,b)=>acc[b]-acc[a]);
 for(const s of srcs){const pts=[];let c=s,guard=0;
  while(c>=0&&guard++<n){const x=c%gw,y=(c/gw)|0;pts.push([x+.5,y+.5,acc[c]]);if(h[c]<sea)break;if(used[c]&&c!==s){break}used[c]=1;const d=dir[c];if(d<0)break;c=d}
  if(pts.length>=5)rivers.push(pts)}
 out.rivers=rivers;return out}
/* ----- biomes ----- */
const MP_BIO=[null,
 ['grass','Grassland','Grass & fields','#7fb04a'],['meadow','Wildflower meadow','Grass & fields','#8fc65a'],['steppe','Dry steppe','Grass & fields','#b6b25a'],['savanna','Savanna','Grass & fields','#c3a64a'],
 ['forest','Temperate forest','Woods','#3f7f3c'],['taiga','Pine taiga','Woods','#2f6a52'],['jungle','Rainforest','Woods','#1f7a3a'],['swamp','Swamp and marsh','Wet','#4f6f45'],
 ['desert','Desert dunes','Arid','#dcbb78'],['badlands','Red badlands','Arid','#b8683c'],['tundra','Tundra','Cold','#a7b5a0'],['glacier','Glacier and ice','Cold','#dff0f7'],
 ['moor','Heath and moor','Grass & fields','#85708a'],['farmland','Farmland','Built','#b8c36a'],['suburb','Suburban sprawl','Built','#b3a58a'],['urban','City streets','Built','#9b9486'],
 ['volcanic','Volcanic ash','Strange','#4a3b3b'],['waste','Blighted wasteland','Strange','#7c8070'],['enchanted','Enchanted glade','Strange','#5fc9b4'],['fungal','Fungal forest','Strange','#9a5fb4'],
 ['blossom','Blossom grove','Woods','#e9a6c0'],['salt','Salt flats','Arid','#ece8de'],['sand','Sandy shore','Arid','#e8d8a0'],['rock','Bare rock','Strange','#8c8a86'],
 ['autumn','Autumn forest','Woods','#c9742c'],['frost','Frostwood','Woods','#9fc4c8'],['snow','Snowfield','Cold','#f4f8fb']];
const MP_BID={};MP_BIO.forEach((b,i)=>{if(b)MP_BID[b[0]]=i});
const MP_FOREST=new Set([5,6,7,19,20,21,25,26]);
function mpAutoBio(t,m,e,d){
 if(e>.5)return MP_BID.rock;
 if(t<.1)return m>.5?MP_BID.snow:MP_BID.glacier;
 if(t<.2)return m<.36?MP_BID.tundra:m>.62?MP_BID.snow:MP_BID.taiga;
 if(t<.36)return m<.3?MP_BID.tundra:m<.45?MP_BID.moor:MP_BID.taiga;
 if(t<.6){if(m>.86&&e<.06)return MP_BID.swamp;if(m<.2)return MP_BID.steppe;if(m<.42)return d>.55?MP_BID.meadow:MP_BID.grass;if(m<.5)return d>.62?MP_BID.moor:MP_BID.grass;return MP_BID.forest}
 if(t<.76){if(m>.88&&e<.05)return MP_BID.swamp;if(m<.15)return MP_BID.desert;if(m<.28)return d>.5?MP_BID.badlands:MP_BID.steppe;if(m<.46)return d>.5?MP_BID.meadow:MP_BID.grass;return MP_BID.forest}
 if(m>.86&&e<.05)return MP_BID.swamp;if(m<.17)return MP_BID.desert;if(m<.34)return MP_BID.savanna;if(m<.58)return d>.5?MP_BID.grass:MP_BID.savanna;return MP_BID.jungle}
function mpSlope(M){const{gw,gh,h}=M,s=new Float32Array(gw*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=h[j*gw+Math.max(0,i-1)],b=h[j*gw+Math.min(gw-1,i+1)],c=h[Math.max(0,j-1)*gw+i],d=h[Math.min(gh-1,j+1)*gw+i];s[j*gw+i]=Math.hypot(b-a,d-c)*.5}
 return s}
function mpClimate(M){
 const{gw,gh,h,sea}=M,o=M.opts||{},n=gw*gh,z=mpSize(o.size||M.size),seed=M.seed||'x',nz=mpNoise(seed+'cl'),nm=mpNoise(seed+'cm');
 const wat=new Float32Array(n);for(let i=0;i<n;i++)wat[i]=h[i]<sea?1:0;
 const near=mpBlur(wat,gw,gh,Math.max(2,Math.round(gw/(z.cls==='local'?18:38))),3),T=new Float32Array(n),Mo=new Float32Array(n);
 const cl=o.climate||'temperate',kb=({marsh:.5,woods:.3,lake:.1,river:.08}[o.kind]||0),wetp=((o.wet==null?.5:o.wet)-.5)*.55+kb;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
  const k=j*gw+i,nx=(i+.5)/gw,ny=(j+.5)/gh,e=Math.max(0,h[k]-sea);let t,m;
  if(z.cls==='world'){const lat=Math.abs(ny-.5)*2;t=.97-Math.pow(lat,1.25)*.93+(cl==='cold'?-.12:cl==='tropical'||cl==='arid'?.1:0);m=.5+.24*Math.cos(lat*Math.PI*2.5)+(cl==='arid'?-.2:cl==='tropical'?.1:0)}
  else{t=cl==='temperate'?.5:cl==='tropical'?.84:cl==='arid'?.74:cl==='cold'?.16:mpLerp(.16,.82,ny);
   m=cl==='temperate'?.44:cl==='tropical'?.72:cl==='arid'?.16:cl==='cold'?.42:.5+.2*nm(nx*1.5,ny*1.5)}
  t+=.08*nz(nx*3,ny*3)-e*.55;
  m+=.3*nm(nx*3.4+11,ny*3.4)+near[k]*(cl==='arid'?.25:.3)+wetp;
  T[k]=mpClamp(t,0,1);Mo[k]=mpClamp(m,0,1)}
 return{t:T,m:Mo,near}}
function mpBiomeMap(M,R){
 const{gw,gh,h,sea}=M,n=gw*gh,nd=mpNoise((M.seed||'x')+'bd'),out=R&&M.bid&&M.bid.length===n?M.bid:new Uint8Array(n),T=M.temp,Mo=M.moist;
 const x0=R?Math.max(0,R[0]):0,y0=R?Math.max(0,R[1]):0,x1=R?Math.min(gw,R[2]):gw,y1=R?Math.min(gh,R[3]):gh;
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const k=j*gw+i;
  if(h[k]<sea){out[k]=0;continue}
  let b=M.bio[k];
  if(!b){b=mpAutoBio(T[k],Mo[k],h[k]-sea,nd(i*.09,j*.09));
   if(h[k]-sea<.02&&b!==MP_BID.swamp&&b!==MP_BID.glacier&&b!==MP_BID.snow&&b!==MP_BID.tundra&&b!==MP_BID.rock){
    let w=false;for(let dy=-1;dy<=1&&!w;dy++)for(let dx=-1;dx<=1;dx++){const x=i+dx,y=j+dy;if(x>=0&&y>=0&&x<gw&&y<gh&&h[y*gw+x]<sea){w=true;break}}
    if(w)b=MP_BID.sand}}
  out[k]=b}
 return out}
/* ----- geometry ----- */
const mpId=()=>Math.random().toString(36).slice(2,8);
function mpSeg(ax,ay,bx,by,cx,cy,dx,dy){const rx=bx-ax,ry=by-ay,sx=dx-cx,sy=dy-cy,den=rx*sy-ry*sx;if(Math.abs(den)<1e-9)return null;
 const t=((cx-ax)*sy-(cy-ay)*sx)/den,u=((cx-ax)*ry-(cy-ay)*rx)/den;if(t<0||t>1||u<0||u>1)return null;return[ax+t*rx,ay+t*ry,t]}
function mpHull(P){const p=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(p.length<3)return p;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo=[];for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}
 const up=[];for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
 lo.pop();up.pop();return lo.concat(up)}
function mpChaikin(pts,it,closed){let p=pts;for(let k=0;k<it;k++){const q=[];const n=p.length;
 for(let i=0;i<(closed?n:n-1);i++){const a=p[i],b=p[(i+1)%n];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25].concat(a.length>2?[a[2]]:[]),[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75].concat(b.length>2?[b[2]]:[]))}
 if(!closed){q.unshift(p[0]);q.push(p[n-1])}p=q}return p}
function mpRDP(pts,eps){if(pts.length<3)return pts;const a=pts[0],b=pts[pts.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;let m=0,mi=0;
 for(let i=1;i<pts.length-1;i++){const d=Math.abs((pts[i][0]-a[0])*dy-(pts[i][1]-a[1])*dx)/L;if(d>m){m=d;mi=i}}
 if(m>eps){const l=mpRDP(pts.slice(0,mi+1),eps),r=mpRDP(pts.slice(mi),eps);return l.slice(0,-1).concat(r)}return[a,b]}
function mpAlong(pts,step,fn){let carry=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;let d=carry;while(d<L){fn(a[0]+tx*d,a[1]+ty*d,tx,ty,i);d+=step}carry=d-L}}
/* ----- settlements, roads, realms on large maps ----- */
const MP_REALMCOL=['#e45f5f','#4f9de0','#58c76f','#e0b04a','#a974e0','#e07fb3','#46c2b8','#e08a4a','#7c8be0','#9cc34a','#c4635a','#5ab0a0','#d9c34a','#8f7fe0'];
function mpSettle(M,rg,cult,count){
 const{gw,gh,h,sea}=M,n=gw*gh,sl=mpSlope(M),H=M.hy,acc=H.acc||new Float32Array(n),T=H.T||1e9,cand=[],sc0=Math.max(1,Math.round(gw/160));
 for(let j=2;j<gh-2;j+=sc0)for(let i=2;i<gw-2;i+=sc0){const k=j*gw+i,e=h[k]-sea;if(e<.02||e>.4)continue;
  let s=1-sl[k]*16;const t=M.temp[k],m=M.moist[k];s+=(1-Math.abs(t-.55)*1.5-Math.abs(m-.5)*.9)*.8;
  if(M.near[k]>.04&&M.near[k]<.55)s+=.25;
  if(acc[k]>=T*.25||acc[k-1]>=T*.25||acc[k+1]>=T*.25||acc[k-gw]>=T*.25||acc[k+gw]>=T*.25)s+=.55;
  if(t<.12||(m<.12&&t>.6))s-=1.1;
  cand.push([s+rg()*.35,i,j])}
 cand.sort((a,b)=>b[0]-a[0]);
 const dmin=Math.sqrt(gw*gh/count)*.5,bs=Math.max(4,dmin),B=new Map(),sel=[];
 for(const c of cand){if(sel.length>=count)break;const bx=(c[1]/bs)|0,by=(c[2]/bs)|0;let ok=true;
  for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++){const l=B.get((bx+dx)+','+(by+dy));if(l)for(const q of l)if(Math.hypot(q[1]-c[1],q[2]-c[2])<dmin){ok=false;break}}
  if(!ok)continue;const key=bx+','+by;if(!B.has(key))B.set(key,[]);B.get(key).push(c);sel.push(c)}
 const used=new Set(),pins=[],nCity=Math.max(1,Math.round(count*.14)),nTown=Math.round(count*.32);
 sel.forEach((c,i)=>{let nm,tr=0;do{nm=mpName(rg,cult)}while(used.has(nm)&&tr++<12);used.add(nm);
  const ty=i===0?'capital':i<=nCity?'city':i<=nCity+nTown?'town':'village',port=M.near[c[2]*gw+c[1]]>.2&&rg()<.5&&ty!=='capital';
  pins.push({id:mpId(),x:c[1]+.5,y:c[2]+.5,t:ty,k:ty==='capital'?'crown':port?'anchor':ty==='city'?'city':ty==='town'?'landmark':'house',n:nm,sz:ty==='capital'?1.35:ty==='city'?1.15:ty==='town'?1:.8,lab:1})});
 return pins}
function mpRoads(M,rg,pins){
 const{gw,gh,h,sea}=M,ds=gw>420?2:1,cw=Math.ceil(gw/ds),ch=Math.ceil(gh/ds),sl=M.slope||mpSlope(M),acc=M.hy.acc,T=M.hy.T||1e9,cost=new Float32Array(cw*ch);
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const x=Math.min(gw-1,i*ds+(ds>>1)),y=Math.min(gh-1,j*ds+(ds>>1)),k=y*gw+x,e=h[k]-sea;
  cost[j*cw+i]=h[k]<sea+.002?1e9:1+sl[k]*70+(e>.4?(e-.4)*50:0)+(acc[k]>=T*.5?6:0)}
 const rm=new Uint8Array(cw*ch),P=pins.filter(p=>p),edges=[];
 if(P.length<2)return[];
 const inT=new Set([0]),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 while(inT.size<P.length){let bd=1e18,bi=-1,bj=-1;for(const i of inT)for(let j=0;j<P.length;j++){if(inT.has(j))continue;const d=dist(P[i],P[j]);if(d<bd){bd=d;bi=i;bj=j}}inT.add(bj);edges.push([bi,bj])}
 const have=new Set(edges.map(e=>Math.min(e[0],e[1])+'_'+Math.max(e[0],e[1])));
 P.forEach((p,i)=>{if(p.t==='village')return;const ds2=P.map((q,j)=>[dist(p,q),j]).filter(x=>x[1]!==i).sort((a,b)=>a[0]-b[0]);let c=0;
  for(const[,j]of ds2){const key=Math.min(i,j)+'_'+Math.max(i,j);if(have.has(key))continue;if(c++>=1)break;have.add(key);edges.push([i,j])}});
 edges.sort((a,b)=>dist(P[a[0]],P[a[1]])-dist(P[b[0]],P[b[1]]));
 const out=[],g=new Float32Array(cw*ch),par=new Int32Array(cw*ch);
 for(const[ai,bi]of edges){const A=P[ai],Bp=P[bi];
  const si=Math.min(cw-1,(A.x/ds)|0),sj=Math.min(ch-1,(A.y/ds)|0),ti=Math.min(cw-1,(Bp.x/ds)|0),tj=Math.min(ch-1,(Bp.y/ds)|0),s=sj*cw+si,t=tj*cw+ti;
  if(cost[s]>1e8||cost[t]>1e8)continue;g.fill(1e18);par.fill(-1);const hp=mpHeap();g[s]=0;hp.push(0,s);let vis=0,found=false;
  while(hp.n&&vis++<500000){const[f,c]=hp.pop();if(c===t){found=true;break}const x=c%cw,y=(c/cw)|0,gc=g[c];if(f>gc+Math.hypot(ti-x,tj-y)+1e-3)continue;
   for(let d=0;d<8;d++){const xx=x+(d===0||d===4||d===5?1:d===1||d===6||d===7?-1:0),yy=y+(d===2||d===4||d===6?1:d===3||d===5||d===7?-1:0);if(xx<0||yy<0||xx>=cw||yy>=ch)continue;const q=yy*cw+xx;if(cost[q]>1e8)continue;
    const step=(d>=4?1.414:1)*(cost[q]*(rm[q]?.3:1)),ng=gc+step;if(ng<g[q]){g[q]=ng;par[q]=c;hp.push(ng+Math.hypot(ti-xx,tj-yy),q)}}}
  if(!found)continue;
  let pts=[],c=t;while(c!==-1){rm[c]=1;pts.push([(c%cw)*ds+ds/2,((c/cw)|0)*ds+ds/2]);c=par[c]}
  pts.reverse();pts[0]=[A.x,A.y];pts[pts.length-1]=[Bp.x,Bp.y];pts=mpRDP(pts,ds*.9);
  out.push({id:mpId(),t:(A.t==='village'&&Bp.t==='village')?'trail':'road',pts,w:1})}
 return out}
function mpRealms(M,rg,pins,cult,count){
 const{gw,gh,h,sea}=M,n=gw*gh,sl=M.slope||mpSlope(M),big=pins.filter(p=>p.t!=='village').sort((a,b)=>b.sz-a.sz),caps=[];
 for(const p of big){if(caps.length>=count)break;if(caps.every(c=>Math.hypot(c.x-p.x,c.y-p.y)>Math.sqrt(gw*gh/count)*.6))caps.push(p)}
 if(caps.length<2&&count>1)return{regions:[],reg:new Uint8Array(n)};
 const reg=new Uint8Array(n),dist=new Float32Array(n).fill(1e18),hp=mpHeap();
 caps.forEach((c,i)=>{const k=Math.min(n-1,(c.y|0)*gw+(c.x|0));dist[k]=0;reg[k]=i+1;hp.push(0,k)});
 while(hp.n){const[d,c]=hp.pop();if(d>dist[c])continue;const x=c%gw,y=(c/gw)|0;
  for(let q=0;q<8;q++){const xx=x+[1,-1,0,0,1,1,-1,-1][q],yy=y+[0,0,1,-1,1,-1,1,-1][q];if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const k=yy*gw+xx;
   const land=h[k]>=sea;const w=land?1+sl[k]*30+(h[k]-sea>.45?4:0):7;const nd=d+w*(q>=4?1.414:1);if(nd<dist[k]&&nd<(land?1e9:60)){dist[k]=nd;reg[k]=reg[c];hp.push(nd,k)}}}
 for(let k=0;k<n;k++)if(h[k]<sea)reg[k]=0;
 // tidy borders: one majority pass
 const r2=reg.slice();for(let j=1;j<gh-1;j++)for(let i=1;i<gw-1;i++){const k=j*gw+i;if(h[k]<sea)continue;const cnt={};let best=reg[k],bc=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const v=reg[k+dy*gw+dx];if(!v)continue;cnt[v]=(cnt[v]||0)+1;if(cnt[v]>bc){bc=cnt[v];best=v}}
  if(bc>=5)r2[k]=best}
 const used=new Set(),regions=caps.map((c,i)=>{let nm,tr=0;do{nm=mpRealmName(rg,cult)}while(used.has(nm)&&tr++<12);used.add(nm);return{id:i+1,n:nm,c:MP_REALMCOL[i%MP_REALMCOL.length],e:null,note:'',lab:1}});
 return{regions,reg:r2,caps}}
/* ----- local towns (homestead to city) ----- */
function mpTown(M,rg,cult){
 const{gw,gh,h,sea}=M,id=M.size,n=gw*gh,sl=mpSlope(M),nz=mpNoise((M.seed||'x')+'tw'),
  P={homestead:{nb:6,R:.075,F:.24,mains:1,w:0,rw:1.5,farms:3},hamlet:{nb:18,R:.14,F:.34,mains:2,w:0,rw:1.6,farms:5},village:{nb:56,R:.21,F:.42,mains:3,w:0,rw:1.8,farms:9},town:{nb:230,R:.3,F:.5,mains:4,w:1,rw:2.2,farms:12},city:{nb:700,R:.4,F:.62,mains:6,w:1,rw:2.6,farms:22}}[id]||{nb:20,R:.14,F:.3,mains:2,w:0,rw:1.6,farms:4};
 const R=P.R*gw,F=P.F*gw,blocked=new Uint8Array(n),kind=(M.opts&&M.opts.kind)||'river';
 for(let i=0;i<n;i++)blocked[i]=(h[i]<sea+.003||sl[i]>.05)?1:0;
 const solid=(x,y)=>{x=x|0;y=y|0;return x<1||y<1||x>=gw-1||y>=gh-1||blocked[y*gw+x]===1};
 let cx=gw/2,cy=gh/2,best=-1e9;
 for(let t=0;t<300;t++){const x=gw*(.26+rg()*.48),y=gh*(.26+rg()*.48);if(solid(x,y))continue;let bad=0;
  for(let a=0;a<14;a++){const px=x+Math.cos(a*.449)*R*.75,py=y+Math.sin(a*.449)*R*.75;if(solid(px,py))bad++}
  let sc=-Math.hypot(x-gw/2,y-gh/2)/gw*5;
  if(kind==='coast'||kind==='river'||kind==='lake')sc+=(bad>=1&&bad<=6?2.5:0)-(bad>6?bad*.8:0);else sc-=bad*2.4;
  if(kind==='hill')sc+=h[(y|0)*gw+(x|0)]*16;
  if(sc>best){best=sc;cx=x;cy=y}}
 const rk=new Uint8Array(n),roads=[],mark=(pts,w)=>{const r=w/2+.55;mpAlong(pts,.6,(x,y)=>{const x0=Math.max(0,Math.floor(x-r)),x1=Math.min(gw-1,Math.ceil(x+r)),y0=Math.max(0,Math.floor(y-r)),y1=Math.min(gh-1,Math.ceil(y+r));for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)if(Math.hypot(xx+.5-x,yy+.5-y)<=r)rk[yy*gw+xx]=1})};
 const trace=(x,y,a,maxLen,o)=>{const pts=[[x,y]];let len=0;
  let wr=0;while(len<maxLen){a+=(rg()-.5)*o.turn;x+=Math.cos(a)*o.step;y+=Math.sin(a)*o.step;len+=o.step;
   if(o.main&&x>=1&&y>=1&&x<gw-1&&y<gh-1){if(h[(y|0)*gw+(x|0)]<sea){if(++wr>7){pts.length=Math.max(2,pts.length-wr+1);break}}else wr=0}
   if(x<1||y<1||x>=gw-1||y>=gh-1){pts.push([Math.max(0,Math.min(gw,x)),Math.max(0,Math.min(gh,y))]);break}
   if(!o.main&&solid(x,y))break;
   if(o.main&&len>6&&h[(y|0)*gw+(x|0)]>=sea&&sl[(y|0)*gw+(x|0)]>.05)a+=(rg()<.5?1:-1)*.45;
   if(o.stop&&pts.length>4&&rk[(y|0)*gw+(x|0)]===1){pts.push([x,y]);break}
   pts.push([x,y])}
  return pts};
 const rp=id==='city'?9:id==='town'?7:id==='village'?4.5:0,sector=Math.PI*2/Math.max(1,P.mains),a0=rg()*6.28,mains=Math.max(P.mains,kind==='crossroads'?4:0);
 for(let m=0;m<mains;m++){const a=mains===1?a0:a0+m*Math.PI*2/mains+(rg()-.5)*.5,off=id==='homestead'?9:rp*.5,pts=trace(cx+Math.cos(a)*off,cy+Math.sin(a)*off,a,gw*2,{step:2,turn:.12,main:true});if(pts.length>4){if(id!=='homestead')pts.unshift([cx,cy]);roads.push({id:mpId(),t:'road',pts,w:P.rw});mark(pts,P.rw)}}
 if(rp){mark([[cx,cy],[cx+.01,cy]],rp*2-1.1)}
 let totalLen=0;const need=P.nb*2.2;
 const addStreets=(srcs,depth,pr)=>{const sp=Math.max(6.5,Math.min(15,R*.12)),made=[];
  for(const r of srcs){let first=true;mpAlong(r.pts,sp*(depth?.75:1),(x,y,tx,ty)=>{if(first){first=false;return}if(totalLen>need)return;const dc=Math.hypot(x-cx,y-cy);if(dc>R*1.18||dc<(rp||0)+3)return;
    for(const sd of[-1,1]){if(rg()>pr*(1.05-dc/(R*1.4)))continue;const a=Math.atan2(ty,tx)+sd*Math.PI/2+(rg()-.5)*.5,L=Math.max(9,Math.min(46,R*.55*(1.05-dc/(R*1.3))*(depth?.7:1))),pts=trace(x,y,a,L,{step:1.6,turn:.32,stop:true});
     if(pts.length>=4){const rr={id:mpId(),t:'street',pts,w:Math.max(1,P.rw*.62)};roads.push(rr);mark(pts,rr.w);made.push(rr);totalLen+=pts.length*1.6}}})}
  return made};
 if(P.mains>1||id!=='homestead'){const s1=addStreets(roads.filter(r=>r.t==='road'),0,.9);const s2=addStreets(s1,1,.55);if(id==='city'||id==='town')addStreets(s2,2,.4)}
 if((id==='town'||id==='city')&&rg()<.95){const rr=R*(id==='city'?.5:.46),pts=[];let seg=[];
  for(let a=0;a<=6.4;a+=.07){const r=rr*(1+.08*nz(Math.cos(a)*2,Math.sin(a)*2)),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(solid(x,y)){if(seg.length>3)pts.push(seg);seg=[]}else seg.push([x,y])}
  if(seg.length>3)pts.push(seg);for(const s of pts){roads.push({id:mpId(),t:'street',pts:s,w:Math.max(1,P.rw*.7)});mark(s,P.rw*.7)}}
 // buildings
 const bocc=new Uint8Array(n),B=[];
 const tryB=(x,y,w,d,rot,kd,tone)=>{const c=Math.cos(rot),s=Math.sin(rot);
  for(const[u,v]of[[0,0],[w/2,d/2],[-w/2,d/2],[w/2,-d/2],[-w/2,-d/2],[w/2,0],[-w/2,0],[0,d/2],[0,-d/2]]){const px=x+u*c-v*s,py=y+u*s+v*c;if(solid(px,py))return false;const q=(py|0)*gw+(px|0);if(bocc[q]||rk[q])return false}
  const e=Math.ceil(Math.hypot(w,d)/2)+1;for(let yy=Math.max(0,(y-e)|0);yy<=Math.min(gh-1,(y+e)|0);yy++)for(let xx=Math.max(0,(x-e)|0);xx<=Math.min(gw-1,(x+e)|0);xx++){const dx=xx+.5-x,dy=yy+.5-y,u=dx*c+dy*s,v=-dx*s+dy*c;if(Math.abs(u)<=w/2+.3&&Math.abs(v)<=d/2+.3)bocc[yy*gw+xx]=1}
  B.push([x,y,w,d,rot,kd,tone==null?rg():tone]);return true};
 const pins=[],labels=[],name=mpName(rg,cult);
 // special buildings
 if(rp){for(let t=0;t<40;t++){const a=rg()*6.28,rr=rp+4.5,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;const big=id==='city'?[10,15]:id==='town'?[8,11]:[6,8.5];
   if(tryB(x,y,big[0],big[1],a+Math.PI/2,2,.5)){pins.push({id:mpId(),x,y,t:'poi',k:'place-of-worship',n:(id==='city'?'Great Temple of ':'Chapel of ')+mpName(rg,cult),sz:.9,lab:1});break}}
  if(id==='town'||id==='city'){const kk=id==='city'?15:10;for(let t=0;t<60;t++){const a=rg()*6.28,rr=R*(.42+rg()*.2),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(tryB(x,y,kk,kk,a,3,.5)){
    if(id==='city')for(const[ox,oy]of[[1,1],[-1,1],[1,-1],[-1,-1]])B.push([x+ox*kk/2,y+oy*kk/2,3.4,3.4,a,7,.5]);
    pins.push({id:mpId(),x,y,t:'poi',k:id==='city'?'castle':'tower-observation',n:id==='city'?'The Citadel':'The Guildhall',sz:1,lab:1});break}}}
  pins.push({id:mpId(),x:cx,y:cy,t:'poi',k:'store',n:'Market Square',sz:.85,lab:1});
  B.push([cx,cy,2.6,2.6,0,11,.5])}
 const dens=id==='city'?1:.92;
 const order=roads.slice().sort((a,b)=>(a.t==='road'?0:1)-(b.t==='road'?0:1));
 const passes=id==='homestead'?0:3;
 for(let pass=0;pass<passes&&B.length<P.nb;pass++)for(const r of order){if(B.length>=P.nb)break;
  mpAlong(r.pts,pass?2.9:3.5,(x,y,tx,ty)=>{if(B.length>=P.nb)return;const dc=Math.hypot(x-cx,y-cy);if(dc>R*1.22)return;
   const pr=Math.max(.05,Math.min(1,(1.1-Math.pow(dc/(R*1.2),1.7))*dens));
   for(const sd of[-1,1]){if(rg()>pr)continue;const kd=dc<R*.4&&rg()<.22?4:rg()<.1?1:0,w=2.3+rg()*2.1,d=2.2+rg()*2.1*(kd===1?1.5:1),off=r.w/2+.9+d/2,rot=Math.atan2(ty,tx);
    tryB(x-ty*sd*off,y+tx*sd*off,kd===1?w*1.3:w,d,rot,kd)}})}
 // farms and fields
 const farms=[];for(let t=0;t<P.farms*30&&farms.length<P.farms;t++){const a=rg()*6.28,rr=id==='homestead'?(farms.length?F*.28+rg()*F*.25:0):R*1.15+rg()*(F*.85-R*1.15),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
  if(solid(x,y)||farms.some(f=>Math.hypot(f[0]-x,f[1]-y)<R*.3+7))continue;const rot=rg()*6.28;
  if(tryB(x,y,4.6,3.7,rot,0,.4)){farms.push([x,y]);tryB(x+Math.cos(rot+1.57)*7.5,y+Math.sin(rot+1.57)*7.5,7,4.6,rot,5,.4);if(rg()<.7)tryB(x+Math.cos(rot-1.57)*5.5,y+Math.sin(rot-1.57)*5.5,3,2.4,rot,8,.4)}}
 if(id==='homestead'&&!farms.length){B.push([cx,cy,5,4,.4,0,.4],[cx+7,cy+3,7.5,4.8,.4,5,.4]);farms.push([cx,cy])}
 for(const f of farms){let bd=1e9,bp=null;for(const r of roads)for(const p of r.pts){const d=Math.hypot(p[0]-f[0],p[1]-f[1]);if(d<bd){bd=d;bp=p}}
  if(bp&&bd>5&&bd<F*.6){const mid=[(f[0]+bp[0])/2+(rg()-.5)*4,(f[1]+bp[1])/2+(rg()-.5)*4];const lane=[[f[0],f[1]],mid,[bp[0],bp[1]]];if(!lane.slice(1).some(p=>solid(p[0],p[1])))roads.push({id:mpId(),t:'lane',pts:lane,w:.9})}}
 if(id==='homestead'||id==='hamlet'){const f0=farms[0];if(f0)pins.push({id:mpId(),x:f0[0],y:f0[1],t:'poi',k:id==='homestead'?'wheat-awn':'house',n:id==='homestead'?mpName(rg,cult)+' Farm':name,sz:.9,lab:1})}
 // docks
 if(kind==='coast'||kind==='lake'){const sh=[];for(let j=2;j<gh-2;j++)for(let i=2;i<gw-2;i++){const k=j*gw+i;if(h[k]>=sea&&h[k+1]<sea||h[k]>=sea&&h[k-1]<sea||h[k]>=sea&&h[k+gw]<sea||h[k]>=sea&&h[k-gw]<sea){const d=Math.hypot(i-cx,j-cy);if(d<R*1.1)sh.push([d,i,j])}}
  sh.sort((a,b)=>a[0]-b[0]);const piers=[];
  for(const[,i,j]of sh){if(piers.length>=(id==='city'?4:id==='town'?3:2)||piers.some(p=>Math.hypot(p[0]-i,p[1]-j)<(id==='city'?10:14)))continue;
   let vx=0,vy=0;for(let a=0;a<16;a++){const px=i+Math.cos(a*.3927)*4,py=j+Math.sin(a*.3927)*4;if(!solid(px,py)||h[(py|0)*gw+(px|0)]<sea){if(h[(py|0)*gw+(px|0)]<sea){vx+=Math.cos(a*.3927);vy+=Math.sin(a*.3927)}}}
   const L=Math.hypot(vx,vy);if(L<.5)continue;vx/=L;vy/=L;const len=9+rg()*6,rot=Math.atan2(vy,vx);
   B.push([i+.5+vx*len/2,j+.5+vy*len/2,len,1.5,rot,9,.5]);piers.push([i,j]);
   if(rg()<.85)B.push([i+.5+vx*len*.6-vy*2.2,j+.5+vy*len*.6+vx*2.2,3.8,1.5,rot+.1,10,rg()]);
   if(id!=='homestead')tryB(i-vx*5,j-vy*5,6,4,rot,1,.5)}
  if(piers.length)pins.push({id:mpId(),x:piers[0][0],y:piers[0][1],t:'poi',k:'anchor',n:'The Docks',sz:.9,lab:1})}
 // walls
 let wall=null;
 if(P.w&&B.length>25){const dd=B.map(b=>[Math.hypot(b[0]-cx,b[1]-cy),b]).sort((a,b)=>a[0]-b[0]),cut=dd[Math.min(dd.length-1,Math.floor(dd.length*(id==='city'?.84:.8)))][0];
  let pts=dd.filter(x=>x[0]<=cut&&x[1][5]<9).map(x=>[x[1][0],x[1][1]]);for(let a=0;a<12;a++)pts.push([cx+Math.cos(a*.5236)*(rp+2),cy+Math.sin(a*.5236)*(rp+2)]);
  let hull=mpHull(pts);const pad=id==='city'?7:6;hull=hull.map(p=>{const dx=p[0]-cx,dy=p[1]-cy,L=Math.hypot(dx,dy)||1;return[p[0]+dx/L*pad,p[1]+dy/L*pad]});
  hull=mpChaikin(hull,3,true);const rs=[];mpAlong(hull.concat([hull[0]]),2.4,(x,y)=>rs.push([x,y]));
  const keep=B.filter(b=>{let md=1e9;for(let i=0;i<rs.length;i+=2)md=Math.min(md,Math.hypot(rs[i][0]-b[0],rs[i][1]-b[1]));return md>3.4||b[5]===9||b[5]===10});B.length=0;keep.forEach(b=>B.push(b));
  const per=rs.length*2.4,nT=Math.max(8,Math.round(per/24)),towers=[],gates=[];
  for(let i=0;i<nT;i++){const q=rs[Math.floor(i*rs.length/nT)];towers.push([q[0],q[1],2.5])}
  for(const r of roads){if(r.t!=='road')continue;let done=false;for(let i=0;i<r.pts.length-1&&!done;i++){const a=r.pts[i],b=r.pts[i+1];
    for(let k=0;k<rs.length-1;k++){const it=mpSeg(a[0],a[1],b[0],b[1],rs[k][0],rs[k][1],rs[k+1][0],rs[k+1][1]);if(it){const ang=Math.atan2(rs[k+1][1]-rs[k][1],rs[k+1][0]-rs[k][0]);gates.push([it[0],it[1],ang]);done=true;break}}}}
  for(const g of gates){const tx=Math.cos(g[2]),ty=Math.sin(g[2]);towers.push([g[0]+tx*3.2,g[1]+ty*3.2,3],[g[0]-tx*3.2,g[1]-ty*3.2,3])}
  wall={id:mpId(),t:'wall',pts:rs,closed:true,w:1.7,towers,gates};roads.push(wall);
  gates.forEach(g=>{const dir=['East','South-East','South','South-West','West','North-West','North','North-East'][(Math.round(((g[2]+Math.PI/2+Math.PI*2)%(Math.PI*2))/(Math.PI/4))+0)%8];void dir;});
  const names=['East','South','West','North'];gates.slice(0,4).forEach(g=>{const a=Math.atan2(g[1]-cy,g[0]-cx),dn=names[((Math.round(a/(Math.PI/2))%4)+4)%4];pins.push({id:mpId(),x:g[0],y:g[1],t:'poi',k:'archway',n:dn+' Gate',sz:.7,lab:1})})}
 // ground cover
 const FARM=MP_BID.farmland,URB=MP_BID.urban,SUB=MP_BID.suburb,MEAD=MP_BID.meadow;
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const k=j*gw+i;if(blocked[k])continue;const d=Math.hypot(i+.5-cx,j+.5-cy);
  if((id==='town'||id==='city')&&d<R*(id==='city'?.6:.45)){M.bio[k]=URB;continue}
  if((id==='town'||id==='city')&&d<R*1.05&&bocc[k]){M.bio[k]=SUB;continue}
  if(id==='village'&&d<rp*1.7){M.bio[k]=MEAD;continue}
  if(d>R*.85&&d<F&&!bocc[k]){const pr=mpSm(F,F*.62,d),v=nz(i*.033,j*.033)*.5+.5;if(v<pr*1.08)M.bio[k]=FARM}}
 labels.push({id:mpId(),x:cx,y:Math.max(gw*.055,cy-R*(id==='homestead'?1.05:.98)),t:name,sz:{homestead:9,hamlet:11,village:14,town:18,city:23}[id]||12,rot:0,k:'town',sp:.12});
 return{paths:roads,bld:B,pins,labels,name,cx,cy}}
/* ----- names on the map, generation, saving ----- */
function mpComps(test,gw,gh,minA){const n=gw*gh,seen=new Uint8Array(n),out=[],st=new Int32Array(n);
 for(let s=0;s<n;s++){if(seen[s]||!test(s))continue;let sp=0;st[sp++]=s;seen[s]=1;let a=0,sx=0,sy=0,sxx=0,sxy=0,syy=0,border=false;const cells=[];
  while(sp){const c=st[--sp],x=c%gw,y=(c/gw)|0;a++;sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;syy+=y*y;if(x===0||y===0||x===gw-1||y===gh-1)border=true;if(a%5===0)cells.push(c);
   if(x>0&&!seen[c-1]&&test(c-1)){seen[c-1]=1;st[sp++]=c-1}if(x<gw-1&&!seen[c+1]&&test(c+1)){seen[c+1]=1;st[sp++]=c+1}
   if(y>0&&!seen[c-gw]&&test(c-gw)){seen[c-gw]=1;st[sp++]=c-gw}if(y<gh-1&&!seen[c+gw]&&test(c+gw)){seen[c+gw]=1;st[sp++]=c+gw}}
  if(a>=minA){const mx=sx/a,my=sy/a,cxx=sxx/a-mx*mx,cyy=syy/a-my*my,cxy=sxy/a-mx*my,tr=cxx+cyy,det=cxx*cyy-cxy*cxy,disc=Math.sqrt(Math.max(0,tr*tr/4-det)),l1=tr/2+disc,l2=Math.max(1e-6,tr/2-disc);
   let bx=mx,by=my;const ci=Math.round(my)*gw+Math.round(mx);if(!(Math.round(mx)>=0&&Math.round(mx)<gw&&Math.round(my)>=0&&Math.round(my)<gh&&test(ci))){let bd=1e18;for(const c of cells){const d=Math.hypot(c%gw-mx,((c/gw)|0)-my);if(d<bd){bd=d;bx=c%gw;by=(c/gw)|0}}}
   let ang=.5*Math.atan2(2*cxy,cxx-cyy);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
   out.push({a,x:bx+.5,y:by+.5,ang,el:Math.sqrt(l1/l2),border,cells})}}
 return out}
function mpAutoLabels(M,rg,cult){
 const{gw,gh,h,sea}=M,L=[],bm=M.bid||mpBiomeMap(M),tot=gw*gh,sc=gw/512;
 const push=(c,text,sz,k,rot,sp)=>L.push({id:mpId(),x:c.x,y:c.y,t:text,sz:Math.round(sz*10)/10,rot:rot==null?0:Math.round(rot*100)/100,k,sp:sp==null?.25:sp});
 const wat=mpComps(i=>h[i]<sea,gw,gh,Math.max(8,tot*.004)).sort((a,b)=>b.a-a.a);let seas=0,lakes=0;
 for(const c of wat){if(c.border){if(seas++>=3)continue;push(c,mpFeatName(rg,cult,'sea'),Math.max(7,Math.min(30,Math.sqrt(c.a)*.12))*sc*1.2,'sea',c.el>1.8?c.ang*.7:0,.35)}
  else if(lakes<5&&c.a>=Math.max(10,tot*.0006)){lakes++;push(c,mpFeatName(rg,cult,'lake'),Math.max(3.5,Math.min(10,Math.sqrt(c.a)*.5))*sc*1.2,'lake',c.el>1.8?c.ang:0,.2)}}
 const mt=mpComps(i=>h[i]>sea+.36,gw,gh,Math.max(20,tot*.0012)).sort((a,b)=>b.a-a.a).slice(0,6);
 for(const c of mt)push(c,mpFeatName(rg,cult,'mount'),Math.max(4.5,Math.min(13,Math.sqrt(c.a)*.28))*sc*1.2,'mount',c.el>1.6?c.ang:-.05,.2);
 const fo=mpComps(i=>MP_FOREST.has(bm[i]),gw,gh,Math.max(60,tot*.004)).sort((a,b)=>b.a-a.a).slice(0,4);
 for(const c of fo)push(c,mpFeatName(rg,cult,'forest'),Math.max(4.5,Math.min(13,Math.sqrt(c.a)*.12))*sc*1.2,'land',c.el>1.8?c.ang*.8:0,.2);
 const ds=mpComps(i=>bm[i]===MP_BID.desert||bm[i]===MP_BID.badlands||bm[i]===MP_BID.salt,gw,gh,Math.max(60,tot*.004)).sort((a,b)=>b.a-a.a).slice(0,2);
 for(const c of ds)push(c,mpFeatName(rg,cult,'desert'),Math.max(5,Math.min(14,Math.sqrt(c.a)*.12))*sc*1.2,'land',c.el>1.8?c.ang*.8:0,.3);
 const ic=mpComps(i=>bm[i]===MP_BID.glacier||bm[i]===MP_BID.snow,gw,gh,Math.max(60,tot*.004)).sort((a,b)=>b.a-a.a).slice(0,2);
 for(const c of ic)push(c,mpFeatName(rg,cult,'ice'),Math.max(5,Math.min(14,Math.sqrt(c.a)*.1))*sc*1.2,'land',0,.3);
 const sw=mpComps(i=>bm[i]===MP_BID.swamp,gw,gh,Math.max(40,tot*.003)).sort((a,b)=>b.a-a.a).slice(0,2);
 for(const c of sw)push(c,mpFeatName(rg,cult,'swamp'),Math.max(4,Math.min(10,Math.sqrt(c.a)*.12))*sc*1.2,'land',0,.2);
 const rv=(M.hy.rivers||[]).slice().sort((a,b)=>b.length-a.length).slice(0,Math.min(5,Math.floor(tot/30000)+1));
 for(const r of rv){if(r.length<30*sc)continue;const m=r[Math.floor(r.length*.5)],m2=r[Math.floor(r.length*.5)+3]||m;let a=Math.atan2(m2[1]-m[1],m2[0]-m[0]);if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;
  L.push({id:mpId(),x:m[0],y:m[1],t:mpFeatName(rg,cult,'river'),sz:Math.max(3.2,4*sc),rot:Math.round(a*100)/100,k:'river',sp:.15})}
 return L}
function mpGenerate(o){
 o=Object.assign(mpDefaults(o.size||'region'),o);if(!o.seed)o.seed=Math.random().toString(36).slice(2,8);
 const z=mpSize(o.size),gw=o.gw||z.gw,gh=o.gh||z.gh,rg=mpRng(o.seed+'gen'),n=gw*gh;
 const M={v:MP_V,size:z.id,gw,gh,sea:.32,seed:o.seed,opts:o,bio:new Uint8Array(n),reg:new Uint8Array(n),paths:[],bld:[],pins:[],labels:[],regions:[]};
 M.h=mpTerrain(o,gw,gh);
 const cl=mpClimate(M);M.temp=cl.t;M.moist=cl.m;M.near=cl.near;M.slope=mpSlope(M);
 M.rscale=z.cls==='local'?9:1;
 M.hy=mpHydro(M,o.river==null?.5:(z.cls==='local'?o.river*.5:o.river));
 if(z.cls==='local'){if(o.towns!==false){const r=mpTown(M,rg,o.culture);M.paths=r.paths;M.bld=r.bld;M.pins=r.pins;M.labels=r.labels;M.townName=r.name}}
 else{
  const cnt={barony:8,region:14,kingdom:24,continent:38,world:50}[z.id]||12,land=(()=>{let c=0;for(let i=0;i<n;i+=7)if(M.h[i]>=M.sea)c++;return c/(n/7)})();
  if(o.towns!==false){M.pins=mpSettle(M,rg,o.culture,Math.max(4,Math.round(cnt*Math.sqrt(Math.max(.15,land)/.45))));
   if(o.roads!==false)M.paths=mpRoads(M,rg,M.pins)}
  const rc=o.realms&&o.towns!==false?({region:3,kingdom:5,continent:8,world:11}[z.id]||0):0;
  if(rc>=2){const R=mpRealms(M,rg,M.pins,o.culture,rc);if(R.regions.length){M.reg=R.reg;M.regions=R.regions;
   const cu=['human','elven','dwarven','nordic','desert','eastern','human','orcish','fey'],names=new Set();
   M.regions.forEach((r,i)=>{r.cu=i===0?o.culture:cu[(mpHash(o.seed+i)%cu.length)];if(i>0&&rc>3)r.n=mpRealmName(rg,r.cu)});
   for(const p of M.pins){const r=M.reg[(p.y|0)*gw+(p.x|0)];if(r&&M.regions[r-1].cu!==o.culture&&rc>3){let nm;let tr=0;do{nm=mpName(rg,M.regions[r-1].cu)}while(names.has(nm)&&tr++<8);names.add(nm);p.n=nm}}
   for(const c of R.caps){c.t='capital';c.k='crown';c.sz=1.35}}}
  M.bid=mpBiomeMap(M);M.labels=mpAutoLabels(M,rg,o.culture)}

 for(const l of[M.pins,M.labels,M.regions])for(const x of l)x.a=1;
 return M}
async function mpPack(M){
 const n=M.gw*M.gh,h16=new Uint16Array(n);for(let i=0;i<n;i++)h16[i]=Math.round(mpClamp(M.h[i],0,1)*65535);
 const json=new TextEncoder().encode(JSON.stringify({paths:M.paths,bld:M.bld.map(b=>b.map(v=>Math.round(v*100)/100))})),
  segs=[[new Uint8Array(h16.buffer)],[M.bio],[M.reg],[json]],lens=[h16.byteLength,M.bio.length,M.reg.length,json.length],
  hdr=new TextEncoder().encode(JSON.stringify({v:1,gw:M.gw,gh:M.gh,l:lens})),total=8+hdr.length+lens.reduce((a,b)=>a+b,0),u8=new Uint8Array(total);
 u8.set([76,87,77,49],0);new DataView(u8.buffer).setUint32(4,hdr.length,true);u8.set(hdr,8);let o=8+hdr.length;for(const s of segs){u8.set(s[0],o);o+=s[0].length}
 let flag=0,body=u8;
 try{if(typeof CompressionStream!=='undefined'){const b=await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();body=new Uint8Array(b);flag=1}}catch(e){flag=0;body=u8}
 const out=new Uint8Array(body.length+1);out[0]=flag;out.set(body,1);return new Blob([out],{type:'application/octet-stream'})}
async function mpUnpack(blob){
 let u8=new Uint8Array(await blob.arrayBuffer());const flag=u8[0];u8=u8.subarray(1);
 if(flag===1)u8=new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 if(u8[0]!==76||u8[1]!==87||u8[2]!==77)throw new Error('bad map');
 const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),hl=dv.getUint32(4,true),hdr=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+hl))),L=hdr.l;let o=8+hl;
 const take=k=>{const s=u8.slice(o,o+L[k]);o+=L[k];return s};
 const h16=new Uint16Array(take(0).buffer),bio=take(1),reg=take(2),js=JSON.parse(new TextDecoder().decode(take(3)));
 const h=new Float32Array(h16.length);for(let i=0;i<h.length;i++)h[i]=h16[i]/65535;
 return{gw:hdr.gw,gh:hdr.gh,h,bio,reg,paths:js.paths||[],bld:js.bld||[]}}
