// Copies the 3D engine next to index.html so the app works fully offline.
const fs = require('fs'), path = require('path');
fs.copyFileSync(path.join(__dirname, 'node_modules', 'three', 'build', 'three.min.js'), path.join(__dirname, 'three.min.js'));
console.log('three.min.js copied');
