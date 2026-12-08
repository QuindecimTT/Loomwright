import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c):
    global ok;print('PASS' if c else 'FAIL',n);ok=ok and bool(c)
LONG="\n\n".join(f"## Part {i}: The {w}\n\n"+("The old road bends north past the mill and the river keeps its counsel. "*14)+f"\n\n### The {w} in detail\n\n"+("Every wagon carries a thread, and every thread remembers a hand. "*16)+"\n\n#### Notes\n\n"+("A short remark. "*8) for i,w in enumerate(['First Winter','Quiet Market','Salt Road','Glass Orchard','Drowned Bell','Night Court','Ninth Loom','Last Thread']))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark');pg=await ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(700)
        txt=open('/home/claude/testworld/Test World.loomwright.json').read()
        await pg.evaluate("t=>importBackup(JSON.parse(t))",txt);await pg.wait_for_timeout(1000)
        await pg.evaluate("setView('codex')");await pg.wait_for_timeout(300)
        await pg.evaluate("l=>{const e=live().find(e=>e.name==='Wren Hollowell');e.story=l;S.sel=e.id;save();renderAll()}",LONG);await pg.wait_for_timeout(1000)
        await pg.screenshot(path='c26_page.png')
        n=await pg.evaluate("$('#sheet').querySelectorAll('.chron .md .fold').length");chk(f'fold buttons on headings ({n})',n>=24)
        chk('outline lists headings',await pg.evaluate("document.querySelectorAll('[data-tocl] .tj.sub').length")>=24)
        chk('word count shown',await pg.evaluate("/words/.test(document.querySelector('.wcount')?.textContent||'')"))
        # fold a heading
        vis0=await pg.evaluate("[...$('#sheet').querySelectorAll('.chron .md > *')].filter(x=>!x.hidden).length")
        await pg.click('.chron .md h2 .fold');await pg.wait_for_timeout(200)
        vis1=await pg.evaluate("[...$('#sheet').querySelectorAll('.chron .md > *')].filter(x=>!x.hidden).length")
        chk(f'folding hides the part below {vis0}->{vis1}',vis1<vis0-3)
        await pg.click('[data-rd="open"]');await pg.wait_for_timeout(200)
        chk('open all restores',await pg.evaluate("[...$('#sheet').querySelectorAll('.chron .md > *')].filter(x=>!x.hidden).length")==vis0)
        await pg.click('[data-rd="fold"]');await pg.wait_for_timeout(200)
        v=await pg.evaluate("[...$('#sheet').querySelectorAll('.chron .md > *')].filter(x=>!x.hidden).map(x=>x.tagName+(x.classList.contains('closed')?'c':''))");print(v);v=len(v);chk(f'fold all {v}',v<=9)
        # jump into a folded part opens it
        await pg.evaluate("document.querySelectorAll('[data-tocl] .tj.sub')[10].click()");await pg.wait_for_timeout(900)
        chk('jump opens folded part',await pg.evaluate("[...$('#sheet').querySelectorAll('.chron .md > *')].filter(x=>!x.hidden).length")>20)
        # scroll => progress bar, totop, spy
        await pg.evaluate("$('#sheet').scrollTop=2500");await pg.wait_for_timeout(500)
        r=await pg.evaluate("({bar:document.querySelector('.rbar').classList.contains('on'),up:document.querySelector('#totop').classList.contains('on'),on:document.querySelectorAll('[data-tocl] .tj.on').length})")
        chk(f'progress bar, back-to-top and outline highlight {r}',r['bar'] and r['up'] and r['on']==1)
        await pg.screenshot(path='c26_scrolled.png')
        # text size and focus page
        await pg.click('[data-rd="lg"]');chk('text size up',await pg.evaluate("ST.rk")>1)
        await pg.click('[data-rd="sm"]');await pg.click('[data-rd="focus"]');await pg.wait_for_timeout(300)
        chk('focus page hides side column',await pg.evaluate("getComputedStyle(document.querySelector('.cols aside')).display")=='none')
        await pg.evaluate("$('#sheet').scrollTop=0");await pg.wait_for_timeout(300);await pg.screenshot(path='c26_focus.png')
        await pg.click('[data-rd="focus"]')
        # medallion dots == connections
        r=await pg.evaluate("(()=>{const e=get(S.sel);const d=[...document.querySelectorAll('.med .mdot')];return{dots:d.length,conns:Math.min(40,conns(e).length)}})()")
        chk(f'ring dots match connection count {r}',r['dots']==r['conns'] and r['dots']>3)
        chk('ring dots coloured per type',await pg.evaluate("new Set([...document.querySelectorAll('.med .mdot circle:last-child')].map(c=>c.getAttribute('fill'))).size")>=2)
        # clicking a dot navigates
        t=await pg.evaluate("document.querySelector('.med .mdot').dataset.nav")
        await pg.evaluate("document.querySelector('.med .mdot').dispatchEvent(new MouseEvent('click',{bubbles:true}))");await pg.wait_for_timeout(500)
        chk('dot click opens that entry',await pg.evaluate(f"S.sel==='{t}'"))
        await pg.screenshot(path='c26_ring.png')
        chk('no errors',not errs);print(errs[:5])
        await b.close()
asyncio.run(main());print('ALL OK' if ok else 'SOME FAILED')
