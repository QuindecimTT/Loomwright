// node test of the map engine (no browser): node tests/mp_engine.js
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../mp/engine.js','utf8');
const f=new Function(src+';return{mpGenerate,MP_SIZES,mpDefaults,mpPack,mpUnpack,mpTerrain,MP_BIO}');const E=f();
for(const sz of E.MP_SIZES){const t=Date.now();const o=Object.assign(E.mpDefaults(sz.id),{seed:'test1'});const M=E.mpGenerate(o);
 let land=0;for(let i=0;i<M.h.length;i++)if(M.h[i]>=M.sea)land++;
 console.log(sz.id.padEnd(10),(Date.now()-t)+'ms','land',(land/M.h.length*100).toFixed(0)+'%','pins',M.pins.length,'paths',M.paths.length,'bld',M.bld.length,'rivers',(M.hy.rivers||[]).length,'regions',M.regions.length,'labels',M.labels.length)}
