"""Builds demo/example-map.json: a generated 'Aurenmoor' kingdom map whose pins, regions and names are linked to the Example World entries.
Run from _claude-dev-notes with the test server up (python3 -m http.server 8766) and page.html built:  python3 demo/build_example_map.py
Same seed => same terrain, so this is repeatable."""
import asyncio,json
from playwright.async_api import async_playwright
JS_BUILD=r"""
async (demo)=>{
 await importBackup(demo);await new Promise(r=>setTimeout(r,800));
 const ent=id=>S.entries.find(e=>e.id===id);
 let seed='',M=null;
 for(let t=0;t<14;t++){seed='aurenmoor'+(t?'-'+t:'');await mpCreate({...mpDefaults('kingdom'),seed,name:'Aurenmoor',style:'parchment',culture:'human',realms:true});M=MPS.M;
  if(M.regions.length>=5){let c=0;for(let i=0;i<M.h.length;i+=5)if(M.h[i]>=M.sea)c++;if(c/(M.h.length/5)>.38)break}}
 const gw=M.gw,gh=M.gh;
 const short=id=>{const e=ent(id);const d=String((e&&e.f&&(e.f.desc||e.f.summary))||'');const s=d.split(/(?<=[.!?])\s/)[0]||'';return s.length>150?s.slice(0,147)+'…':s};
 const land=(x,y)=>x>=0&&y>=0&&x<gw&&y<gh&&M.h[(y|0)*gw+(x|0)]>=M.sea+.01;
 const near=(x,y,r0,r1,test)=>{for(let r=r0;r<=r1;r+=1)for(let a=0;a<6.28;a+=.3){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(test(px,py))return[px,py]}return null};
 const free=(x,y)=>!M.pins.some(q=>Math.hypot(q.x-x,q.y-y)<6);
 // per-region stats
 const st={};M.regions.forEach(r=>st[r.id]={id:r.id,n:0,h:0,wood:0,x:0,y:0});
 const WOOD=new Set(['forest','taiga','jungle','autumn','frost','blossom'].map(k=>MP_BID[k]));
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const r=M.reg[j*gw+i],k=j*gw+i;if(!r||!st[r]||!land(i,j))continue;const s=st[r];s.n++;s.h+=M.h[k];s.x+=i;s.y+=j;if(WOOD.has(M.bio[k]))s.wood++}
 const L=Object.values(st).filter(s=>s.n>50);L.forEach(s=>{s.h/=s.n;s.wood/=s.n;s.cx=s.x/s.n;s.cy=s.y/s.n});
 const assign={};const left=new Set(L.map(s=>s.id));
 const take=(key,fn)=>{const c=[...left].map(i=>st[i]).sort(fn)[0];if(c){assign[key]=c.id;left.delete(c.id)}};
 Object.assign(assign,{tw_stonehollow_range:1,tw_the_verdant_marches:2,tw_the_wyrdwood:3,tw_the_cinderlands:4,tw_the_gleaming_reach:5}); // chosen by eye for seed aurenmoor-2: the mountains sit in region 1, the big forest in region 3
 for(const[id,rid]of Object.entries(assign)){const r=M.regions.find(x=>x.id===rid);const e=ent(id);r.n=e.name;r.e=id;r.note=short(id)}
 M.regions.filter(r=>!r.e).forEach(r=>{r.lab=0});
 const rank={capital:0,city:1,town:2,village:3,poi:3};
 const link=(p,id,k,t,sz)=>{const e=ent(id);p.n=e.name;p.e=id;p.k=k||p.k;p.t=t||p.t;p.sz=sz||p.sz;p.note=short(id);p.lab=1;delete p.a};
 const cityFor={tw_the_gleaming_reach:['tw_highspire','crown','capital',1.35],tw_stonehollow_range:['tw_karrowdeep','city','city',1.15],tw_the_cinderlands:['tw_emberhold','castle','city',1.1],tw_the_verdant_marches:['tw_marrowgate','anchor','city',1.2],tw_the_wyrdwood:['tw_greenhallow','tree','city',1.1]};
 const used=new Set();
 for(const[rk,[id,k,t,sz]]of Object.entries(cityFor)){const rid=assign[rk];if(!rid)continue;const s=st[rid];
  let cand=M.pins.filter(p=>!used.has(p.id)&&M.reg[(p.y|0)*gw+(p.x|0)]===rid).sort((a,b)=>(rank[a.t]||3)-(rank[b.t]||3)||Math.hypot(a.x-s.cx,a.y-s.cy)-Math.hypot(b.x-s.cx,b.y-s.cy));
  let p=cand[0];if(!p){const q=near(s.cx,s.cy,0,40,(x,y)=>land(x,y)&&M.reg[(y|0)*gw+(x|0)]===rid&&free(x,y))||[s.cx,s.cy];p={id:mpId(),x:q[0],y:q[1],t:'city'};M.pins.push(p)}
  used.add(p.id);link(p,id,k,t,sz)}
 // unlinked generated pins keep their invented names (small villages), the story places are linked above
 {const s=st[assign.tw_the_verdant_marches];if(s){const q=near(s.cx+14,s.cy+6,0,30,(x,y)=>land(x,y)&&M.reg[(y|0)*gw+(x|0)]===assign.tw_the_verdant_marches&&free(x,y));if(q){const p={id:mpId(),x:q[0],y:q[1],t:'town'};M.pins.push(p);link(p,'tw_thistledown','tent','town',.95)}}}
 // paint the Cinderlands volcanic around Emberhold, an enchanted glade at Greenhallow
 const paint=(id,bio,R)=>{const p=M.pins.find(q=>q.e===id);if(!p)return;for(let j=Math.max(0,p.y-R|0);j<Math.min(gh,p.y+R);j++)for(let i=Math.max(0,p.x-R|0);i<Math.min(gw,p.x+R);i++){const k=j*gw+i;if(land(i,j)&&Math.hypot(i-p.x,j-p.y)<R*(.75+.25*Math.sin(i*.7+j*.5)))M.bio[k]=MP_BID[bio]}};
 paint('tw_emberhold','volcanic',16);paint('tw_greenhallow','enchanted',9);
 const pinOf=id=>M.pins.find(p=>p.e===id);
 const poi=(id,k,anchorId,dx,dy,water)=>{const a=pinOf(anchorId);if(!a)return;const q=near(a.x+dx,a.y+dy,0,40,(x,y)=>(water?(!land(x,y)&&x>4&&y>4&&x<gw-4&&y<gh-4):land(x,y))&&free(x,y));if(!q)return;const p={id:mpId(),x:q[0],y:q[1],t:'poi',k,sz:.9};M.pins.push(p);link(p,id,k,'poi',.9)};
 poi('tw_the_broken_loom','ring','tw_highspire',16,10);
 poi('tw_the_hollow_moon_observatory','moon','tw_highspire',-10,-8);
 poi('tw_the_underwell','door-open','tw_karrowdeep',8,10);
 poi('tw_ashdown_hollow','ghost','tw_emberhold',-20,-16);
 poi('tw_veilbreak_pass','signs-post','tw_karrowdeep',-20,-14);
 poi('tw_tidewell','anchor','tw_marrowgate',-26,16,true);
 poi('tw_the_sunken_library_of_quill','book','tw_marrowgate',-34,26,true);
 const tide=M.pins.find(p=>p.e==='tw_tidewell');if(tide){tide.t='city';tide.sz=1.1}
 // names on the map
 console.log('STATS',JSON.stringify(L.map(s=>[s.id,s.n,+s.h.toFixed(2),+s.wood.toFixed(2),s.cx|0,s.cy|0])),JSON.stringify(assign));M.meta.name='Aurenmoor';
 MPS.undo=[];await mpPersistNow();
 const meta=JSON.parse(JSON.stringify(M.meta));delete meta.vw;
 const blob=await IDB.get('mp:'+meta.id);const b64=await blobToData(blob);
 return{meta,blob:b64,pins:M.pins.length,linked:M.pins.filter(p=>p.e).length}
}
"""
async def main():
    demo=json.load(open('demo/example-world.json'))
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page()
        errs=[];pg.on('console',lambda m:print(m.text) if 'STATS' in m.text else None);pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(800)
        await pg.click('[data-v="maps"]');await pg.wait_for_timeout(500)
        r=await pg.evaluate(JS_BUILD,demo)
        await pg.wait_for_timeout(1200);await pg.screenshot(path='demo_map.png')
        print('pins',r['pins'],'linked',r['linked'],'blob KB',len(r['blob'])//1000,errs)
        json.dump({'meta':r['meta'],'blob':r['blob']},open('demo/example-map.json','w'),separators=(',',':'))
        await b.close()
asyncio.run(main())
