"""Puts the Map Maker (mp/engine.js, paint.js, ui.js, ui2.js, ui3.js, map.css, maps.html) into ../index.html.
Run from inside _claude-dev-notes:   python3 scripts/resplice_mp.py
Safe to run again: it replaces its own marked blocks and skips patches that are already applied."""
import re
F='../index.html'
s=open(F,encoding='utf-8').read()
rd=lambda p:open(p,encoding='utf-8').read().rstrip('\n')
js='\n'.join(rd('mp/'+n+'.js') for n in ['engine','paint','ui','ui2','ui3'])
css=rd('mp/map.css');html=rd('mp/maps.html')
JS,JE='/* ---------- Maps (procedural map maker) ---------- */','/* ---------- /Maps ---------- */'
CS,CE='/* ---------- Maps styles ---------- */','/* ---------- /Maps styles ---------- */'
HS,HE='<!-- maps:begin -->','<!-- maps:end -->'
block=lambda a,b,body:a+'\n'+body+'\n'+b
# JS
if JS in s:
    i=s.index(JS);j=s.index(JE)+len(JE);s=s[:i]+block(JS,JE,js)+s[j:]
else:
    k=s.index('/* ---------- Shell ---------- */');s=s[:k]+block(JS,JE,js)+'\n\n'+s[k:]
# CSS
if CS in s:
    i=s.index(CS);j=s.index(CE)+len(CE);s=s[:i]+block(CS,CE,css)+s[j:]
else:
    k=s.index('/* ---------- The Loom styles ---------- */');s=s[:k]+block(CS,CE,css)+'\n'+s[k:]
# HTML
if HS in s:
    i=s.index(HS);j=s.index(HE)+len(HE);s=s[:i]+block(HS,HE,html)+s[j:]
else:
    k=s.index(' <section class="view" id="timeline">');s=s[:k]+block(HS,HE,html)+'\n'+s[k:]
def rep(old,new,tag):
    global s
    if new in s: return
    assert s.count(old)==1,(tag,s.count(old))
    s=s.replace(old,new)
rep('main.arrive>#map.on,','main.arrive>#maps.on,main.arrive>#map.on,','arrive')
rep('<button data-v="map">Atlas</button>','<button data-v="map">Atlas</button><button data-v="maps">Maps</button>','nav')
rep("['codex','map','timeline','trees','settings','multi'].forEach(id=>","['codex','map','maps','timeline','trees','settings','multi'].forEach(id=>",'views')
rep("else if(showMap()){legend();renderAF();if(!dirty)focus()}\n","else if(v==='maps')mpShow();else if(showMap()){legend();renderAF();if(!dirty)focus()}\n",'dispatch')
rep("function switchWorld(id,stay){W.active=id;","function switchWorld(id,stay){mpReset();W.active=id;",'switch')
# tidy images: maps keep their terrain blobs
rep("W.worlds.forEach(w=>{const L=w.loom;if(L){addS(L.story)","W.worlds.forEach(w=>(w.maps||[]).forEach(m=>used.add('mp:'+m.id)));W.worlds.forEach(w=>{const L=w.loom;if(L){addS(L.story)",'tidy')
# backup export / import
rep("dl(new Blob([JSON.stringify({loomwright:1,app:APPV||'web',world:w,images})]","for(const m of w.maps||[]){try{const b=await IDB.get('mp:'+m.id);if(b)images['mp:'+m.id]=await blobToData(b)}catch(e){}}\n dl(new Blob([JSON.stringify({loomwright:1,app:APPV||'web',world:w,images})]",'export')
rep("for(const [id,data] of Object.entries(o.images||{})){try{const b=dataToBlob(data);if(b)await IDB.put(id,b)}catch(e){}}\n W.worlds.push(nw)","const mpMap={};for(const m of nw.maps||[]){const nid='m'+mpId();mpMap[m.id]=nid;m.id=nid}\n for(const m of nw.maps||[]){for(const p of m.pins||[])if(p.m&&mpMap[p.m])p.m=mpMap[p.m];}if(nw.mapOn&&mpMap[nw.mapOn])nw.mapOn=mpMap[nw.mapOn];\n for(const [id,data] of Object.entries(o.images||{})){try{const b=dataToBlob(data);if(!b)continue;let key=id;if(id.startsWith('mp:')){const nid=mpMap[id.slice(3)];if(!nid)continue;key='mp:'+nid}await IDB.put(key,b)}catch(e){}}\n W.worlds.push(nw)",'import')
open(F,'w',encoding='utf-8').write(s)
print('spliced maps')
