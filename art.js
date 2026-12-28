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
  box(13, 437, 78, 24, 9, "#fff1b9", "#ab7135", 1.5);
  g.font = "600 12px Fredoka";
  g.fillStyle = "#865124";
  g.fillText("↑ HAY LINE", 20, 453);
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
import { point, marker } from "./sim.js";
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
function sack(x, y) {
  box(x - 13, y - 6, 26, 12, 5, "#d99d63", ink, 1.6);
  line(x - 8, y - 3, x + 7, y - 3, "#ffdf96");
  for (let j = -6; j <= 6; j += 4)
    line(x + j, y + 2, x + j + 1, y + 4, wood, 1);
}
function balloon(x, y, c) {
  oval(x, y, 10, 13, c, ink, 1.5);
  oval(x - 3, y - 5, 2, 3, cream);
  path([x, y + 11, x - 3, y + 15, x + 3, y + 15, x, y + 11], c, ink, 1);
}
function pad(x, y, w, h) {
  box(x - w / 2, y - h, w, h, Math.min(h / 2, 11), "#ffac49", ink);
  line(x - w * 0.32, y - h * 0.72, x + w * 0.32, y - h * 0.72, "#ffe4a0", 2);
  line(x, y - h, x, y, "#c88138", 1.6);
  box(x - w / 2 - 2, y - 3, w + 4, 6, 2, aqua, ink, 1.5);
}
function strut(x, y, height, spent = false) {
  box(x - 3, y - height, 6, height, 2, "#f8eab6", ink, 1.5);
  box(
    x - 6,
    y - height * 0.65,
    12,
    height * 0.65,
    3,
    spent ? red : "#50cabc",
    ink,
    1.5,
  );
  for (let i = 1; i < 4; i++)
    line(
      x - 4,
      y - i * height * 0.14,
      x + 4,
      y - i * height * 0.14 - 2,
      ink,
      1.4,
    );
  for (const v of [y, y - height]) box(x - 10, v - 2, 20, 4, 2, deep);
}
function spring(x, y, angle) {
  at(x, y, angle, () => {
    path([-7, 0, 8, -4, -8, -8, 8, -12, -8, -16, 7, -20], null, ink, 3);
    box(-18, -23, 36, 6, 3, "#8ddca9", ink, 1.6);
    line(-12, 0, 12, 0, deep, 4);
  });
}
function pop(x, y, angle = 0) {
  at(x, y, angle, () => {
    path([0, 12, -10, -7, 10, -7, 0, 12], aqua, deep, 1.7);
    line(-6, -1, 6, -3, mint, 3);
    box(-11, -10, 22, 5, 2, mint, deep, 1.4);
    for (let j = -1; j <= 1; j++)
      line(j * 5, -14, j * 9, -18, j === 0 ? gold : aqua, 2.8);
  });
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
  if (k === "Airbag") pad(0, 13, 42, 26);
  if (k === "Damper") at(0, 0, 0.4, () => strut(0, 17, 34));
  if (k === "Spring") spring(0, 13, -0.24);
  if (k === "Balloons") {
    path([-9, 2, 0, 21, 10, 1], null, ink, 1.4);
    balloon(-9, -3, "#ffa96a");
    balloon(9, -8, "#5bd4bc");
  }
  if (k === "Pop") {
    g.scale(1.3, 1.3);
    pop(-1, 3, 0.62);
  }
  if (k === "Bags") {
    sack(-9, 9);
    sack(10, 9);
    sack(0, -3);
  }
  if (k === "Rope") {
    for (let i = 0; i < 3; i++) {
      oval(-6 + i * 3, 1, 13, 15, null, wood, 5);
      oval(-6 + i * 3, 1, 13, 15, null, "#ffd27d", 2);
    }
    path([7, -11, 18, 3, 16, 12, 11, 12, 9, 8], null, aqua, 4);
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
function column(x, y, end, w, load, t) {
  const h = end - y;
  if (h < 1) return;
  box(
    x - w / 2,
    y,
    w,
    h,
    3,
    load > 4 ? "#c35436" : load > 2 ? "#c07741" : "#d9a875",
    wood,
    1.6,
  );
  line(x - w / 2 + 3, y + 2, x - w / 2 + 3, end - 3, "#ffd99b", 2);
  for (let j = y + 16; j < end - 9; j += 27) {
    path([x - 4, j, x, j + 4, x + 4, j], null, "#7f443184", 2);
  }
  box(x - w / 2 - 3, end - 6, w + 6, 7, 2, "#846359", wood, 1.6);
  if (load > 2 && h > 40) crack(x, y + 31, t, 0.4);
}
// Estimate carried weight for the illustration only. Never feed this back into Rapier.
function stress(scene) {
  for (const d of scene.decks) {
    d.load = d.mass;
    if (
      d.weight &&
      scene.pins.some(
        (p) => p.d === d.i && p.what === "weight" && p.broken == null,
      )
    )
      d.load += d.weight;
    for (const p of scene.pips)
      if (Math.abs(p.y - d.y + 23) < 7 && Math.abs(p.x - d.x) < d.w / 2)
        d.load += 0.21;
    for (const z of scene.gear || [])
      for (const n of [z.m, z.second])
        if (n?.d === d.i)
          d.load += z.k === "Bags" ? 1.55 : z.k === "Balloons" ? -0.75 : 0;
    if (d.prev != null) {
      const top = scene.decks[d.prev];
      if (
        d.y - top.y < 61 ||
        scene.pins.some((p) => p.d === top.i && p.broken == null)
      )
        d.load += top.load;
    }
    d.load = Math.max(0.2, d.load);
  }
}
function frame(scene, t, tick) {
  // The pale X braces are the fixed rear frame. Foreground members carry the decks.
  for (const d of scene.decks) {
    const { ox: x, oy: y, w } = d;
    g.save();
    g.globalAlpha = 0.4;
    const h = d.guide
      ? scene.decks[d.next]?.oy || 421
      : Math.min(421, y + (d.rise || 30) + 77);
    for (const dir of [-1, 1]) {
      const edge = x + dir * (w / 2 + 7);
      box(edge - 4, y, 8, h - y, 2, "#96735b");
      line(edge, y + 7, x - dir * (w / 2 + 7), h, "#ac8259", 6);
    }
    g.restore();
  }
  for (const d of scene.decks) {
    const { ox: x, oy: y } = d;
    if (d.guide) continue;
    const z = y + d.rise;
    column(
      d.pivot,
      z,
      Math.min(
        424,
        z +
          Math.max(
            36,
            Math.min(
              422 - z,
              ...scene.decks
                .filter((q) => q.ox === x && q.oy > y)
                .map((q) => q.oy - z - 68),
            ),
          ),
      ),
      19,
      d.load,
      t,
    );
    const sx = x - d.dir * 54;
    box(sx - 10, y + 12, 20, 10, 3, "#987662", ink, 1.5);
    line(sx, y + 21, d.pivot, z + 27, "#775c4f", 5);
  }
  for (const p of scene.pins) {
    const d = scene.decks[p.d];
    if (p.what === "weight" || p.broken != null) continue;
    const bottom = d.guide
      ? scene.decks[d.next]?.oy - 8 || 423
      : d.oy + Math.max(47, d.rise + 27);
    const end = Number.isFinite(bottom) ? bottom : 424;
    const y = d.oy + 7,
      load = d.load;
    if (d.guide && d.next != null) {
      for (const dir of [-1, 1])
        line(
          p.x,
          p.y + 12,
          p.x + dir * (d.w / 2 - 15),
          end - 7,
          "#95633a91",
          4,
        );
    }
    column(p.x, y, end, d.guide ? 18 : 13, load, t);
    box(
      p.x - (d.guide ? 19 : 12),
      y,
      d.guide ? 38 : 24,
      10,
      2,
      "#f9bd6e",
      wood,
      1.6,
    );
    if (p.at == null) crack(p.x, p.y + 4, t, 0.6);
  }
}
function ballast() {
  box(-9, -16, 18, 32, 3, "#5b5663", deep, 2);
  for (let j = -12; j < 11; j += 9) path([-7, j + 6, 6, j], null, "#ffd36e", 4);
}
function deck(d, t, scene) {
  const { w, x, y, a } = d,
    r = w / 2,
    hot = Math.min(1, d.load / 5);
  const wobble = scene.world ? 0 : Math.sin(t * 8 + d.i) * 0.008 * hot;
  at(x, y, a + wobble, () => {
    if (d.guide && d.next != null) {
      for (const side of [-1, 1]) {
        const x = side * (r - 6);
        box(x - 5, 2, 10, 47, 2, "#89614f", ink, 1.5);
        box(x - 8, 44, 16, 7, 2, "#f5bb69", ink, 1.6);
      }
    }
    if (!d.guide && d.rise) {
      box(-d.bias - 6, 0, 12, d.rise, 3, "#d98d52", wood);
      for (const side of [-1, 1])
        line(-d.bias, d.rise - 6, -d.bias + side * 29, 4, wood, 4);
    }
    if (!d.guide) box(-d.dir * 65 - 4, -18, 8, 17, 2, "#c47843", ink, 1.5);
    const grad = g.createLinearGradient(-r, 0, r, 0);
    grad.addColorStop(0, "#d6a070");
    grad.addColorStop(
      Math.min(0.89, Math.max(0.11, 0.5 - (d.bias || 0) / w)),
      hot > 0.8 ? "#d35837" : "#ee9554",
    );
    grad.addColorStop(1, "#dfab72");
    const sag = hot * 3;
    g.beginPath();
    g.moveTo(-r, -7);
    g.quadraticCurveTo(0, -7 + sag, r, -7);
    g.lineTo(r, 6);
    g.quadraticCurveTo(0, 6 + sag, -r, 6);
    g.closePath();
    fill(grad, wood, 2);
    line(-r + 3, -4, r - 3, -4, "#ffe1a4", 2);
    for (const s of [-1, 1]) bolt(s * (r - 10), 0);
    const center = -(d.bias || 0);
    crack(center, 0, t, hot);
    if (hot > 0.62)
      for (const sign of [1, -1])
        path(
          [
            center + sign * 6,
            5,
            center + sign * 14,
            -1,
            center + sign * 13,
            3,
            center + sign * 24,
            -2,
          ],
          null,
          "#ffebbf",
          1.7,
        );
    if (d.mass >= 3)
      for (const j of [-1, 1])
        box(j * (r - 24) - 4, -7, 8, 15, 2, "#827682", ink, 1);
    if (
      d.weight &&
      scene.pins.some(
        (p) => p.d === d.i && p.what === "weight" && p.broken == null,
      )
    )
      at(d.dir * 79, 0, 0, ballast);
  });
  if (!d.guide) {
    const x = d.pivot,
      y = d.oy + d.rise;
    oval(x, y, 11, 11, deep, wood, 1);
    oval(x, y, 8, 8, gold, cream, 1.5);
    path([x - 4, y - 3, x, y + 3, x + 4, y - 3], null, ink, 2.3);
  }
}
function badge(x, y, s, color = deep) {
  const w = 14 + 7 * s.length;
  x = Math.min(397 - w / 2, Math.max(3 + w / 2, x));
  y = Math.max(14, Math.min(466, y));
  box(x - w / 2, y - 10, w, 20, 8, color, cream, 1.3);
  text(x, y + 4, s, "white", 12);
}
const seconds = (tick) => (tick / 120).toFixed(2).replace(/0$/, "") + "s";
function wired(scene, t, tick) {
  for (const p of scene.pins) {
    if (p.broken != null) {
      if (p.broken === p.at && tick - p.broken < 12)
        oval(p.x, p.y, 16, 16, "#fffbb2");
      puff(p.x, p.y, (tick - p.broken) / 45);
      continue;
    }
    if (p.at == null) continue;
    const { x, y } = p,
      dir = x < 200 ? -1 : 1;
    const rail = dir < 0 ? 8 : 392;
    path(
      [x, y, x + dir * 12, y + 14, rail, y + 14, rail, 477],
      null,
      "#7e2734",
      3,
    );
    path(
      [x, y, x + dir * 12, y + 14, rail, y + 14, rail, 477],
      null,
      "#fa7661",
      1.3,
    );
    at(x, y, 0, () => {
      box(-11, -8, 22, 16, 4, red, "#70263a", 1.7);
      for (const j of [-6, 6]) line(j, -7, j, 7, "#852538", 2);
      oval(0, 0, 3.8, 3.8, Math.sin(t * 8) > 0 ? "#fff8a2" : "#ff8974", ink, 1);
    });
    const shift = x < 54 ? 1 : x > 346 ? -1 : dir;
    badge(x + shift * 32, y + 26, seconds(Math.max(0, p.at - tick)), "#ad293a");
  }
}
function equipment(scene, G, tick) {
  const { k, d, m, second, b } = G;
  if (k === "Bags" || k === "Balloons") {
    for (const [j, n] of [m, second].entries()) {
      if (!n) continue;
      const q = scene.decks[n.d],
        z = point(q, n.x - q.ox);
      if (k === "Bags")
        at(z.x, z.y, q.a, () => sack(0, 8 + (j && m === second ? 10 : 0)));
      else {
        const bx = Math.min(
            387,
            Math.max(13, z.x + (m === second ? (j ? 13 : -13) : 0)),
          ),
          by = Math.max(69, z.y - 57);
        line(z.x, z.y, bx, by + 11, ink, 1.7);
        oval(z.x, z.y, 5, 5, aqua, cream, 2);
        balloon(bx, by, j ? "#55d5bb" : "#ffb55e");
      }
    }
  }
  if (k === "Rope") {
    const u = point(d, m.x - d.ox);
    if (!G.snap) {
      line(u.x, u.y, second.x, second.y, deep, 5);
      line(u.x, u.y, second.x, second.y, "#efc776", 2.5);
      for (const z of [u, second]) oval(z.x, z.y, 5, 5, aqua, cream, 1.5);
    } else puff(u.x, u.y, (tick - G.snap) / 40);
  }
  if (k === "Pop") {
    const x = m.x,
      y = m.y;
    if (G.flash != null) {
      puff(x, y, (tick - G.flash) / 65, true);
      return;
    }
    const dx = x > 308 || x === 300 ? -1 : 1;
    if (b === -1) {
      if (m.what === "weight")
        box(x - 12, y - 34, 24, 38, 4, "#47eac148", aqua, 3);
      else box(x - 15, y - 6, 30, 45, 4, "#47eac14c", aqua, 3);
    } else if (!scene.world) {
      const a = (b * Math.PI) / 4 - Math.PI / 2;
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, 145, a - 0.863, a + 0.863);
      g.closePath();
      fill("#34e4cd34", aqua, 1.6);
      at(x, y, a, () =>
        path([21, 0, 80, 0, 71, -6, 80, 0, 71, 6], null, aqua, 3),
      );
    }
    const u = x + dx * (d.guide ? 49 : 18),
      v =
        m.what === "weight"
          ? x < 50
            ? y - 75
            : y - 44
          : d.guide
            ? y + 19
            : y + 48;
    line(x, y, u, v, aqua, 2);
    pop(u, v, b === -1 ? 0.65 : (b * Math.PI) / 4);
    badge(u + dx * 34, v, seconds(Math.max(0, G.t - tick)), aqua);
  }
  if (m.landing) {
    const lower = scene.decks[d.next];
    for (const side of [-1, 1]) {
      const x = d.x + side * (d.w / 2 - 7),
        y = lower.y - 8;
      if (k === "Airbag") {
        const h = G.hit ? Math.max(3, 33 * (1 - (tick - G.hit) / 63)) : 9;
        pad(x, y, 29, h);
      }
      if (k === "Spring") spring(x, y, G.hit ? 0 : b * 0.37);
      if (k === "Damper") strut(x, y, Math.max(6, y - d.y - 50), G.spent);
    }
  } else if (k === "Damper") {
    const u = point(d, m.x - d.ox);
    strut(m.x + 14, m.y + 39, Math.max(5, m.y + 39 - u.y - 5), G.spent);
  }
}
export function paint(ctx, bg, scene, time, targets = [], picked = []) {
  g = ctx;
  g.clearRect(0, 0, 400, 480);
  g.drawImage(bg, 0, 0, 400, 480);
  const tick = scene.tick || 0;
  stress(scene);
  frame(scene, time, tick);
  for (const d of scene.decks) deck(d, time, scene);
  for (const q of scene.extras || []) at(q.x, q.y, q.a, ballast);
  for (const [i, p] of scene.pips.entries()) {
    const mood = p.saved
      ? "saved"
      : p.cracked
        ? "dizzy"
        : p.speed > 0.08
          ? "panic"
          : "idle";
    at(p.x, p.y, 0, () => chick(i, time, mood, p.cracks));
  }
  wired(scene, time, tick);
  for (const z of scene.gear || []) equipment(scene, z, tick);
  for (const target of targets) {
    const m = marker(target),
      used = picked.includes(target);
    const r = 13 + Math.sin(time * 5);
    oval(m.x, m.y, r + 3, r + 3, "#fffbd2ab");
    oval(m.x, m.y, r, r, used ? "#23564f" : aqua, "white", 2);
    text(m.x, m.y + 4, used ? "✓" : "+", cream, 15);
  }
  for (const m of picked)
    if (!targets.includes(m)) oval(m.x, m.y, 7, 7, aqua, cream, 2);
}
