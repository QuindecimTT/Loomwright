F='../index.html'
s=open(F,encoding='utf-8').read()
md=open('ch/md.js').read();ui=open('ch/ui.js').read()
i=s.index('/* ---------- Chronicle: Markdown engine');j=s.index('/* ---------- Codex ---------- */')
s=s[:i]+md.rstrip('\n')+'\n'+ui+'\n'+s[j:]
c=open('ch/chron.css').read()
k=s.index('/* ---------- Chronicle ---------- */');e=s.index('/* publish */',k)+len('/* publish */')
s=s[:k]+c+s[e:]
open(F,'w',encoding='utf-8').write(s)
