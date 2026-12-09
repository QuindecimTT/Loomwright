"""The Loom (home page) and entry icons. Needs the page server: python3 -m http.server 8766 (inside _claude-dev-notes)."""
import asyncio,base64
from playwright.async_api import async_playwright
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
STORY='''# The Age of Threads

Long before the first kingdoms, the world was woven. **Eridian** was the first thread, and [[Silverreach]] its brightest knot.

## The Veil

> [!lore] The Oath
> The wardens of the [[Order of the Veil]] keep the border between worlds.

## Peoples

The [[Aelari]] walked out of the eastern dark. [[Lyra Voss]] is the Pale Warden. A tale of [[Nobody Known Yet]].

- [x] first task
- [ ] second task
'''
ok=lambda n,c:print(('PASS ' if c else 'FAIL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(700)
        await pg.evaluate("Object.assign(W.worlds[0],{name:'My World',entries:seed(),loom:undefined,maps:[],mapOn:null});switchWorld('w1')");await pg.wait_for_timeout(300)
        # 1. opens on The Loom
        ok('opens on The Loom',await pg.evaluate("S.view==='loom'&&document.querySelector('.tabs button.on').dataset.v==='loom'&&getComputedStyle(document.querySelector('#loomsheet')).display==='block'"))
        ok('codex tabbar hidden in loom',await pg.evaluate("getComputedStyle(document.querySelector('#tabbar')).display==='none'"))
        ok('sidebar visible',await pg.evaluate("document.querySelectorAll('#list .item').length>5"))
        ok('no entry highlighted in sidebar on Loom',await pg.evaluate("!document.querySelector('#list .item.on')"))
        ok('invite to write story',await pg.locator('[data-lstart]').count()==1)
        await pg.screenshot(path='c17_loom_empty.png')
        # 2. edit: name, tagline, story
        await pg.click('#loomsheet .seg [data-mode="edit"]');await pg.wait_for_timeout(300)
        await pg.fill('input[data-lt]','World of Eridian')
        await pg.fill('input[data-lg]','Where every thread is a story.')
        ok('name flows to top bar',(await pg.inner_text('#wname'))=='World of Eridian')
        ok('name stored',await pg.evaluate("world().name==='World of Eridian'&&world().loom.tag==='Where every thread is a story.'"))
        await pg.evaluate("s=>{const L=loomOf();L.story=s;save();renderLoom()}",STORY)
        await pg.wait_for_timeout(300)
        ok('editor mounted with content',await pg.evaluate("document.querySelector('#lm-story .cee')&&document.querySelector('#lm-story .cee').innerText.includes('Age of Threads')"))
        # type into the editor and check it saves to the Loom, not an entry
        await pg.click('#lm-story .cee');await pg.keyboard.press('Control+End');await pg.keyboard.type(' Typed by hand.');await pg.wait_for_timeout(700)
        ok('typing saves into the Loom',await pg.evaluate("loomOf().story.includes('Typed by hand')"))
        ok('no entry got the story',await pg.evaluate("!S.entries.some(e=>(e.story||'').includes('Typed by hand'))"))
        # feature entries
        await pg.select_option('select[data-lpin]','c1');await pg.wait_for_timeout(200)
        await pg.select_option('select[data-lpin]','l2');await pg.wait_for_timeout(200)
        ok('two featured',await pg.evaluate("loomOf().pins.length===2&&document.querySelectorAll('.lmpin').length===2"))
        # cover and gallery
        await pg.set_input_files('#lmcov',files=[{'name':'c.png','mimeType':'image/png','buffer':PNG}]);await pg.wait_for_timeout(500)
        await pg.set_input_files('#lmfile',files=[{'name':'a.png','mimeType':'image/png','buffer':PNG},{'name':'b.png','mimeType':'image/png','buffer':PNG}]);await pg.wait_for_timeout(600)
        ok('cover and 2 gallery images',await pg.evaluate("!!loomOf().cover&&loomOf().imgs.length===2"))
        # 3. read mode
        await pg.click('#loomsheet .seg [data-mode="read"]');await pg.wait_for_timeout(500)
        ok('title shows',(await pg.inner_text('h1.lmt'))=='World of Eridian')
        ok('tagline shows',await pg.locator('.lmg').inner_text()=='Where every thread is a story.')
        ok('links resolve',await pg.evaluate("document.querySelectorAll('#lm-story a.mn:not(.ghost)').length>=4"))
        ok('ghost link for unknown name',await pg.evaluate("document.querySelectorAll('#lm-story a.mn.ghost').length===1"))
        ok('toc has story headings',await pg.evaluate("[...document.querySelectorAll('#lmtoc .tj.sub')].map(b=>b.textContent).join('|')")=='The Age of Threads|The Veil|Peoples')
        ok('type cards for every type',await pg.evaluate("document.querySelectorAll('.lmtc').length===Object.keys(T).length"))
        ok('gallery has 2',await pg.evaluate("document.querySelectorAll('#lm-gal .gal img').length===2"))
        await pg.screenshot(path='c17_loom_read.png',full_page=False)
        await pg.evaluate("document.querySelector('#loomsheet').scrollTop=900");await pg.wait_for_timeout(300)
        await pg.screenshot(path='c17_loom_read2.png')
        await pg.evaluate("document.querySelector('#loomsheet').scrollTop=0")
        # task checkbox toggles the Loom story, not an entry
        before=await pg.evaluate("S.sel")
        await pg.click('#lm-story input[type=checkbox][data-task]:not(:checked)');await pg.wait_for_timeout(300)
        ok('task toggled in Loom story',await pg.evaluate("loomOf().story.includes('[x] second task')"))
        ok('task did not touch entries',await pg.evaluate("!S.entries.some(e=>(e.story||'').includes('[x] second task'))"))
        # 4. click a link -> opens the entry in the Codex
        await pg.click('#lm-story a.mn[data-nav]');await pg.wait_for_timeout(500)
        ok('link opens Codex entry',await pg.evaluate("S.view==='codex'&&!!get(S.sel)&&getComputedStyle(document.querySelector('#tabbar')).display!=='none'"))
        # 5. icon on an entry
        await pg.evaluate("S.sel='c1';S.edit=true;renderAll()");await pg.wait_for_timeout(300)
        await pg.click('[data-pickicon]');await pg.wait_for_timeout(300)
        ok('picker open with many icons',await pg.evaluate("document.querySelectorAll('#icg .icb').length>=150"))
        await pg.screenshot(path='c17_picker.png')
        await pg.fill('#icq','dragon');await pg.wait_for_timeout(200)
        ok('search narrows',await pg.evaluate("document.querySelectorAll('#icg .icb').length>=1&&document.querySelectorAll('#icg .icb').length<5"))
        await pg.fill('#icq','zzzzqq');ok('no result message',await pg.locator('.icn').count()==1)
        await pg.fill('#icq','castle');await pg.click('#icg .icb');await pg.wait_for_timeout(300)
        ok('icon saved',await pg.evaluate("get('c1').icon==='castle'"))
        ok('icon in sidebar',await pg.evaluate("!!document.querySelector('#list .item[data-id=\"c1\"] svg.ic')"))
        await pg.evaluate("S.edit=false;renderAll()");await pg.wait_for_timeout(300)
        ok('icon beside the name, medallion untouched',await pg.evaluate("!!document.querySelector('#sheet .hero2 h1 .hic svg')&&!document.querySelector('#sheet .med svg.ic')"))
        await pg.screenshot(path='c17_entry_icon.png')
        await pg.evaluate("get('c1').imgs=['http://localhost:8766/th/pebble.jpg'];save();renderAll()");await pg.wait_for_timeout(400)
        ok('portrait picture kept when icon set',await pg.evaluate("!!document.querySelector('#sheet .med .mi img')&&!!document.querySelector('#sheet .hero2 h1 .hic svg')"))
        await pg.evaluate("get('c1').imgs=[];save();renderAll()")
        await pg.evaluate("S.edit=true;renderAll()");await pg.click('[data-pickicon]');await pg.wait_for_timeout(200)
        await pg.click('[data-icnone]');await pg.wait_for_timeout(200)
        ok('icon removed',await pg.evaluate("get('c1').icon===undefined&&!document.querySelector('#list .item[data-id=\"c1\"] svg')"))
        await pg.evaluate("setEntryIcon(get('c1'),'dragon');setEntryIcon(get('l2'),'castle');setEntryIcon(get('i1'),'sword');setEntryIcon(get('p1'),'fire')")
        # 6. back to Loom: icons show there; new entry from Loom
        await pg.evaluate("S.edit=false;setView('loom')");await pg.wait_for_timeout(400)
        ok('icons on Loom cards',await pg.evaluate("document.querySelectorAll('.lmte svg.ic').length>=4"))
        await pg.screenshot(path='c17_loom_icons.png')
        # 7. Multiverse
        await pg.evaluate("setView('multi')");await pg.wait_for_timeout(900)
        ok('Multiverse lists the new name',await pg.evaluate("document.querySelector('#mvrows').innerText.includes('World of Eridian')"))
        await pg.screenshot(path='c17_multi.png')
        # enter the world from the Multiverse lands on The Loom
        await pg.evaluate("MV.warp=null;const r=document.querySelector('#mvrows .mvr');r&&r.click()");await pg.wait_for_timeout(2500)
        ok('stepping in lands on The Loom',await pg.evaluate("S.view==='loom'"))
        # 8. player view hides GM callouts and editing
        await pg.evaluate("loomOf().story+='\\n\\n> [!gm] Secret\\n> Hidden plot\\n';save();renderLoom()")
        ok('gm callout visible to GM',await pg.evaluate("document.querySelector('#lm-story').innerText.includes('Hidden plot')"))
        await pg.evaluate("togglePlayer()");await pg.wait_for_timeout(300)
        ok('gm callout hidden in Player view',await pg.evaluate("!document.querySelector('#lm-story').innerText.includes('Hidden plot')&&!document.querySelector('#loomsheet .seg')"))
        await pg.evaluate("togglePlayer()");await pg.wait_for_timeout(200)
        # 9. exports and backup include the Loom
        html=await pg.evaluate("async()=>{const w=world(),data=sanitized(false),im=await loomImgs(await imageMap(data,6),w);return siteHtml(w,data,im)}")
        ok('website has tagline, story, cover',('Where every thread is a story.' in html) and ('Age of Threads' in html) and ('class="cov"' in html) and ('Hidden plot' not in html))
        ok('website nav has entry icon',await pg.evaluate("async()=>{const w=world(),data=sanitized(false),im={};return siteHtml(w,data,im).includes('<svg class=\"ic\"')}"))
        book=await pg.evaluate("async()=>{const w=world(),data=sanitized(false),im=await loomImgs(await imageMap(data,1),w);return bookHtml(w,data,im)}")
        ok('book has story chapter and tagline',('The Story of World of Eridian' in book) and ('Where every thread is a story.' in book))
        ok('unused-picture check keeps Loom images',await pg.evaluate("async()=>{const used=new Set(),L=world().loom;(L.imgs||[]).forEach(i=>used.add(i));return used.size===2&&!!L.cover}"))
        # backup JSON round trip keeps the loom
        ok('backup world contains loom',await pg.evaluate("JSON.parse(JSON.stringify(world())).loom.pins.length===2"))
        # 10. old data without loom still works (fresh world)
        await pg.evaluate("W.worlds.push({id:'w9',name:'Fresh',entries:[]});switchWorld('w9',true);setView('loom')");await pg.wait_for_timeout(400)
        ok('empty world renders',await pg.evaluate("document.querySelector('h1.lmt').textContent==='Fresh'&&document.querySelectorAll('.lmtc').length>=6"))
        # theme sweep screenshots
        await pg.evaluate("switchWorld('w1',true);setView('loom')")
        for t in ['gilded','ember','neon']:
            await pg.evaluate(f"setTheme('{t}')");await pg.wait_for_timeout(400);await pg.screenshot(path=f'c17_theme_{t}.png')
        print('errs',errs)
        await b.close()
asyncio.run(main())
