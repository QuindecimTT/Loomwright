import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.tabs button[data-v="codex"]')
        # Planets (place) and Wars (anything)
        for arch,name in [('place','Planets'),('misc','Wars')]:
            await pg.click('[data-newtype]');await pg.click(f'.arb[data-arch="{arch}"]');await pg.fill('#te-l',name);await pg.click('[data-tesave]');await pg.wait_for_timeout(500)
        r=await pg.evaluate("""(()=>{
          const P=Object.keys(T).find(k=>T[k].p==='Planets'),Wk=Object.keys(T).find(k=>T[k].p==='Wars');
          const a={id:'pl1',type:P,name:'Verdane',f:{kind:'World',founded:'Second Age, Year 1',destroyed:'Fourth Age, Year 90',population:'3 billion',ruler:'c1',desc:'A green world of endless rain.',history:'Seeded by the first Aelari caravans.',climate:'Humid'},ev:[],imgs:[]};
          const w={id:'wr1',type:Wk,name:'The Thread War',f:{when:'Third Age, Year 100',participants:['c1','c2'],outcome:'The Veil held.',duration:'11 years',where:'l1',leader:'c1'},ev:[],imgs:[]};
          S.entries.push(a,w);save();return{P,Wk}})()""")
        await pg.evaluate("S.sel='pl1';setView('codex')");await pg.wait_for_timeout(600)
        await pg.screenshot(path='c21_planet_read.png')
        await pg.evaluate("S.edit=true;renderAll()");await pg.wait_for_timeout(500)
        await pg.screenshot(path='c21_planet_edit.png')
        await pg.evaluate("S.sel='wr1';S.edit=true;renderAll()");await pg.wait_for_timeout(500)
        await pg.screenshot(path='c21_war_edit.png')
        n=await pg.evaluate("document.querySelectorAll('#sheet .fld').length");print('fields shown in edit for Anything type:',n)
        await pg.evaluate("S.edit=false;renderAll()");await pg.wait_for_timeout(400)
        await pg.screenshot(path='c21_war_read.png')
        for v in ['timeline','map','trees','settings']:
            await pg.evaluate(f"setView('{v}')");await pg.wait_for_timeout(700)
        tl=await pg.evaluate("tlEvents().filter(x=>x.e&&(x.e.id==='pl1'||x.e.id==='wr1')).map(x=>x.title)");print(tl)
        await pg.screenshot(path='c21_settings.png')
        print('errs',errs)
        await b.close()
asyncio.run(main())
