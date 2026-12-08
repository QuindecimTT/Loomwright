import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c):
    global ok;print('PASS' if c else 'FAIL',n);ok=ok and bool(c)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark');pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(700)
        txt=open('/home/claude/testworld/Test World.loomwright.json').read()
        await pg.evaluate("t=>importBackup(JSON.parse(t))",txt);await pg.wait_for_timeout(1000)
        await pg.evaluate("S.sel=null;setView('map')");await pg.wait_for_timeout(1500)
        chk('3D is the default',await pg.evaluate("AT.mode")=='3d')
        await pg.screenshot(path='c27_3d.png')
        await pg.click('[data-am="2d"]');await pg.wait_for_timeout(1500)
        chk('switched to 2D',await pg.evaluate("AT.mode")=='2d' and await pg.evaluate("document.querySelector('#atmode').dataset.mode")=='2d')
        await pg.screenshot(path='c27_2d.png')
        n=await pg.evaluate("nodes.size");chk(f'2D has all nodes ({n})',n>=100)
        # pick a well-connected node
        info=await pg.evaluate("(()=>{const r=AT.cv.getBoundingClientRect();let b=null;nodes.forEach(n=>{if(!n.sh&&n.sx>200&&n.sx<AT.w-300&&n.sy>120&&n.sy<AT.h-120&&(!b||n.deg>b.deg))b=n});return{x:b.sx+r.left,y:b.sy+r.top,id:b.id,deg:b.deg}})()")
        await pg.mouse.move(info['x'],info['y']);await pg.wait_for_timeout(200)
        chk('hover shows pointer',await pg.evaluate("hov")==info['id'])
        await pg.mouse.click(info['x'],info['y']);await pg.wait_for_timeout(600)
        chk('click selects',await pg.evaluate("S.sel")==info['id'])
        chk(f"glowing links for selection ({info['deg']})",await pg.evaluate("AT.glowE.length")>=1)
        await pg.mouse.move(5,5);await pg.wait_for_timeout(200);await pg.screenshot(path='c27_2d_sel.png')
        # drag the node
        p0=await pg.evaluate(f"({{...pos2.get('{info['id']}')}})")
        await pg.mouse.move(info['x'],info['y']);await pg.mouse.down();await pg.mouse.move(info['x']+90,info['y']+60,steps=8);await pg.mouse.up();await pg.wait_for_timeout(700)
        p1=await pg.evaluate(f"({{...pos2.get('{info['id']}')}})")
        chk(f"dragging a node moves it {p0['x']:.0f}->{p1['x']:.0f}",abs(p1['x']-p0['x'])>30)
        # pan by dragging background
        v0=await pg.evaluate("({...AT.v})");await pg.mouse.move(1100,150);await pg.mouse.down();await pg.mouse.move(1000,200,steps=6);await pg.mouse.up();await pg.wait_for_timeout(200)
        v1=await pg.evaluate("({...AT.v})");chk('dragging empty space pans the camera',abs(v1['x']-v0['x'])>20)
        # zoom out / in
        k0=await pg.evaluate("AT.v.k");await pg.mouse.move(700,500);await pg.mouse.wheel(0,600);await pg.wait_for_timeout(300);k1=await pg.evaluate("AT.v.k")
        chk(f'wheel zooms out {k0:.2f}->{k1:.2f}',k1<k0)
        await pg.click('[data-az="fit"]');await pg.wait_for_timeout(900);await pg.screenshot(path='c27_2d_fit.png')
        # glow depth control still works
        await pg.select_option('#af-w','2');await pg.wait_for_timeout(300)
        chk('glow steps work in 2D',await pg.evaluate("AT.glowE.length")>=info['deg'])
        chk('node size / link sliders exist in 2D',await pg.locator('#af-ns').count()==1 and await pg.locator('#af-lt').count()==1)
        # back to 3D
        await pg.click('[data-am="3d"]');await pg.wait_for_timeout(1500)
        chk('back to 3D',await pg.evaluate("AT.mode")=='3d' and await pg.locator('#af-g').count()==1)
        await pg.screenshot(path='c27_3d_back.png')
        chk('mode remembered',await pg.evaluate("JSON.parse(localStorage.getItem(SK)||'{}').atMode")=='3d')
        await pg.click('[data-am="2d"]');await pg.wait_for_timeout(900)
        chk('mode saved as 2D',await pg.evaluate("JSON.parse(localStorage.getItem(SK)||'{}').atMode")=='2d')
        chk('no errors',not errs);print(errs[:5])
        await b.close()
asyncio.run(main());print('ALL OK' if ok else 'SOME FAILED')
