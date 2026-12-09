"""Puts the Example World (demo/example-world.json + demo/example-map.json) into ../index.html as a JSON data block,
makes it the first-launch world, lets IDB.get serve its pictures, and adds the 'Add the Example World' button in Settings.
Run from inside _claude-dev-notes:   python3 scripts/resplice_demo.py
Safe to run again."""
import json
F='../index.html'
s=open(F,encoding='utf-8').read()
d=json.load(open('demo/example-world.json'));m=json.load(open('demo/example-map.json'))
meta=m['meta'];d['world']['maps']=[meta];d['world']['mapOn']=meta['id'];d['images']['mp:'+meta['id']]=m['blob']
txt=json.dumps(d,separators=(',',':'),ensure_ascii=True).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
DS,DE='<!-- example-world:begin -->','<!-- example-world:end -->'
block=DS+'<script type="application/json" id="demo-data">'+txt+'</script>'+DE
if DS in s:
    i=s.index(DS);j=s.index(DE)+len(DE);s=s[:i]+block+s[j:]
else:
    k=s.index('<script>');s=s[:k]+block+'\n'+s[k:]
def rep(old,new,tag):
    global s
    if new in s:return
    assert s.count(old)==1,(tag,s.count(old))
    s=s.replace(old,new)
# 1. parse the data and make it the first world
rep("const WK='loomwright.worlds.v2',SK='lw.settings';",
"const DEMO=JSON.parse(document.getElementById('demo-data').textContent);\nconst WK='loomwright.worlds.v2',SK='lw.settings';",'demo const')
rep("W={active:'w1',worlds:[{id:'w1',name:'My World',entries:Array.isArray(old)&&old.length?old:seed()}]}}",
"W=Array.isArray(old)&&old.length?{active:'w1',worlds:[{id:'w1',name:'My World',entries:old}]}:{active:'w1',worlds:[Object.assign(JSON.parse(JSON.stringify(DEMO.world)),{id:'w1'})]}}",'first launch')
# 2. serve the built-in pictures when the browser store does not have them yet
rep("get:k=>run('readonly',s=>s.get(k)),del:","get:k=>run('readonly',s=>s.get(k)).then(v=>v||(typeof DEMO!=='undefined'&&DEMO.images[k]?dataToBlob(DEMO.images[k]):v)),del:",'idb get')
# 3. add button in Settings
rep('<div class="row2"><span>Import<br><small>Open a backup',
'<div class="row2"><span>Example World<br><small>A fully fleshed sample world to explore: characters, places, a map and more. Arrives as a new world</small></span><button class="btn" data-io="example">Add it</button></div>\n <div class="row2"><span>Import<br><small>Open a backup','settings row')
rep("({backup:exportBackup,md:exportMd,site:exportSite,book:exportBook,import:importPick})[io]();","({backup:exportBackup,md:exportMd,site:exportSite,book:exportBook,import:importPick,example:addExample})[io]();",'io map')
rep("function setClick(b){","async function addExample(){try{await importBackup(DEMO);const w=world();w.name='Example World';save();toast('Added the Example World.')}catch(e){console.error(e);toast('Could not add the Example World.')}}\nfunction setClick(b){",'addExample')
open(F,'w',encoding='utf-8').write(s)
print('spliced example world',len(txt)//1000,'KB')
