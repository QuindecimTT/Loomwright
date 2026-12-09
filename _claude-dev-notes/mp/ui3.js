/* ===== Maps, part 5: panels, the new-map dialog, saving pictures, startup ===== */
const mpI=k=>{const i=ICONS[k];return i?`<svg class="mpi" viewBox="0 0 ${i[0]} 512" aria-hidden="true"><path d="${i[1]}"/></svg>`:''};
const mpU=d=>`<svg class="mpu" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const MP_TOOLS=[
 ['hand','Select and move','V',mpU('<path d="M6 3l12 7-5.5 1.8L10.5 18z"/>')],
 ['pin','Pins and icons','P',mpU('<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.4"/>')],
 ['label','Names and labels','L',mpU('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>')],
 ['region','Regions: click beside one to grow its border','R',mpU('<path d="M5 10c0-3.4 4-5.6 8-4.6s6.4 3.4 5.4 7.4-3.4 6.8-8.4 6.2S5 13.6 5 10z" stroke-dasharray="3 2.4"/><path d="M12 9v6M9 12h6"/>')],
 ['terrain','Terrain and biomes: desert, rainforest, ocean…','B',mpU('<path d="M4 20c3 .2 4.4-1 4.4-3 0-1.6 1.2-3 3-3l8.2-9 2 2-8.6 8.4c-1.6 1.6-1.4 3-2.8 4.4C8.6 21 6 21.2 4 20z"/>')],
 ['sculpt','Sculpt land: raise, lower, mountains, lakes','S',mpU('<path d="M2.5 19.5l6.2-11 4 6.4 3-4.4 5.8 9z"/>')],
 ['path','Roads, rivers, walls and routes','W',mpU('<path d="M5 19c0-6 14-3 14-10"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="9" r="1.6"/>')],
 ['erase','Erase pins, labels and paths','E',mpU('<path d="M4.5 15.5l8.6-9.6 6.4 5.6-5.2 6H8z"/><path d="M12 17.5h8"/>')]];
const MP_SCULPT=[['raise','Raise'],['lower','Lower'],['smooth','Smooth'],['flatten','Flatten'],['mountains','Mountains'],['hills','Hills'],['lake','Lake'],['sea','Sea'],['land','Dry land'],['volcano','Volcano']];
const MP_WATERB=[['ocean','Ocean',[18,66,128]],['lake','Lake',[60,160,196]],['land','Dry land',[140,170,90]],['auto','Natural',[120,120,120]]];
const MP_HINTS={hand:'Drag to move the map · scroll to zoom · click a pin to select it, drag it to move it',pin:'Click the map to drop a pin · pick an icon on the left',label:'Click the map to add a name · change the text on the right',region:'Click or drag just outside a region to grow its border · right-click or Alt to shrink · hold Shift to leave neighbours alone',terrain:'Paint a biome onto the land · Ocean and Lake sink the land under the brush',sculpt:'Drag to shape the land · use [ and ] to change the brush size',path:'Click to lay points · double-click or Enter to finish · right-click undoes a point · Esc cancels',erase:'Click a pin, label or path to remove it'};
const mpEnt=id=>{try{return id?get(id):null}catch(e){return null}};
function mpToolbar(){const el=$('#mptools');el.innerHTML=MP_TOOLS.map(t=>`<button type="button" data-tl="${t[0]}" class="${MPS.tool===t[0]?'on':''}" title="${esc(t[1])} (${t[2]})" aria-label="${esc(t[1])}">${t[3]}</button>`).join('');el.style.display=MPS.edit&&MPS.M?'':'none'}
function mpSetTool(t){if(MPS.drawing&&t!=='path')MPS.drawing=null;MPS.tool=t;MPS.hover=null;mpPanels(true);mpDirty()}
function mpPanels(force){
 const has=!!MPS.M,maps=mpMaps(),pl=!!S.player;if(pl)MPS.edit=false;
 const sel=$('#mpsel');sel.innerHTML=maps.map(m=>`<option value="${m.id}"${m.id===MPS.id?' selected':''}>${esc(m.name)}</option>`).join('')||'<option>No maps yet</option>';sel.disabled=!maps.length;
 $('#mpmode').style.display=pl?'none':'';$('#mpmode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.m==='1')===MPS.edit));
 $('#mpback').style.display=MPS.trail&&MPS.trail.length?'':'none';
 ['mpundo','mpredo','mplay','mppng'].forEach(i=>$('#'+i).style.display=has?'':'none');$('#mpundo').style.display=$('#mpredo').style.display=has&&MPS.edit?'':'none';
 $('#mpempty').style.display=has||MPS.busy||maps.length?'none':'flex';$('#mpzoom').style.display=has?'':'none';$('#mpside').style.display=has?'':'none';
 mpToolbar();mpUndoBtns();$('#mpopt').style.display=has&&MPS.edit&&MPS.tool!=='hand'?'':'none';if(has&&MPS.edit)$('#mpopt').innerHTML=mpOptHtml();
 $('#mphint').textContent=has&&MPS.edit?MP_HINTS[MPS.tool]||'':has?'Drag to move · scroll to zoom · click a pin, a name or a region to read about it':'';
 $('#mphint').style.display=has?'':'none';
 if(has)$('#mpside').innerHTML=mpSideHtml();mpLayersSync()}
/* ----- tool options ----- */
function mpBrushHtml(lab){return`<label class="mpf"><span>${lab||'Brush size'}</span><input type="range" min="2" max="60" value="${MPS.br}" data-bs="br"></label>`}
function mpOptHtml(){const M=MPS.M,t=MPS.tool;let h='';
 if(t==='pin'){h=`<h4>Pin icon</h4><div class="mpig">${MP_ICONS.filter(a=>ICONS[a[0]]).map(a=>`<button type="button" data-ic="${a[0]}" class="${MPS.icon===a[0]?'on':''}" title="${esc(a[1])}">${mpI(a[0])}</button>`).join('')}</div>
  <label class="mpf"><span>Size</span><input type="range" min="60" max="180" value="${Math.round(MPS.ps*100)}" data-bs="ps"></label>`}
 else if(t==='label'){h=`<h4>What are you naming?</h4><div class="mpch">${MP_LABELK.map(a=>`<button type="button" data-lt="${a[0]}" class="${MPS.lt===a[0]?'on':''}">${a[1]}</button>`).join('')}</div>
  <label class="mpf"><span>Size</span><input type="range" min="3" max="30" value="${MPS.lsz}" data-bs="lsz"></label>`}
 else if(t==='region'){const rs=M.regions;h=`<h4>Regions</h4><div class="mprl">${rs.map(r=>`<button type="button" data-rg="${r.id}" class="${MPS.reg===r.id?'on':''}"><i style="background:${r.c}"></i>${esc(r.n||'Region')}</button>`).join('')||'<p class="mpmut">No regions yet. Add one, then click the map beside a town to spread its border.</p>'}</div>
  <button type="button" class="mpb wide" data-act="newreg">＋ New region</button>${mpBrushHtml('Brush size (how far the border reaches)')}
  <p class="mpmut">Click just outside the region and a patch of border bridges out to where you clicked. Drag to paint a bigger area.</p>`}
 else if(t==='terrain'){const groups={};MP_BIO.forEach((b,i)=>{if(b)(groups[b[2]]=groups[b[2]]||[]).push([i,b])});
  h=`<h4>Convert the land</h4><div class="mpsw">${MP_WATERB.map(a=>`<button type="button" data-bio="${a[0]}" class="${MPS.bio===a[0]?'on':''}"><i style="background:rgb(${a[2]})"></i>${a[1]}</button>`).join('')}</div>`+
  Object.entries(groups).map(([g,l])=>`<h4>${g}</h4><div class="mpsw">${l.map(([i,b])=>`<button type="button" data-bio="${i}" class="${MPS.bio===i?'on':''}"><i style="background:${b[3]}"></i>${b[1]}</button>`).join('')}</div>`).join('')+mpBrushHtml()}
 else if(t==='sculpt'){h=`<h4>Shape</h4><div class="mpch">${MP_SCULPT.map(a=>`<button type="button" data-sc="${a[0]}" class="${MPS.sc===a[0]?'on':''}">${a[1]}</button>`).join('')}</div>${mpBrushHtml()}<label class="mpf"><span>Strength</span><input type="range" min="10" max="100" value="${Math.round(MPS.str*100)}" data-bs="str"></label>`}
 else if(t==='path'){h=`<h4>Kind of path</h4><div class="mpch">${MP_PATHS.map(a=>`<button type="button" data-pt="${a[0]}" class="${MPS.pt===a[0]?'on':''}">${a[1]}</button>`).join('')}</div>${MPS.pt==='wall'?`<label class="mpck"><input type="checkbox" data-bs="closed"${MPS.closed?' checked':''}> Close the wall into a ring</label>`:''}<button type="button" class="mpb wide" data-act="finpath">Finish this path</button>`}
 else if(t==='erase'){h=`<h4>Eraser</h4><p class="mpmut">Click a pin, a label or a road or river to remove it. To clear land back to its natural look, use Terrain and pick “Natural”. To take land out of a region, use Regions and right-click.</p>`}
 return h}
/* ----- inspector ----- */
function mpSwatches(cur,field){return`<div class="mpcol">${['',...MP_COLS].map(c=>`<button type="button" data-f="${field}" data-v="${c}" class="${(cur||'')===c?'on':''}" style="${c?'background:'+c:''}" title="${c||'Default'}">${c?'':'∅'}</button>`).join('')}</div>`}
function mpLinkHtml(o,kind){const en=mpEnt(o.e),ed=MPS.edit;let h='<h4>Linked entry</h4>';
 if(o.e){h+=en?`<div class="mplk"><i style="background:${T[en.type].c}"></i><div><b>${esc(en.name||'Untitled')}</b><small>${T[en.type].l}</small></div></div><div class="mprow"><button type="button" class="mpb" data-act="openE">Open in Codex</button>${ed?'<button type="button" class="mpb" data-act="unlinkE">Unlink</button>':''}</div>`:`<p class="mpmut">That entry no longer exists.</p>${ed?'<button type="button" class="mpb" data-act="unlinkE">Unlink</button>':''}`}
 else if(ed)h+=`<div class="mprow"><button type="button" class="mpb" data-act="linkE">Link to an entry…</button><button type="button" class="mpb" data-act="newE">Create entry</button></div>`;else h+='<p class="mpmut">Nothing linked.</p>';
 if(kind==='pin'){h+='<h4>Linked map</h4>';const lm=o.m&&mpMaps().find(m=>m.id===o.m);
  if(lm)h+=`<div class="mplk"><i style="background:#4e9be0"></i><div><b>${esc(lm.name)}</b><small>${mpSize(lm.size).n}</small></div></div><div class="mprow"><button type="button" class="mpb" data-act="goM">Open this map</button>${ed?'<button type="button" class="mpb" data-act="unlinkM">Unlink</button>':''}</div>`;
  else if(ed){const others=mpMaps().filter(m=>m.id!==MPS.id);h+=`<div class="mprow">${others.length?`<select data-act="linkM"><option value="">Link to a map…</option>${others.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select>`:''}<button type="button" class="mpb" data-act="newM">Draw a map of this place</button></div>`;}
  else h+='<p class="mpmut">None.</p>'}
 return h}
function mpSideHtml(){const M=MPS.M,ed=MPS.edit,s=MPS.sel,o=mpFindSel();
 if(s&&o){
  if(s.k==='pin')return mpPinSide(o,ed);if(s.k==='label')return mpLabelSide(o,ed);if(s.k==='region')return mpRegionSide(o,ed);if(s.k==='path')return mpPathSide(o,ed)}
 return mpMapSide(M,ed)}
function mpPinSide(p,ed){const ic=MP_ICONS.find(a=>a[0]===p.k);
 if(!ed)return`<div class="mpp"><div class="mph"><span class="mpbadge">${mpI(p.k)}</span><div><h3>${esc(p.n||'Unnamed place')}</h3><small>${esc(ic?ic[1]:'Place')}</small></div></div>${p.note?`<p class="mpnote">${esc(p.note).replace(/\n/g,'<br>')}</p>`:''}${mpLinkHtml(p,'pin')}<button type="button" class="mpb wide" data-act="desel">Back to the map</button></div>`;
 return`<div class="mpp"><div class="mph"><span class="mpbadge">${mpI(p.k)}</span><div><h3>Pin</h3><small>${esc(ic?ic[1]:'Place')}</small></div></div>
 <label class="mpf"><span>Name</span><input type="text" data-f="n" value="${esc(p.n||'')}" placeholder="Name this place"></label>
 <label class="mpf"><span>Kind</span><select data-f="t">${[['capital','Capital'],['city','City'],['town','Town'],['village','Village'],['poi','Point of interest']].map(a=>`<option value="${a[0]}"${p.t===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>
 <label class="mpf"><span>Icon</span><div class="mpig sm">${MP_ICONS.filter(a=>ICONS[a[0]]).map(a=>`<button type="button" data-f="k" data-v="${a[0]}" class="${p.k===a[0]?'on':''}" title="${esc(a[1])}">${mpI(a[0])}</button>`).join('')}</div></label>
 <label class="mpf"><span>Colour</span>${mpSwatches(p.c,'c')}</label>
 <label class="mpf"><span>Size</span><input type="range" min="50" max="200" value="${Math.round((p.sz||1)*100)}" data-f="sz" data-sc="100"></label>
 <label class="mpck"><input type="checkbox" data-f="lab" data-bool="1"${p.lab!==0?' checked':''}> Show its name on the map</label>
 <label class="mpf"><span>Notes</span><textarea data-f="note" rows="4" placeholder="What is here? Hooks, rumours, who lives here…">${esc(p.note||'')}</textarea></label>
 ${mpLinkHtml(p,'pin')}<button type="button" class="mpb wide danger" data-act="del">Delete pin</button></div>`}
function mpLabelSide(l,ed){
 if(!ed)return`<div class="mpp"><div class="mph"><h3>${esc(l.t)}</h3></div><button type="button" class="mpb wide" data-act="desel">Back to the map</button></div>`;
 return`<div class="mpp"><div class="mph"><h3>Label</h3></div><label class="mpf"><span>Text</span><input type="text" data-f="t" value="${esc(l.t)}"></label>
 <label class="mpf"><span>Kind</span><select data-f="k">${MP_LABELK.map(a=>`<option value="${a[0]}"${l.k===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>
 <label class="mpf"><span>Size</span><input type="range" min="2" max="${Math.round(MPS.M.gw/6)}" step=".5" value="${l.sz}" data-f="sz" data-num="1"></label>
 <label class="mpf"><span>Tilt</span><input type="range" min="-90" max="90" value="${Math.round((l.rot||0)*57.2958)}" data-f="rot" data-deg="1"></label>
 <label class="mpf"><span>Letter spacing</span><input type="range" min="0" max="80" value="${Math.round((l.sp||0)*100)}" data-f="sp" data-sc="100"></label>
 <button type="button" class="mpb wide danger" data-act="del">Delete label</button></div>`}
function mpRegionSide(r,ed){const M=MPS.M;let cells=0;for(let i=0;i<M.reg.length;i++)if(M.reg[i]===r.id)cells++;const km=mpSize(M.size).km,area=cells*Math.pow(km/M.gw,2);
 const info=`<small>${cells?`about ${area>=100?Math.round(area).toLocaleString():+area.toFixed(1)} sq km`:'No land yet'}</small>`;
 if(!ed)return`<div class="mpp"><div class="mph"><i class="mpdot" style="background:${r.c}"></i><div><h3>${esc(r.n||'Region')}</h3>${info}</div></div>${r.note?`<p class="mpnote">${esc(r.note).replace(/\n/g,'<br>')}</p>`:''}${mpLinkHtml(r,'region')}<button type="button" class="mpb wide" data-act="desel">Back to the map</button></div>`;
 return`<div class="mpp"><div class="mph"><i class="mpdot" style="background:${r.c}"></i><div><h3>Region</h3>${info}</div></div>
 <label class="mpf"><span>Name</span><input type="text" data-f="n" value="${esc(r.n||'')}"></label>
 <label class="mpf"><span>Colour</span><div class="mpcol">${MP_COLS.map(c=>`<button type="button" data-f="c" data-v="${c}" class="${r.c===c?'on':''}" style="background:${c}"></button>`).join('')}<input type="color" data-f="c" value="${r.c&&r.c.length===7?r.c:'#888888'}" title="Any colour"></div></label>
 <label class="mpck"><input type="checkbox" data-f="lab" data-bool="1"${r.lab!==0?' checked':''}> Show its name on the map</label>
 <label class="mpck"><input type="checkbox" data-f="cw" data-bool="1"${r.cw?' checked':''}> Allow it to cover water (sea realms)</label>
 <div class="mprow"><button type="button" class="mpb" data-act="growreg">Grow its border</button></div>
 <label class="mpf"><span>Turn the whole region into…</span><div class="mprow"><select id="mpconv">${MP_BIO.map((b,i)=>b?`<option value="${i}">${b[1]}</option>`:'').join('')}</select><button type="button" class="mpb" data-act="conv">Apply</button></div></label>
 <label class="mpf"><span>Notes</span><textarea data-f="note" rows="4" placeholder="Rulers, borders, history…">${esc(r.note||'')}</textarea></label>
 ${mpLinkHtml(r,'region')}<button type="button" class="mpb wide danger" data-act="del">Delete region</button></div>`}
function mpPathSide(p,ed){const nm=(MP_PATHS.find(a=>a[0]===p.t)||[0,'Path'])[1];
 if(!ed)return`<div class="mpp"><div class="mph"><h3>${nm}</h3></div><button type="button" class="mpb wide" data-act="desel">Back to the map</button></div>`;
 return`<div class="mpp"><div class="mph"><h3>${nm}</h3></div><label class="mpf"><span>Kind</span><select data-f="t" data-blob="1">${MP_PATHS.map(a=>`<option value="${a[0]}"${p.t===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>
 <label class="mpf"><span>Width</span><input type="range" min="2" max="60" value="${Math.round((p.w||1)*10)}" data-f="w" data-sc="10" data-blob="1"></label>
 ${p.t==='wall'?`<label class="mpck"><input type="checkbox" data-f="closed" data-bool="1" data-blob="1"${p.closed?' checked':''}> Closed ring</label>`:''}
 <button type="button" class="mpb wide danger" data-act="del">Delete path</button></div>`}
function mpMapSide(M,ed){const m=M.meta,z=mpSize(m.size),regions=M.regions.length,pins=M.pins.length;
 const chips=(L,cur,f)=>L.map(a=>`<button type="button" data-${f}="${a[0]}" class="${cur===a[0]?'on':''}" title="${esc(a[2]||'')}">${a[1]}</button>`).join('');
 return`<div class="mpp"><div class="mph"><span class="mpbadge">${mpI(MP_SIZEICON[m.size]||'map')}</span><div><h3>${ed?'Map':esc(m.name)}</h3><small>${z.n} · about ${mpFmtLen(z.km)} across</small></div></div>
 ${ed?`<label class="mpf"><span>Name</span><input type="text" id="mpname" value="${esc(m.name)}"></label>`:''}
 <h4>Look</h4><div class="mpch">${chips(MP_STYLES,m.style||'parchment','st')}</div><p class="mpmut">${esc((MP_STYLES.find(a=>a[0]===(m.style||'parchment'))||[0,0,''])[2])}</p>
 <h4>Season</h4><div class="mpch">${chips(MP_SEASONS,m.season||'summer','se')}</div>
 ${ed?`<h4>On this map</h4><p class="mpmut">${pins} ${pins===1?'pin':'pins'}, ${M.labels.length} names, ${regions} ${regions===1?'region':'regions'}. Select any of them to edit.</p>`:`<p class="mpmut">${pins} ${pins===1?'place':'places'} marked${regions?`, ${regions} ${regions===1?'region':'regions'}`:''}. Hover a pin to peek, click to read.</p>`}
 ${regions&&!ed?`<h4>Regions</h4><div class="mprl">${M.regions.map(r=>`<button type="button" data-pickreg="${r.id}"><i style="background:${r.c}"></i>${esc(r.n||'Region')}</button>`).join('')}</div>`:''}
 ${pins&&!ed?`<h4>Places</h4><div class="mprl">${M.pins.filter(p=>p.n).sort((a,b)=>(MP_RANK[a.t]==null?3:MP_RANK[a.t])-(MP_RANK[b.t]==null?3:MP_RANK[b.t])).slice(0,24).map(p=>`<button type="button" data-pickpin="${p.id}">${mpI(p.k)}${esc(p.n)}</button>`).join('')}</div>`:''}
 <h4>Map</h4><div class="mprow wrap"><button type="button" class="mpb" data-act="png">Save picture</button>${ed?'<button type="button" class="mpb" data-act="var">Make a variation…</button><button type="button" class="mpb" data-act="dup">Duplicate</button>':''}</div>
 ${ed?'<button type="button" class="mpb wide danger" data-act="delmap">Delete this map…</button>':''}
 <p class="mpmut small">Seed ${esc(String(m.seed))}</p></div>`}
/* ----- inspector events ----- */
function mpSideEvents(){const side=$('#mpside');
 const apply=el=>{const o=mpFindSel();const f=el.dataset.f;if(!f||!o)return false;let v=el.type==='checkbox'?el.checked:el.dataset.v!=null?el.dataset.v:el.value;
  if(el.dataset.bool)v=el.checked?1:0;else if(el.dataset.sc)v=(+v)/(+el.dataset.sc);else if(el.dataset.deg)v=(+v)/57.2958;else if(el.dataset.num)v=+v;
  if(f==='c'&&v==='')delete o.c;else o[f]=v;
  if(f==='lab'&&v===1)delete o.lab;
  mpTouch(!!el.dataset.blob);if(f==='t'&&MPS.sel&&MPS.sel.k==='path'){mpPanels(true)}
  if(f==='t'&&MPS.sel&&MPS.sel.k==='pin'){}
  mpDirty();return true};
 side.addEventListener('input',e=>{const el=e.target;
  if(el.id==='mpname'){MPS.M.meta.name=el.value||'Untitled map';mpTouch(false);const op=$('#mpsel option:checked');if(op)op.textContent=MPS.M.meta.name;return}
  if(el.dataset.f&&el.dataset.v==null&&el.type!=='checkbox'&&el.tagName!=='SELECT'){apply(el)}});
 side.addEventListener('change',e=>{const el=e.target;
  if(el.dataset.f&&(el.type==='checkbox'||el.tagName==='SELECT'||el.type==='color')){apply(el);if(MPS.sel&&MPS.sel.k==='pin'&&el.dataset.f==='t')mpDirty();return}
  if(el.dataset.act==='linkM'&&el.value){const p=mpFindSel();if(p){p.m=el.value;mpTouch(false);mpPanels(true)}}});
 side.addEventListener('click',e=>{const b=e.target.closest('button,[data-st],[data-se]');if(!b)return;const M=MPS.M,o=mpFindSel();
  if(b.dataset.f&&b.dataset.v!=null&&o){apply(b);mpPanels(true);return}
  if(b.dataset.st){M.meta.style=b.dataset.st;mpRebake();return}
  if(b.dataset.se){M.meta.season=b.dataset.se;mpRebake();return}
  if(b.dataset.pickreg){MPS.sel={k:'region',id:+b.dataset.pickreg};mpPanels(true);mpDirty();return}
  if(b.dataset.pickpin){const p=M.pins.find(a=>a.id===b.dataset.pickpin);if(p){MPS.sel={k:'pin',id:p.id};MPS.v.x=p.x;MPS.v.y=p.y;if(MPS.v.k<MPS.kfit*2.2)MPS.v.k=MPS.kfit*2.2;mpPanels(true);mpDirty();mpScheduleTile();mpSaveView()}return}
  const a=b.dataset.act;if(a)mpAct(a,o)})}
function mpAct(a,o){const M=MPS.M;
 if(a==='desel'){MPS.sel=null;mpPanels(true);mpDirty()}
 else if(a==='del'&&o){mpSnap({reg:MPS.sel.k==='region'?1:0});
  if(MPS.sel.k==='region'){for(let i=0;i<M.reg.length;i++)if(M.reg[i]===o.id)M.reg[i]=0;const j=M.regions.findIndex(r=>r.id===o.id);M.regions.splice(j,1);if(MPS.reg===o.id)MPS.reg=0;MPS.sel=null;mpRegBuild(M);mpTouch(true);mpPanels(true);mpDirty()}
  else mpDelete(MPS.sel)}
 else if(a==='linkE'&&o){openPal('entry',id=>{o.e=id;const en=mpEnt(id);if(en&&(!o.n||/^New place$|^Region \d+$/.test(o.n)))o.n=en.name;mpTouch(false);mpPanels(true);mpDirty()},'Which entry is this place?')}
 else if(a==='newE'&&o){openPal('type',type=>{askText('New '+T[type].l.toLowerCase(),'Name…',o.n||'',v=>{const e=mk(type,v||o.n||'New '+T[type].l.toLowerCase());o.e=e.id;if(!o.n||/^New place$/.test(o.n))o.n=e.name;mpTouch(false);mpPanels(true);mpDirty();toast('Created “'+e.name+'” in your Codex and linked it.')})},'What kind of entry is it?')}
 else if(a==='openE'&&o&&o.e){openEntry(o.e,{})}
 else if(a==='unlinkE'&&o){delete o.e;mpTouch(false);mpPanels(true);mpDirty()}
 else if(a==='unlinkM'&&o){delete o.m;mpTouch(false);mpPanels(true);mpDirty()}
 else if(a==='goM'&&o&&o.m){mpGoMap(o.m)}
 else if(a==='newM'&&o){mpNewOpen({name:o.n||'',linkFrom:{map:MPS.id,pin:o.id}})}
 else if(a==='growreg'&&o){MPS.reg=o.id;MPS.tool='region';mpPanels(true);mpDirty()}
 else if(a==='conv'&&o){const id=+$('#mpconv').value;mpSnap({bio:1});for(let i=0;i<M.reg.length;i++)if(M.reg[i]===o.id&&M.h[i]>=M.sea)M.bio[i]=id;M.tdirty=true;mpBusy('Painting the region…');setTimeout(()=>{mpDeriveTerrain(M,true);mpBake(M,M.meta.style,M.meta.season);M.ver++;M.tile=null;M.tdirty=false;mpBusy('');mpTouch(true);mpDirty();mpScheduleTile()},30)}
 else if(a==='png')mpExport();
 else if(a==='var'){const o2={...M.meta.opts};mpNewOpen({...o2,size:M.meta.size,seed:'',name:M.meta.name+' (variation)',style:M.meta.style,season:M.meta.season})}
 else if(a==='dup')mpDuplicate();
 else if(a==='delmap')mdl(`<h2>Delete “${esc(M.meta.name)}”?</h2><p>The map, its pins, regions and paths will be removed. Entries in your Codex stay exactly as they are. This cannot be undone.</p><div class="row" style="margin-top:14px"><button class="btn" data-mclose>Keep it</button><button class="btn pri" id="mpdelok">Delete map</button></div>`,ev=>{if(ev.target.id==='mpdelok'){mclose();mpDeleteMap(MPS.id)}})}
async function mpRebake(){const M=MPS.M;mpBusy('Repainting…');await new Promise(r=>setTimeout(r,25));mpBake(M,M.meta.style||'parchment',M.meta.season||'summer');M.ver++;M.tile=null;mpBusy('');mpTouch(false);mpPanels(true);mpDirty();mpScheduleTile()}
async function mpDeleteMap(id){const maps=mpMaps(),i=maps.findIndex(m=>m.id===id);if(i<0)return;maps.splice(i,1);try{await IDB.del('mp:'+id)}catch(e){}
 for(const m of maps)for(const p of m.pins)if(p.m===id)delete p.m;const w=world();if(w.mapOn===id)w.mapOn=maps[0]?maps[0].id:null;save();MPS.M=null;MPS.id=null;MPS.sel=null;MPS.undo=[];MPS.redo=[];MPS.trail=[];
 if(maps.length)await mpOpen(w.mapOn||maps[0].id);else{mpPanels(true);mpDirty()}}
async function mpDuplicate(){const M=MPS.M;await mpPersistNow();const m=JSON.parse(JSON.stringify(M.meta));m.id='m'+mpId();m.name=M.meta.name+' (copy)';m.created=Date.now();try{const b=await IDB.get('mp:'+M.meta.id);if(b)await IDB.put('mp:'+m.id,b)}catch(e){}mpMaps().push(m);save();await mpOpen(m.id);toast('Duplicated. You are now in the copy.')}
async function mpGoMap(id){if(!mpMaps().find(m=>m.id===id)){toast('That map has been deleted.');return}MPS.trail=MPS.trail||[];if(MPS.id)MPS.trail.push(MPS.id);await mpPersistNow();await mpOpen(id)}
/* ----- map picture ----- */
async function mpExport(){const M=MPS.M;if(!M)return;mpBusy('Painting a large picture…');await new Promise(r=>setTimeout(r,40));
 try{const es=Math.max(1,Math.min(8,Math.floor(4096/M.gw*10)/10)),pad=56,W=Math.round(M.gw*es+pad*2),H=Math.round(M.gh*es+pad*2),cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),st=M.st;
  ctx.fillStyle=st.dark?'#0a0e16':'rgb('+(st.paper||[233,216,176]).map(Math.round).join(',')+')';ctx.fillRect(0,0,W,H);
  const tw=Math.ceil(M.gw*es),th=Math.ceil(M.gh*es),tc=document.createElement('canvas');tc.width=tw;tc.height=th;const tctx=tc.getContext('2d'),img=tctx.createImageData(tw,th);mpRaster(M,st,img,0,0,es,tw,th);tctx.putImageData(img,0,0);mpVec(tctx,M,st,es,0,0,M.gw,M.gh,0,0);
  const saved={tile:M.tile,dpr:MPS.dpr,cw:MPS.cw,ch:MPS.ch,hits:MPS.hits,sel:MPS.sel,hover:MPS.hover};
  M.tile={cv:tc,x0:0,y0:0,w:M.gw,h:M.gh,k:es,ver:M.ver};MPS.exporting=true;MPS.sel=null;MPS.hover=null;MPS.cw=W;MPS.ch=H;MPS.dpr=1;
  const vv={x:M.gw/2,y:M.gh/2,k:es};const keepV=MPS.v;MPS.v=vv;
  try{mpScene(ctx,W,H,vv,1,false)}finally{MPS.exporting=false;MPS.v=keepV;M.tile=saved.tile;MPS.cw=saved.cw;MPS.ch=saved.ch;MPS.dpr=saved.dpr;MPS.hits=saved.hits;MPS.sel=saved.sel;MPS.hover=saved.hover}
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));dl(blob,fname(M.meta.name)+'.png');toast('Saved '+W+' × '+H+' picture to your downloads.')}catch(e){console.error(e);toast('Could not make the picture.')}
 mpBusy('');mpDirty()}
/* ----- layers ----- */
const MP_LAYERS=[['reg','Region colours and borders'],['pin','Pins'],['lab','Names'],['road','Roads, rivers and walls'],['bld','Buildings'],['comp','Compass'],['grid','Distance grid']];
function mpLayersSync(){const el=$('#mplayers');el.innerHTML='<h4>Show on the map</h4>'+MP_LAYERS.map(a=>`<label class="mpck"><input type="checkbox" data-ly="${a[0]}"${MPS.ly[a[0]]?' checked':''}> ${a[1]}</label>`).join('')}
/* ----- new map dialog ----- */
function mpPreviewSoon(){clearTimeout(MPS.pvT);MPS.pvT=setTimeout(mpPreview,160)}
function mpPreview(){const cv=$('#mpprev');if(!cv||!MPS.nw)return;const o=MPS.nw,z=mpSize(o.size),pw=Math.round(Math.min(200,z.gw*.55)),ph=Math.round(pw*z.gh/z.gw);
 let h;try{h=mpTerrain({...o,seed:o.seed||'preview'},pw,ph)}catch(e){return}
 cv.width=pw;cv.height=ph;const ctx=cv.getContext('2d'),img=ctx.createImageData(pw,ph),D=img.data,sea=.32;
 for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const k=j*pw+i,v=h[k];let r,g,b;
  if(v<sea){const t=Math.max(0,Math.min(1,(sea-v)/.3));r=70-t*50;g=150-t*80;b=190-t*50}
  else{const e=v-sea,a=h[j*pw+Math.max(0,i-1)],c=h[Math.max(0,j-1)*pw+i],sh=((v-a)+(v-c))*(z.cls==='local'?6:9);let t=Math.min(1,e/.55);
   if(e<.025){r=226;g=214;b=160}else if(t<.35){const u=t/.35;r=112+u*40;g=170-u*10;b=84+u*10}else if(t<.7){const u=(t-.35)/.35;r=152+u*20;g=160-u*50;b=94+u*0}else{const u=(t-.7)/.3;r=172+u*76;g=110+u*134;b=94+u*150}
   const s=Math.max(-.35,Math.min(.35,sh));r+=s*160;g+=s*160;b+=s*160}
  const o4=k*4;D[o4]=r;D[o4+1]=g;D[o4+2]=b;D[o4+3]=255}
 ctx.putImageData(img,0,0);cv.style.aspectRatio=z.gw+'/'+z.gh}
function mpNewOpen(pre){const base=mpDefaults(pre&&pre.size||(mpMaps().length?'region':'kingdom'));MPS.nw=Object.assign(base,pre||{});const z=mpSize(MPS.nw.size);if(!MPS.nw.seed)MPS.nw.seed=Math.random().toString(36).slice(2,8);
 if(MPS.nw.size!==base.size){} $('#mpnewov').classList.add('on');mpNewRender();mpPreviewSoon()}
function mpNewClose(){$('#mpnewov').classList.remove('on');MPS.nw=null}
function mpNewRender(){const o=MPS.nw,z=mpSize(o.size),loc=z.cls==='local',ov=$('#mpnewov'),idx=MP_SIZES.findIndex(s=>s.id===o.size);
 const sl=(k,l,v)=>`<label class="mpf"><span>${l}</span><input type="range" min="0" max="100" value="${Math.round((v==null?.5:v)*100)}" data-nw="${k}"></label>`;
 ov.innerHTML=`<div class="mpdlg" role="dialog" aria-label="New map"><header><h2>Draw a new map</h2><button type="button" class="mpx" data-nwx aria-label="Close">✕</button></header>
 <div class="mpdb"><div class="mpszl"><h4>How big is it?</h4>${MP_SIZES.map((s,i)=>`<button type="button" data-nwsz="${s.id}" class="mpsz ${s.id===o.size?'on':''}"><span class="mpbadge">${mpI(MP_SIZEICON[s.id])}</span><span><b>${s.n}</b><small>${esc(s.ds)}</small></span><em>${mpFmtLen(s.km)}</em><i class="mpdots">${MP_SIZES.map((_,j)=>`<u class="${j<=i?'f':''}"></u>`).join('')}</i></button>`).join('')}</div>
 <div class="mpcfg"><div class="mppv"><canvas id="mpprev"></canvas><span class="mppvl">Preview of the land</span></div>
  <div class="mpgrid"><label class="mpf"><span>Name (optional)</span><input type="text" data-nwt="name" value="${esc(o.name||'')}" placeholder="${loc?'Leave blank for a made-up name':'Leave blank for a made-up name'}"></label>
  <label class="mpf"><span>Seed</span><div class="mprow"><input type="text" data-nwt="seed" value="${esc(o.seed)}"><button type="button" class="mpb" data-nwdice title="Roll a new random land">🎲</button></div></label>
  ${loc?`<label class="mpf"><span>Setting</span><select data-nwt="kind">${MP_KINDS.map(a=>`<option value="${a[0]}"${o.kind===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>`:`<label class="mpf"><span>Shape of the land</span><select data-nwt="shape">${MP_SHAPES.map(a=>`<option value="${a[0]}"${o.shape===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>`}
  <label class="mpf"><span>Climate</span><select data-nwt="climate">${MP_CLIMATES.map(a=>`<option value="${a[0]}"${o.climate===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>
  <label class="mpf"><span>People and names</span><select data-nwt="culture">${Object.entries(MP_CULT).map(([k,v])=>`<option value="${k}"${o.culture===k?' selected':''}>${v.n}</option>`).join('')}</select></label>
  ${sl('land',loc?'Dry land':'Land and sea',o.land)}${sl('mount',loc?'Hills':'Mountains',o.mount)}${sl('wet','Rainfall',o.wet)}${sl('river','Rivers',o.river)}</div>
  <div class="mpck3"><label class="mpck"><input type="checkbox" data-nwc="towns"${o.towns!==false?' checked':''}> Place ${loc?'buildings and pins':'towns and pins'}</label>${loc?'':`<label class="mpck"><input type="checkbox" data-nwc="roads"${o.roads!==false?' checked':''}> Roads</label>`}${z.cls==='local'||z.id==='barony'?'':`<label class="mpck"><input type="checkbox" data-nwc="realms"${o.realms?' checked':''}> Draw kingdoms and borders</label>`}</div>
  <h4>Look</h4><div class="mpch">${MP_STYLES.map(a=>`<button type="button" data-nwst="${a[0]}" class="${o.style===a[0]?'on':''}">${a[1]}</button>`).join('')}</div>
  <h4>Season</h4><div class="mpch">${MP_SEASONS.map(a=>`<button type="button" data-nwse="${a[0]}" class="${o.season===a[0]?'on':''}">${a[1]}</button>`).join('')}</div></div></div>
 <footer><button type="button" class="mpb" data-nwx>Cancel</button><button type="button" class="mpb" data-nwrand>Surprise me</button><button type="button" class="mpb pri" data-nwgo>Draw this map</button></footer></div>`}
function mpNewEvents(){const ov=$('#mpnewov');
 ov.addEventListener('click',e=>{const o=MPS.nw;if(!o)return;if(e.target===ov){mpNewClose();return}const b=e.target.closest('button');if(!b)return;
  if(b.dataset.nwx!=null){mpNewClose();return}
  if(b.dataset.nwsz){const d=mpDefaults(b.dataset.nwsz);MPS.nw=Object.assign(d,{name:o.name,seed:o.seed,style:o.style,season:o.season,culture:o.culture,linkFrom:o.linkFrom});mpNewRender();mpPreviewSoon();return}
  if(b.dataset.nwst){o.style=b.dataset.nwst;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));return}
  if(b.dataset.nwse){o.season=b.dataset.nwse;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));return}
  if(b.dataset.nwdice!=null){o.seed=Math.random().toString(36).slice(2,8);ov.querySelector('[data-nwt=seed]').value=o.seed;mpPreviewSoon();return}
  if(b.dataset.nwrand!=null){const z=mpSize(o.size),d=mpDefaults(z.id),r=Math.random;Object.assign(o,{seed:Math.random().toString(36).slice(2,8),land:.25+r()*.6,mount:r(),wet:r(),river:.2+r()*.7,climate:MP_CLIMATES[(r()*MP_CLIMATES.length)|0][0],culture:Object.keys(MP_CULT)[(r()*Object.keys(MP_CULT).length)|0]});
   if(z.cls==='local')o.kind=MP_KINDS[(r()*MP_KINDS.length)|0][0];else o.shape=MP_SHAPES[(r()*MP_SHAPES.length)|0][0];mpNewRender();mpPreviewSoon();return}
  if(b.dataset.nwgo!=null){const o2={...o};mpNewClose();mpNewGo(o2)}});
 ov.addEventListener('input',e=>{const o=MPS.nw,el=e.target;if(!o)return;
  if(el.dataset.nw){o[el.dataset.nw]=(+el.value)/100;mpPreviewSoon()}
  else if(el.dataset.nwt){o[el.dataset.nwt]=el.value;if(el.dataset.nwt==='seed'||el.dataset.nwt==='kind'||el.dataset.nwt==='shape'||el.dataset.nwt==='climate')mpPreviewSoon()}});
 ov.addEventListener('change',e=>{const o=MPS.nw,el=e.target;if(!o)return;if(el.dataset.nwc)o[el.dataset.nwc]=el.checked;else if(el.dataset.nwt&&el.tagName==='SELECT'){o[el.dataset.nwt]=el.value;mpPreviewSoon()}})}
async function mpNewGo(o){const from=o.linkFrom;delete o.linkFrom;if(!o.name)delete o.name;if(from&&MPS.id){MPS.trail=MPS.trail||[];MPS.trail.push(MPS.id);await mpPersistNow()}
 await mpCreate(o);const nid=MPS.id;if(from&&nid){const src=mpMaps().find(m=>m.id===from.map),pin=src&&src.pins.find(p=>p.id===from.pin);if(pin){pin.m=nid;save()}}
 if(MPS.M&&MPS.M.meta.name&&!o.name&&MPS.M.townName){}}
/* ----- starting up ----- */
function mpInit(){MPS.init=true;const cv=$('#mpc');
 cv.addEventListener('pointerdown',mpDown);cv.addEventListener('pointermove',mpMove);cv.addEventListener('pointerup',mpUp);cv.addEventListener('pointercancel',mpUp);cv.addEventListener('wheel',mpWheel,{passive:false});cv.addEventListener('dblclick',mpDbl);cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerleave',()=>{MPS.mouse=null;mpHoverClear();mpDirty()});
 window.addEventListener('resize',()=>{if(S.view==='maps')mpResize()});
 $('#mpsel').onchange=async e=>{if(e.target.value&&e.target.value!==MPS.id){MPS.trail=[];await mpPersistNow();mpOpen(e.target.value)}};
 $('#mpnew').onclick=()=>mpNewOpen();$('#mpempty-go').onclick=()=>mpNewOpen();
 document.querySelectorAll('#mpempty [data-quick]').forEach(b=>b.onclick=()=>{const d=mpDefaults(b.dataset.quick);d.seed=Math.random().toString(36).slice(2,8);mpCreate(d)});
 $('#mpmode').onclick=e=>{const b=e.target.closest('button');if(!b||S.player)return;MPS.edit=b.dataset.m==='1';if(!MPS.edit){MPS.drawing=null;MPS.tool='hand'}mpPanels(true);mpDirty()};
 $('#mpundo').onclick=mpUndo;$('#mpredo').onclick=mpRedo;$('#mppng').onclick=mpExport;
 $('#mpback').onclick=async()=>{const id=MPS.trail&&MPS.trail.pop();if(id){await mpPersistNow();mpOpen(id)}};
 $('#mplay').onclick=e=>{e.stopPropagation();$('#mplayers').classList.toggle('on')};
 $('#mplayers').addEventListener('change',e=>{const k=e.target.dataset.ly;if(!k)return;MPS.ly[k]=e.target.checked?1:0;if(MPS.M){MPS.M.meta.ly={...MPS.ly};mpTouch(false)}mpDirty()});
 $('#maps').addEventListener('pointerdown',e=>{if(!e.target.closest('#mplayers,#mplay'))$('#mplayers').classList.remove('on')});
 $('#mpzoom').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z==='in')mpZoom(1.4);else if(b.dataset.z==='out')mpZoom(1/1.4);else{mpFit(true);mpDirty();mpScheduleTile();mpSaveView()}};
 $('#mptools').onclick=e=>{const b=e.target.closest('button');if(b)mpSetTool(b.dataset.tl)};
 $('#mpopt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const M=MPS.M;
  if(b.dataset.ic){MPS.icon=b.dataset.ic;mpPanels(true)}else if(b.dataset.lt){MPS.lt=b.dataset.lt;mpPanels(true)}else if(b.dataset.rg){MPS.reg=+b.dataset.rg;mpPanels(true);mpDirty()}
  else if(b.dataset.bio){const v=b.dataset.bio;MPS.bio=/^\d+$/.test(v)?+v:v;mpPanels(true)}else if(b.dataset.sc){MPS.sc=b.dataset.sc;mpPanels(true)}else if(b.dataset.pt){MPS.pt=b.dataset.pt;mpPanels(true)}
  else if(b.dataset.act==='newreg'){mpSnap();const r=mpNewRegion();if(r){mpTouch(false);mpPanels(true)}}else if(b.dataset.act==='finpath')mpFinishPath()});
 $('#mpopt').addEventListener('input',e=>{const el=e.target,k=el.dataset.bs;if(!k)return;if(k==='br')MPS.br=+el.value;else if(k==='ps')MPS.ps=+el.value/100;else if(k==='lsz')MPS.lsz=+el.value;else if(k==='str')MPS.str=+el.value/100;else if(k==='closed')MPS.closed=el.checked;mpDirty()});
 mpSideEvents();mpNewEvents();
 document.addEventListener('keydown',mpKey);document.addEventListener('keyup',e=>{if(e.code==='Space')MPS.space=false})}
function mpKey(e){if(S.view!=='maps')return;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
 if($('#mpnewov').classList.contains('on')){if(e.key==='Escape')mpNewClose();return}
 if($('#pal').classList.contains('on')||$('#mdl').classList.contains('on')||$('#ov').classList.contains('on'))return;
 const M=MPS.M;if(!M)return;const mod=e.ctrlKey||e.metaKey,k=e.key;
 if(mod&&(k==='z'||k==='Z')){e.preventDefault();e.shiftKey?mpRedo():mpUndo();return}if(mod&&(k==='y'||k==='Y')){e.preventDefault();mpRedo();return}if(mod)return;
 if(e.code==='Space'){MPS.space=true;e.preventDefault();return}
 if(k==='+'||k==='='){mpZoom(1.3);return}if(k==='-'||k==='_'){mpZoom(1/1.3);return}if(k==='0'){mpFit(true);mpDirty();mpScheduleTile();return}
 if(k==='Escape'){if(MPS.drawing){MPS.drawing=null;mpDirty()}else if(MPS.sel){MPS.sel=null;mpPanels(true);mpDirty()}else if(MPS.tool!=='hand'){mpSetTool('hand')}return}
 if(!MPS.edit)return;
 if(k==='Enter'&&MPS.drawing){mpFinishPath();return}
 if((k==='Delete'||k==='Backspace')&&MPS.sel){e.preventDefault();mpAct('del',mpFindSel());return}
 if(k==='['||k===']'){MPS.br=Math.max(2,Math.min(60,MPS.br+(k===']'?3:-3)));mpPanels(true);mpDirty();return}
 const map={v:'hand',h:'hand',p:'pin',l:'label',r:'region',b:'terrain',s:'sculpt',w:'path',e:'erase'};const t=map[k.toLowerCase()];if(t){mpSetTool(t)}}

function mpShow(){if(!MPS.init)mpInit();mpResize();const maps=mpMaps();if(S.player)MPS.edit=false;
 if(!MPS.M&&maps.length&&!MPS.busy){const w=world();mpOpen(maps.find(m=>m.id===w.mapOn)?w.mapOn:maps[0].id)}
 else{mpPanels(true);mpDirty();mpScheduleTile()}
 if(document.fonts&&document.fonts.load){document.fonts.load('600 20px "Cormorant Garamond"').then(()=>{mpDirty()}).catch(()=>{})}}
