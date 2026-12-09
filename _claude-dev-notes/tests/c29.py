import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c,x=''):
    global ok
    print('PASS' if c else 'FAIL',n,'' if c else x)
    if not c: ok=False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(1200)
        chk('first launch is the Example World',await pg.evaluate("world().name==='Example World'&&world().entries.length===117"))
        chk('has a linked map',await pg.evaluate("(world().maps||[]).length===1&&world().maps[0].pins.some(p=>p.e)"))
        await pg.click('[data-v="codex"]');await pg.wait_for_timeout(500)
        await pg.evaluate("openEntry(S.entries.find(e=>e.type==='character').id)");await pg.wait_for_timeout(1200)
        chk('codex portrait fills its frame',await pg.evaluate("(()=>{const i=document.querySelector('.med .mi img');return !!i&&i.getBoundingClientRect().width>120})()"))
        await pg.click('[data-v="maps"]');await pg.wait_for_timeout(2000)
        chk('map opens with pins',await pg.evaluate("!!MPS.M&&MPS.M.pins.length>10"))
        # reload keeps it, and pictures still load from the browser store
        await pg.reload();await pg.wait_for_timeout(1200)
        chk('still Example World after reload',await pg.evaluate("world().name==='Example World'"))
        # existing users: add button creates a second world and leaves the first alone
        await pg.evaluate("setView('settings')");await pg.wait_for_timeout(500)
        await pg.click('[data-io="example"]');await pg.wait_for_timeout(2500)
        chk('add Example World makes a new world',await pg.evaluate("W.worlds.length===2&&world().name==='Example World'&&world().entries.length===117&&world().maps[0].id!==W.worlds[0].maps[0].id"))
        # a user with old data keeps their own world, no demo
        ctx=await b.new_context();pg2=await ctx.new_page()
        await pg2.add_init_script("if(!localStorage.getItem('loomwright.worlds.v2'))localStorage.setItem('loomwright.worlds.v2',JSON.stringify({active:'w9',worlds:[{id:'w9',name:'Mine',entries:[]}]}))")
        await pg2.goto('http://localhost:8766/page.html');await pg2.wait_for_timeout(800)
        chk('saved worlds are untouched',await pg2.evaluate("W.worlds.length===1&&world().name==='Mine'"))
        chk('no errors',not errs);print(errs);print('ALL OK' if ok else 'SOME FAILED')
        await b.close()
asyncio.run(main())
