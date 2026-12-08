F='../index.html'
s=open(F,encoding='utf-8').read()
a=s.index('/* ---------- Gilded Thread themes ---------- */');b=s.index('@media (prefers-reduced-motion:reduce)')
s=s[:a]+open('th/themes.css').read()+'\n'+s[b:]
open(F,'w',encoding='utf-8').write(s)
