"""Puts cx/doc.js and cx/doc.css (Codex as a document: outline, folding, reading tools) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_cx.py
First run inserts the blocks (JS before the Codex scene marker, CSS before the Atlas styles); later runs replace between markers."""
F='../index.html'
s=open(F,encoding='utf-8').read()
css=open('cx/doc.css',encoding='utf-8').read().rstrip('\n')
js=open('cx/doc.js',encoding='utf-8').read().rstrip('\n')
CS,CE='/* ---------- Codex as a document styles ---------- */','/* ---------- /Codex as a document styles ---------- */'
JS,JE='/* ---------- Codex as a document (outline, folding, reading tools, progress) ---------- */','/* ---------- /Codex as a document ---------- */'
if CS in s:
    i=s.index(CS);j=s.index(CE)+len(CE);s=s[:i]+css+s[j:]
else:
    k=s.index('/* ---------- Atlas styles ---------- */');s=s[:k]+css+'\n'+s[k:]
if JS in s:
    i=s.index(JS);j=s.index(JE)+len(JE);s=s[:i]+js+s[j:]
else:
    k=s.index('/* ---------- Codex scene ---------- */');s=s[:k]+js+'\n'+s[k:]
open(F,'w',encoding='utf-8').write(s)
print('spliced')
