import asyncio,base64
from playwright.async_api import async_playwright
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        # add an image to c1 story
        await pg.evaluate("""async b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
          await IDB.put('imgTEST',new Blob([u],{type:'image/png'}));const e=get('c1');e.story+='\\n\\n![pic](lwimg:imgTEST)\\n';save();
          window.__cap=[];const o=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{window.__cap.push([b,'x']);return o(b)};}""",base64.b64encode(PNG).decode())
        await pg.evaluate("exportMd()");await pg.wait_for_timeout(1500)
        info=await pg.evaluate("""async()=>{const [bl,n]=window.__cap[0];const files=await unzip(await bl.arrayBuffer());const dec=new TextDecoder();
          const c=files.find(f=>/Lyra Voss\\.md$/.test(f.n));return {n,names:files.map(f=>f.n).filter(x=>/Lyra|attach/.test(x)),md:dec.decode(c.d)}}""")
        print(info['n'],info['names']);md=info['md'];i=md.index('## Chronicle');print(md[i:i+900])
        print('GM leaked in export?', 'thinning is caused' in md)
        # import back into new world
        res=await pg.evaluate("""async()=>{const [bl]=window.__cap[0];const files=await unzip(await bl.arrayBuffer());const before=W.worlds.length;await importFiles(files);
          const nw=W.worlds[W.worlds.length-1];const l=nw.entries.find(e=>e.name==='Lyra Voss');return {added:W.worlds.length-before,story:l&&l.story&&l.story.slice(0,160),img:l&&/lwimg:img/.test(l.story||'')}}""")
        print(res)
        # backup includes image
        # site & book
        site=await pg.evaluate("""async()=>{const w=world(),data=sanitized(false);const im=await imageMap(data,3);const h=siteHtml(w,data,im);return [h.length,h.includes('The Warden of'),h.includes('GM secret'),h.includes('<table'),h.includes('data:image')]}""")
        print('site',site)
        book=await pg.evaluate("""async()=>{const w=world(),data=sanitized(false);const im=await imageMap(data,3);const h=bookHtml(w,data,im);return [h.length,h.includes('The Warden of'),h.includes('<table')]}""")
        print('book',book)
        pub=await pg.evaluate("""async()=>{const w=world(),data=sanitized(false);const im=await imageMap(data,3);let h=siteHtml(w,data,im);return h.includes('thinning is caused')}""")
        print('site contains GM text (gm=false?)',pub)
        print('errs',errs)
        await b.close()
asyncio.run(main())
