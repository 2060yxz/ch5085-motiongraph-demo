// emit_frames.js —— 一次性输出全部帧的 SVG（避免每帧起一个 node 进程，这是主要瓶颈）。
// 用法：node emit_frames.js <帧数> <输出目录> [fps]
const fs = require('fs');
const path = require('path');
const { renderAt } = require('./scene.js');
const n = parseInt(process.argv[2] || '300', 10);
const dir = process.argv[3] || './frames_svg';
const fps = parseFloat(process.argv[4] || '30');
fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  fs.writeFileSync(path.join(dir, 'f' + String(i).padStart(5, '0') + '.svg'), renderAt(i / fps));
}
console.log('emitted', n, 'svgs in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
