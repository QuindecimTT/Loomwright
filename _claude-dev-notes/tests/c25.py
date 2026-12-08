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
        await pg.evaluate("setView('codex')");await pg.wait_for_timeout(300)
        # sidebar scrollbar hidden but scrolls
        r=await pg.evaluate("(()=>{const s=document.querySelector('.side');return{sw:getComputedStyle(s).scrollbarWidth,sc:s.scrollHeight>s.clientHeight,gap:s.offsetWidth-s.clientWidth}})()")
        chk(f'sidebar scrollbar hidden but scrollable {r}',r['sw']=='none' and r['sc'] and r['gap']<=2)
        await pg.evaluate("S.sel=live().find(e=>e.name==='Wren Hollowell').id;S.edit=true;renderAll()");await pg.wait_for_timeout(700)
        chk('portrait button on characters',await pg.locator('#pfpick').count()==1)
        await pg.click('#pfpick');await pg.wait_for_timeout(600);await pg.screenshot(path='c25_picker.png')
        n=await pg.locator('.pfc').count();chk(f'picker lists portraits ({n})',n>=100)
        await pg.fill('#pfq','dragon');await pg.wait_for_timeout(200);chk('search filters',0<await pg.locator('.pfc').count()<5)
        await pg.fill('#pfq','');await pg.click('[data-pft="4"]');await pg.wait_for_timeout(300);await pg.screenshot(path='c25_picker_tint.png')
        before=await pg.evaluate("get(S.sel).imgs.length")
        await pg.click('.pfc[data-pf="elf"]');await pg.wait_for_timeout(900)
        r=await pg.evaluate("(()=>{const e=get(S.sel);return{pf:e.pf,first:e.imgs[0],n:e.imgs.length}})()")
        chk(f"portrait applied as first image {r}",r['pf']['k']=='elf' and r['pf']['t']==4 and r['first']==r['pf']['id'] and r['n']==before+1)
        await pg.screenshot(path='c25_after.png')
        # picking again replaces, not stacks
        await pg.click('#pfpick');await pg.wait_for_timeout(300);await pg.click('.pfc[data-pf="wizard"]');await pg.wait_for_timeout(900)
        r=await pg.evaluate("(()=>{const e=get(S.sel);return{k:e.pf.k,n:e.imgs.length}})()");chk(f'replaces earlier portrait {r}',r['k']=='wizard' and r['n']==before+1)
        # shows in read mode (ring portrait)
        await pg.evaluate("S.edit=false;renderAll()");await pg.wait_for_timeout(900);await pg.screenshot(path='c25_read.png')
        chk('portrait image renders',await pg.evaluate("[...document.querySelectorAll('img[data-img]')].some(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)"))
        # remove clears pf
        await pg.evaluate("S.edit=true;renderAll()");await pg.wait_for_timeout(500)
        await pg.click('[data-rmimg="0"]');await pg.wait_for_timeout(300)
        chk('removing image clears pf',await pg.evaluate("!get(S.sel).pf"))
        # not offered for places
        await pg.evaluate("S.sel=live().find(e=>e.type==='location').id;renderAll()");await pg.wait_for_timeout(500)
        chk('no portrait button on locations',await pg.locator('#pfpick').count()==0)
        chk('no errors',not errs);print(errs[:4])
        await b.close()
asyncio.run(main());print('ALL OK' if ok else 'SOME FAILED')
