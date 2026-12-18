// scene.js — 程序化动效的唯一事实源：t（秒）→ SVG 字符串。
// 浏览器里用同一份代码驱动（index.html 里 requestAnimationFrame 调用 renderAt(t)），
// 渲染管线用 node 逐帧调用 renderAt(t) 落 SVG，再栅格化成视频。
// 因此视频是这份代码的函数：源码与视频天然一致，可复现。

const W = 1920, H = 1080;

const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const spring = (x, k = 9, d = 6) => {
  if (x <= 0) return 0;
  const e = Math.exp(-d * x);
  return 1 - e * Math.cos(k * x);
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));

const COL = {
  bg: '#0b1020',
  ink: '#f2f5ff',
  cyan: '#4cc9f0',
  lime: '#b8f24d',
  violet: '#9b7bff',
  dim: 'rgba(242,245,255,0.18)',
};

// 背景网格：随进度轻微平移，制造纵深但不抢主体
function grid(t) {
  const drift = (t * 18) % 120;
  let out = '';
  for (let x = -120 + drift; x < W; x += 120) {
    out += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${COL.dim}" stroke-width="1"/>`;
  }
  for (let y = -120 + drift * 0.5; y < H; y += 120) {
    out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${COL.dim}" stroke-width="1"/>`;
  }
  return out;
}

// 三条轨道环：不同角速度与方向，第三环只在后半段出现
function rings(t) {
  const cx = W / 2, cy = H / 2;
  const a1 = t * 46, a2 = -t * 28, a3 = t * 62 + 90;
  const r1 = 380 + 14 * Math.sin(t * 1.1);
  const r2 = 300;
  const r3 = 230 + 10 * Math.cos(t * 1.7);
  const dot = (r, ang, col, size) =>
    `<circle cx="${cx + r * Math.cos((ang * Math.PI) / 180)}" cy="${cy + r * Math.sin((ang * Math.PI) / 180)}" r="${size}" fill="${col}"/>`;
  const p3 = seg(t, 3.2, 4.6);
  return `
    <circle cx="${cx}" cy="${cy}" r="${r1}" fill="none" stroke="${COL.cyan}" stroke-width="6" opacity="0.85"/>
    <circle cx="${cx}" cy="${cy}" r="${r2}" fill="none" stroke="${COL.violet}" stroke-width="3" opacity="0.7" stroke-dasharray="26 18"/>
    ${p3 > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r3}" fill="none" stroke="${COL.lime}" stroke-width="4" opacity="${p3}"/>` : ''}
    ${dot(r1, a1, COL.cyan, 13)}
    ${dot(r2, a2, COL.violet, 9)}
    ${p3 > 0 ? dot(r3, a3, COL.lime, 8) : ''}
  `;
}

// 主标题：逐字上浮，回弹，间隔错开
function title(t) {
  const word = 'MOTION';
  const cx = W / 2, baseY = H / 2 + 46;
  const fs = 168;
  let out = '';
  const tracking = 96;
  const startX = cx - ((word.length - 1) * tracking) / 2;
  for (let i = 0; i < word.length; i++) {
    const p = spring(seg(t, 0.35 + i * 0.09, 1.5 + i * 0.09));
    const dy = (1 - p) * 90;
    const op = clamp(p * 1.4);
    out += `<text x="${startX + i * tracking}" y="${baseY + dy}" font-family="DejaVu Sans, Noto Sans CJK SC, sans-serif"
      font-size="${fs}" font-weight="700" fill="${COL.ink}" text-anchor="middle" opacity="${op}">${word[i]}</text>`;
  }
  const sub = easeOutCubic(seg(t, 1.55, 2.5));
  out += `<text x="${cx}" y="${baseY + 86}" font-family="DejaVu Sans, sans-serif" font-size="34" letter-spacing="14"
    fill="${COL.cyan}" text-anchor="middle" opacity="${sub * 0.9}">CODE TO VIDEO · PROCEDURAL</text>`;
  return out;
}

// 强调条：两组不同相位横扫，制造节奏切分
function sweeps(t) {
  const bars = [];
  const mk = (y, from, dur, col, h) => {
    const p = easeOutCubic(seg(t, from, from + dur));
    if (p <= 0) return '';
    const w = 620 * p;
    return `<rect x="${W / 2 - w / 2}" y="${y}" width="${w}" height="${h}" fill="${col}" rx="${h / 2}" opacity="0.9"/>`;
  };
  bars.push(mk(H / 2 - 292, 2.2, 0.9, COL.lime, 10));
  bars.push(mk(H / 2 - 262, 2.45, 1.0, COL.violet, 6));
  bars.push(mk(H / 2 + 200, 2.7, 0.9, COL.cyan, 8));
  return bars.join('');
}

// 数据感装饰：右侧竖向刻度，随 t 增长
function ticks(t) {
  const p = easeOutCubic(seg(t, 1.0, 6.0));
  let out = '';
  for (let i = 0; i < 24; i++) {
    const on = i / 24 < p;
    const y = 210 + i * 28;
    out += `<rect x="${W - 190}" y="${y}" width="${on ? 70 : 26}" height="6" fill="${on ? COL.cyan : COL.dim}"/>`;
  }
  return out;
}

// 收尾：整体轻微收光，末帧不做黑场
function fade(t) {
  const p = seg(t, 0.0, 0.5);
  return `<rect width="${W}" height="${H}" fill="${COL.bg}" opacity="${1 - p}"/>`;
}

function renderAt(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${COL.bg}"/>
    ${grid(t)}
    ${rings(t)}
    ${sweeps(t)}
    ${title(t)}
    ${ticks(t)}
    <text x="${W / 2}" y="${H - 74}" font-family="DejaVu Sans, monospace" font-size="26"
      fill="${COL.ink}" opacity="0.55" text-anchor="middle">t = ${t.toFixed(2)}s · sample_019801</text>
    ${fade(t)}
  </svg>`;
}


window.renderAt = renderAt; window.MG = { W, H, DURATION: 10, FPS: 30 };
