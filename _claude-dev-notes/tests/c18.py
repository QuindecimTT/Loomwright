import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c,extra=''):
    global ok
    print('PASS' if c else 'FAIL',n,extra if not c else '')
    if not c: ok=False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.evaluate("W.worlds.push({id:'wt',name:'Test',entries:seed()});switchWorld('wt')");await pg.wait_for_timeout(300)
        nchars=await pg.evaluate("live().filter(e=>e.type==='character').length")
        # ---------- Trees roster ----------
        await pg.click('.tabs button[data-v="trees"]');await pg.wait_for_timeout(1200)
        chk('roster shows every character',await pg.locator('#trees .rt').count()==nchars,str(nchars))
        chk('no tree card or tray in roster',await pg.locator('#trees .tn').count()==0 and await pg.locator('#trees .tray').count()==0)
        box=await pg.evaluate("""(()=>{const r=[...document.querySelectorAll('#trees .rt')].map(x=>x.getBoundingClientRect()),w=document.querySelector('#trw').getBoundingClientRect();
          const l=Math.min(...r.map(x=>x.left)),rr=Math.max(...r.map(x=>x.right));return{off:Math.abs((l+rr)/2-(w.left+w.width/2)),n:r.length}})()""")
        chk('tiles centred',box['off']<30,str(box))
        await pg.screenshot(path='c18_roster.png')
        await pg.fill('#rq','lyra');await pg.wait_for_timeout(100)
        vis=await pg.evaluate("[...document.querySelectorAll('#trees .rt')].filter(x=>!x.hidden).length")
        chk('roster search filters',vis==1,str(vis))
        await pg.fill('#rq','');
        # ---------- click -> whisk -> focus ----------
        await pg.click('#trees .rt[data-nm="lyra voss"]');await pg.wait_for_timeout(300)
        mid=await pg.evaluate("S.tr.busy===true&&document.getAnimations().length>3")
        chk('whisk animation running',mid)
        await pg.screenshot(path='c18_whisk.png')
        await pg.wait_for_timeout(1500)
        chk('tree built, roster gone',await pg.locator('#trees .rt').count()==0 and await pg.locator('#trees .tn').count()>=1)
        foc=await pg.evaluate("""(()=>{const f=document.querySelector('#trees .tn.foc'),w=document.querySelector('#trw').getBoundingClientRect(),r=f.getBoundingClientRect();return{name:f.querySelector('b').textContent,dx:Math.abs(r.left+r.width/2-(w.left+w.width/2)),dy:Math.abs(r.top+r.height/2-(w.top+w.height/2))}})()""")
        chk('focus is Lyra Voss',foc['name']=='Lyra Voss',str(foc))
        chk('focus centred',foc['dx']<8 and foc['dy']<8,str(foc))
        await pg.screenshot(path='c18_focus.png')
        # click another card in the tree
        other=await pg.evaluate("[...document.querySelectorAll('#trees .tn:not(.foc)')].map(x=>x.dataset.tn)[0]||null")
        if other:
            await pg.click(f'#trees .tn[data-tn="{other}"]',position={'x':20,'y':30});await pg.wait_for_timeout(1700)
            nf=await pg.evaluate("document.querySelector('#trees .tn.foc').dataset.tn")
            chk('click in tree refocuses',nf==other)
        # back to everyone
        await pg.click('[data-trall]');await pg.wait_for_timeout(1700)
        chk('Everyone button returns to tiles',await pg.locator('#trees .rt').count()==nchars and await pg.evaluate("S.tr.focus===null"))
        # re-open: focus not remembered
        await pg.click('#trees .rt[data-nm="lyra voss"]');await pg.wait_for_timeout(1700)
        await pg.click('.tabs button[data-v="codex"]');await pg.wait_for_timeout(300)
        await pg.click('.tabs button[data-v="trees"]');await pg.wait_for_timeout(1000)
        chk('reopening starts on everyone',await pg.locator('#trees .rt').count()==nchars and await pg.evaluate("S.tr.focus===null"))
        # explicit family-tree link keeps its focus
        await pg.evaluate("(()=>{const c=live().find(e=>e.name==='Lyra Voss');S.tr.mode='family';S.tr.focus=c.id;S.tr.keep=true;setView('trees')})()");await pg.wait_for_timeout(900)
        chk('"Open family tree" link still focuses',await pg.evaluate("document.querySelector('#trees .tn.foc b').textContent")=='Lyra Voss')
        # dropdown
        await pg.select_option('#trroot','');await pg.wait_for_timeout(900)
        chk('dropdown Everyone',await pg.locator('#trees .rt').count()==nchars)
        # org chart unaffected
        await pg.click('[data-trm="org"]');await pg.wait_for_timeout(900)
        chk('org chart renders',await pg.locator('#trees .tn').count()>=1)
        await pg.screenshot(path='c18_org.png')
        # ---------- entry icon beside name, picture kept ----------
        await pg.click('.tabs button[data-v="codex"]');await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const c=live().find(e=>e.name==='Lyra Voss');c.icon='castle';save();S.sel=c.id;renderAll()})()");await pg.wait_for_timeout(500)
        chk('portrait medallion has no icon',await pg.locator('.hero2 .med .ic').count()==0 and await pg.locator('.hero2 .med .mi b').count()==1)
        chk('icon sits beside the name',await pg.locator('.hero2 h1 .hic .ic').count()==1)
        await pg.screenshot(path='c18_name_icon.png')
        # ---------- sidebar type icons ----------
        await pg.click('.tabs button[data-v="codex"]')
        ic=await pg.evaluate("[...document.querySelectorAll('#list .grp h3 .gic')].length+'/'+Object.keys(T).length")
        a,bb=ic.split('/');chk('every sidebar heading has an icon',a==bb and int(a)>=6,ic)
        chk('Races use the person icon',await pg.evaluate("tIcon('race')")=='user')
        pw=await pg.evaluate("tIcon('power')")
        chk('Powers get a magic icon',pw in await pg.evaluate("POWER_IC") ,pw)
        chk('Powers icon is remembered',await pg.evaluate("tIcon('power')")==pw and await pg.evaluate("world().tic.power")==pw)
        await pg.click('#list [data-ticon="power"]');await pg.wait_for_timeout(300)
        await pg.click('.icb[data-ic="dragon"]');await pg.wait_for_timeout(300)
        chk('owner can set a heading icon',await pg.evaluate("tIcon('power')")=='dragon')
        await pg.click('#list [data-ticon="power"]');await pg.wait_for_timeout(300)
        await pg.click('[data-icnone]');await pg.wait_for_timeout(300)
        chk('automatic icon returns',await pg.evaluate("tIcon('power')")!=''and await pg.evaluate("!!world().tic&&world().tic.power!=='dragon'"))
        await pg.screenshot(path='c18_side.png')
        await pg.reload();await pg.wait_for_timeout(600)
        chk('Loom opens (home page)',await pg.evaluate("S.view")=='loom')
        print('errs',errs)
        print('ALL OK' if ok and not errs else 'SOME FAILED')
        await b.close()
asyncio.run(main())
