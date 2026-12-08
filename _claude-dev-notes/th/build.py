import urllib.parse,re
def uri(svg):
    svg=re.sub(r'\s*\n\s*','',svg)
    return 'url("data:image/svg+xml,'+urllib.parse.quote(svg,safe="/:=;,' ()-.")+'")'
GOLD="<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#f1dc9a'/><stop offset='.45' stop-color='#c89a3c'/><stop offset='1' stop-color='#7d5a1c'/></linearGradient>"
ARM="""<g id='a'><path d='M38 30C52 30 58 21 70 21C80 21 85 27 80 31C76 34 71 31 73 27' stroke-width='1.5'/><path d='M53 26C55 18 62 13 71 14C69 22 62 26 53 26Z' fill='url(#g)' fill-opacity='.4' stroke-width='1'/><path d='M44 22C46 16 50 12 56 10C55 16 51 20 44 22Z' fill='url(#g)' fill-opacity='.3' stroke-width='.8'/><circle cx='88' cy='2' r='1.4' fill='url(#g)' stroke='none'/><circle cx='74' cy='2' r='1.8' fill='url(#g)' stroke='none'/><circle cx='60' cy='2' r='1.2' fill='url(#g)' stroke='none'/></g>"""
BODY="""<path d='M2 98V28Q2 2 28 2H98' stroke-width='2'/><path d='M9 98V31Q9 9 31 9H98' stroke-width='.9' opacity='.65'/><use xlink:href='#a'/><use xlink:href='#a' transform='matrix(0 1 1 0 0 0)'/><circle cx='30' cy='30' r='8.5' stroke-width='1.5'/><circle cx='30' cy='30' r='3.4' fill='url(#g)' stroke='none'/><ellipse cx='47' cy='47' rx='10' ry='3.6' transform='rotate(45 47 47)' fill='url(#g)' fill-opacity='.4' stroke-width='1.1'/><path d='M23 23L14 14' stroke-width='1.2'/><circle cx='12' cy='12' r='1.8' fill='url(#g)' stroke='none'/>"""
def corner(m=None):
    b=BODY if not m else f"<g transform='matrix({m})'>{BODY}</g>"
    return f"<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 100 100' fill='none' stroke='url(#g)' stroke-linecap='round' stroke-linejoin='round'>{GOLD}{ARM}</defs>{b}</svg>"
C_TL=uri(corner());C_TR=uri(corner('-1 0 0 1 100 0'));C_BL=uri(corner('1 0 0 -1 0 100'));C_BR=uri(corner('-1 0 0 -1 100 100'))
PEBBLE='url("data:image/jpeg;base64,'+__import__('base64').b64encode(open('pebble.jpg','rb').read()).decode()+'")'
MOTTLE=uri("""<svg xmlns='http://www.w3.org/2000/svg' width='1700' height='1700'><filter id='m' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.0035 .005' numOctaves='4' seed='21' stitchTiles='stitch'/><feColorMatrix type='matrix' values='.5 0 0 0 .58  .5 0 0 0 .58  .5 0 0 0 .58  0 0 0 0 1'/></filter><rect width='1700' height='1700' filter='url(#m)'/></svg>""")
PAPER=uri("""<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='p' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.04 .5' numOctaves='3' seed='5'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .5 0'/></filter><rect width='300' height='300' filter='url(#p)'/></svg>""")
GOLDTXT="linear-gradient(180deg,#ead69a 0%,#c9a04a 48%,#96702c 72%,#cfae60 100%)"
GOLDLN="linear-gradient(90deg,transparent,#9c7a34 18%,#dcc27a 50%,#9c7a34 82%,transparent)"
css=open('themes.tpl.css').read()
for k,v in dict(C_TL=C_TL,C_TR=C_TR,C_BL=C_BL,C_BR=C_BR,PEBBLE=PEBBLE,MOTTLE=MOTTLE,PAPER=PAPER,GOLDTXT=GOLDTXT,GOLDLN=GOLDLN).items():
    css=css.replace('{{'+k+'}}',v)
open('themes.css','w').write(css);print(len(css))
