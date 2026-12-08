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
        await pg.evaluate("setView('multi')");await pg.wait_for_timeout(1500);await pg.screenshot(path='c24_multi_small.png')
        txt=open('/home/claude/testworld/Test World.loomwright.json').read()
        await pg.evaluate("t=>importBackup(JSON.parse(t))",txt);await pg.wait_for_timeout(1000)
        await pg.evaluate("setView('multi')");await pg.wait_for_timeout(1800);await pg.screenshot(path='c24_multi_all.png')
        # timeline
        await pg.evaluate("setView('timeline')");await pg.wait_for_timeout(900);await pg.screenshot(path='c24_timeline.png')
        chk('timeline cards exist',await pg.evaluate("document.querySelectorAll('.tc2').length>10"))
        chk('connector drawn',await pg.evaluate("getComputedStyle(document.querySelector('.tc2'),'::after').height==='45px'"))
        # tree
        await pg.evaluate("S.tr.mode='family';S.tr.focus=null;setView('trees')");await pg.wait_for_timeout(700)
        fid=await pg.evaluate("(()=>{const c=live().filter(e=>e.type==='character').sort((a,b)=>kin(b)-kin(a))[0];return c.id})()")
        await pg.evaluate(f"S.tr.focus='{fid}';S.tr.anim=false;renderTrees()");await pg.wait_for_timeout(700);await pg.screenshot(path='c24_tree.png')
        s0=await pg.evaluate("[$('#trw').scrollLeft,$('#trw').scrollTop]")
        await pg.mouse.move(300,700);await pg.mouse.down();await pg.mouse.move(180,640,steps=6);await pg.mouse.up();await pg.wait_for_timeout(100)
        s1=await pg.evaluate("[$('#trw').scrollLeft,$('#trw').scrollTop]")
        chk(f'dragging empty space pans {s0}->{s1}',abs(s1[0]-s0[0])>40 or abs(s1[1]-s0[1])>20)
        await pg.wait_for_timeout(900)
        await pg.click('[data-trfit]');await pg.wait_for_timeout(900)
        # card click still works
        other=await pg.evaluate("(()=>{const n=[...document.querySelectorAll('.tn')].find(x=>!x.classList.contains('foc'));return n?n.dataset.tn:null})()")
        if other:
            await pg.click(f'.tn[data-tn="{other}"]');await pg.wait_for_timeout(1500)
            chk('click on card still refocuses',await pg.evaluate(f"S.tr.focus==='{other}'"))
        # org mode pans too
        await pg.evaluate("S.tr.mode='org';S.tr.org='';renderTrees()");await pg.wait_for_timeout(500);await pg.screenshot(path='c24_org.png')
        chk('no errors',not errs)
        print(errs[:5])
        await b.close()
asyncio.run(main());print('ALL OK' if ok else 'SOME FAILED')
