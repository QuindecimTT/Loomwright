"""Puts lm/loom.css and lm/loom.js (The Loom and entry icons) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_lm.py
The first run inserts the blocks; later runs replace them between their markers."""
F='../index.html'
s=open(F,encoding='utf-8').read()
css=open('lm/loom.css',encoding='utf-8').read().rstrip('\n')
js=open('lm/loom.js',encoding='utf-8').read().rstrip('\n')
CS,CE='/* ---------- The Loom styles ---------- */','/* ---------- /The Loom styles ---------- */'
JS,JE='/* ---------- The Loom ---------- */','/* ---------- /The Loom ---------- */'
def put(s,start,end,block,anchor):
    if start in s:
        i=s.index(start);j=s.index(end)+len(end)
        return s[:i]+block+s[j:]
    k=s.index(anchor)
    return s[:k]+block+'\n'+s[k:]
s=put(s,CS,CE,css,'</style></head>' if False else '</style>\n</head>' if '</style>\n</head>' in s else '</style>')
s=put(s,JS,JE,js,"renderWorlds();\nrenderAll();\nsetView('loom');\n</script>")
open(F,'w',encoding='utf-8').write(s)
print('spliced')
