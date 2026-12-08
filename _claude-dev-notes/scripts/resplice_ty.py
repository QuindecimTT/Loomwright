"""Puts ty/types.js and ty/types.css (entry type creator + the browse-a-type page) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_ty.py
First run: replaces the old type editor (from `let TE=null;` up to `function typesSec(){`).
Later runs: replace the block between the markers."""
F='../index.html'
s=open(F,encoding='utf-8').read()
css=open('ty/types.css',encoding='utf-8').read().rstrip('\n')
js=open('ty/types.js',encoding='utf-8').read().rstrip('\n')
CS,CE='/* ---------- Entry type styles ---------- */','/* ---------- /Entry type styles ---------- */'
JS,JE='/* ---------- Entry types ---------- */','/* ---------- /Entry types ---------- */'
if CS in s:
    i=s.index(CS);j=s.index(CE)+len(CE);s=s[:i]+css+s[j:]
else:
    k=s.index('/* ---------- The Loom styles ---------- */');s=s[:k]+css+'\n'+s[k:]
if JS in s:
    i=s.index(JS);j=s.index(JE)+len(JE);s=s[:i]+js+s[j:]
else:
    i=s.index('let TE=null;');j=s.index('function typesSec(){');s=s[:i]+js+'\n'+s[j:]
open(F,'w',encoding='utf-8').write(s)
print('spliced')
