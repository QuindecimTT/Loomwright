/* ---------- Codex as a document (outline, folding, reading tools, progress) ---------- */
const RD_MIN=.85,RD_MAX=1.7;
const wkWords=(e,t)=>{let n=0;(t.f||[]).forEach(f=>{if(f[2]==='long'&&e.f[f[0]])n+=chWords(e.f[f[0]])});if(e.story)n+=chWords(e.story);return n};
const wkCount=n=>n>=150?`<p class="wcount">${n.toLocaleString()} words · ${Math.max(1,Math.round(n/220))} min read</p>`:'';
/* small toolbar that sits in the Chronicle heading */
const wkTools=()=>`<span class="rdt" role="group" aria-label="Reading options"><button type="button" data-rd="sm" title="Smaller text" aria-label="Smaller text">A−</button><button type="button" data-rd="lg" title="Larger text" aria-label="Larger text">A+</button><button type="button" data-rd="focus" class="${ST.rdfocus?'on':''}" title="Hide the side panels and read the page full width">Focus page</button><button type="button" data-rd="fold" title="Fold every heading">Fold all</button><button type="button" data-rd="open" title="Open every heading">Open all</button></span>`;
const wkLvl=h=>+h.tagName[1];
/* fold state: headings with .closed hide everything under them until the next heading of the same or higher level */
function wkFoldApply(md){
 let hide=null;
 for(const c of md.children){const m=/^H([1-6])$/.exec(c.tagName);
  if(m){const l=+m[1];if(hide!=null&&l<=hide)hide=null;c.hidden=hide!=null;if(!c.hidden&&c.classList.contains('closed')&&hide==null)hide=l}
  else c.hidden=hide!=null}
 md.querySelectorAll('.fold').forEach(b=>b.setAttribute('aria-expanded',b.parentNode.classList.contains('closed')?'false':'true'))}
function wkAfter(el,px,toc,side){
 const md=el.querySelector('.chron .md'),hs=md?[...md.querySelectorAll(':scope > h1,:scope > h2,:scope > h3,:scope > h4')]:[];
 const lab=hs.map(h=>h.textContent.trim());
 hs.forEach((h,i)=>{h.id=px+'h'+i;h.insertAdjacentHTML('afterbegin','<button type="button" class="fold" aria-expanded="true" aria-label="Fold or unfold this part" title="Fold or unfold"></button>')});
 const row=(id,l,cls)=>`<button class="tj${cls?' '+cls:''}" data-jump="${id}">${esc(l)}</button>`;
 const box=el.querySelector('[data-tocl]');
 if(box)box.innerHTML=toc.map(([id,l])=>row(id,l)+(id===px+'chron'?hs.map((h,i)=>lab[i]?row(px+'h'+i,lab[i],'sub l'+wkLvl(h)):'').join(''):'')).join('');
 if(hs.length>=3){const ch=el.querySelector('section.chron');if(ch&&!ch.querySelector('.inlc'))ch.querySelector('.md').insertAdjacentHTML('beforebegin',`<nav class="inlc" aria-label="Contents"><b>Contents</b>${hs.map((h,i)=>lab[i]?row(px+'h'+i,lab[i],'l'+wkLvl(h)):'').join('')}</nav>`)}
 if(!side)wkSpy()}
let wkRaf=0;
function wkSpy(){
 const sh=$('#sheet');if(!sh)return;
 const bar=sh.querySelector('.rbar i');
 if(bar){const m=sh.scrollHeight-sh.clientHeight;bar.style.transform=`scaleX(${m>0?Math.min(1,sh.scrollTop/m):0})`;bar.parentNode.classList.toggle('on',m>sh.clientHeight*1.5)}
 const up=$('#totop');if(up)up.classList.toggle('on',S.view==='codex'&&sh.scrollTop>900);
 const hs=[...sh.querySelectorAll('.chron .md [id^="s-h"]')].filter(h=>!h.hidden);if(!hs.length)return;
 const top=sh.getBoundingClientRect().top+140;let cur=null;for(const h of hs){if(h.getBoundingClientRect().top<=top)cur=h;else break}
 sh.querySelectorAll('[data-tocl] .tj').forEach(b=>b.classList.toggle('on',!!cur&&b.dataset.jump===cur.id))}
function wkRead(b){
 const k=b.dataset.rd,wk=b.closest('.wk');if(!wk)return;
 if(k==='sm'||k==='lg'){ST.rk=Math.max(RD_MIN,Math.min(RD_MAX,Math.round(((ST.rk||1)+(k==='lg'?.1:-.1))*100)/100));saveST();document.querySelectorAll('.wk').forEach(x=>x.style.setProperty('--rk',ST.rk))}
 else if(k==='focus'){ST.rdfocus=!ST.rdfocus;saveST();document.querySelectorAll('.wk').forEach(x=>x.classList.toggle('focus',!!ST.rdfocus));document.querySelectorAll('[data-rd="focus"]').forEach(x=>x.classList.toggle('on',!!ST.rdfocus))}
 else{const md=wk.querySelector('.chron .md');if(!md)return;md.querySelectorAll('h1,h2,h3,h4').forEach(h=>h.classList.toggle('closed',k==='fold'));wkFoldApply(md)}
 wkSpy()}
document.addEventListener('click',ev=>{
 const f=ev.target.closest&&ev.target.closest('.chron .md .fold');
 if(f){const h=f.parentNode,md=h.parentNode;h.classList.toggle('closed');wkFoldApply(md);ev.preventDefault();return}
 const r=ev.target.closest&&ev.target.closest('[data-rd]');if(r){wkRead(r);return}
 if(ev.target.closest&&ev.target.closest('#totop')){const sh=$('#sheet');sh&&sh.scrollTo({top:0,behavior:RM?'auto':'smooth'})}},false);
/* a jump to a heading that is folded away opens everything first */
document.addEventListener('click',ev=>{
 const j=ev.target.closest&&ev.target.closest('[data-jump]');if(!j)return;const t=document.getElementById(j.dataset.jump);
 if(t&&t.hidden){const md=t.closest('.md');if(md){md.querySelectorAll('.closed').forEach(h=>h.classList.remove('closed'));wkFoldApply(md)}}},true);
(function(){const sh=$('#sheet');if(!sh)return;
 sh.addEventListener('scroll',()=>{if(wkRaf)return;wkRaf=requestAnimationFrame(()=>{wkRaf=0;wkSpy()})},{passive:true});
 const b=document.createElement('button');b.id='totop';b.type='button';b.className='totop';b.setAttribute('aria-label','Back to the top of the page');b.textContent='↑';sh.parentNode.appendChild(b)})();
/* ---------- /Codex as a document ---------- */
