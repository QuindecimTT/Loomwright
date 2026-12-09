import asyncio,sys,json
from playwright.async_api import async_playwright
# usage: python3 tests/mp_shot.py size style seed [season] [shape/kind] [out]
size,style,seed=sys.argv[1:4];season=sys.argv[4] if len(sys.argv)>4 else 'summer';extra=sys.argv[5] if len(sys.argv)>5 else '';out=sys.argv[6] if len(sys.argv)>6 else f'mp_{size}_{style}.png'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1600,'height':1000})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/mp/_preview.html')
        o={'size':size,'seed':seed}
        if extra:
            k=extra.split('=');o[k[0]]=k[1]
        r=await pg.evaluate("([o,s,se])=>render(o,s,se)",[o,style,season]);print(r,errs[:3])
        await pg.locator('#c').screenshot(path=out);await b.close()
asyncio.run(main())
