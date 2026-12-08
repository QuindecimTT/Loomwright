"""Puts pf/portraits.js and pf/portraits.css (the painted portrait library + picker) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_pf.py
First run inserts the blocks (JS before the Codex scene marker, CSS before the Atlas styles); later runs replace between the markers."""
F='../index.html'
s=open(F,encoding='utf-8').read()
css=open('pf/portraits.css',encoding='utf-8').read().rstrip('\n')
js=open('pf/portraits.js',encoding='utf-8').read().rstrip('\n')
CS,CE='/* ---------- Portraits styles ---------- */','/* ---------- /Portraits styles ---------- */'
JS,JE='/* ---------- Portraits (painted busts you can pick for a character) ---------- */','/* ---------- /Portraits ---------- */'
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
