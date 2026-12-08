"""Puts at/atlas.js and at/atlas.css (the canvas Atlas) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_at.py
First run replaces the old three.js Atlas (from `/* ---------- Atlas (3D) ---------- */` up to the Shell marker).
Later runs replace the block between the Atlas markers."""
F='../index.html'
s=open(F,encoding='utf-8').read()
css=open('at/atlas.css',encoding='utf-8').read().rstrip('\n')
js=open('at/atlas.js',encoding='utf-8').read().rstrip('\n')
CS,CE='/* ---------- Atlas styles ---------- */','/* ---------- /Atlas styles ---------- */'
JS,JE='/* ---------- Atlas (canvas, no 3D library) ---------- */','/* ---------- /Atlas ---------- */'
if CS in s:
    i=s.index(CS);j=s.index(CE)+len(CE);s=s[:i]+css+s[j:]
else:
    k=s.index('/* ---------- The Loom styles ---------- */');s=s[:k]+css+'\n'+s[k:]
if JS in s:
    i=s.index(JS);j=s.index(JE)+len(JE);s=s[:i]+js+s[j:]
else:
    i=s.index('/* ---------- Atlas (3D) ---------- */');j=s.index('/* ---------- Shell ---------- */');s=s[:i]+js+'\n\n'+s[j:]
open(F,'w',encoding='utf-8').write(s)
print('spliced')
