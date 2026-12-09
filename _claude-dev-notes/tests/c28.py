import asyncio,json,time
from playwright.async_api import async_playwright
ok=True
def chk(n,c):
    global ok;print('PASS' if c else 'FAIL',n);ok=ok and bool(c)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':1440,'height':900},color_scheme='dark',accept_downloads=True);pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append('PE:'+str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(800)
        await pg.evaluate("W.worlds.push({id:'wt',name:'Test',entries:seed()});switchWorld('wt')");await pg.wait_for_timeout(300)
        await pg.click('[data-v="maps"]');await pg.wait_for_timeout(500)
        chk('empty state shows',await pg.evaluate("getComputedStyle(document.querySelector('#mpempty')).display")!='none')
        await pg.click('[data-quick="village"]');await pg.wait_for_function("MPS.M&&!MPS.busy",timeout=20000);await pg.wait_for_timeout(1200)
        chk('village map created',await pg.evaluate("mpMaps().length")==1 and await pg.evaluate("MPS.M.pins.length")>0)
        await pg.screenshot(path='c28_village.png')
        # screen position helper
        P="(x,y)=>{const r=document.querySelector('#mpc').getBoundingClientRect(),s=mpW2S(x,y);return{x:r.left+s[0],y:r.top+s[1]}}"
        async def at(x,y): return await pg.evaluate(f"({P})({x},{y})")
        # ---- all ten sizes
        sizes=['homestead','hamlet','town','city','barony','region','kingdom','continent','world']
        for sz in sizes:
            t0=time.time()
            await pg.evaluate(f"mpCreate({{...mpDefaults('{sz}'),seed:'t-{sz}'}})");await pg.wait_for_function("!MPS.busy",timeout=40000);await pg.wait_for_timeout(1300)
            dt=time.time()-t0
            await pg.screenshot(path=f'c28_size_{sz}.png')
            chk(f'{sz} map draws ({dt:.1f}s)',await pg.evaluate("MPS.M&&MPS.M.base&&MPS.M.base.width>0") and dt<25)
        chk('ten maps saved',await pg.evaluate("mpMaps().length")==10)
        # ---- kingdom for tools
        await pg.evaluate("mpCreate({...mpDefaults('kingdom'),seed:'tools1'})");await pg.wait_for_function("!MPS.busy",timeout=40000);await pg.wait_for_timeout(1000)
        M0=await pg.evaluate("({pins:MPS.M.pins.length,labels:MPS.M.labels.length,regions:MPS.M.regions.length})")
        # pin tool
        await pg.keyboard.press('p');await pg.wait_for_timeout(200)
        chk('pin options open',await pg.evaluate("getComputedStyle(document.querySelector('#mpopt')).display")!='none')
        await pg.click('[data-ic="dragon"]')
        pt=await at(200,200);await pg.mouse.click(pt['x'],pt['y']);await pg.wait_for_timeout(400)
        chk('pin added',await pg.evaluate("MPS.M.pins.length")==M0['pins']+1)
        chk('new pin is selected, inspector shows name',await pg.evaluate("!!document.querySelector('#mpside [data-f=n]')"))
        await pg.fill('#mpside [data-f="n"]','Drakenhold');await pg.wait_for_timeout(200)
        chk('pin name saved',await pg.evaluate("MPS.M.pins[MPS.M.pins.length-1].n")=='Drakenhold')
        # link to codex entry via palette
        await pg.click('[data-act="linkE"]');await pg.wait_for_timeout(400)
        chk('entry picker opens',await pg.evaluate("document.querySelector('#pal').classList.contains('on')"))
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(400)
        linked=await pg.evaluate("MPS.M.pins[MPS.M.pins.length-1].e")
        nent=await pg.evaluate("S.entries.length")
        print('entries in world',nent,'linked',linked)
        if nent: chk('pin linked to an entry',bool(linked))
        # create entry from pin
        await pg.keyboard.press('Escape')
        await pg.screenshot(path='c28_pin.png')
        # label tool
        await pg.keyboard.press('l');pt=await at(300,120);await pg.mouse.click(pt['x'],pt['y']);await pg.wait_for_timeout(300)
        chk('label added',await pg.evaluate("MPS.M.labels.length")==M0['labels']+1)
        await pg.fill('#mpside [data-f="t"]','The Shattered Coast');await pg.wait_for_timeout(200)
        # region tool: drag near a pin
        await pg.click('[data-tl="region"]');await pg.wait_for_timeout(200)
        await pg.click('[data-act="newreg"]');await pg.wait_for_timeout(200)
        chk('region created',await pg.evaluate("MPS.M.regions.length")==M0['regions']+1)
        rid=await pg.evaluate("MPS.reg")
        cap=await pg.evaluate("(()=>{const p=MPS.M.pins.find(p=>p.t==='city'||p.t==='capital')||MPS.M.pins[0];return{x:p.x,y:p.y}})()")
        pt=await at(cap['x'],cap['y']);await pg.mouse.move(pt['x'],pt['y']);await pg.mouse.down();await pg.mouse.move(pt['x']+40,pt['y']+20,steps=6);await pg.mouse.up();await pg.wait_for_timeout(500)
        c1=await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.reg)if(v=={rid})c++;return c}})()")
        chk(f'region grew where painted ({c1} cells)',c1>150)
        # click outside it -> bridge outward
        pt2=await at(cap['x']+22,cap['y']+10)
        # find a spot ~2.2 brush radii away
        far=await pg.evaluate(f"(()=>{{const M=MPS.M,rc=mpBrushR(M);let best=null;for(let a=0;a<6.28;a+=.4){{const x=%f+Math.cos(a)*rc*2.2,y=%f+Math.sin(a)*rc*2.2;if(x<5||y<5||x>M.gw-5||y>M.gh-5)continue;if(M.h[(y|0)*M.gw+(x|0)]>=M.sea){{best={{x,y}};break}}}}return best}})()"%(cap['x'],cap['y']))
        if far:
            pf=await at(far['x'],far['y']);await pg.mouse.click(pf['x'],pf['y']);await pg.wait_for_timeout(500)
            c2=await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.reg)if(v=={rid})c++;return c}})()")
            chk(f'clicking outside extends the border ({c1}->{c2})',c2>c1+50)
            cx2=await pg.evaluate(f"(()=>{{const r=mpGetCells({rid});return r}})()") if False else None
        await pg.screenshot(path='c28_region.png')
        # shrink with right button
        await pg.mouse.move(pt['x'],pt['y']);await pg.mouse.down(button='right');await pg.mouse.move(pt['x']+10,pt['y'],steps=3);await pg.mouse.up(button='right');await pg.wait_for_timeout(400)
        c3=await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.reg)if(v=={rid})c++;return c}})()")
        chk(f'right-drag shrinks ({c3})',c3<(c2 if far else c1))
        # terrain biome
        await pg.keyboard.press('b');await pg.wait_for_timeout(200)
        did=await pg.evaluate("MP_BID.desert")
        await pg.click(f'[data-bio="{did}"]');
        land=await pg.evaluate("(()=>{const M=MPS.M;for(let j=M.gh>>1;j<M.gh;j++)for(let i=M.gw>>1;i<M.gw;i+=3)if(M.h[j*M.gw+i]>M.sea+.05)return{x:i,y:j}})()")
        pl=await at(land['x'],land['y']);await pg.mouse.move(pl['x'],pl['y']);await pg.mouse.down();await pg.mouse.move(pl['x']+60,pl['y']+10,steps=8);await pg.mouse.up();await pg.wait_for_timeout(1500)
        nb=await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.bio)if(v=={did})c++;return c}})()")
        chk(f'desert painted ({nb} cells)',nb>100)
        await pg.screenshot(path='c28_desert.png')
        # ocean convert
        await pg.click('[data-bio="ocean"]');lw0=await pg.evaluate("(()=>{let c=0;const M=MPS.M;for(let i=0;i<M.h.length;i++)if(M.h[i]<M.sea)c++;return c})()")
        pl=await at(land['x']-30,land['y']);await pg.mouse.move(pl['x'],pl['y']);await pg.mouse.down();await pg.mouse.move(pl['x']+30,pl['y']+30,steps=8);await pg.mouse.up();await pg.wait_for_timeout(1800)
        lw1=await pg.evaluate("(()=>{let c=0;const M=MPS.M;for(let i=0;i<M.h.length;i++)if(M.h[i]<M.sea)c++;return c})()")
        chk(f'ocean brush floods land ({lw0}->{lw1})',lw1>lw0+100)
        # sculpt volcano
        await pg.keyboard.press('s');await pg.click('[data-sc="volcano"]');
        pl=await at(land['x']+40,land['y']-20);hh0=await pg.evaluate(f"MPS.M.h[({land['y']-20}|0)*MPS.M.gw+({land['x']+40}|0)]");await pg.mouse.click(pl['x'],pl['y']);await pg.wait_for_timeout(1500)
        hh1=await pg.evaluate(f"MPS.M.h[({land['y']-20}|0)*MPS.M.gw+({land['x']+40}|0)]");chk(f'volcano raises land ({hh0:.2f}->{hh1:.2f})',hh1>hh0+.05)
        await pg.screenshot(path='c28_sculpt.png')
        # path
        await pg.keyboard.press('w');await pg.click('[data-pt="road"]');n0=await pg.evaluate("MPS.M.paths.length")
        for dx,dy in[(0,0),(30,-10),(60,10)]:
            q=await at(land['x']-10+dx*.3,land['y']+30+dy*.3);await pg.mouse.click(q['x'],q['y'])
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(300)
        chk('road drawn',await pg.evaluate("MPS.M.paths.length")==n0+1)
        # undo / redo
        u0=await pg.evaluate("MPS.undo.length");await pg.keyboard.press('Control+z');await pg.wait_for_timeout(300)
        chk('undo removes the road',await pg.evaluate("MPS.M.paths.length")==n0)
        await pg.keyboard.press('Control+Shift+z');await pg.wait_for_timeout(300)
        chk('redo restores it',await pg.evaluate("MPS.M.paths.length")==n0+1)
        # style + season
        await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
        for st in['vivid','ink','night','satellite','watercolour']:
            await pg.click(f'[data-st="{st}"]');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'c28_style_{st}.png')
        await pg.click('[data-se="winter"]');await pg.wait_for_timeout(1500);await pg.screenshot(path='c28_winter.png')
        chk('style persisted in meta',await pg.evaluate("MPS.M.meta.style")=='watercolour' and await pg.evaluate("MPS.M.meta.season")=='winter')
        # explore mode + tooltip
        await pg.click('#mpmode [data-m="0"]');await pg.wait_for_timeout(300)
        chk('explore hides tools',await pg.evaluate("getComputedStyle(document.querySelector('#mptools')).display")=='none')
        p0=await pg.evaluate("(()=>{const p=MPS.M.pins.find(p=>p.n==='Drakenhold');return{x:p.x,y:p.y}})()")
        q=await at(p0['x'],p0['y']);await pg.mouse.move(q['x']-30,q['y']);await pg.mouse.move(q['x'],q['y'],steps=4);await pg.wait_for_timeout(300)
        chk('hover tooltip shows',await pg.evaluate("document.querySelector('#mptip').classList.contains('on')"))
        await pg.mouse.click(q['x'],q['y']);await pg.wait_for_timeout(300)
        chk('click shows read-only card',await pg.evaluate("document.querySelector('#mpside h3').textContent")=='Drakenhold')
        await pg.screenshot(path='c28_explore.png')
        # zoom in (high-res tile)
        await pg.mouse.move(q['x'],q['y']);
        for i in range(4): await pg.mouse.wheel(0,-400);await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(900);chk('hi-res tile built when zoomed in',await pg.evaluate("!!MPS.M.tile"))
        await pg.screenshot(path='c28_zoomed.png')
        # ---- persistence: reload
        await pg.wait_for_timeout(1200);mid=await pg.evaluate("MPS.id");await pg.evaluate("mpPersistNow()");await pg.wait_for_timeout(600)
        nreg=await pg.evaluate("MPS.M.regions.length");npaths=await pg.evaluate("MPS.M.paths.length");dcount=await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.bio)if(v=={did})c++;return c}})()")
        await pg.reload();await pg.wait_for_timeout(1200);await pg.click('[data-v="maps"]');await pg.wait_for_function("MPS.M&&!MPS.busy",timeout=30000);await pg.wait_for_timeout(1200)
        chk('map reopens after reload',await pg.evaluate("MPS.id")==mid)
        chk('regions, paths, biomes survive reload',await pg.evaluate("MPS.M.regions.length")==nreg and await pg.evaluate("MPS.M.paths.length")==npaths and await pg.evaluate(f"(()=>{{let c=0;for(const v of MPS.M.bio)if(v=={did})c++;return c}})()")==dcount)
        chk('style survives reload',await pg.evaluate("MPS.M.meta.style")=='watercolour')
        await pg.screenshot(path='c28_reloaded.png')
        # ---- picture export
        async with pg.expect_download(timeout=40000) as d:
            await pg.click('#mppng')
        dd=await d.value;chk('picture downloads as png',dd.suggested_filename.endswith('.png'))
        # ---- backup round trip
        async with pg.expect_download(timeout=40000) as d2:
            await pg.evaluate("exportBackup()")
        dd2=await d2.value;path=await dd2.path();data=json.load(open(path))
        chk('backup holds the maps',len(data['world'].get('maps',[]))>=10)
        chk('backup holds map terrain',sum(1 for k in data['images'] if k.startswith('mp:'))>=10)
        await pg.evaluate("t=>importBackup(JSON.parse(t))",open(path).read());await pg.wait_for_timeout(2500)
        nm=await pg.evaluate("world().maps.length");chk('import brings maps along',nm>=10)
        ids_new=await pg.evaluate("world().maps.map(m=>m.id)");chk('import gave maps new ids',mid not in ids_new)
        has=await pg.evaluate("(async()=>{const m=world().maps[0];return !!(await IDB.get('mp:'+m.id))})()");chk('imported map terrain is in storage',has)
        await pg.click('[data-v="maps"]');await pg.wait_for_function("MPS.M&&!MPS.busy",timeout=30000);await pg.wait_for_timeout(800)
        chk('imported map opens',await pg.evaluate("!!MPS.M.base"))
        # ---- hyperlink between maps
        await pg.click('#mpmode [data-m="1"]');await pg.wait_for_timeout(200)
        print('JS errors:',errs[:10])
        chk('no script errors',len(errs)==0)
        await b.close()
    print('ALL PASS' if ok else 'SOME FAILED')
asyncio.run(main())
