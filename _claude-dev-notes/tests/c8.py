import asyncio
from playwright.async_api import async_playwright
SRC='''# Title here

Intro with **bold**, *italic*, ~~strike~~, ==mark==, `code`, <u>under</u>, H<sub>2</sub>O and x<sup>2</sup>, a [link](https://example.com), and [[Lyra Voss]] and [[Lyra Voss|the Warden]] and [[Nobody Known]].

<span style="color:#ef5b5b">red text</span> and <span style="background:#ffe58a">hilite</span> and <span style="font-size:1.5em">big</span>.

## Lists

- one
  - nested a
  - nested b
- two

1. first
2. second
   1. inner

- [x] done
- [ ] todo

> A quote
> over two lines

> [!lore] The Oath
> Callout body
>
> second para

> [!gm] Secret
> Hidden stuff about [[Torvald Ironmantle]]

| Name | Role |
| --- | :---: |
| Lyra | **Warden** |
| Aldric | Smith |

```
code block
  indented
```

---

<p align="center">centered</p>

Final line with 5 \\* 3 and under_score and 2*3*4.
'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]')
        await pg.evaluate("s=>{get(S.sel).story=s;save();renderSheet();}",SRC)
        await pg.click('[data-chron-edit]') if await pg.locator('[data-chron-edit]').count() else None
        await pg.wait_for_timeout(300)
        out=await pg.evaluate("()=>{const ed=document.querySelector('.cee');return MD.toMd(ed)}")
        print(out==SRC.strip('\n') or out.strip()==SRC.strip())
        import difflib
        for l in difflib.unified_diff(SRC.strip().split('\n'),out.strip().split('\n'),lineterm='',n=0):print(l)
        # second pass idempotent
        out2=await pg.evaluate("s=>{const d=document.createElement('div');d.innerHTML=MD.toHtml(s,{edit:true,wl:(n,a)=>`<span class=\"wl\" data-wl=\"${n}\">${a||n}</span>`,img:i=>i});return MD.toMd(d)}",out)
        print('idempotent',out2.strip()==out.strip())
        print('errs',errs)
        await b.close()
asyncio.run(main())
