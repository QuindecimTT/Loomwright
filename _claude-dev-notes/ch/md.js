/* ---------- Chronicle: Markdown engine ---------- */
const MD=(()=>{
 const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const colorOk=c=>/^#[0-9a-f]{3,8}$/i.test(c)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)$/i.test(c);
 const sizeOk=s=>/^(0?\.8|0?\.85|0?\.9|1\.15|1\.25|1\.4|1\.6|1\.8|2)em$/.test(s);
 const urlOk=u=>{u=String(u).trim();return /^(https?:\/\/|mailto:|#)/i.test(u)?u:''};
 const imgOk=u=>{u=String(u).trim();return /^(https?:\/\/|data:image\/|lwimg:)/i.test(u)?u:''};
 const ALIGN=/^(left|center|right|justify)$/;
 function wl(name,alias,o){return o.wl?o.wl(name,alias):E(alias||name)}
 function imgH(alt,src,o){
  let w='';const m=/^(.*?)\|(\d{2,4})$/.exec(alt);if(m){alt=m[1];w=m[2]}
  src=imgOk(src);if(!src)return E(alt);
  const id=src.startsWith('lwimg:')?src.slice(6):src;
  if(o.img){const u=o.img(id);if(!u)return'';return `<img src="${u}" alt="${E(alt)}"${w?` style="width:${w}px"`:''}>`}
  return `<img data-img="${E(id)}" alt="${E(alt)}"${w?` style="width:${w}px" data-w="${w}"`:''}>`}
 function inl(s,o){
  const st=[],tok=h=>{st.push(h);return '\u0001'+(st.length-1)+'\u0002'};
  s=String(s).replace(/[\u0001\u0002]/g,'');
  s=s.replace(/\\([\\`*_{}\[\]()#+\-.!|<>~=])/g,(m,c)=>tok(E(c)));
  s=s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g,(m,a,c)=>tok('<code>'+E(c.trim())+'</code>'));
  s=s.replace(/<(\/?)(u|sub|sup|mark|small)>/gi,(m,sl,t)=>tok('<'+sl+t.toLowerCase()+'>'));
  s=s.replace(/<br\s*\/?>/gi,()=>tok('<br>'));
  s=s.replace(/<span style="([^"]*)">/gi,(m,css)=>{let out='';css.split(';').forEach(d=>{const i=d.indexOf(':');if(i<0)return;const k=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1).trim();
    if((k==='color'||k==='background'||k==='background-color')&&colorOk(v))out+=`${k==='background-color'?'background':k}:${v};`;else if(k==='font-size'&&sizeOk(v))out+=`font-size:${v};`});return tok(out?`<span style="${out}">`:'<span>')});
  s=s.replace(/<\/span>/gi,()=>tok('</span>'));
  s=s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,(m,a,u)=>tok(imgH(a,u,o)));
  s=s.replace(/\[\[([^\]\n|]{1,80})(?:\|([^\]\n]{1,80}))?\]\]/g,(m,a,b)=>tok(wl(a.trim(),b&&b.trim(),o)));
  s=s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,(m,t,u)=>{const url=urlOk(u);return tok(url?`<a class="ext" href="${E(url)}" target="_blank" rel="noopener noreferrer">${inl(t,o)}</a>`:inl(t,o))});
  s=s.replace(/<(https?:\/\/[^>\s]+)>/g,(m,u)=>tok(`<a class="ext" href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(u)}</a>`));
  s=s.replace(/(^|[\s(])(https?:\/\/[^\s<]*[^\s<.,;:!?)\]])/g,(m,p,u)=>p+tok(`<a class="ext" href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(u)}</a>`));
  s=E(s);
  s=s.replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g,'<strong><em>$1</em></strong>')
   .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g,'<strong>$1</strong>')
   .replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g,'$1<strong>$2</strong>')
   .replace(/\*(?=\S)([^*]*?\S)\*/g,'<em>$1</em>')
   .replace(/(^|[^\w])_(?=\S)([^_]*?\S)_(?!\w)/g,'$1<em>$2</em>')
   .replace(/~~(?=\S)([\s\S]*?\S)~~/g,'<s>$1</s>')
   .replace(/==(?=\S)([\s\S]*?\S)==/g,'<mark>$1</mark>');
  for(let n=0;n<4&&/\u0001/.test(s);n++)s=s.replace(/\u0001(\d+)\u0002/g,(m,i)=>st[+i]);
  return s;
 }
 const isHr=l=>/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(l);
 const LI=/^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
 const sepRow=l=>/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l)&&l.includes('-');
 const cells=l=>{l=l.trim().replace(/^\|/,'').replace(/(?<!\\)\|$/,'');return l.split(/(?<!\\)\|/).map(c=>c.trim())};
 const startsBlock=(l,nx)=>/^\s{0,3}#{1,6}\s/.test(l)||/^\s*(```|~~~)/.test(l)||isHr(l)||/^\s{0,3}>/.test(l)||LI.test(l)||(l.includes('|')&&nx!=null&&sepRow(nx));
 function listH(L,i,o,ctx){
  const items=[];let base=L[i].match(/^\s*/)[0].length;
  while(i<L.length){
   const l=L[i],m=LI.exec(l);
   if(m&&!isHr(l)){if(items.length&&m[1].replace(/\t/g,'    ').length<=items[0].ind&&/\d/.test(m[2])!==items[0].ord)break;items.push({ind:m[1].replace(/\t/g,'    ').length,ord:/\d/.test(m[2]),txt:m[3],cont:[]});i++;continue}
   if(!l.trim()){let j=i+1;while(j<L.length&&!L[j].trim())j++;{const mm=LI.exec(L[j]||'');if(mm&&L[j].match(/^\s*/)[0].length>=base&&!isHr(L[j])&&!(mm[1].length<=items[0].ind&&/\d/.test(mm[2])!==items[0].ord)){i=j;continue}}break}
   if(/^\s+\S/.test(l)&&items.length&&!/^\s*(```|>)/.test(l)){items[items.length-1].cont.push(l.trim());i++;continue}
   break}
  const root={ord:items[0].ord,ind:items[0].ind,items:[]},stack=[root];
  for(const it of items){
   while(stack.length>1&&it.ind<stack[stack.length-1].ind)stack.pop();
   let top=stack[stack.length-1];
   if(it.ind>top.ind&&top.items.length){const nl={ord:it.ord,ind:it.ind,items:[]};top.items[top.items.length-1].kids.push(nl);stack.push(nl);top=nl}
   top.items.push({txt:(it.txt+' '+it.cont.join(' ')).trim(),kids:[]})}
  const rend=(ls,depth)=>{const tag=ls.ord?'ol':'ul',tasks=ls.items.some(x=>/^\[( |x|X)\]\s/.test(x.txt));
   return `<${tag}${tasks?' class="task"':''}>`+ls.items.map(x=>{const t=/^\[( |x|X)\]\s+(.*)$/.exec(x.txt);let body;
    if(t){const n=ctx.task++;body=`<input type="checkbox"${t[1]!==' '?' checked':''} data-task="${n}"${o.edit?' contenteditable="false"':''}> ${inl(t[2],o)}`}else if(/^\[( |x|X)\]$/.test(x.txt)){const n=ctx.task++;body=`<input type="checkbox"${x.txt[1]!==' '?' checked':''} data-task="${n}"${o.edit?' contenteditable="false"':''}>`}else body=inl(x.txt,o);
    return `<li>${body}${x.kids.map(k=>rend(k,depth+1)).join('')}</li>`}).join('')+`</${tag}>`};
  return [rend(root,0),i]}
 function blocks(L,o,ctx){
  const out=[];let i=0;
  while(i<L.length){
   let l=L[i];
   if(!l.trim()){i++;continue}
   let m=/^(\s*)(```+|~~~+)\s*([\w+-]*)\s*$/.exec(l);
   if(m){const fence=m[2],buf=[];i++;while(i<L.length&&!L[i].trim().startsWith(fence)){buf.push(L[i]);i++}i++;out.push(`<pre><code${m[3]?` class="lang-${E(m[3])}"`:''}>${E(buf.join('\n'))}</code></pre>`);continue}
   m=/^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/.exec(l);
   if(m){out.push(`<h${m[1].length}>${inl(m[2],o)}</h${m[1].length}>`);i++;continue}
   m=/^<(p|h[1-6])\s+align="(left|center|right|justify)">([\s\S]*)<\/\1>\s*$/i.exec(l);
   if(m&&ALIGN.test(m[2])){const t=m[1].toLowerCase();out.push(`<${t} style="text-align:${m[2]}">${inl(m[3],o)}</${t}>`);i++;continue}
   if(isHr(l)){out.push('<hr>');i++;continue}
   if(/^\s{0,3}>/.test(l)){
    const buf=[];while(i<L.length&&/^\s{0,3}>/.test(L[i])){buf.push(L[i].replace(/^\s{0,3}>\s?/,''));i++}
    const cm=/^\[!(\w+)\][+-]?\s*(.*)$/.exec(buf[0]||'');
    if(cm){const ty=cm[1].toLowerCase();if(ty==='gm'&&o.player)continue;
     const known=['note','lore','tip','warning','danger','quote','gm','info','example'].includes(ty)?ty:'note';
     out.push(`<blockquote class="co co-${known}" data-co="${known}"${cm[2]?` data-title="${E(cm[2])}"`:''}>${blocks(buf.slice(1),o,ctx)}</blockquote>`)}
    else out.push(`<blockquote>${blocks(buf,o,ctx)}</blockquote>`);
    continue}
   if(LI.test(l)){const [h,ni]=listH(L,i,o,ctx);out.push(h);i=ni;continue}
   if(l.includes('|')&&i+1<L.length&&sepRow(L[i+1])){
    const head=cells(l),al=cells(L[i+1]).map(c=>/^:-+:$/.test(c)?'center':/-:$/.test(c)?'right':/^:-/.test(c)?'left':'');i+=2;const rows=[];
    while(i<L.length&&L[i].trim()&&L[i].includes('|')){rows.push(cells(L[i]));i++}
    const st=k=>al[k]?` style="text-align:${al[k]}"`:'';
    out.push(`<table><thead><tr>${head.map((c,k)=>`<th${st(k)}>${inl(c,o)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${head.map((_,k)=>`<td${st(k)}>${inl(r[k]||'',o)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);continue}
   const buf=[];
   while(i<L.length&&L[i].trim()&&(buf.length===0||!startsBlock(L[i],L[i+1]))){let t=L[i];if(/ {2,}$/.test(t))t=t.replace(/ +$/,'')+'<br>';else if(/\\$/.test(t)&&!/\\\\$/.test(t))t=t.slice(0,-1)+'<br>';buf.push(t);i++}
   out.push(`<p>${inl(buf.join(' ').replace(/<br> /g,'<br>'),o)}</p>`);
  }
  return out.join('');
 }
 function toHtml(md,o){o=o||{};const L=String(md==null?'':md).replace(/\r\n?/g,'\n').split('\n');return blocks(L,o,{task:0})}
 /* ---- DOM -> Markdown ---- */
 const hex=c=>{c=String(c).trim();const m=/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(c);if(m)return '#'+[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join('');return c};
 const escT=(t,prev,next)=>t.replace(/[\\`*\[\]<]/g,'\\$&').replace(/~~/g,'\\~\\~').replace(/==/g,'\\=\\=').replace(/_/g,(m,i)=>{const a=i>0?t[i-1]:prev,b=i<t.length-1?t[i+1]:next;return /\w/.test(a||'')&&/\w/.test(b||'')?'_':'\\_'});
 const wrap=(o,c,s)=>{if(!s.trim())return s;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);return m[1]+o+m[2]+c+m[3]};
 function sty(el){const s=el.style||{};return{b:/^(bold|[6-9]00)$/.test(s.fontWeight||''),i:s.fontStyle==='italic',u:(s.textDecoration||s.textDecorationLine||'').includes('underline'),s:(s.textDecoration||s.textDecorationLine||'').includes('line-through'),c:s.color,bg:s.backgroundColor,fs:s.fontSize}}
 function inlNode(n){
  if(n.nodeType===3){const t=n.nodeValue.replace(/[\u200b\ufeff]/g,'').replace(/\u00a0/g,' ').replace(/\n+/g,' ');return escT(t,n.previousSibling&&n.previousSibling.nodeType===3?n.previousSibling.nodeValue.slice(-1):'',n.nextSibling&&n.nextSibling.nodeType===3?n.nextSibling.nodeValue[0]:'')}
  if(n.nodeType!==1)return'';
  const tag=n.tagName,kids=()=>[...n.childNodes].map(inlNode).join('');
  switch(tag){
   case'BR':return'<br>';
   case'STRONG':case'B':return wrap('**','**',kids());
   case'EM':case'I':return wrap('*','*',kids());
   case'U':return wrap('<u>','</u>',kids());
   case'S':case'STRIKE':case'DEL':return wrap('~~','~~',kids());
   case'MARK':return wrap('==','==',kids());
   case'SUB':case'SUP':case'SMALL':{const t=tag.toLowerCase();return wrap(`<${t}>`,`</${t}>`,kids())}
   case'CODE':{const t=n.textContent;return t?(t.includes('`')?'`` '+t+' ``':'`'+t+'`'):''}
   case'INPUT':return'';
   case'IMG':{const id=n.dataset.img||n.getAttribute('src')||'';if(!id||/^blob:/.test(id))return'';const w=(n.style&&n.style.width||'').replace('px','')||n.dataset.w||'',al=(n.getAttribute('alt')||'').replace(/[\[\]|]/g,'');return `![${al}${/^\d+$/.test(w)?'|'+w:''}](${/^(https?:|data:)/.test(id)?id:'lwimg:'+id})`}
   case'A':{if(n.dataset.wl!==undefined)return wlMd(n);const h=n.getAttribute('href')||'',t=kids();return h&&t.trim()?`[${t.replace(/\]/g,'\\]')}](${h.replace(/\)/g,'%29').replace(/\s/g,'%20')})`:t}
   case'FONT':{const c=n.getAttribute('color');const k=kids();return c?wrap(`<span style="color:${hex(c)}">`,'</span>',k):k}
   case'SPAN':{
    if(n.dataset.wl!==undefined)return wlMd(n);
    const s=sty(n);let k=kids();if(!k.trim())return k;
    if(s.c)k=wrap(`<span style="color:${hex(s.c)}">`,'</span>',k);
    if(s.bg&&!/transparent|rgba\(0, 0, 0, 0\)/.test(s.bg))k=wrap(`<span style="background:${hex(s.bg)}">`,'</span>',k);
    if(s.fs&&sizeOk(s.fs))k=wrap(`<span style="font-size:${s.fs}">`,'</span>',k);
    if(s.s)k=wrap('~~','~~',k);if(s.u)k=wrap('<u>','</u>',k);if(s.i)k=wrap('*','*',k);if(s.b)k=wrap('**','**',k);
    return k}
   default:return kids();
  }
 }
 function wlMd(n){const nm=n.dataset.wl,lb=n.textContent.replace(/[\u200b\ufeff]/g,'').trim();return `[[${nm}${lb&&lb!==nm?'|'+lb:''}]]`}
 const BLOCK=new Set(['P','DIV','H1','H2','H3','H4','H5','H6','UL','OL','LI','BLOCKQUOTE','PRE','HR','TABLE','THEAD','TBODY','TR','TD','TH','FIGURE','SECTION','ARTICLE']);
 const alignOf=el=>{const a=(el.style&&el.style.textAlign)||el.getAttribute&&el.getAttribute('align')||'';return /^(center|right|justify)$/.test(a)?a:''};
 const inlOf=el=>{let s=[...el.childNodes].map(inlNode).join('');for(const[a,b]of [['****',''],['~~~~',''],['====',''],['</u><u>',''],['</sub><sub>',''],['</sup><sup>','']])s=s.split(a).join(b);return s.replace(/(<br>)+$/,'').replace(/^(<br>)+/,'')};
 const startEsc=s=>/^\s*([-*_=])\1{2,}\s*$/.test(s)?s.replace(/^(\s*)(.)/,(m,a,b)=>a+'\\'+b):s.replace(/^(\s*)(#{1,6}\s|[-+]\s|\d+[.)]\s|>)/,(m,a,b)=>a+'\\'+b);
 function listMd(el,depth){
  const ord=el.tagName==='OL',lines=[];let k=0;
  [...el.children].forEach(li=>{if(li.tagName!=='LI')return;k++;
   const pad=' '.repeat(depth*(ord?3:2)),mark=ord?k+'. ':'- ';
   const cb=li.querySelector(':scope > input[type=checkbox]'),task=cb?(cb.checked?'[x] ':'[ ] '):'';
   const sub=[],own=document.createElement('div');
   [...li.childNodes].forEach(c=>{if(c.nodeType===1&&(c.tagName==='UL'||c.tagName==='OL'))sub.push(c);else own.appendChild(c.cloneNode(true))});
   own.querySelectorAll('p,div').forEach(p=>{if(p.nextSibling)p.after(document.createElement('br'))});
   let text=inlOf(own);text=text.replace(/\n/g,' ');if(task)text=text.replace(/^[\s\u00a0]+/,'');
   lines.push(pad+mark+task+text);
   sub.forEach(s=>lines.push(listMd(s,depth+1)))});
  return lines.join('\n')}
 function tableMd(t){
  const rows=[...t.rows];if(!rows.length)return'';
  const cm=r=>[...r.cells].map(c=>{const d=c.cloneNode(true);d.querySelectorAll('p,div').forEach(p=>{if(p.nextSibling)p.after(document.createElement('br'))});return inlOf(d).replace(/\|/g,'\\|').replace(/\n/g,' ')||' '});
  const n=Math.max(...rows.map(r=>r.cells.length)),pad=a=>{while(a.length<n)a.push(' ');return a};
  const head=pad(cm(rows[0])),al=pad([...rows[0].cells].map(c=>{const a=alignOf(c);return a==='center'?':---:':a==='right'?'---:':'---'}).concat([]));
  while(al.length<n)al.push('---');
  return ['| '+head.join(' | ')+' |','| '+al.join(' | ')+' |',...rows.slice(1).map(r=>'| '+pad(cm(r)).join(' | ')+' |')].join('\n')}
 function blocksMd(root){
  const out=[];let inl=[];
  const flush=()=>{if(!inl.length)return;const d=document.createElement('div');inl.forEach(x=>d.appendChild(x.cloneNode(true)));const s=inlOf(d).trim();if(s)out.push(startEsc(s));inl=[]};
  [...root.childNodes].forEach(n=>{
   if(n.nodeType===3||(n.nodeType===1&&!BLOCK.has(n.tagName)))return void inl.push(n);
   flush();const tag=n.tagName;
   if(/^H[1-6]$/.test(tag)){const a=alignOf(n),s=inlOf(n).trim();if(s)out.push(a?`<${tag.toLowerCase()} align="${a}">${s}</${tag.toLowerCase()}>`:'#'.repeat(+tag[1])+' '+s)}
   else if(tag==='P'||tag==='DIV'){
    if([...n.children].some(c=>BLOCK.has(c.tagName)&&c.tagName!=='BR')){const s=blocksMd(n);if(s)out.push(s)}
    else{const s=inlOf(n).trim();if(s){const a=alignOf(n);out.push(a?`<p align="${a}">${s}</p>`:startEsc(s))}}}
   else if(tag==='UL'||tag==='OL')out.push(listMd(n,0));
   else if(tag==='BLOCKQUOTE'){const co=n.dataset.co;let body=blocksMd(n);const head=co?`[!${co}]${n.dataset.title?' '+n.dataset.title:''}`:'';const txt=(head?head+(body?'\n'+body:''):body);out.push(txt.split('\n').map(l=>l?'> '+l:'>').join('\n'))}
   else if(tag==='PRE'){let t='';const walk=x=>{x.childNodes.forEach(c=>{if(c.nodeType===3)t+=c.nodeValue;else if(c.tagName==='BR')t+='\n';else walk(c);if(c.nodeType===1&&c.tagName==='DIV')t+='\n'})};walk(n);t=t.replace(/\u200b/g,'').replace(/\n+$/,'');out.push('```\n'+t+'\n```')}
   else if(tag==='HR')out.push('---');
   else if(tag==='TABLE')out.push(tableMd(n));
   else if(tag==='LI'){out.push(inlOf(n).trim())}
   else{const s=blocksMd(n);if(s)out.push(s)}
  });
  flush();return out.join('\n\n')}
 function toMd(root){return blocksMd(root).replace(/\n{3,}/g,'\n\n').trim()}
 /* ---- helpers ---- */
 const stripGm=md=>{const L=String(md||'').split('\n'),out=[];for(let i=0;i<L.length;){if(/^\s{0,3}>\s*\[!gm\]/i.test(L[i])){while(i<L.length&&/^\s{0,3}>/.test(L[i]))i++;continue}out.push(L[i++])}return out.join('\n')};
 const plain=md=>String(md||'').replace(/```[\s\S]*?```/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/<[^>]+>/g,'').replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm,'').replace(/\[!\w+\][+-]?/g,'').replace(/(\*\*|__|~~|==|\\)/g,'').replace(/[`*]/g,'').replace(/\|/g,' ').replace(/^[-: |]+$/gm,'');
 const imgIds=md=>{const r=[];String(md||'').replace(/!\[[^\]]*\]\(lwimg:([^)\s]+)\)/g,(m,id)=>{r.push(id);return m});return r};
 const toggleTask=(md,n)=>{const L=String(md).split('\n');let k=0,fence=false;for(let i=0;i<L.length;i++){if(/^\s*(```|~~~)/.test(L[i]))fence=!fence;if(fence)continue;const m=/^(\s*(?:[-*+]|\d+[.)])\s+)\[( |x|X)\](\s|$)/.exec(L[i]);if(m){if(k===n){L[i]=L[i].replace(/\[( |x|X)\]/,m[2]===' '?'[x]':'[ ]');break}k++}}return L.join('\n')};
 return{toHtml,toMd,stripGm,plain,imgIds,toggleTask,E,colorOk,sizeOk,hex};
})();
