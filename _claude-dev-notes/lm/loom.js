/* ---------- The Loom ---------- */
/* The Loom is the home page of a world: its name, tagline, cover, the story, featured entries,
   a tour of the Codex and a gallery. It lives in world().loom = {tag,cover,story,pins:[ids],imgs:[ids]}.
   Entry icons (entry.icon = a key of ICONS) and the icon picker are here too. */
const TIC={race:'user',character:'user-shield',location:'landmark',item:'gem',power:'wand-magic-sparkles',faction:'flag'};
const POWER_IC=['wand-magic-sparkles','hand-sparkles','bolt','fire','snowflake','wind','tornado','cloud-bolt','meteor','moon','sun','star','yin-yang','explosion','droplet','eye','atom','spiral'];
/* Icon of an entry type (the headings in the sidebar). The owner's pick wins; Races
   are a plain person for now; Powers get a random magic icon the first time, then keep it. */
function tIcon(k){const w=world(),m=w.tic||{};if(m[k]&&ICONS[m[k]])return m[k];
 if(k==='power'){const ok=POWER_IC.filter(x=>ICONS[x]),pick=ok[Math.floor(Math.random()*ok.length)];if(pick){(w.tic=w.tic||{}).power=pick;save();return pick}}
 return ICONS[TIC[k]]?TIC[k]:'cube'}
function pickTypeIcon(k){const t=T[k];if(!t)return;const w=world(),own=(w.tic||{})[k]||'';
 pickIcon(own||tIcon(k),t.c,x=>{if(x&&ICONS[x])(w.tic=w.tic||{})[k]=x;else if(w.tic)delete w.tic[k];save();renderSide();if(S.view==='loom')renderLoom()},{blurb:'Pick a picture for '+t.p.toLowerCase()+'. It shows in the sidebar and on The Loom.',none:own?'Use the automatic icon':''})}
const eIcon=e=>e&&e.icon&&ICONS[e.icon]?e.icon:'';
const eMark=(e,cls)=>eIcon(e)?icon(eIcon(e),cls||'ei'):'<i class="dot"></i>';
function loomOf(){const w=world(),L=w.loom||(w.loom={});L.id='__loom';L.type='loom';L.name=w.name;L.f=L.f||{};L.ev=L.ev||[];L.pins=L.pins||[];L.imgs=L.imgs||[];return L}
const LMART='<svg viewBox="0 0 900 380" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M380 330C520 250 600 330 720 210S860 120 900 90" opacity=".55"/><path d="M420 60C540 120 640 40 760 130S880 230 900 250" opacity=".45"/><path d="M500 360C560 260 700 280 790 170" opacity=".35"/><path d="M300 200C400 160 480 220 560 150S700 60 820 40" opacity=".3"/><g fill="currentColor" stroke="none"><circle cx="720" cy="210" r="5"/><circle cx="760" cy="130" r="4"/><circle cx="600" cy="298" r="3.5"/><circle cx="790" cy="170" r="3"/><circle cx="560" cy="150" r="3.5"/><circle cx="520" cy="96" r="3"/></g></svg>';

function renderLoom(fresh){
 chFlush();
 const el=$('#loomsheet');if(!el)return;
 const keep=fresh?0:el.scrollTop,w=world(),L=loomOf(),ed=!!S.le&&!S.player,es=live(),toc=[];
 const stats=Object.entries(T).map(([k,t])=>[k,t,es.filter(e=>e.type===k).length]);
 const pins=L.pins.map(get).filter(Boolean);
 const sec=(id,title,inner,cls)=>{toc.push([id,title]);return `<section id="${id}" class="${cls||''}"><h2>${esc(title)}</h2>${inner}</section>`};
 let art='';
 if(ed)art+=sec('lm-story','The Story','<div class="cehost"></div>','chron editing');
 else if(L.story)art+=sec('lm-story','The Story',chRead(L),'chron');
 else if(!S.player)art+=sec('lm-story','The Story',`<button type="button" class="chinv" data-lstart><b>Write the story of ${esc(w.name)}</b><span>This is the heart of your wiki: the history, the legends, how the world works. Format it like a document, add pictures and tables, and link to any entry with [[double brackets]].</span><em>✎ Start writing</em></button>`,'chron empty');
 if(pins.length||ed){
  const cards=pins.map(x=>{const t=T[x.type];return `<div class="rc lmpin" data-nav="${x.id}" tabindex="0" role="link" style="--c:${t.c}"><span>${eMark(x)}${esc(t.l)}</span><b>${esc(x.name||'Untitled')}</b>${tag(x)?`<small>${esc(tag(x))}</small>`:''}${ed?`<button type="button" class="lmx" data-lunpin="${x.id}" aria-label="Remove from featured" title="Remove from featured">×</button>`:''}</div>`}).join('');
  const opts=Object.entries(T).map(([k,t])=>{const o=es.filter(e=>e.type===k&&!L.pins.includes(e.id)).sort((a,b)=>(a.name||'').localeCompare(b.name||''));return o.length?`<optgroup label="${esc(t.p)}">${o.map(e=>`<option value="${e.id}">${esc(e.name||'Untitled')}</option>`).join('')}</optgroup>`:''}).join('');
  art+=sec('lm-feat','Featured',`<div class="rels">${cards||'<p class="none">Nothing is featured yet. Pick entries below to show them here.</p>'}</div>${ed&&opts?`<div class="selwrap lmsel"><select data-lpin aria-label="Feature an entry"><option value="">＋ Feature an entry…</option>${opts}</select></div>`:''}`);
 }
 const cards=stats.map(([k,t,n])=>{
  const list=es.filter(e=>e.type===k).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  return `<div class="gl lmtc" style="--c:${t.c}"><h3><span class="lmti">${icon(tIcon(k))}</span><button type="button" class="lmtn" data-lopen="${k}" title="See every ${esc(t.p.toLowerCase())}">${esc(t.p)}</button><b>${n}</b>${S.player?'':`<button type="button" class="add" data-lnew="${k}" title="New ${esc(tOne(t))}" aria-label="New ${esc(tOne(t))}">+</button>`}</h3>${tDesc(k)?`<p class="lmtd">${esc(tDesc(k))}</p>`:''}${list.slice(0,6).map(e=>`<div class="lmte" data-nav="${e.id}" tabindex="0" role="link">${eMark(e)}<span>${esc(e.name||'Untitled')}</span></div>`).join('')||'<p class="none">Nothing here yet</p>'}${n>6?`<button type="button" class="tj" data-lopen="${k}">See all ${n} ${esc(t.p.toLowerCase())} →</button>`:''}</div>`}).join('');
 art+=sec('lm-codex','The Codex',`<div class="lmtg">${cards}</div>`);
 if(L.imgs.length||ed)art+=sec('lm-gal','Gallery',ed
  ?`<div class="thumbs">${L.imgs.map((id,i)=>`<div class="th"><img data-img="${esc(id)}" alt=""><button type="button" data-lrmimg="${i}" aria-label="Remove image">×</button></div>`).join('')}<button type="button" class="addimg" data-laddimg>＋<small>Add images</small></button></div><input type="file" id="lmfile" accept="image/*" multiple hidden>`
  :`<div class="gal">${L.imgs.map(id=>`<img data-img="${esc(id)}" alt="">`).join('')}</div>`);
 const words=chWords(L.story||''),nE=es.length;
 const facts=`<div class="ir"><span>Entries</span><b>${nE}</b></div><div class="ir"><span>Entry types</span><b>${stats.length}</b></div><div class="ir"><span>The story</span><b>${words?words.toLocaleString()+' words':'Not started'}</b></div><div class="ir"><span>Worlds</span><b>${W.worlds.length}</b></div>`;
 const bar=`<div class="wa2">${S.player?'':segHtml(ed)}${ed?`<button class="btn" data-lcover>${L.cover?'Change cover image':'Add cover image'}</button>${L.cover?'<button class="btn" data-lcoverrm>Remove cover</button>':''}<input type="file" id="lmcov" accept="image/*" hidden>`:''}<span class="sp"></span><button class="btn${S.player?' pri':''}" data-lplayer title="Hide GM-only content, as your players would see it">${S.player?'Player view: on':'Player view'}</button></div>`;
 const pills=stats.filter(s=>s[2]).map(([k,t,n])=>`<span class="lmp" style="--c:${t.c}">${icon(tIcon(k))}<b>${n}</b> ${esc(n===1?t.l:t.p)}</span>`).join('');
 el.innerHTML=`<div class="wk lm" style="--c:var(--acc)">${bar}
 <header class="lmhero">${L.cover?`<img class="lmcov" data-img="${esc(L.cover)}" alt="">`:`<div class="lmart" aria-hidden="true">${LMART}</div>`}<div class="lmscrim"></div><div class="lmin">
  <span class="lmk">${icon('globe')}The Loom</span>
  ${ed?`<input class="lmt" data-lt value="${esc(w.name)}" maxlength="80" placeholder="Name your world" aria-label="World name">`:`<h1 class="lmt">${esc(w.name)}</h1>`}
  ${ed?`<input class="lmg" data-lg value="${esc(L.tag||'')}" maxlength="200" placeholder="A line that sums up your world…" aria-label="Tagline">`:(L.tag?`<p class="lmg">${esc(L.tag)}</p>`:'')}
  <div class="lmst">${pills||'<span class="lmp" style="--c:var(--acc)">A blank page, ready for your world</span>'}</div></div></header>
 <div class="cols"><article>${art}</article><aside><div class="gl" style="--c:var(--acc)"><h3>At a glance</h3>${facts}</div><div class="gl" style="--c:var(--acc)"><h3>On this page</h3><div id="lmtoc"></div></div></aside></div></div>`;
 hydrate(el);
 if(ed)mountChron(el.querySelector('#lm-story .cehost'),L);else chFill(el,L);
 const hs=ed?[]:[...el.querySelectorAll('#lm-story .md h1,#lm-story .md h2,#lm-story .md h3')];
 hs.forEach((h,i)=>h.id='lmh'+i);
 $('#lmtoc').innerHTML=toc.map(([id,t])=>`<button class="tj" data-jump="${id}">${esc(t)}</button>`+(id==='lm-story'?hs.map((h,i)=>`<button class="tj sub" data-jump="lmh${i}">${esc(h.textContent)}</button>`).join(''):'')).join('');
 el.scrollTop=keep;sceneSync(el);
}
function sceneSync(sh){const s=$('#scene');if(s)s.style.transform='translateY('+(-(sh?sh.scrollTop:0))+'px)'}

/* ----- icon picker ----- */
function pickIcon(cur,col,cb,o){o=o||{};
 const grid=q=>{q=q.trim().toLowerCase();const out=ICON_CATS.map(([c,r])=>{const m=r.filter(([k,l,x])=>!q||(k+' '+l+' '+x+' '+c).toLowerCase().includes(q));return m.length?`<h4>${esc(c)}</h4><div class="icgr">${m.map(([k,l])=>`<button type="button" class="icb${k===cur?' on':''}" data-ic="${k}" title="${esc(l)}" aria-label="${esc(l)}">${icon(k)}</button>`).join('')}</div>`:''}).join('');return out||'<p class="icn">No icon matches that. Try another word, like key, dragon or castle.</p>'};
 mdl(`<h2>Choose an icon</h2><p>${esc(o.blurb||'Pick a picture to mark this entry in your lists and on its page.')}</p><input class="icq" id="icq" placeholder="Search icons… (try dragon, key, castle, storm)" autocomplete="off" aria-label="Search icons"><div class="icg" id="icg" style="--ic:${col}">${grid('')}</div><div class="row"><span class="icc">Most icons: Font Awesome Free (CC BY 4.0)</span>${('none' in o?o.none:cur)?`<button class="btn" data-icnone>${esc(o.none||'Remove icon')}</button>`:''}<button class="btn" data-mclose>Close</button></div>`,
  ev=>{const b=ev.target.closest('[data-ic]');if(b){mclose();cb(b.dataset.ic)}else if(ev.target.closest('[data-icnone]')){mclose();cb('')}},
  ev=>{if(ev.type==='input'&&ev.target.id==='icq')$('#icg').innerHTML=grid(ev.target.value)});
 setTimeout(()=>{const q=$('#icq');q&&q.focus()},40)}
function setEntryIcon(e,k){if(k&&ICONS[k])e.icon=k;else delete e.icon;save();renderAll()}

/* ----- events ----- */
async function loomAddImgs(files){const L=loomOf();for(const f of files){const id=await chAddImg(f);if(id)L.imgs.push(id)}save();renderLoom()}
async function loomSetCover(f){if(!f)return;const id=await chAddImg(f);if(!id)return;const L=loomOf(),old=L.cover;L.cover=id;if(old&&!old.startsWith('http'))IDB.del(old).catch(()=>{});save();renderLoom()}
(function(){
 const sh=$('#loomsheet');
 sh.addEventListener('input',ev=>{const t=ev.target;
  if(t.dataset.lt!==undefined){world().name=t.value;renderWorlds();save()}
  else if(t.dataset.lg!==undefined){const L=loomOf();if(t.value)L.tag=t.value;else delete L.tag;save()}});
 sh.addEventListener('change',ev=>{const t=ev.target;
  if(t.dataset.lt!==undefined&&!t.value.trim()){world().name='Untitled world';t.value='Untitled world';renderWorlds();save()}
  else if(t.dataset.lpin!==undefined){const L=loomOf();if(t.value&&!L.pins.includes(t.value)){L.pins.push(t.value);save();renderLoom()}}
  else if(t.id==='lmfile')loomAddImgs([...t.files]);
  else if(t.id==='lmcov')loomSetCover(t.files[0])});
 sh.addEventListener('click',ev=>{
  const t=ev.target,im=t.closest('.gal img,.md:not(.cee) img,.lmcov,.th img');
  if(im&&im.src){$('#lbimg').src=im.src;$('#lb').classList.add('on');return}
  const un=t.closest('[data-lunpin]');if(un){const L=loomOf();L.pins=L.pins.filter(x=>x!==un.dataset.lunpin);save();renderLoom();return}
  const rm=t.closest('[data-lrmimg]');if(rm){const L=loomOf(),x=L.imgs.splice(+rm.dataset.lrmimg,1)[0];x&&!x.startsWith('http')&&IDB.del(x).catch(()=>{});save();renderLoom();return}
  const b=t.closest('button,[data-nav],[data-ghost]');if(!b)return;
  if(b.dataset.mode){S.le=b.dataset.mode==='edit';renderLoom();return}
  if(b.dataset.lstart!==undefined){S.le=true;renderLoom();const h=sh.querySelector('.cee');h&&h.focus();return}
  if(b.dataset.lplayer!==undefined){togglePlayer();return}
  if(b.dataset.lnew){askName(b.dataset.lnew,id=>{S.sel=id;S.edit=true;S.newTab=true;setView('codex')});return}
  if(b.dataset.lopen){S.tk=b.dataset.lopen;S.tpq='';setView('type');return}
  if(b.dataset.jump){const x=document.getElementById(b.dataset.jump);x&&x.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.laddimg!==undefined){$('#lmfile').click();return}
  if(b.dataset.lcover!==undefined){$('#lmcov').click();return}
  if(b.dataset.lcoverrm!==undefined){const L=loomOf();L.cover&&!L.cover.startsWith('http')&&IDB.del(L.cover).catch(()=>{});delete L.cover;save();renderLoom();return}
  if(b.dataset.ghost!==undefined){newFromGhost(b.dataset.ghost);return}
  if(b.dataset.nav){openEntry(b.dataset.nav,ev)}});
 let tk=0;sh.addEventListener('scroll',()=>{if(tk)return;tk=1;requestAnimationFrame(()=>{tk=0;sceneSync(sh)})});
})();
/* ----- exports (website, printed book) ----- */
function loomPub(w){const L=w.loom||{},st=L.story?(ST.exSec?L.story:MD.stripGm(L.story)):'';return{tag:L.tag||'',story:st,cover:L.cover||''}}
async function loomImgs(im,w){const p=loomPub(w);for(const id of [p.cover,...MD.imgIds(p.story)].filter(Boolean)){if(im[id])continue;if(id.startsWith('http')){im[id]=id;continue}const b=await imgBlob(id);if(b)im[id]=await blobToData(b)}return im}
function loomHtml(w,data,im,href){const p=loomPub(w),lc=new Map(data.map(x=>[x.name.toLowerCase(),x]));
 return(p.cover&&im[p.cover]?`<img class="cov" src="${im[p.cover]}" alt="">`:'')+(p.tag?`<p class="tagl">${esc(p.tag)}</p>`:'')+(p.story?`<div class="md">${MD.toHtml(p.story,{pub:true,wl:(n,a)=>{const x=lc.get(n.toLowerCase()),lb=esc(a||n);return x?`<a href="${href(x.id)}">${lb}</a>`:lb},img:id=>im[id]||''})}</div>`:'')}
const loomTag=w=>{const p=loomPub(w);return p.tag?`<p style="font-style:italic">${esc(p.tag)}</p>`:''};
function loomBook(w,data,im){const p=loomPub(w);if(!p.story)return'';
 return `<section class="e"><h1>The Story of ${esc(w.name)}</h1><div class="md">${MD.toHtml(p.story,{pub:true,wl:(n,a)=>esc(a||n),img:id=>im[id]||''})}</div></section>`}
/* ---------- /The Loom ---------- */
