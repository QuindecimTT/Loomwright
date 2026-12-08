const fs=require('fs');eval(fs.readFileSync('pf/portraits.js','utf8')+';globalThis.PFD=PFD;globalThis.pfSvg=pfSvg;');
const t=+process.argv[2]||0,from=+process.argv[3]||0,n=+process.argv[4]||200;
let h='<body style="margin:0;background:#0b0f1a;color:#ccd;font:12px sans-serif"><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:6px">';
PFD.slice(from,from+n).forEach(d=>{h+=`<div style="text-align:center"><div style="width:170px;height:170px;margin:auto;border-radius:50%;overflow:hidden">${pfSvg(d[0],t).replace('width="400" height="400"','width="170" height="170"')}</div>${d[1]}</div>`});
fs.writeFileSync('/tmp/pfsheet.html',h+'</div></body>');
