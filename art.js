const ink = "#503645",
  wood = "#754539",
  teal = "#307a78",
  cream = "#fffae6";
const palette = [
  "#ffdb68",
  "#ffab9e",
  "#9bdfce",
  "#ceb1ef",
  "#ffca80",
  "#a5d7f8",
  "#ffb6d5",
  "#d3e987",
];
let g;
function fill(color, line, width = 2) {
  if (color) {
    g.fillStyle = color;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = width;
    g.stroke();
  }
}
function oval(x, y, w, h, c, l, t, a = 0) {
  g.beginPath();
  g.ellipse(x, y, w, h, a, 0, Math.PI * 2);
  fill(c, l, t);
}
function box(x, y, w, h, r, c, l, t) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  fill(c, l, t);
}
function path(coords, c, l, t) {
  g.beginPath();
  for (let i = 0; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1]);
  fill(c, l, t);
}
export function surface(canvas, w, h) {
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.lineJoin = ctx.lineCap = "round";
  return ctx;
}
export function landscape() {
  const canvas = document.createElement("canvas");
  g = surface(canvas, 400, 480);
  const sky = g.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, "#a7dadd");
  sky.addColorStop(0.65, "#fff1ce");
  sky.addColorStop(1, "#ffe1a6");
  box(0, 0, 400, 480, 0, sky);
  let seed = 29;
  const rand = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296;
  oval(70, 116, 47, 47, "#fff5bc66");
  oval(70, 116, 36, 36, "#ffe499");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    path(
      [
        70 + 42 * Math.cos(a),
        116 + 42 * Math.sin(a),
        70 + 48 * Math.cos(a),
        116 + 48 * Math.sin(a),
      ],
      null,
      "#fff8ce",
      3,
    );
  }
  for (const [x, y, s] of [
    [15, 149, 1],
    [365, 118, 0.75],
    [80, 192, 0.43],
    [389, 212, 1.1],
    [145, 79, 0.35],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    for (const [u, v, r] of [
      [-39, 0, 14],
      [-14, -11, 25],
      [15, -20, 32],
      [47, -5, 18],
    ])
      oval(u, v, r, r, cream);
    box(-60, -3, 139, 17, 10, cream);
    box(-26, 20, 76, 4, 2, cream);
    g.restore();
  }
  for (const [x, y] of [
    [122, 114],
    [143, 99],
    [340, 163],
  ])
    path([x - 7, y - 3, x, y + 1, x + 6, y - 4], null, "#678886", 2);
  for (const [x, y, w, h, c] of [
    [35, 360, 162, 129, "#b3cfb6"],
    [296, 367, 191, 107, "#a5c7b6"],
    [418, 354, 105, 126, "#99bfac"],
    [73, 417, 246, 119, "#82ad91"],
    [378, 414, 199, 117, "#78a88a"],
    [115, 458, 305, 119, "#bad17c"],
    [384, 445, 245, 90, "#96be78"],
  ])
    oval(x, y, w, h, c);
  for (const [x, y, h] of [
    [17, 356, 111],
    [50, 360, 67],
    [370, 376, 115],
    [342, 376, 56],
    [399, 380, 158],
    [5, 414, 83],
    [380, 429, 59],
  ]) {
    box(x - 3, y - h * 0.6, 6, h * 0.6, 2, "#735c49");
    for (let i = 0; i < 3; i++) {
      const w = h * (0.22 - i * 0.035),
        b = y - h * (0.16 + i * 0.166);
      path(
        [x - w, b, x, b - h * 0.49, x + w, b],
        ["#397d71", "#549880", "#70aa85"][i],
      );
      path([x - w, b, x, b - h * 0.49, x, b], "#28585b25");
    }
  }
  for (let i = 0; i < 75; i++) {
    const x = rand() * 400,
      y = 365 + rand() * 55;
    oval(x, y, 1.5, 4, "#669454", null, 0, rand() - 0.5);
    if (i % 3 === 1) {
      oval(x, y - 5, 3, 3, cream);
      oval(x, y - 5, 1.5, 1.5, "#ffbf36");
    }
  }
  box(0, 412, 400, 68, 0, "#edac45");
  for (let i = 0; i < 22; i++) oval(i * 20, 430, 26, 18, "#ffce5e");
  for (let i = 0; i < 280; i++) {
    const x = rand() * 400,
      y = 417 + rand() * 65;
    path(
      [x, y, x + rand() * 21 - 10, y - rand() * 13],
      null,
      ["#ffe28a", "#efa833", "#f9be47", "#ffec9a"][i % 4],
      3,
    );
  }
  g.setLineDash([5, 6]);
  path([0, 412, 400, 412], null, "#aa6927", 1.6);
  g.setLineDash([]);
  box(13, 419, 78, 24, 9, "#fff1b9", "#ab7135", 1.5);
  g.font = "600 12px Fredoka";
  g.fillStyle = "#865124";
  g.fillText("↑ HAY LINE", 20, 435);
  for (let i = 0; i < 18000; i++)
    box(rand() * 400, rand() * 480, 1, 1, 0, i % 2 ? "#fff8d82a" : "#5731370b");
  return canvas;
}
function chick(i, t, mood, damage = 0) {
  const c = palette[i % 8],
    panic = mood === "panic",
    dizzy = mood === "dizzy",
    happy = mood === "saved",
    wave = Math.sin(t * 4 + i * 1.75);
  g.save();
  g.translate(0, happy ? -Math.abs(wave) * 4 : 0);
  g.rotate(dizzy ? 0.22 : wave * (panic ? 0.16 : 0.052));
  for (const side of [-1, 1])
    oval(
      side * 7,
      14.8,
      4,
      2.4,
      "#f7aa46",
      ink,
      1.3,
      side * (panic ? wave : 0),
    );
  // A colored hatchling peeking out of a jagged porcelain cup.
  oval(0, -3, 13.6, 14, c, ink, 1.7);
  for (const side of [-1, 1]) {
    const x = side * 5.7;
    oval(side * 9.2, 1, 2.6, 1.5, "#f47f857d");
    if (dizzy) {
      const pts = [];
      for (let a = 0; a < 14; a += 0.38)
        pts.push(x + a * 0.31 * Math.cos(a), -4 + a * 0.31 * Math.sin(a));
      path(pts, null, "#391f42", 1.45);
    } else if (happy || (!panic && (t + i * 0.7) % 4 < 0.12))
      path([x - 3, -3, x, -6, x + 3, -3], null, ink, 2);
    else {
      oval(x, -4, panic ? 4.9 : 3.6, panic ? 5.8 : 4.5, ink);
      oval(x - 1.1, -5.6, 1.25, 1.42, "white");
    }
  }
  if (happy || panic) oval(0, 0.7, happy ? 3 : 1.9, 2.4, "#a74756", ink, 1);
  else path([-1.8, 0, 0, 1.1, 1.8, 0], null, ink, 1.35);
  const shell = dizzy ? "#ecd4b8" : "#fffef2";
  g.beginPath();
  g.moveTo(-15, 2);
  g.quadraticCurveTo(-15, 16, 0, 16);
  g.quadraticCurveTo(15, 16, 15, 2);
  for (const [x, y] of [
    [9, 6],
    [5, 2],
    [0, 6],
    [-5, 3],
    [-10, 6],
    [-15, 2],
  ])
    g.lineTo(x, y);
  fill(shell, ink, 1.7);
  path([-10, 9, -7, 12, 0, 13, 7, 11], null, "#e6cda9", 1.8);
  g.save();
  g.translate(-1, -13 - (happy ? 3 : 0));
  g.rotate(dizzy ? 0.52 : -0.19);
  g.beginPath();
  g.moveTo(-11, 2);
  g.bezierCurveTo(-10, -10, 9, -11, 11, 2);
  for (const [x, y] of [
    [6, -1],
    [3, 3],
    [-1, 0],
    [-5, 3],
    [-8, 0],
    [-11, 2],
  ])
    g.lineTo(x, y);
  fill(shell, ink, 1.6);
  oval(-4, -3, 2.1, 1.1, "#f4c783");
  oval(1, -5, 1, 1, "#edaf85");
  if (dizzy || (damage >= 2 && !happy))
    path([3, -7, 0, -4, 4, -3, 2, 1], null, ink, 1.45);
  g.restore();
  if (dizzy || (damage && !happy)) {
    path([-6, 4, -3, 8, -7, 9, -3, 15], null, ink, dizzy ? 2 : 1.3);
    if (dizzy || damage === 3) path([8, 5, 4, 10, 8, 12], null, ink, 1.6);
  }
  if (dizzy) {
    g.save();
    g.translate(6, 10);
    g.rotate(-0.6);
    box(-7, -3.3, 14, 6.6, 2, "#f6a476", ink, 1.2);
    box(-2, -2, 4, 4, 1, "#ffecce");
    g.restore();
  } else if (happy) {
    for (const x of [-17, 16])
      path(
        [x, -13, x, -23, x, -18, x - 4, -18, x + 4, -18],
        null,
        "#fffde7",
        2.5,
      );
    oval(-9, 8, 2, 1, "white");
  }
  g.restore();
}
const red = "#cd3733",
  deep = "#322d41",
  aqua = "#007f78",
  mint = "#b2f5d9",
  gold = "#ffc055";
const line = (x, y, u, v, c, w = 2) => path([x, y, u, v], null, c, w);
function at(x, y, angle, draw) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  draw();
  g.restore();
}
function text(x, y, s, c, size = 12) {
  g.fillStyle = c;
  g.textAlign = "center";
  g.font = "600 " + size + "px Fredoka";
  g.fillText(s, x, y);
}
function bolt(x, y, r = 3) {
  oval(x, y, r, r, "#ffdc93", ink, 1.3);
  line(x - 1, y - 1, x + 1, y + 1, ink, 1);
}
function pad(x, y, w, h) {
  box(x - w / 2, y - h, w, h, Math.min(h / 2, 11), "#ffac49", ink);
  line(x - w * 0.32, y - h * 0.72, x + w * 0.32, y - h * 0.72, "#ffe4a0", 2);
  line(x, y - h, x, y, "#c88138", 1.6);
  box(x - w / 2 - 2, y - 3, w + 4, 6, 2, aqua, ink, 1.5);
}
export function icon(canvas, k, i, mood) {
  g = surface(canvas, 64, 54);
  g.translate(32, 27);
  if (!k) {
    g.scale(1.04, 1.04);
    g.translate(0, 3);
    chick(i, 1, mood);
    return;
  }
}
function puff(x, y, t, party = false) {
  if (t < 0 || t >= 1) return;
  g.save();
  g.globalAlpha = 1 - t;
  oval(x, y, t * 36 + 5, t * 36 + 5, null, party ? aqua : cream, 4);
  for (let i = 0; i < (party ? 26 : 12); i++) {
    const a = i * 2.4,
      r = ((i % 6) + 3) * t * 7,
      u = x + Math.cos(a) * r,
      v = y + Math.sin(a) * r + t * t * 40 - t * 20;
    if (party)
      at(u, v, i + t * 10, () =>
        box(
          -2,
          -4,
          4,
          8,
          1,
          [aqua, "#ffca3d", "#fff", "#fe7c57", "#ad81de"][i % 5],
        ),
      );
    else oval(u, v, 6 * t + 2, 6 * t + 2, i % 2 ? "#fff4d8" : "#e9b878");
  }
  g.restore();
}
function crack(x, y, t, a) {
  g.save();
  g.translate(x, y);
  g.globalAlpha = Math.min(1, 0.58 + a);
  path([-4, -7, 2, -2, -3, 1, 3, 7], null, wood, 1.7);
  path([-3, 0, -9, -3], null, cream, 1.6);
  for (let j = 0; j < 4; j++) {
    const u = (t * 0.85 + j * 0.27) % 1;
    g.globalAlpha = 1 - u;
    oval(
      Math.sin(j * 5.8) * u * 16,
      6 + u * 20,
      u * 2 + 0.6,
      u * 2 + 0.6,
      "#fff1c9",
    );
  }
  g.restore();
}
const paper = "#fffae9";
function tag(x, y, title, color = deep, size = 14, w = 0) {
  g.font = "600 " + size + "px Fredoka";
  w = w || g.measureText(title).width + 17;
  box(x - w / 2, y - 11, w, 22, 8, color, paper, 1.4);
  text(x, y + size * 0.34, title, paper, size);
}
function plank(x, y, w, heat, t) {
  const h = Math.min(1, heat);
  const sag = Math.max(0, h - 0.52) * 21;
  g.save();
  g.translate(x, y);
  const l = -w / 2,
    r = w / 2;
  g.beginPath();
  g.moveTo(l, -8);
  g.quadraticCurveTo(0, -8 + sag, r, -8);
  g.lineTo(r, 8);
  g.quadraticCurveTo(0, 8 + sag, l, 8);
  g.closePath();
  fill(h > 0.85 ? "#e4883c" : "#e9a765", wood, 2);
  line(l + 4, -5, r - 4, -5, "#ffdda0");
  for (const a of [-1, 1]) {
    bolt(a * (r - 10), 0);
    for (let j = 0; j < 4; j++)
      line(
        a * (w * 0.28 - j * 5),
        -3,
        a * (w * 0.28 - j * 5 - 12),
        j % 2 ? 0 : 4,
        "#ffda95",
        1.6,
      );
  }
  if (h > 0.82) crack(6, 0, t, h);
  g.restore();
}
function rod(x, y, u, v, c = steel, w = 7) {
  line(x, y, u, v, iron, w + 3);
  line(x, y, u, v, c, w);
}
function wheel(x, y, r, a = 0) {
  at(x, y, a, () => {
    oval(0, 0, r, r, gold, ink, 2);
    for (let i = 0; i < 3; i++)
      at(0, 0, (i * Math.PI) / 3, () => line(-r + 2, 0, r - 2, 0, wood, 2));
    bolt(0, 0, r * 0.39);
  });
}
import { docks } from "./levels.js";
const steel = "#788495",
  iron = "#45394a",
  danger = "#df3347",
  amber = "#ffae36";
const clamp = (x, end = 1) => Math.max(0, Math.min(end, x));
const pulse = (t) => 0.5 + 0.5 * Math.sin(t * 6);
const post = (s, id) => s.forecast?.posts[id] || s.posts[id];
function ratio(s, id) {
  const p = post(s, id);
  const arrival = s.incoming?.posts[id];
  if (arrival?.broken != null && p.broken == null && s.moves[id] !== "Sever") {
    // Approaching impacts heat the receiving wood before it gives way.
    return 0.84 + 0.15 * clamp(1 - (arrival.broken - s.tick) / 65);
  }
  return p.broken != null ? Math.max(1.1, p.load / p.limit) : p.load / p.limit;
}
function flow(points, w, t, bad = false) {
  if (!w) return;
  const r = 1.8 + Math.min(10, w * 0.54);
  g.save();
  g.globalAlpha = bad ? 0.5 + 0.36 * pulse(t) : 0.53;
  path(points, null, bad ? danger : "#ffbb41", r + 3);
  g.globalAlpha = 1;
  g.setLineDash([6 + r, 9]);
  g.lineDashOffset = -t * 43;
  path(points, null, bad ? "#ff5352" : "#ffe482", r);
  path(points, null, bad ? "#fff2c4" : "#ffffe6", r * 0.36);
  g.restore();
}
function dash(points, c = aqua, w = 2) {
  g.save();
  g.setLineDash([6, 5]);
  path(points, null, c, w);
  g.restore();
}
function arrow(x, y, angle, c = aqua, sz = 7) {
  at(x, y, angle, () =>
    path([-sz, -sz * 0.75, 0, 0, -sz, sz * 0.75], null, c, 3),
  );
}
function warn(x, y, t) {
  g.save();
  oval(x, y, 15 + pulse(t) * 5, 15 + pulse(t) * 5, "#ff493953");
  path(
    [x - 13, y + 10, x, y - 13, x + 13, y + 10, x - 13, y + 10],
    danger,
    paper,
    2,
  );
  text(x, y + 7, "!", paper, 17);
  g.restore();
}
function glow(x, y, w, t) {
  g.save();
  g.globalAlpha = 0.27 + 0.25 * pulse(t);
  box(x - w / 2 - 4, y - 14, w + 8, 32, 13, danger);
  g.restore();
}
function ghost(x, y, w, bad, t, pips = true) {
  const c = bad ? danger : aqua;
  g.save();
  if (bad) glow(x, y, w, t);
  g.setLineDash([6, 4]);
  box(x - w / 2, y - 8, w, 16, 5, bad ? "#ffc5b5cc" : "#cdffebc4", c, 2.6);
  if (pips) {
    for (const dx of [-19, 19]) {
      oval(x + dx, y - 24, 13, 16, bad ? "#ffdacf99" : "#e0fff6aa", c, 1.7);
    }
  }
  g.restore();
}
function ring(x, y, r, q, c) {
  oval(x, y, r, r, "#fffae7", ink, 1.8);
  oval(x, y, r - 4, r - 4, null, "#d8cab9", 4);
  if (q > 0) {
    g.beginPath();
    g.arc(x, y, r - 4, -Math.PI * 0.5, Math.PI * (2 * clamp(q) - 0.5));
    fill(null, c, 4.5);
  }
}
function postwood(s, id, x, y, w, strain, weight, t) {
  const bad = strain > 1;
  const stress = clamp((strain - 0.55) * 2.2);
  const bend =
    (x < 200 ? -1 : 1) *
    stress *
    (7 + Math.min(10, Math.max(0, strain - 1) * 10) + Math.sin(t * 26) * 1.3);
  const points = [];
  for (let j = 0; j <= 12; j++)
    points.push(
      x + bend * Math.sin((Math.PI * j) / 12),
      y + ((413 - y) * j) / 12,
    );
  const woodColor = bad ? "#de5643" : strain > 0.83 ? "#e98d3f" : "#daa675";
  if (bad) {
    g.save();
    g.globalAlpha = 0.22 + 0.41 * pulse(t);
    path(points, null, danger, w + 13);
    g.restore();
  }
  g.save();
  g.lineCap = "butt";
  path(points, null, wood, w + 4);
  path(points, null, woodColor, w);
  g.restore();
  const light = points.map((p, i) => (i % 2 ? p : p - w * 0.34));
  path(light, null, "#ffe0a9", 2);
  for (let j = 2; j < 22; j += 6)
    line(
      points[j] + 3,
      points[j + 1],
      points[j] + 6,
      points[j + 1] + 6,
      "#744333aa",
      1.3,
    );
  if (s.moves[id] === "Brace") {
    for (let z of [-1, 1])
      path(
        points.map((p, i) => (i % 2 ? p : p + z * (w * 0.5 + 2))),
        null,
        aqua,
        6,
      );
    for (let j = 2; j < 24; j += 6)
      box(points[j] - w / 2 - 7, points[j + 1] - 3, w + 14, 8, 3, mint, aqua);
  }
  flow(points, weight, t, bad);
  box(x - w / 2 - 6, 405, w + 12, 9, 3, steel, iron);
  if (strain > 0.8) crack(x + bend, (413 + y) * 0.5, t, strain);
  if (bad) {
    const Y = (413 + y) * 0.5;
    path(
      [
        x + bend - 12,
        Y - 6,
        x + bend + 3,
        Y - 1,
        x + bend - 3,
        Y + 3,
        x + bend + 11,
        Y + 8,
      ],
      null,
      ink,
      3,
    );
    for (let z of [-1, 1])
      line(x + bend + z * 15, Y, x + bend + z * 23, Y - 6, red, 3);
  }
}
function support(s, id, x, y, t, tagY, show = true) {
  const p = post(s, id);
  if (s.posts[id].broken != null) {
    box(x - 13, 395, 26, 19, 2, "#bf7956", wood);
    path(
      [x - 13, 396, x - 10, 380, x, 395, x + 9, 383, x + 13, 396],
      "#dfa05c",
      wood,
      2,
    );
    puff(x, y + 12, (s.tick - s.posts[id].broken) / 52);
    return false;
  }
  postwood(s, id, x, y, 25, ratio(s, id), p.load, t);
  if (show && !s.world) {
    const bad = p.broken != null;
    tag(x, tagY, id, s.moves[id] ? aqua : deep, 13);
    if (bad) warn(x > 200 ? x - 37 : x + 38, tagY, t);
  }
  return true;
}
function fusePost(s, i, y, t) {
  const d = s.decks[i],
    p = s.pins.find((q) => q.id === d.id);
  if (!p || p.fired != null) return;
  const x = p.x;
  const y0 = d.y + 6;
  box(x - 9, y0, 18, y - y0, 3, "#cf9360", wood, 2);
  line(x - 5, y0 + 2, x - 5, y - 4, "#ffdda2", 2);
  if (s.moves[p.id] === "Brace") {
    for (let k = y0 + 13; k < y; k += 32) box(x - 14, k, 28, 7, 2, mint, aqua);
  }
  flow([x, y0, x, p.y], d.load, t);
  const edge = x < 200 ? 7 : 393;
  const wire = [x, p.y, x, p.y + 8, edge, p.y + 8, edge, 449];
  path(wire, null, "#733938", 3);
  path(wire, null, "#eb7159", 1.3);
}
function charge(s, p, t) {
  const { x, y, id, verb } = p;
  if (p.fired != null) {
    const u = (s.tick - p.fired) / 48;
    if (u < 0.2) oval(x, y, 23, 23, "#fff1a6");
    puff(x, y, u);
    return;
  }
  if (verb === "Sever") {
    tag(x, id === "D" ? y + 30 : y, "✂ " + id, aqua, 14);
    line(x - 12, y + 7, x + 12, y - 7, cream, 3);
    return;
  }
  const changed = verb === "Delay";
  const remaining = (p.at - s.tick) / 384;
  ring(x, y, 24, remaining, changed ? aqua : danger);
  // Keep the outside ring frozen. The inner sweep shares the jack ghost’s clock.
  if (!s.world && s.values.Jack && s.l.type === "jack" && id === "A") {
    const elapsed = ((t % 3.4) / 2.3) * 2.2;
    const q = clamp(1 - (elapsed * 180) / p.at);
    if (q > 0) {
      g.beginPath();
      g.arc(x, y, 15, -Math.PI / 2, Math.PI * (2 * q - 0.5));
      fill(null, red, 2.5);
    }
  }
  box(x - 14, y - 9, 28, 18, 4, "#dc3842", "#821f35", 1.5);
  for (const z of [-10, 10]) line(x + z, y - 7, x + z, y + 7, "#902934", 2);
  text(x, y + 5, id, paper, 15);
  oval(
    x + 12,
    y - 8,
    3.5,
    3.5,
    pulse(t * 1.5) > 0.45 ? "#fff695" : "#ff8c6c",
    wood,
    1,
  );
  if (changed) tag(x + 25, y - 18, "+", aqua);
}
function rail(s, x, y, w, heat, t) {
  if (heat > 1) glow(x, y, w, t);
  const tremble = clamp((heat - 0.8) * 5) * Math.sin(24 * t) * 0.95;
  plank(x, y + tremble, w, heat, t);
  if (heat > 1) {
    g.save();
    g.globalAlpha = 0.35 + 0.46 * pulse(t);
    line(x - w * 0.44, y, x + w * 0.44, y, danger, 6);
    g.restore();
  }
}
function pulley(s, d, x, y, width, t) {
  const on = s.values.Pulley;
  if (!on) {
    if (!s.world) tag(x, y, "＋ Pulley", deep, 13);
    return;
  }
  const w = (d.load + (s.l.type === "bridge" ? s.shift : 0)) / s.n;
  const bad = s.posts.T && post(s, "T").broken != null;
  const end = d.fail != null ? (d.destination?.y ?? d.oy) : d.y;
  rod(x - width, y, x + width, y, steel, 7);
  for (let j = 0; j < s.n; j++) {
    const u = x + width * ((j * 2) / (s.n - 1) - 1);
    rod(u, y, u, end, "#f8d998", 2 + w * 0.55);
    if (d.fail == null) flow([u, end, u, y], w, t, bad);
    wheel(u, y, 9, (end - d.oy) / 13);
    bolt(u, end, 4);
  }
}
function brake(s, t) {
  const force =
    (s.values.Lever || s.values.Pulley) &&
    post(s, "T").broken == null &&
    s.moves.B !== "Sever"
      ? s.force
      : 0;
  const under = force < s.l.min,
    over = force > s.posts.B.limit;
  const bad = under || over;
  const y = 349,
    x = 253,
    w = 120;
  const low = (w * s.l.min) / (s.posts.B.limit + 5),
    high = (w * s.posts.B.limit) / (s.posts.B.limit + 5);
  box(x - 9, y - 27, w + 18, 54, 13, "#fffbeb", ink, 2);
  text(x + w / 2, y - 9, "Brake", ink, 14);
  box(x, y, w, 11, 5, "#fa8a71", ink, 1.6);
  box(x + low, y, high - low, 11, 1, "#4ec993", ink, 1);
  const u = x + w * clamp(force / (s.posts.B.limit + 5));
  path(
    [u - 6, y + 19, u, y + 7, u + 6, y + 19, u - 6, y + 19],
    bad ? danger : aqua,
    ink,
    1.4,
  );
  if (bad) warn(x - 5, y - 17, t);
}
function lever(s, t, dy) {
  const d = s.decks[0];
  const { r, values: v } = s;
  const pivot = 102 + (229 * r) / (1 + r);
  const end = 192 - dy / r;
  const on = v.Lever;
  if (!on) {
    if (!s.world) {
      dash([102, 195, 331, 195], ink);
      path([197, 222, 216, 188, 235, 222, 197, 222], "#fff6d6ad", wood);
      tag(210, 206, "＋ Lever");
    }
    return;
  }
  const bad = s.forecast?.rows[0].fail;
  const h = Math.min(240, s.travel * s.l.unit);
  if (!s.world) {
    const color = bad ? danger : aqua;
    dash([102, 192 + h, 331, 192 - h / r], color, 3);
    // Telescopic end shoes stay in the vertical guides while the arms rotate.
    for (const [x, drop, side] of [
      [102, h, -1],
      [331, -h / r, 1],
    ]) {
      const pts = [];
      for (let j = 0; j <= 16; j++) {
        const u = j / 16;
        pts.push(
          x + side * Math.min(23, Math.abs(drop) * 0.2) * Math.sin(Math.PI * u),
          192 + drop * u,
        );
      }
      dash(pts, color, 2.7);
      arrow(x, 192 + drop, drop < 0 ? -1.1 : 1.05, color);
    }
  }
  if (s.posts.B.broken == null) rod(331, 208, 331, end);
  rod(pivot, 192, pivot, 408, "#b8845f", 12);
  box(pivot - 16, 401, 32, 11, 4, steel, iron);
  rod(102, 192 + dy, 331, end, "#39afa2", 13);
  if (d.fail == null) {
    flow([102, 192 + dy, pivot, 192], s.line, t, bad);
    flow([pivot, 192, 331, end, 331, 208], s.force, t, bad);
  }
  path(
    [pivot - 20, 221, pivot, 184, pivot + 20, 221, pivot - 20, 221],
    gold,
    ink,
    2,
  );
  wheel(pivot, 192, 10, -Math.atan2(dy, pivot - 102));
  bolt(102, 192 + dy, 5);
  bolt(331, end, 5);
}
function toss(t, y) {
  const u = (t * 1.5) % 1;
  const pts = [];
  for (let j = 0; j <= 20; j++) {
    const a = j / 20;
    pts.push(152 + 52 * a, y - 23 - 40 * 4 * a * (1 - a));
  }
  dash(pts, danger, 3);
  const x = 152 + 52 * u,
    b = y - 23 - 40 * 4 * u * (1 - u);
  oval(x, b, 17, 20, "#fff9d3cc", danger, 2);
  at(x, b, 0, () => chick(3, t, "panic"));
  warn(212, y - 62, t);
}
function press(s, t) {
  const d = s.decks[0],
    { l, values: v } = s;
  const machine = v.Lever || v.Pulley;
  const rel = s.forecast?.rows[0];
  const dy =
    d.fail != null && !d.destination
      ? 0
      : clamp(d.y - 180, Math.min(240, l.unit * s.travel));
  const travel = l.unit * s.travel;
  const weak = s.posts.T && post(s, "T").broken != null;
  fusePost(s, 0, 412, t);
  support(s, "B", 331, 207, t, l.min ? 279 : 335);
  if (l.tools.includes("Pulley")) {
    if (v.Pulley || l.min) {
      const snapped = s.posts.T?.broken != null;
      if (snapped) {
        const sag = clamp((s.tick - s.posts.T.broken) / 41);
        rod(172, 88, 236 - sag * 29, 88 + sag * 55, "#fada90", 5);
        rod(331, 88, 248 + sag * 20, 88 + sag * 41, "#fada90", 5);
      } else {
        rod(172, 88, 331, 88, "#fada90", 3 + s.line * 0.38);
        flow([172, 88, 331, 88], s.line, t, weak);
      }
      const stop = s.posts.B.broken == null ? 209 : 148;
      rod(331, 88, 331, stop, "#fada90", 3 + s.line * 0.38);
      if (!snapped && machine) flow([331, 88, 331, stop], s.line, t, weak);
      wheel(331, 88, 13, dy / 15);
      if (!v.Pulley) {
        rod(172, 88, 172, 180, "#cb9768", 7);
        flow([172, 180, 172, 88], s.line, t, weak);
        wheel(172, 88, 9);
      }
      if (weak && !s.world) warn(241, 88, t);
      if (s.posts.T?.broken != null)
        puff(241, 88, (s.tick - s.posts.T.broken) / 55);
    }
    pulley(s, d, 102, 88, 70, t);
  }
  if (l.tools.includes("Lever")) lever(s, t, dy);
  if (l.min) brake(s, t);
  if (!s.world) {
    if (!machine || !rel.stop) {
      if (v.Pulley && s.moves.B !== "Sever") {
        const stop = 180 + Math.min(252, travel);
        ghost(102, stop, d.w, true, t, false);
        dash([32, 188, 32, stop], danger);
      }
      dash([139, 222, 139, 397], danger, 3);
      arrow(139, 397, Math.PI / 2, danger);
      ghost(102, 415, d.w, true, t, false);
    } else {
      const y = 180 + travel;
      const overshoot = s.travel >= s.clear;
      const ey = Math.min(432, y);
      if (v.Pulley) {
        for (const x of [32, 172])
          dash([x, 185, x, ey], overshoot ? danger : aqua);
      }
      ghost(102, ey, d.w, rel.fail, t, !rel.launch);
      const u = (t / s.duration) % 1;
      if (travel >= 40) {
        const y0 = 186 + (ey - 193) * u;
        arrow(164, y0, Math.PI / 2, rel.fail ? danger : aqua, 6);
      }
      if (overshoot) warn(146, 407, t);
      if (rel.launch) toss(t, y);
    }
  }
}
function screw(s, x, top, ty, t) {
  const enabled = s.values.Jack;
  const pin = s.pins.find((p) => p.id === (s.l.type === "jack" ? "A" : "C"));
  const miss = enabled && !s.jack && pin.fired != null;
  const future = s.forecast && enabled;
  const ready = clamp(s.tick / 180);
  const cycle = (t % 3.4) / 2.3;
  const q = future
    ? clamp(cycle * 2.2, Math.min(1, pin.at / 180))
    : miss
      ? pin.at / 180
      : enabled
        ? ready
        : 0;
  const y =
    355 -
    (355 - top) *
      (future ? 0 : miss ? q * clamp(1 - (s.tick - pin.fired) / 30) : q);
  const color = enabled ? aqua : "#747981";
  if (future) {
    const pos = 355 - (355 - top) * q;
    dash([x - 14, 355, x - 14, top, x + 14, top, x + 14, 355], aqua);
    g.save();
    g.globalAlpha = 0.68;
    rod(x, 355, x, pos, "#b7fff2", 17);
    box(x - 26, pos - 6, 52, 12, 4, mint, aqua);
    g.restore();
    if (!s.jack) warn(x, top - 5, t);
  }
  if (enabled && !miss)
    flow([x, top, x, 403], s.forecast?.jackLoad || s.jackLoad, t);
  rod(x, y, x, 390, enabled ? "#8ccbc3" : "#a4abb2", 16);
  for (let i = y + 7; i < 388; i += 10) line(x - 8, i, x + 8, i - 5, ink, 2);
  box(x - 27, y - 6, 54, 12, 4, enabled ? gold : "#acb1b5", ink);
  box(x - 23, 374, 46, 33, 6, color, ink);
  box(x - 32, 402, 64, 11, 3, steel, ink);
  const a = enabled ? (future ? q * 9 : q * 16) : -0.75;
  at(x, 386, a, () => {
    oval(0, 0, 13, 13, enabled ? gold : "#beccd1", ink, 2);
    rod(0, 0, 18, 0, color, 5);
    bolt(0, 0, 4);
    oval(18, 0, 5, 5, enabled ? gold : "#9fa6a9", ink, 2);
  });
  if (!enabled) {
    if (!s.world) tag(x > 300 ? 322 : x, ty, "Jack idle", "#565465", 13);
    return;
  }
  const u = x > 300 ? 328 : x;
  ring(u, ty, 22, q, s.jack ? aqua : danger);
  text(u, ty + 5, miss ? "×" : q === 1 ? "✓" : "J", s.jack ? aqua : ink, 16);
  if (x < 300 && !s.world) {
    tag(x - 51, ty, "On", aqua, 13);
    // A shared clock compares the scheduled cut with the full jack stroke.
    const cut = pin.at / 180;
    box(84, 60, 232, 44, 14, "#fff8e5e8", "#906946", 1.3);
    for (const [h, end, c, name] of [
      [74, cut, red, "A"],
      [91, 1, aqua, "J"],
    ]) {
      text(101, h + 4, name, c, 13);
      const stop = 118 + end * 149;
      line(118, h, stop, h, "#d9c8b6", 7);
      line(118, h, 118 + Math.min(cycle * 2.2, end) * 149, h, c, 7);
      oval(stop, h, 5, 5, c, ink, 1.2);
    }
  }
}
function jackLevel(s, t) {
  const d = s.decks[0];
  fusePost(s, 0, 412, t);
  const y = s.released
    ? Math.min(395, 213 + 360 * (s.tick / 120) ** 2)
    : d.y + 54;
  if (!s.released) {
    rod(137, d.y, 137, y);
    if (s.moves.D === "Brace") box(125, d.y + 18, 24, 8, 2, mint, aqua);
  }
  box(106, y - 17, 62, 34, 7, steel, iron);
  text(137, y + 5, "D", cream, 15);
  for (const dx of [-21, 21]) bolt(137 + dx, y);
  const intact = support(s, "B", 322, 238, t, 314);
  if (intact) rail(s, 322, 240, 68, ratio(s, "B"), t);
  if (!s.world) {
    ghost(190, s.jack ? 183 : 226, d.w, s.forecast.rows[0].fail, t, false);
    if (s.moves.D === "Sever") {
      dash([137, 260, 137, 383], aqua);
      arrow(137, 384, Math.PI / 2);
    } else flow([137, y - 14, 137, d.y], 12, t);
  }
  if (s.jack) flow([190, d.y, 210, d.y, 210, 193], d.load, t);
  else if (intact)
    flow(
      [190, d.y, 322, d.y, 322, 237],
      s.moves.D === "Sever" ? 6 : d.load,
      t,
      ratio(s, "B") > 1,
    );
  screw(s, 210, 196, 310, t);
}
function switchback(s, t) {
  const d = s.decks[0],
    r = s.route;
  fusePost(s, 0, 411, t);
  for (const [id, q] of Object.entries(docks)) {
    const x = q.x,
      soft = s.moves[id] === "Cushion",
      here = r?.dock === id;
    if (support(s, id, x, 345, t, 389)) {
      if (id === "N") rail(s, x, 340, 82, ratio(s, id), t);
      if (soft)
        pad(
          x,
          335,
          74,
          s.hit != null && here
            ? 3
            : here
              ? Math.min(24, Math.max(3, 329 - d.y))
              : 24,
        );
    }
  }
  if (r) {
    const cart = s.values.Cart;
    if (cart) rod(70, 163, 70, 338, steel, 4);
    rod(70, cart ? 338 : 162, r.x, 338, aqua, 7);
    if (cart && d.fail == null)
      for (const dx of [-32, 32]) wheel(d.x + dx, d.y + 10, 9, d.x / 9);
    const bad = s.forecast?.rows[0].fail;
    if (!s.world) {
      const c = bad ? danger : aqua;
      const pts = cart ? [70, 168, 70, 326, r.x, 326] : [70, 150, r.x, 326];
      dash(pts, c, 3);
      ghost(r.x, 326, d.w, bad, t, false);
      const phase = t % (r.duration + 0.65),
        u = clamp(phase / r.duration);
      const x = 70 + (r.x - 70) * (cart ? clamp(2 * u - 1) : u * u);
      const y = 150 + 176 * (cart ? clamp(2 * u) : u * u);
      g.save();
      g.globalAlpha = 0.68;
      at(x, y - 19, 0, () => chick(0, t, r.mult > 2 ? "panic" : "idle"));
      g.restore();
      if (!r.dock) warn(r.x, 295, t);
      if (u > 0.22) streaks(x, y - 15, r.mult);
      if (u === 1) arrow(r.x, 321, Math.PI / 2, c);
    } else if (d.motion && d.fail == null) streaks(d.x - 35, d.y - 20, r.mult);
    if (r.dock && s.posts[r.dock].broken == null)
      flow([r.x, 326, r.x, 347], post(s, r.dock).load, t, ratio(s, r.dock) > 1);
  } else if (!s.world) {
    dash([105, 195, 105, 386], danger, 3);
    arrow(105, 386, Math.PI / 2, danger);
    warn(105, 397, t);
  }
  if (!s.world)
    tag(
      66,
      181,
      r ? (s.values.Cart ? "Cart" : "Ramp") : "＋ Route",
      r ? aqua : deep,
      13,
    );
}
function streaks(x, y, m) {
  for (let j = 0; j < m; j++)
    line(
      x - 16,
      y - j * 5,
      x - 18 - m * 5,
      y - j * 5 - 6,
      m > 2 ? "#cf4432" : "#fffcdf",
      2.7,
    );
}
function bridge(s, t) {
  const [a, b, c] = s.decks,
    wedge = s.values.Wedge;
  const m = ratio(s, "M"),
    n = ratio(s, "N");
  for (let i = 0; i < 3; i++) fusePost(s, i, 320, t);
  const left = support(s, "M", 107, 320, t, 385),
    right = support(s, "N", 295, 320, t, 385);
  if (left) {
    rail(s, 115, 322, 191, m, t);
    if (a.fail == null) {
      rod(36, 321, 36, 216);
      flow([a.x, a.y, 36, a.y, 36, 321, 107, 321], 6, t, m > 1);
    }
    if (s.shift < 6 && b.fail == null) {
      rod(169, 321, 169, s.shift ? 204 : 216);
      flow([b.x, b.y, 169, 209, 169, 321, 107, 321], 6 - s.shift, t, m > 1);
    }
  }
  if (right) {
    rail(s, 302, 322, 148, n, t);
    if (!s.jack && c.fail == null) {
      rod(366, 321, 366, 152 + 54 * s.n);
      flow([c.x, c.y, 366, c.y, 366, 321, 295, 321], 9, t, n > 1);
    }
  }
  if (wedge && b.fail == null) {
    const lock = wedge === "Lock",
      y = lock ? 217 : 205;
    if (s.jack || right) {
      rod(247, s.jack ? 292 : 321, 247, y - 4, aqua);
      rod(211, y - 2, 247, y - 2, aqua, 4);
      if (s.jack) rod(247, 292, 358, 292, aqua);
      flow(
        [
          b.x,
          b.y,
          247,
          y,
          247,
          s.jack ? 292 : 321,
          s.jack ? 358 : 295,
          s.jack ? 292 : 321,
        ],
        s.shift,
        t,
        !s.jack && n > 1,
      );
    }
    at(210, y + 7, lock ? clamp((b.y - 145) / 54) * 0.6 : 0, () => {
      path([-35, 10, 36, -12, 36, 10, -35, 10], gold, ink, 2);
      bolt(0, 0, 6);
    });
  }
  if (left) {
    box(86, 323, 42, 10, 3, steel, ink);
    for (const x of [94, 107, 120]) bolt(x, 328, 3);
  }
  if (!s.world) {
    for (const d of s.decks) {
      const row = s.forecast.rows[d.i];
      if (row.stop) ghost(row.stop.x, row.stop.y, d.w, row.fail, t, false);
    }
    tag(173, 275, wedge || "＋ Wedge", wedge ? aqua : deep, 13);
  }
  screw(s, 358, 190, 270, t);
  pulley(s, c, 332, 76, 52, t);
  if (s.values.Pulley && right && !s.jack) {
    rod(384, 76, 391, 321, steel, 3);
    rod(391, 321, 295, 321, steel, 3);
    flow([391, 321, 295, 321], post(s, "N").load, t, n > 1);
    wheel(295, 321, 10, (c.y - c.oy) / 13);
  }
  if (!s.world && s.values.Pulley && !s.jack)
    for (const x of [280, 384])
      dash([x, 155, x, 145 + 54 * s.n], n > 1 ? danger : aqua);
}
function heat(s, d) {
  const row =
    s.forecast?.rows[d.i] ||
    (!d.landed && d.fail == null ? s.incoming?.rows[d.i] : null);
  if (row?.fail || row?.launch || d.fail != null || d.launched) return 1.2;
  const ids = row?.supports || d.supports || (d.id === "F" ? ["F"] : []);
  return Math.max(0.25, ...ids.map((id) => ratio(s, id)));
}
export function paint(ctx, bg, s, t) {
  g = ctx;
  g.clearRect(0, 0, 400, 480);
  g.drawImage(bg, 0, 0, 400, 480);
  ({ press, jack: jackLevel, ramp: switchback, bridge })[s.l.type](s, t);
  for (const d of s.decks) {
    if (d.y > 460) continue;
    const h = heat(s, d);
    rail(s, d.x, d.y, d.w, h, t);
    if (d.fail == null && d.id !== "F") {
      const pts = [d.x - d.w * 0.35, d.y, d.x, d.y + clamp((h - 0.52) * 2) * 5];
      flow(pts, d.load, t, h > 1);
    }
    if (s.l.type === "ramp" && d.id === "F" && d.fail == null) stripe(312);
  }
  if (s.l.type === "ramp" && s.posts.N.broken == null) stripe(198);
  for (const p of s.pins) charge(s, p, t);
  for (const [i, p] of s.pips.entries()) {
    const d = s.decks[p.row],
      h = heat(s, d),
      stress = clamp((h - 0.6) * 2.3);
    const mood = p.saved
      ? "saved"
      : p.cracked
        ? "dizzy"
        : p.speed > 0.08 || h > 1
          ? "panic"
          : "idle";
    if (p.hit != null) puff(p.x, p.y, (s.tick - p.hit) / 33);
    const lean = p.saved || p.cracked ? 0 : (p.dx < 0 ? -1 : 1) * stress * 0.14;
    const sag = stress * (1 - (p.dx / (d.w / 2)) ** 2) * 4;
    at(p.x, p.y + (p.cracked ? 0 : sag), lean, () => {
      chick(i, t, mood, p.cracks);
      if (stress > 0.4 && !p.cracked && !p.saved) {
        for (let z of [-1, 1]) oval(z * 10, 13, 3, 2.3, palette[i % 8], ink, 1);
        if (h > 1 && i % 2 === 0)
          path([-4, -27, -7, -33, 0, -30, 3, -36, 7, -28], null, red, 2.3);
      }
    });
  }
}
function stripe(x) {
  for (let i = -20; i <= 20; i += 10)
    line(x + i - 3, 345, x + i + 3, 336, ink, 3);
}
