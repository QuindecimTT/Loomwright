import asyncio,json
from playwright.async_api import async_playwright
ok=True
def chk(n,c):
    global ok;print('PASS' if c else 'FAIL',n);ok=ok and bool(c)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark');pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(700)
        # default world first (small)
        await pg.evaluate("setView('map')");await pg.wait_for_timeout(1200);await pg.screenshot(path='c23_atlas_small.png')
        chk('small world draws',await pg.evaluate("nodes.size>3"))
        txt=open('/home/claude/testworld/Test World.loomwright.json').read()
        await pg.evaluate("t=>importBackup(JSON.parse(t))",txt);await pg.wait_for_timeout(1000)
        await pg.evaluate("setView('map')");await pg.wait_for_timeout(1800);await pg.screenshot(path='c23_atlas_all.png')
        chk('fit makes chart compact',await pg.evaluate("AT.bound<90"))
        chk('grouped by type by default',await pg.evaluate("AF.group==='type'&&clusters.length===10"))
        # zoom out far
        for _ in range(40):await pg.mouse.move(720,500);await pg.mouse.wheel(0,400)
        await pg.wait_for_timeout(900);r=await pg.evaluate("AT.rad");chk(f'can zoom far out ({r:.0f})',r>380)
        await pg.screenshot(path='c23_zoomout.png')
        await pg.click('[data-az="fit"]');await pg.wait_for_timeout(900)
        r2=await pg.evaluate("AT.rad");chk(f'fit button returns ({r2:.0f})',r2<250)
        # right drag pans
        await pg.evaluate("S.sel=null;focus()");await pg.wait_for_timeout(300)
        t0=await pg.evaluate("[AT.tg.x,AT.tg.y,AT.tg.z]")
        await pg.mouse.move(700,500);await pg.mouse.down(button='right');await pg.mouse.move(520,420,steps=6);await pg.mouse.up(button='right');await pg.wait_for_timeout(700)
        t1=await pg.evaluate("[AT.tg.x,AT.tg.y,AT.tg.z]");chk('right-drag moves the camera',sum(abs(a-b) for a,b in zip(t0,t1))>4)
        # shift drag pans too, plain drag orbits
        th0=await pg.evaluate("AT.th")
        await pg.mouse.move(700,500);await pg.mouse.down();await pg.mouse.move(760,500,steps=4);await pg.mouse.up()
        chk('plain drag orbits',abs(await pg.evaluate("AT.th")-th0)>.1)
        await pg.click('[data-az="fit"]');await pg.wait_for_timeout(700)
        # click a star selects it
        pt=await pg.evaluate("(()=>{const r=AT.cv.getBoundingClientRect(),n=[...nodes.values()].filter(n=>!n.sh&&n.sx>300&&n.sx<1000&&n.sy>150&&n.sy<800).sort((a,b)=>a.z-b.z)[0];return[n.sx+r.left,n.sy+r.top,n.id]})()")
        await pg.mouse.click(pt[0],pt[1]);await pg.wait_for_timeout(300)
        chk('clicking a star selects it',await pg.evaluate(f"S.sel==='{pt[2]}'"))
        # glow depth is independent of show depth
        await pg.evaluate("S.sel='tw_wren_hollowell'");await pg.wait_for_timeout(500)
        await pg.select_option('#af-d','4');await pg.wait_for_timeout(500);await pg.select_option('#af-w','1');await pg.wait_for_timeout(1500)
        info=await pg.evaluate("({n:nodes.size,g:AT.glowE.length,inc:AT.glowE.every(e=>e.a===S.sel||e.b===S.sel)})");print(info)
        chk('Show +4 steps keeps many nodes',info['n']>20);chk('glow +1 only lights links touching the selection',info['g']>0 and info['inc'])
        await pg.screenshot(path='c23_show4_glow1.png')
        await pg.select_option('#af-w','3');await pg.wait_for_timeout(1200)
        g3=await pg.evaluate("AT.glowE.length");chk(f'glow +3 lights more links ({g3})',g3>info['g'])
        await pg.select_option('#af-w','0');await pg.wait_for_timeout(500);chk('glow off',await pg.evaluate("AT.glowE.length===0"))
        await pg.select_option('#af-d','0');await pg.select_option('#af-w','2');await pg.wait_for_timeout(1500)
        # keyboard
        t0=await pg.evaluate("AT.pan.x+AT.pan.y+AT.pan.z");await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowRight');chk('arrow keys pan',abs(await pg.evaluate("AT.pan.x+AT.pan.y+AT.pan.z")-t0)>.1)
        # light theme
        await pg.evaluate("setTheme('light')");await pg.wait_for_timeout(1500);await pg.screenshot(path='c23_light.png')
        await pg.evaluate("setTheme('dark')");await pg.wait_for_timeout(500)
        # other world switch resets
        await pg.evaluate("setView('codex')");await pg.wait_for_timeout(300);await pg.evaluate("setView('map')");await pg.wait_for_timeout(600)
        print('errs',errs);chk('no errors',not errs);print('ALL OK' if ok else 'SOME FAILED');await b.close()
asyncio.run(main())
