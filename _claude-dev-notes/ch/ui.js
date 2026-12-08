/* ---------- Chronicle: reading, writing, editor ---------- */
const CH={e:null,host:null,ce:null,ph:null,ed:null,src:null,t:0,range:null,focus:false,sm:false,ac:{on:false,items:[],i:0,node:null,start:0,end:0}};
const chOpts=(mode,pub)=>{
 const edit=mode==='edit';
 return{edit,player:S.player,wl:(name,alias)=>{
  const x=byName(name),lb=esc((alias||name).trim());
  if(x){const c=T[x.type].c;return edit?`<span class="wl" contenteditable="false" data-wl="${esc(name)}" style="--c:${c}">${lb}</span>`:`<a class="mn" role="link" tabindex="0" style="--c:${c}" data-nav="${x.id}">${lb}</a>`}
  return edit?`<span class="wl ghost" contenteditable="false" data-wl="${esc(name)}" title="Not written yet">${lb}</span>`:(S.player?lb:`<a class="mn ghost" role="link" tabindex="0" data-ghost="${esc(name)}" title="Not written yet. Click to create it.">${lb}</a>`)}}};
const storyOf=e=>(e&&e.story)||'';
const storyVis=e=>e&&e.story&&!(S.player&&e.sec&&e.sec.story);
const storyText=e=>storyVis(e)?MD.plain(S.player?MD.stripGm(e.story):e.story):'';
const chWords=md=>{const t=MD.plain(md).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,a,b)=>b||a).trim();return t?t.split(/\s+/).length:0};
function autoLinkDom(root,selfId){
 const ns=live().filter(x=>x.id!==selfId&&x.name&&x.name.length>2).sort((a,b)=>b.name.length-a.name.length);if(!ns.length)return;
 const by=new Map(ns.map(x=>[esc(x.name),x])),re=new RegExp('\\b('+[...by.keys()].map(rx).join('|')+')\\b','g');
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('a,code,pre,button,.mn,.wl')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),hits=[];let n;
 while((n=w.nextNode()))if(n.nodeValue.search(/[A-Za-z]/)>=0&&esc(n.nodeValue).search(re)>=0)hits.push(n);
 hits.forEach(n=>{const h=esc(n.nodeValue).replace(re,m=>{const x=by.get(m);return x?`<a class="mn" role="link" tabindex="0" style="--c:${T[x.type].c}" data-nav="${x.id}">${m}</a>`:m}),s=document.createElement('span');s.innerHTML=h;n.replaceWith(...s.childNodes)});
}
function chRead(e){return `<div class="md">${MD.toHtml(e.story,chOpts('read'))}</div>`}
function chFill(el,e){el.querySelectorAll('.md').forEach(m=>{autoLinkDom(m,e.id)});hydrate(el)}
/* ----- toolbar ----- */
const IC=(p,x)=>`<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}${x||''}</svg>`;
const CI={
 undo:IC('<path d="M3 6h6.5a3.5 3.5 0 010 7H6"/><path d="M5.5 3.5L3 6l2.5 2.5"/>'),redo:IC('<path d="M13 6H6.5a3.5 3.5 0 000 7H10"/><path d="M10.5 3.5L13 6l-2.5 2.5"/>'),
 left:IC('<path d="M2 3h12M2 6.5h8M2 10h12M2 13.5h8"/>'),center:IC('<path d="M2 3h12M4 6.5h8M2 10h12M4 13.5h8"/>'),right:IC('<path d="M2 3h12M6 6.5h8M2 10h12M6 13.5h8"/>'),just:IC('<path d="M2 3h12M2 6.5h12M2 10h12M2 13.5h12"/>'),
 ul:IC('<path d="M6 4h8M6 8h8M6 12h8"/>','<circle cx="2.5" cy="4" r=".8" fill="currentColor"/><circle cx="2.5" cy="8" r=".8" fill="currentColor"/><circle cx="2.5" cy="12" r=".8" fill="currentColor"/>'),
 ol:IC('<path d="M7 4h7M7 8h7M7 12h7"/>','<text x="1" y="5.4" font-size="4.6" fill="currentColor" stroke="none">1</text><text x="1" y="9.4" font-size="4.6" fill="currentColor" stroke="none">2</text><text x="1" y="13.4" font-size="4.6" fill="currentColor" stroke="none">3</text>'),
 task:IC('<rect x="2" y="2.5" width="11" height="11" rx="2.2"/><path d="M5 8.2l2.2 2.2L11 6"/>'),
 indent:IC('<path d="M2 3h12M7 6.5h7M7 10h7M2 13.5h12M2 6l3 2-3 2z"/>'),outdent:IC('<path d="M2 3h12M7 6.5h7M7 10h7M2 13.5h12M5 6L2 8l3 2z"/>'),
 link:IC('<path d="M6.8 9.2l2.4-2.4M5.2 7.6L3.7 9.1a2.2 2.2 0 003.2 3.2L8.4 10.8M10.8 8.4l1.5-1.5a2.2 2.2 0 00-3.2-3.2L7.6 5.2"/>'),
 img:IC('<rect x="2" y="3" width="12" height="10" rx="1.8"/><path d="M2.5 11.5l3.3-3.3 2.6 2.6 2-2 3 3"/>','<circle cx="10.6" cy="6.2" r="1" fill="currentColor"/>'),
 table:IC('<rect x="2" y="3" width="12" height="10" rx="1.6"/><path d="M2 6.6h12M2 9.9h12M6.2 3v10M10 3v10"/>'),
 hr:IC('<path d="M2 8h3M6.5 8h3M11 8h3"/>'),quote:IC('<path d="M3 5.5h3.4v3.2c0 1.6-1 2.6-2.4 2.8M9 5.5h3.4v3.2c0 1.6-1 2.6-2.4 2.8"/>'),
 callout:IC('<rect x="2" y="2.5" width="12" height="11" rx="2.4"/><path d="M8 7.2v3.6"/>','<circle cx="8" cy="5.2" r=".7" fill="currentColor"/>'),
 clear:IC('<path d="M3 3.5h7.5M6.7 3.5L5 12.5M9 12.5H3M10 9.5l3.5 3.5M13.5 9.5L10 13"/>'),
 focus:IC('<path d="M2.5 6V2.5H6M13.5 6V2.5H10M2.5 10v3.5H6M13.5 10v3.5H10"/>'),code:IC('<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>'),
 wiki:'<span class="cbt">[[ ]]</span>'};
const BLK=[['p','Paragraph'],['h1','Heading 1'],['h2','Heading 2'],['h3','Heading 3'],['h4','Heading 4'],['blockquote','Quote'],['pre','Code block']];
const COLS=['#ef5b5b','#f59e42','#e0b64f','#4ac27a','#3fc1c9','#5b9cff','#7a7cff','#b583ff','#ff7ac0','#9aa7b5','#f2f5f9','#1b2430'];
const HLS=['#ffe58a','#b6f0c2','#bfe0ff','#ffc6e0','#ffd2a8','#dcc8ff','#d8dee6'];
const COS=[['note','Note'],['lore','Lore'],['tip','Tip'],['warning','Warning'],['danger','Danger'],['quote','Epigraph'],['gm','GM secret']];
const SIZES=[['.85em','Small'],['','Normal'],['1.25em','Large'],['1.6em','Huge']];
const tb=(c,t,h,x)=>`<button type="button" class="cb ${x||''}" data-c="${c}" title="${t}" aria-label="${t}">${h}</button>`;
const sepT='<i class="csep"></i>';
const chToolbar=()=>`<div class="cet" role="toolbar" aria-label="Formatting">
 ${tb('undo','Undo (Ctrl+Z)',CI.undo)}${tb('redo','Redo (Ctrl+Y)',CI.redo)}${sepT}
 <button type="button" class="cb cwide" data-c="block" title="Text style" aria-label="Text style"><span id="cblk">Paragraph</span><em>▾</em></button>
 <button type="button" class="cb cwide" data-c="size" title="Text size" aria-label="Text size"><span>Size</span><em>▾</em></button>${sepT}
 ${tb('bold','Bold (Ctrl+B)','<b>B</b>')}${tb('italic','Italic (Ctrl+I)','<i>I</i>')}${tb('underline','Underline (Ctrl+U)','<u>U</u>')}${tb('strike','Strikethrough','<s>S</s>')}
 ${tb('color','Text colour','<span class="cA">A</span>')}${tb('hilite','Highlight','<span class="cH">ab</span>')}${tb('code','Inline code',CI.code)}${tb('sub','Subscript','<span>x<sub>2</sub></span>')}${tb('sup','Superscript','<span>x<sup>2</sup></span>')}${sepT}
 ${tb('left','Align left',CI.left)}${tb('center','Align centre',CI.center)}${tb('right','Align right',CI.right)}${tb('just','Justify',CI.just)}${sepT}
 ${tb('ul','Bulleted list',CI.ul)}${tb('ol','Numbered list',CI.ol)}${tb('task','Checklist',CI.task)}${tb('outdent','Decrease indent',CI.outdent)}${tb('indent','Increase indent',CI.indent)}${sepT}
 ${tb('link','Link to a web page (Ctrl+L)',CI.link)}${tb('wiki','Link to another entry (or type [[ )',CI.wiki)}${tb('img','Insert image',CI.img)}${tb('table','Insert table',CI.table)}${tb('callout','Callout box',CI.callout)}${tb('quote','Quote',CI.quote)}${tb('hr','Divider',CI.hr)}${sepT}
 ${tb('clear','Clear formatting',CI.clear)}
 <span class="csp"></span>
 <span class="cet-tbl" hidden>${tb('rowa','Add row below','＋row')}${tb('cola','Add column right','＋col')}${tb('rowd','Delete row','−row')}${tb('cold','Delete column','−col')}${tb('tbld','Delete table','✕ table','dng')}</span>
 ${tb('src','Edit as Markdown text','<span class="cbt">MD</span>')}${tb('focus','Focus mode (Esc to leave)',CI.focus)}</div>`;
/* ----- mounting ----- */
function chFlush(){if(CH.t){clearTimeout(CH.t);CH.t=0;chSave()}}
function chSave(){
 const e=CH.e;if(!e||!CH.ed||!CH.ed.isConnected)return;
 const md=CH.src&&!CH.src.hidden?CH.src.value:MD.toMd(CH.ed);
 if(md!==(e.story||'')){snap(e);if(md)e.story=md;else delete e.story;save()}
 chFoot();
}
function chFoot(){const f=CH.ce&&CH.ce.querySelector('.cef-n');if(!f||!CH.e)return;const w=chWords(CH.e.story||'');f.textContent=`${w.toLocaleString()} ${w===1?'word':'words'} · ${Math.max(1,Math.round(w/220))} min read`}
function chQueue(){clearTimeout(CH.t);CH.t=setTimeout(()=>{CH.t=0;chSave()},350)}
function mountChron(host,e,o){
 o=o||{};chFlush();if(CH.focus){CH.focus=false;document.body.classList.remove('chfocus');document.querySelectorAll('body > .ce').forEach(x=>x.remove())}CH.e=e;CH.host=host;CH.src=null;
 host.innerHTML=`<div class="ce${CH.focus?' focus':''}">${chToolbar()}<div class="cew"><div class="cee md" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="Chronicle of ${esc(e.name||'this entry')}" data-ph="Begin the tale… Use the toolbar, or type Markdown: # heading, - list, **bold**, [[Entry]]"></div><textarea class="ces" hidden spellcheck="false" aria-label="Markdown source"></textarea></div><div class="cef"><span class="cef-n"></span><span class="cef-h">Markdown works as you type · [[ links an entry · Ctrl+L links a web page</span></div></div>`;
 CH.ce=host.querySelector('.ce');const ed=CH.ed=host.querySelector('.cee');
 ed.innerHTML=MD.toHtml(e.story,chOpts('edit'));hydrate(ed);chFix(ed);chFoot();
 try{document.execCommand('defaultParagraphSeparator',false,'p');document.execCommand('styleWithCSS',false,false)}catch(x){}
 if(o.focus){ed.focus();const r=document.createRange();r.selectNodeContents(ed);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);host.scrollIntoView({block:'center'})}
}
function chFix(ed){
 if(!ed.firstChild)ed.innerHTML='<p><br></p>';
 else if([...ed.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())&&document.activeElement===ed)ex('formatBlock','p');
 /* tidy structures that execCommand makes */
 {const sv=chKeepSel();
  ed.querySelectorAll('p').forEach(p=>{if(p.querySelector(':scope > ul,:scope > ol,:scope > blockquote,:scope > table,:scope > pre,:scope > hr,:scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > p,:scope > div'))p.replaceWith(...p.childNodes)});
  ed.querySelectorAll('b[style],i[style],u[style],strike[style],s[style],strong[style],em[style],code[style],mark[style],a[style],sub[style],sup[style]').forEach(el=>{const st=el.getAttribute('style');if(/color|font-size/.test(st)){const sp=document.createElement('span');sp.setAttribute('style',st);sp.append(...el.childNodes);el.appendChild(sp);el.removeAttribute('style')}});
  ed.querySelectorAll('blockquote').forEach(q=>{if(![...q.childNodes].some(n=>n.nodeType===1&&/^(P|DIV|UL|OL|H[1-6]|PRE|TABLE|HR)$/.test(n.tagName))&&q.childNodes.length){const p=document.createElement('p');p.append(...q.childNodes);q.appendChild(p)}});
  chRestoreSel(sv)}
 {const ok=chPalSet();ed.querySelectorAll('[style]').forEach(el=>{if(el.classList.contains('wl'))return;const c=el.style.color;if(c&&!ok.has(c))el.style.removeProperty('color');if(el.getAttribute('style')==='')el.removeAttribute('style');if(!el.getAttribute('style')&&el.tagName==='SPAN'&&!el.className)unwrap(el)})}
 ed.classList.toggle('isempty',!ed.textContent.replace(/[\u200b\s]/g,'')&&!ed.querySelector('img,table,hr,li,input'));
 ed.querySelectorAll('ul').forEach(u=>{const t=u.classList.contains('task')||u.querySelector(':scope > li > input[type=checkbox]');if(t){u.classList.add('task');u.querySelectorAll(':scope > li').forEach(li=>{if(!li.querySelector(':scope > input[type=checkbox]')){const c=document.createElement('input');c.type='checkbox';c.contentEditable='false';li.insertBefore(c,li.firstChild)}})}});
 ed.querySelectorAll('input[type=checkbox]').forEach(c=>{if(!c.parentElement.closest('ul.task'))c.remove()});
 ed.querySelectorAll('font[size]').forEach(f=>{const s=document.createElement('span');s.style.fontSize=f.dataset.fs||'1.25em';s.append(...f.childNodes);f.replaceWith(s)});
 ed.querySelectorAll('.wl').forEach(w=>{w.contentEditable='false';if(!w.nextSibling||(w.nextSibling.nodeType===3&&!w.nextSibling.nodeValue.length)||w.nextSibling.nodeType===1)w.after(document.createTextNode('​'))});
 ed.querySelectorAll('img').forEach(i=>{i.removeAttribute('draggable')});
 if(ed.innerHTML&&ed.innerHTML!=='<p><br></p>'&&!ed.innerHTML.replace(/<\/?(p|div|br)\/?>/g,'')){ed.innerHTML='<p><br></p>';const r=document.createRange();r.setStart(ed.firstChild,0);r.collapse(true);const sl=getSelection();if(document.activeElement===ed){sl.removeAllRanges();sl.addRange(r)}}
}
/* ----- helpers ----- */
const ex=(c,v)=>document.execCommand(c,false,v);
const chSel=()=>{const s=getSelection();return s&&s.rangeCount?s:null};
const chIn=()=>{const s=chSel();return !!(s&&CH.ed&&CH.ed.contains(s.anchorNode))};
const chBlock=n=>{const s=chSel();n=n||(s&&s.anchorNode);if(n&&n.nodeType===3)n=n.parentNode;while(n&&n!==CH.ed&&!/^(P|DIV|H[1-6]|LI|BLOCKQUOTE|PRE|TD|TH)$/.test(n.tagName))n=n.parentNode;return n&&n!==CH.ed?n:null};
const chUp=(sel,n)=>{const s=chSel();n=n||(s&&s.anchorNode);if(n&&n.nodeType===3)n=n.parentNode;const r=n&&n.closest&&n.closest(sel);return r&&CH.ed.contains(r)?r:null};
const unwrap=el=>{el.replaceWith(...el.childNodes)};
function chInsert(html){
 if(/^<(span|strong|em|s|mark|code|a|u|sub|sup)\b/.test(html)&&!/<(p|div|h\d|ul|ol|table|blockquote|pre|hr)\b/.test(html)){
  const s=chSel();if(s&&s.rangeCount&&CH.ed&&CH.ed.contains(s.anchorNode)){const r=s.getRangeAt(0);r.deleteContents();const t=document.createElement('template');t.innerHTML=html;const fr=t.content,last=fr.lastChild;r.insertNode(fr);if(last){const r2=document.createRange();r2.setStartAfter(last);r2.collapse(true);s.removeAllRanges();s.addRange(r2)}CH.ed.dispatchEvent(new Event('lw-change'));return}}
 ex('insertHTML',html)}
function chUpdateState(){
 if(!CH.ed||!chIn())return;
 const b=chBlock(),L=$('#cblk');
 if(L){const t=b?b.tagName.toLowerCase():'p',q=chUp('blockquote'),pre=chUp('pre');L.textContent=pre?'Code block':q?(q.dataset.co?'Callout':'Quote'):(BLK.find(x=>x[0]===t)||[0,'Paragraph'])[1]}
 CH.ce.querySelectorAll('.cb[data-c]').forEach(b=>{const c=b.dataset.c;let on=false;try{if(c==='bold')on=document.queryCommandState('bold');else if(c==='italic')on=document.queryCommandState('italic');else if(c==='underline')on=document.queryCommandState('underline');else if(c==='strike')on=document.queryCommandState('strikeThrough');else if(c==='sub')on=document.queryCommandState('subscript');else if(c==='sup')on=document.queryCommandState('superscript');else if(c==='ul')on=!!chUp('ul:not(.task)');else if(c==='ol')on=!!chUp('ol');else if(c==='task')on=!!chUp('ul.task');else if(c==='code')on=!!chUp('code');else if(c==='left'||c==='center'||c==='right'||c==='just'){const bb=chBlock();const a=bb?getComputedStyle(bb).textAlign:'';on=(c==='center'&&a==='center')||(c==='right'&&(a==='right'||a==='end'))||(c==='just'&&a==='justify')||(c==='left'&&(a==='left'||a==='start'))}}catch(x){}b.classList.toggle('on',on)});
 const tbl=chUp('td,th');CH.ce.querySelector('.cet-tbl').hidden=!tbl;
}
/* ----- popovers ----- */
let POP=null;
function popClose(){if(POP){POP.remove();POP=null}}
function popOpen(btn,html,pick){
 popClose();const p=POP=document.createElement('div');p.className='cpop';p.innerHTML=html;document.body.appendChild(p);
 const r=btn.getBoundingClientRect();p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px';p.style.top=(r.bottom+6)+'px';
 p.addEventListener('mousedown',ev=>ev.preventDefault());
 p.addEventListener('click',ev=>{const it=ev.target.closest('[data-v]');if(it){pick(it.dataset.v,it);}});
 return p}
document.addEventListener('mousedown',ev=>{if(POP&&!ev.target.closest('.cpop')&&!ev.target.closest('.cb'))popClose()},true);
/* ----- commands ----- */
function chRestore(){if(CH.range&&CH.ed){CH.ed.focus();const s=getSelection();s.removeAllRanges();s.addRange(CH.range)}}
function chKeepRange(){const s=chSel();if(s&&CH.ed.contains(s.anchorNode))CH.range=s.getRangeAt(0).cloneRange()}
function chKeepSel(){const s=getSelection();if(!s||!s.rangeCount||!CH.ed||!CH.ed.contains(s.anchorNode))return null;return{a:s.anchorNode,ao:s.anchorOffset,f:s.focusNode,fo:s.focusOffset}}
function chRestoreSel(v){if(!v||!v.a.isConnected||!v.f.isConnected)return;const s=getSelection(),cur=s.rangeCount?s.anchorNode:null;if(cur===v.a&&s.anchorOffset===v.ao&&s.focusNode===v.f&&s.focusOffset===v.fo)return;try{s.setBaseAndExtent(v.a,v.ao,v.f,v.fo)}catch(x){}}
let _pal=null;function chPalSet(){if(_pal)return _pal;_pal=new Set();const t=document.createElement('span');[...COLS,...HLS].forEach(c=>{t.style.color='';t.style.color=c;if(t.style.color)_pal.add(t.style.color)});return _pal}
function chColor(c,key){ex('styleWithCSS',true);try{if(key==='hilite')ex('hiliteColor',c||'transparent');else ex('foreColor',c||'#000000')}finally{ex('styleWithCSS',false)}
 if(!c){const sl=chSel();CH.ed.querySelectorAll(key==='hilite'?'span[style*="background"]':'span[style*="color"]').forEach(s=>{if(!(sl&&sl.containsNode(s,true)))return;if(key==='hilite'){s.style.removeProperty('background-color');s.style.removeProperty('background')}else s.style.removeProperty('color');if(!s.getAttribute('style'))unwrap(s)})}}
function chSize(v){
 const s=chSel();if(!s||s.isCollapsed)return;
 if(!v){CH.ed.querySelectorAll('span[style*="font-size"]').forEach(sp=>{if(s.containsNode(sp,true)){sp.style.removeProperty('font-size');if(!sp.getAttribute('style'))unwrap(sp)}});return}
 ex('fontSize','7');CH.ed.querySelectorAll('font[size="7"]').forEach(f=>{f.dataset.fs=v});chFix(CH.ed)}
function chBlockFmt(t){
 const q=chUp('blockquote');
 if(t==='p'){if(q)unwrap(q);const pre=chUp('pre');if(pre){const p=document.createElement('p');p.textContent=pre.textContent;pre.replaceWith(p)}ex('formatBlock','p');return}
 if(t==='blockquote'){if(q){q.removeAttribute('data-co');q.className='';return}ex('formatBlock','blockquote');return}
 ex('formatBlock',t)}
function chCallout(ty){
 let q=chUp('blockquote');if(!q){ex('formatBlock','blockquote');q=chUp('blockquote')}if(!q)return;
 if(ty==='quote'&&false)return;q.dataset.co=ty;q.className='co co-'+ty}
function chTable(r,c){
 const h='<table><thead><tr>'+'<th><br></th>'.repeat(c)+'</tr></thead><tbody>'+('<tr>'+'<td><br></td>'.repeat(c)+'</tr>').repeat(r-1)+'</tbody></table><p><br></p>';
 CH.ed.querySelectorAll('table').forEach(t=>t.setAttribute('data-old','1'));chInsert(h);
 const nt=CH.ed.querySelector('table:not([data-old])');CH.ed.querySelectorAll('table').forEach(t=>t.removeAttribute('data-old'));
 const th=nt&&nt.querySelector('th');if(th){const rg=document.createRange();rg.setStart(th,0);rg.collapse(true);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg)}}
function chTblOp(op){
 const cell=chUp('td,th');if(!cell)return;const row=cell.parentElement,tb=cell.closest('table'),ci=[...row.cells].indexOf(cell);
 if(op==='tbld'){tb.remove();return}
 if(op==='rowa'){const n=document.createElement('tr');[...row.cells].forEach(()=>{const d=document.createElement('td');d.innerHTML='<br>';n.appendChild(d)});(row.parentElement.tagName==='THEAD'?(tb.tBodies[0]||tb.appendChild(document.createElement('tbody'))):row.parentElement).insertBefore(n,row.parentElement.tagName==='THEAD'?(tb.tBodies[0].firstChild):row.nextSibling)}
 else if(op==='rowd'){if(tb.rows.length<=1)tb.remove();else row.remove()}
 else if(op==='cola'){[...tb.rows].forEach(r=>{const d=document.createElement(r.parentElement.tagName==='THEAD'?'th':'td');d.innerHTML='<br>';r.insertBefore(d,r.cells[ci+1]||null)})}
 else if(op==='cold'){if(row.cells.length<=1)tb.remove();else[...tb.rows].forEach(r=>r.cells[ci]&&r.cells[ci].remove())}
 chQueue()}
function chSelText(){const s=chSel();return s?s.toString():''}
function chLinkDlg(){
 chKeepRange();const a=chUp('a:not(.wl)'),sel=chSelText();
 mdl(`<h2>${a?'Edit link':'Link to a web page'}</h2><p>Paste a web address. Links to other entries are made with the [[ ]] button instead.</p><label class="fld"><span>Web address</span><input id="lkurl" placeholder="https://" value="${esc(a?a.getAttribute('href'):'')}"></label>${sel?'':`<label class="fld" style="margin-top:10px"><span>Text to show</span><input id="lktx" placeholder="What readers click"></label>`}<div class="row" style="margin-top:14px"><button class="btn pri" data-lkok>Apply</button>${a?'<button class="btn danger" data-lkrm>Remove link</button>':''}<button class="btn" data-mclose>Cancel</button></div>`,
  ev=>{const ok=ev.target.closest('[data-lkok]'),rm=ev.target.closest('[data-lkrm]');
   if(ok){let u=$('#lkurl').value.trim();if(!u)return;if(!/^(https?:\/\/|mailto:|#)/i.test(u))u='https://'+u;const tx=$('#lktx')?$('#lktx').value.trim():'';mclose();chRestore();
    if(sel||a){if(a&&!sel){const r=document.createRange();r.selectNodeContents(a);const s=getSelection();s.removeAllRanges();s.addRange(r)}ex('createLink',u)}else chInsert(`<a href="${esc(u)}">${esc(tx||u)}</a>​`);
    CH.ed.querySelectorAll('a[href]:not(.wl)').forEach(x=>{x.target='_blank';x.rel='noopener noreferrer'});chQueue()}
   else if(rm){mclose();chRestore();const r=document.createRange();r.selectNodeContents(a);const s=getSelection();s.removeAllRanges();s.addRange(r);ex('unlink');chQueue()}});
 setTimeout(()=>{const i=$('#lkurl');i&&i.focus()},40)}
function chWikiHtml(name,alias){const x=byName(name),c=x?T[x.type].c:'';return `<span class="wl${x?'':' ghost'}" contenteditable="false" data-wl="${esc(name)}"${c?` style="--c:${c}"`:''}>${esc(alias||name)}</span>​`}
function chWikiDlg(){
 chKeepRange();const sel=chSelText().trim();
 const list=q=>{q=q.toLowerCase();const es=live().filter(x=>x.id!==(CH.e&&CH.e.id)&&x.name).map(x=>[x,q?fz(q,x.name):1]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]||a[0].name.localeCompare(b[0].name)).slice(0,60).map(a=>a[0]);
  return es.map(x=>`<div class="pi" data-wp="${x.id}"><i class="dot" style="background:${T[x.type].c}"></i><span>${esc(x.name)}</span><small>${esc(T[x.type].l)}</small></div>`).join('')+(q.trim()?`<div class="pi" data-wn="${esc(q.trim())}"><i class="dot" style="background:var(--mut)"></i><span>Link “${esc(q.trim())}” (not written yet)</span></div>`:'')};
 mdl(`<h2>Link to another entry</h2><p>${sel?`The selected text “${esc(sel)}” will link to the entry you choose.`:'Pick an entry. It becomes a clickable link.'}</p><input id="wsq" class="pq" placeholder="Search your entries…" autocomplete="off"><div class="plist" id="wsl" style="max-height:300px;overflow:auto;margin:8px 0">${list('')}</div><div class="row"><button class="btn" data-mclose>Cancel</button></div>`,
  ev=>{const p=ev.target.closest('[data-wp]'),n=ev.target.closest('[data-wn]');
   if(p){const x=get(p.dataset.wp);mclose();chRestore();chInsert(chWikiHtml(x.name,sel&&sel!==x.name?sel:''));chFix(CH.ed);chQueue()}
   else if(n){mclose();chRestore();chInsert(chWikiHtml(n.dataset.wn,sel));chFix(CH.ed);chQueue()}},
  ev=>{if(ev.target.id==='wsq')$('#wsl').innerHTML=list(ev.target.value)});
 setTimeout(()=>{const i=$('#wsq');if(i){i.focus();i.onkeydown=ev=>{if(ev.key==='Enter'){const f=$('#wsl [data-wp],#wsl [data-wn]');f&&f.click()}}}},40)}
async function chAddImg(file){
 if(!file||!file.type.startsWith('image/'))return null;const id='img'+uid();try{await IDB.put(id,await shrink(file))}catch(x){return null}return id}
function chImgDlg(){
 chKeepRange();
 mdl(`<h2>Insert an image</h2><p>Choose a picture from your computer, or paste a web address. You can also drop or paste images straight into the page.</p><div class="row"><button class="btn pri" id="cipick">Choose from computer…</button><input type="file" id="cifile" accept="image/*" multiple hidden></div><label class="fld" style="margin-top:12px"><span>Or a web address</span><input id="ciurl" placeholder="https://"></label><label class="fld" style="margin-top:10px"><span>Description (for screen readers)</span><input id="cialt" placeholder="A short description"></label><div class="row" style="margin-top:14px"><button class="btn pri" data-ciok>Insert from address</button><button class="btn" data-mclose>Cancel</button></div>`,
  ev=>{if(ev.target.closest('#cipick'))$('#cifile').click();
   else if(ev.target.closest('[data-ciok]')){const u=$('#ciurl').value.trim();if(!/^https?:\/\//i.test(u))return;const al=$('#cialt').value.replace(/[\[\]|]/g,'');mclose();chRestore();chInsert(`<img data-img="${esc(u)}" src="${esc(u)}" alt="${esc(al)}">`);chQueue()}},
  ev=>{});
 setTimeout(()=>{const f=$('#cifile');if(f)f.onchange=async()=>{const al=$('#cialt').value.replace(/[\[\]|]/g,'');const fs=[...f.files];mclose();chRestore();await chPlaceImgs(fs,al)}},40)}
async function chPlaceImgs(files,alt){for(const f of files){const id=await chAddImg(f);if(!id)continue;chInsert(`<img data-img="${id}" alt="${esc(alt||'')}"><p><br></p>`);hydrate(CH.ed)}chQueue()}
/* ----- command dispatcher ----- */
function chCmd(c,btn){
 const ed=CH.ed;if(!ed)return;if(!chIn()){ed.focus();if(CH.range){chRestore()}}
 const simple={bold:()=>ex('bold'),italic:()=>ex('italic'),underline:()=>ex('underline'),strike:()=>ex('strikeThrough'),sub:()=>ex('subscript'),sup:()=>ex('superscript'),undo:()=>ex('undo'),redo:()=>ex('redo'),ul:()=>{ex('insertUnorderedList')},ol:()=>ex('insertOrderedList'),outdent:()=>ex('outdent'),indent:()=>ex('indent'),left:()=>ex('justifyLeft'),center:()=>ex('justifyCenter'),right:()=>ex('justifyRight'),just:()=>ex('justifyFull'),
  hr:()=>chInsert('<hr><p><br></p>'),quote:()=>chBlockFmt('blockquote'),
  task:()=>{if(chUp('ul.task')){ex('insertUnorderedList');return}if(!chUp('ul'))ex('insertUnorderedList');const u=chUp('ul');if(u){u.classList.add('task');}chFix(ed)},
  clear:()=>{ex('removeFormat');ed.querySelectorAll('span[style]').forEach(s=>{const sel=chSel();if(sel&&sel.containsNode(s,true))unwrap(s)});const q=chUp('blockquote');if(q&&q.dataset.co){q.removeAttribute('data-co');q.className=''}},
  code:()=>{const x=chUp('code');if(x){unwrap(x);return}const t=chSelText();if(t)chInsert(`<code>${esc(t)}</code>​`)},
  link:()=>chLinkDlg(),wiki:()=>chWikiDlg(),img:()=>chImgDlg(),
  rowa:()=>chTblOp('rowa'),cola:()=>chTblOp('cola'),rowd:()=>chTblOp('rowd'),cold:()=>chTblOp('cold'),tbld:()=>chTblOp('tbld'),
  focus:()=>chFocus(btn),
  src:()=>chSource()};
 if(simple[c]){simple[c]();chFix(ed);chQueue();chUpdateState();return}
 if(c==='block')popOpen(btn,BLK.map(([t,l])=>`<div class="pop-i b-${t}" data-v="${t}">${l}</div>`).join(''),(v)=>{popClose();chRestore();chBlockFmt(v);chFix(ed);chQueue();chUpdateState()});
 else if(c==='size')popOpen(btn,SIZES.map(([v,l])=>`<div class="pop-i" data-v="${v}" style="${v?'font-size:'+v:''}">${l}</div>`).join(''),v=>{popClose();chRestore();chSize(v);chQueue()});
 else if(c==='color')popOpen(btn,`<div class="swg">${COLS.map(c=>`<button type="button" class="csw" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><div class="pop-i" data-v="">Default colour</div>`,v=>{popClose();chRestore();chColor(v,'color');chQueue()});
 else if(c==='hilite')popOpen(btn,`<div class="swg">${HLS.map(c=>`<button type="button" class="csw" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><div class="pop-i" data-v="">No highlight</div>`,v=>{popClose();chRestore();chColor(v,'hilite');chQueue()});
 else if(c==='callout')popOpen(btn,COS.map(([t,l])=>`<div class="pop-i co-i co-${t}" data-v="${t}"><i></i>${l}</div>`).join(''),v=>{popClose();chRestore();chCallout(v);chQueue();chUpdateState()});
 else if(c==='table'){let g='';for(let r=1;r<=6;r++)for(let k=1;k<=8;k++)g+=`<i data-r="${r}" data-k="${k}"></i>`;
  const p=popOpen(btn,`<div class="tgrid">${g}</div><div class="tlab">Choose a size</div>`,()=>{});
  p.addEventListener('mouseover',ev=>{const i=ev.target.closest('[data-r]');if(!i)return;const r=+i.dataset.r,k=+i.dataset.k;p.querySelectorAll('[data-r]').forEach(x=>x.classList.toggle('on',+x.dataset.r<=r&&+x.dataset.k<=k));p.querySelector('.tlab').textContent=`${k} columns × ${r} rows`});
  p.addEventListener('click',ev=>{const i=ev.target.closest('[data-r]');if(!i)return;popClose();chRestore();chTable(+i.dataset.r,+i.dataset.k);chFix(ed);chQueue()})}
}
function chFocus(btn){
 const ce=CH.ce;CH.focus=!CH.focus;
 if(CH.focus){CH.ph=document.createComment('ce');ce.before(CH.ph);document.body.appendChild(ce)}else if(CH.ph&&CH.ph.parentNode){CH.ph.replaceWith(ce)}
 ce.classList.toggle('focus',CH.focus);document.body.classList.toggle('chfocus',CH.focus);const b=ce.querySelector('[data-c="focus"]');b&&b.classList.toggle('on',CH.focus);CH.ed.focus()}
function chSource(){
 const ed=CH.ed,ta=CH.ce.querySelector('.ces'),bt=CH.ce.querySelector('[data-c="src"]');
 if(ta.hidden){chFlush();ta.value=CH.e.story||'';ed.hidden=true;ta.hidden=false;ta.style.height=Math.max(300,ta.scrollHeight)+'px';bt.classList.add('on');CH.ce.classList.add('srcmode');ta.focus();
  if(!ta._b){ta._b=1;ta.addEventListener('input',()=>{const e=CH.e;snap(e);if(ta.value)e.story=ta.value;else delete e.story;save();chFoot();ta.style.height='auto';ta.style.height=Math.max(300,ta.scrollHeight)+'px'})}}
 else{const e=CH.e;ta.hidden=true;ed.hidden=false;ed.innerHTML=MD.toHtml(e.story,chOpts('edit'));hydrate(ed);chFix(ed);bt.classList.remove('on');CH.ce.classList.remove('srcmode');ed.focus()}
}
/* ----- editor events (delegated, bound once) ----- */
function chBlockText(){const b=chBlock();return b?b.textContent.replace(/[​ ]/g,m=>m===' '?' ':''):''}
function chEatBlock(){const b=chBlock();if(!b)return;b.innerHTML='<br>';const r=document.createRange();r.setStart(b,0);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function chBlockShortcut(){
 const b=chBlock();if(!b||b.tagName==='PRE'||chUp('pre'))return false;const t=chBlockText();let m;
 if((m=/^(#{1,4}) $/.exec(t))){const h=document.createElement('h'+m[1].length);h.innerHTML='<br>';b.replaceWith(h);const r=document.createRange();r.setStart(h,0);r.collapse(true);const sl=getSelection();sl.removeAllRanges();sl.addRange(r);return true}
 if(/^[-*+] $/.test(t)&&!chUp('li')){chEatBlock();ex('insertUnorderedList');return true}
 if(/^\d+[.)] $/.test(t)&&!chUp('li')){chEatBlock();ex('insertOrderedList');return true}
 if(/^> $/.test(t)){chEatBlock();ex('formatBlock','blockquote');return true}
 if((m=/^\[( |x|X)?\] $/.exec(t))&&!chUp('li')){chEatBlock();ex('insertUnorderedList');const u=chUp('ul');if(u){u.classList.add('task');chFix(CH.ed);if(m[1]&&m[1]!==' '){const c=u.querySelector('input');c&&(c.checked=true)}}return true}
 return false}
const INL=[[/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*$/,'strong',0],[/(^|[^*])\*([^*\s](?:[^*]*[^*\s])?)\*$/,'em',1],[/(^|[^\w])_([^_\s](?:[^_]*[^_\s])?)_$/,'em',1],[/~~([^~\s](?:[^~]*[^~\s])?)~~$/,'s',0],[/==([^=\s](?:[^=]*[^=\s])?)==$/,'mark',0],[/`([^`\s](?:[^`]*[^`\s])?)`$/,'code',0]];
function chInlineShortcut(ch){
 if(!/[*_~=`]/.test(ch))return;
 const s=chSel();if(!s||!s.isCollapsed||s.anchorNode.nodeType!==3||chUp('pre,code'))return;
 const n=s.anchorNode,off=s.anchorOffset,before=n.nodeValue.slice(0,off);
 for(const[re,tag,lead]of INL){const m=re.exec(before);if(!m)continue;
  const inner=lead?m[2]:m[1],start=off-(m[0].length-(lead?m[1].length:0));
  const r=document.createRange();r.setStart(n,start);r.setEnd(n,off);s.removeAllRanges();s.addRange(r);
  chInsert(`<${tag}>${esc(inner)}</${tag}>\u200b`);
  {const s2=chSel();let n2=s2&&s2.anchorNode;const el=n2&&(n2.nodeType===3?n2.parentNode:n2).closest(tag);if(el){let z=el.nextSibling;if(!z||z.nodeType!==3){z=document.createTextNode('\u200b');el.after(z)}const r2=document.createRange();r2.setStart(z,z.nodeValue.length);r2.collapse(true);s2.removeAllRanges();s2.addRange(r2)}}
  return true}
}
/* [[ autocomplete */
function cacHide(){CH.ac.on=false;const p=$('#cac');p&&p.classList.remove('on')}
function cacRender(){
 const p=$('#cac'),a=CH.ac;if(!a.items.length){cacHide();return}
 p.innerHTML=a.items.map((it,i)=>`<div class="pi ${i===a.i?'on':''}" data-ci="${i}">${it.x?`<i class="dot" style="background:${T[it.x.type].c}"></i><span>${esc(it.x.name)}</span><small>${esc(T[it.x.type].l)}</small>`:`<i class="dot" style="background:var(--mut)"></i><span>Link “${esc(it.n)}” (not written yet)</span>`}</div>`).join('');
 const s=chSel();let rc=s&&s.rangeCount?s.getRangeAt(0).getClientRects()[0]:null;if(!rc){const b=chBlock()||CH.ed;rc=b.getBoundingClientRect()}
 p.classList.add('on');p.style.left=Math.max(8,Math.min(rc.left,innerWidth-p.offsetWidth-8))+'px';p.style.top=Math.min(rc.bottom+6,innerHeight-p.offsetHeight-8)+'px'}
function cacCheck(){
 const s=chSel();if(!s||!s.isCollapsed||s.anchorNode.nodeType!==3||!CH.ed.contains(s.anchorNode)){cacHide();return}
 const before=s.anchorNode.nodeValue.slice(0,s.anchorOffset),m=/\[\[([^\]\n|]{0,60})$/.exec(before);if(!m){cacHide();return}
 const q=m[1].trim().toLowerCase(),a=CH.ac;a.on=true;a.node=s.anchorNode;a.end=s.anchorOffset;a.start=s.anchorOffset-m[0].length;a.q=m[1];a.i=0;
 const es=live().filter(x=>x.id!==(CH.e&&CH.e.id)&&x.name).map(x=>[x,q?fz(q,x.name):1]).filter(z=>z[1]>0).sort((p,r)=>r[1]-p[1]||p[0].name.localeCompare(r[0].name)).slice(0,7).map(z=>({x:z[0]}));
 if(q&&!es.some(i=>i.x.name.toLowerCase()===q))es.push({n:m[1].trim()});a.items=es;cacRender()}
function cacPick(i){
 const a=CH.ac,it=a.items[i];if(!it)return;const n=a.node;
 const r=document.createRange();r.setStart(n,a.start);r.setEnd(n,Math.min(a.end,n.nodeValue.length));const s=getSelection();s.removeAllRanges();s.addRange(r);
 cacHide();chInsert(chWikiHtml(it.x?it.x.name:it.n,''));chFix(CH.ed);chQueue()}
/* bind once */
(function(){
 const root=document.body;
 const inEd=ev=>ev.target.closest&&ev.target.closest('.cee');
 root.addEventListener('mousedown',ev=>{if(ev.target.closest('.cet .cb'))ev.preventDefault()});
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('.cet .cb');
  if(b){chCmd(b.dataset.c,b);return}
  if(ev.target.closest('#cac')){const i=ev.target.closest('[data-ci]');i&&cacPick(+i.dataset.ci);return}
  const ea=ev.target.closest('.cee a[href]');if(ea){ev.preventDefault();if(ev.ctrlKey||ev.metaKey)window.open(ea.href,'_blank','noopener')}
  const wl=ev.target.closest('.cee .wl');
  if(wl&&(ev.ctrlKey||ev.metaKey)){const x=byName(wl.dataset.wl);x&&go(x.id)}
 });
 root.addEventListener('mousedown',ev=>{if(ev.target.closest('#cac'))ev.preventDefault()});
 root.addEventListener('input',ev=>{
  if(!inEd(ev)||!CH.ed)return;const ed=CH.ed;
  if(ev.inputType==='insertText'&&ev.data){
   if(ev.data===' '||ev.data===' '){chBlockShortcut()}
   else chInlineShortcut(ev.data);
  }
  chFix(ed);chQueue();cacCheck();chUpdateState()});
 root.addEventListener('change',ev=>{if(inEd(ev)&&ev.target.type==='checkbox'){chQueue()}});
 root.addEventListener('keydown',ev=>{
  if(!inEd(ev)||!CH.ed)return;
  const a=CH.ac;
  if(a.on){if(ev.key==='ArrowDown'){ev.preventDefault();a.i=(a.i+1)%a.items.length;cacRender();return}
   if(ev.key==='ArrowUp'){ev.preventDefault();a.i=(a.i-1+a.items.length)%a.items.length;cacRender();return}
   if(ev.key==='Enter'||ev.key==='Tab'){ev.preventDefault();ev.stopPropagation();cacPick(a.i);return}
   if(ev.key==='Escape'){ev.stopPropagation();cacHide();return}}
  const mod=ev.ctrlKey||ev.metaKey;
  if(mod&&!ev.shiftKey&&!ev.altKey&&(ev.key==='l'||ev.key==='L')){ev.preventDefault();chLinkDlg();return}
  if(mod&&ev.shiftKey&&(ev.key==='X'||ev.key==='x')){ev.preventDefault();ex('strikeThrough');chQueue();return}
  if(ev.key==='Enter'&&!ev.shiftKey){
   const t=chBlockText().trim();
   if(/^(-{3,}|\*{3,}|_{3,})$/.test(t)&&!chUp('li,pre')){ev.preventDefault();chEatBlock();chInsert('<hr><p><br></p>');chQueue();return}
   if(t==='```'&&!chUp('pre')){ev.preventDefault();chEatBlock();ex('formatBlock','pre');chQueue();return}
   {const b1=chBlock();if(b1&&b1.tagName==='BLOCKQUOTE'&&!b1.classList.contains('co')&&!b1.querySelector('p,div,li')&&!b1.textContent.replace(/[\u200b\s]/g,'')){ev.preventDefault();const p=document.createElement('p');p.innerHTML='<br>';b1.replaceWith(p);const r=document.createRange();r.setStart(p,0);r.collapse(true);const s0=getSelection();s0.removeAllRanges();s0.addRange(r);chFix(CH.ed);chQueue();return}}
   {const bq=chUp('blockquote'),b0=chBlock();if(bq&&b0&&b0.parentNode===bq&&!b0.textContent.replace(/[\u200b\s]/g,'')&&b0===bq.lastElementChild&&bq.children.length>0){ev.preventDefault();const p=document.createElement('p');p.innerHTML='<br>';if(bq.children.length>1){b0.remove();bq.after(p)}else bq.replaceWith(p);const r=document.createRange();r.setStart(p,0);r.collapse(true);const s0=getSelection();s0.removeAllRanges();s0.addRange(r);chFix(CH.ed);chQueue();return}}
   {const li=chUp('li'),ul=li&&li.parentNode;if(li&&ul&&ul.classList&&ul.classList.contains('task')&&!li.textContent.replace(/[\u200b\s]/g,'')&&li===ul.lastElementChild&&!li.querySelector('ul,ol,img')){ev.preventDefault();const p=document.createElement('p');p.innerHTML='<br>';if(ul.children.length>1){li.remove();ul.after(p)}else ul.replaceWith(p);const r=document.createRange();r.setStart(p,0);r.collapse(true);const s0=getSelection();s0.removeAllRanges();s0.addRange(r);chFix(CH.ed);chQueue();return}}
   const li=chUp('li');if(li&&!li.textContent.replace(/​/g,'').trim()&&!li.querySelector('img,ul,ol')){/* native: empty item exits list */}
  }
  if(ev.key==='Tab'){
   const cell=chUp('td,th');
   if(cell){ev.preventDefault();const cs=[...cell.closest('table').querySelectorAll('th,td')],i=cs.indexOf(cell)+(ev.shiftKey?-1:1);
    if(i>=cs.length){chTblOp('rowa');const c2=[...cell.closest('table').querySelectorAll('th,td')][i];c2&&selCell(c2)}else if(i>=0)selCell(cs[i]);return}
   if(chUp('li')){ev.preventDefault();ex(ev.shiftKey?'outdent':'indent');chFix(CH.ed);chQueue();return}
  }
  if(ev.key==='Escape'&&CH.focus&&!a.on){chFocus()}
 },true);
 const selCell=c=>{const r=document.createRange();r.selectNodeContents(c);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)};
 document.addEventListener('selectionchange',()=>{if(CH.ed&&CH.ed.isConnected)chUpdateState()});
 root.addEventListener('focusout',ev=>{if(inEd(ev)){chKeepRange();setTimeout(()=>{if(!document.activeElement||!document.activeElement.closest('.ce,.cpop,#cac,#mdl'))chFlush()},0)}});
 root.addEventListener('paste',async ev=>{
  if(!inEd(ev)||!CH.ed)return;const cd=ev.clipboardData;if(!cd)return;
  const files=[...cd.files].filter(f=>f.type.startsWith('image/'));
  if(files.length){ev.preventDefault();await chPlaceImgs(files,'');return}
  const html=cd.getData('text/html'),txt=cd.getData('text/plain');
  ev.preventDefault();
  if(html&&!/^\s*<meta[^>]*>\s*$/i.test(html)){const d=new DOMParser().parseFromString(html,'text/html');const md=MD.toMd(d.body);chInsert(MD.toHtml(md,chOpts('edit')))}
  else if(txt){if(!/[\n]|[#*_`>\[\]|~=-]/.test(txt)||(txt.indexOf('\n')<0&&!/^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```)/.test(txt)&&!/(\*\*|__|\[\[|\]\(|~~|==|`)/.test(txt)))ex('insertText',txt);else chInsert(MD.toHtml(txt,chOpts('edit')))}
  chFix(CH.ed);hydrate(CH.ed);chQueue()});
 root.addEventListener('drop',async ev=>{if(!inEd(ev)||!CH.ed)return;const fs=[...(ev.dataTransfer&&ev.dataTransfer.files||[])].filter(f=>f.type.startsWith('image/'));if(fs.length){ev.preventDefault();ev.stopPropagation();await chPlaceImgs(fs,'')}},true);
 root.addEventListener('dragover',ev=>{if(inEd(ev)&&[...(ev.dataTransfer.types||[])].includes('Files'))ev.preventDefault()},true);
 /* image resize popover */
 root.addEventListener('click',ev=>{const im=ev.target.closest('.cee img');if(im&&CH.ed){const r=document.createRange();r.selectNode(im);const s=getSelection();s.removeAllRanges();s.addRange(r);
  const p=popOpen(im,['25','50','75','100'].map(v=>`<div class="pop-i" data-v="${v}">${v}% width</div>`).join('')+`<div class="pop-i" data-v="del">Remove image</div>`,v=>{popClose();if(v==='del')im.remove();else{const w=Math.round((CH.ed.clientWidth-4)*(+v)/100);im.style.width=w+'px';im.dataset.w=w}chQueue()})}});
 /* read mode: checkboxes, edit button, invites */
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-chron-edit]');
  if(b){const e=get(S.sel);if(!e)return;const sec=b.closest('section')||b.closest('.fld');if(!sec)return;
   if(sec.id==='s-chron'){sec.className='chron editing';sec.innerHTML=`<h2>Chronicle<span class="gmpw">${gmb(e,'story')}</span><button type="button" class="chbtn" data-chron-done>Done</button></h2><div class="cehost"></div>`;mountChron(sec.querySelector('.cehost'),e,{focus:true})}
   return}
  if(ev.target.closest('[data-chron-done]')){chFlush();renderSheet();renderSide();return}
 });
 root.addEventListener('change',ev=>{const c=ev.target;if(c.matches&&c.matches('.md input[type=checkbox][data-task]')&&!c.closest('.cee')){const e=S.view==='loom'?loomOf():get(S.sel);if(e&&e.story&&!S.player){snap(e);e.story=MD.toggleTask(e.story,+c.dataset.task);save()}else c.checked=!c.checked}});
})();
