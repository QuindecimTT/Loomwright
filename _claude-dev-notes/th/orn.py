GOLD="<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#f8e9ac'/><stop offset='.45' stop-color='#d6ab46'/><stop offset='1' stop-color='#8b6420'/></linearGradient>"
ARM="""<g id='a'><path d='M38 30C52 30 58 21 70 21C80 21 85 27 80 31C76 34 71 31 73 27' stroke-width='1.5'/><path d='M53 26C55 18 62 13 71 14C69 22 62 26 53 26Z' fill='url(#g)' fill-opacity='.4' stroke-width='1'/><path d='M44 22C46 16 50 12 56 10C55 16 51 20 44 22Z' fill='url(#g)' fill-opacity='.3' stroke-width='.8'/><circle cx='88' cy='2' r='1.4' fill='url(#g)' stroke='none'/><circle cx='74' cy='2' r='1.8' fill='url(#g)' stroke='none'/><circle cx='60' cy='2' r='1.2' fill='url(#g)' stroke='none'/></g>"""
CORNER=f"""<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 100 100' fill='none' stroke='url(#g)' stroke-linecap='round' stroke-linejoin='round'>{GOLD}{ARM}</defs>
<path d='M2 98V28Q2 2 28 2H98' stroke-width='2'/>
<path d='M9 98V31Q9 9 31 9H98' stroke-width='.9' opacity='.65'/>
<use xlink:href='#a'/><use xlink:href='#a' transform='matrix(0 1 1 0 0 0)'/>
<circle cx='30' cy='30' r='8.5' stroke-width='1.5'/><circle cx='30' cy='30' r='3.4' fill='url(#g)' stroke='none'/>
<ellipse cx='47' cy='47' rx='10' ry='3.6' transform='rotate(45 47 47)' fill='url(#g)' fill-opacity='.4' stroke-width='1.1'/>
<path d='M23 23L14 14' stroke-width='1.2'/><circle cx='12' cy='12' r='1.8' fill='url(#g)' stroke='none'/>
</svg>"""
open('corner.svg','w').write(CORNER)
