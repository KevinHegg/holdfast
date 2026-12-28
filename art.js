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
function sack(x, y) {
  box(x - 13, y - 6, 26, 12, 5, "#d99d63", ink, 1.6);
  line(x - 8, y - 3, x + 7, y - 3, "#ffdf96");
  for (let j = -6; j <= 6; j += 4)
    line(x + j, y + 2, x + j + 1, y + 4, wood, 1);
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
import { seconds } from "./sim.js";
const paper = "#fffae9";
function tag(x, y, title, color = deep, size = 14, w = 0) {
  g.font = "600 " + size + "px Fredoka";
  w = w || g.measureText(title).width + 17;
  box(x - w / 2, y - 11, w, 22, 8, color, paper, 1.4);
  text(x, y + size * 0.34, title, paper, size);
}
function plank(x, y, w, heat, t) {
  const h = Math.min(1, heat);
  const sag = h * 5;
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
  fill(h > 0.85 ? "#da7149" : "#e9a765", wood, 2);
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
  if (h > 0.58) crack(6, 0, t, h);
  g.restore();
}
import { fmt } from "./sim.js";
import { docks } from "./levels.js";
const steel = "#667285",
  iron = "#443844";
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
function charge(s, p, t) {
  const { x, y, verb, id } = p;
  if (p.fired != null) {
    const u = (s.tick - p.fired) / 48;
    if (u < 0.22) oval(x, y, 22, 22, "#ffef82");
    puff(x, y, u);
    return;
  }
  if (verb !== "Sever") {
    const edge = x <= 200 ? 8 : 392,
      wire = [x, y, x, y + 11, edge, y + 11, edge, 449];
    path(wire, null, "#853c39", 3.6);
    path(wire, null, "#ff8467", 1.7);
    box(x - 15, y - 10, 30, 20, 4, red, "#70263a", 2);
    for (const dx of [-9, 9]) line(x + dx, y - 8, x + dx, y + 8, "#8f1d35", 3);
    oval(x, y, 4, 4, Math.sin(t * 8) > 0.1 ? "#fff6ae" : "#ff957b", wood, 1);
  }
  tag(
    x,
    verb === "Sever"
      ? id === "D"
        ? y + 31
        : s.posts[id]
          ? y + 26
          : y
      : y + 25,
    (verb === "Sever"
      ? "✂ "
      : verb === "Delay"
        ? "+ "
        : verb === "Brace"
          ? "Ⅱ "
          : "") +
      id +
      "  " +
      seconds(Math.max(0, p.at - s.tick)),
    verb ? aqua : "#ad2e39",
    13,
  );
}
function card(x, y, w, rows) {
  const h = 12 + rows.length * 21;
  box(x - w / 2 + 1, y + 3, w, h, 12, "#4b354330");
  box(x - w / 2, y, w, h, 12, "#fff9e9f7", "#c39260", 1.6);
  rows.forEach((r, i) =>
    text(x, y + 21 + i * 21, r, i ? ink : aqua, i ? 14 : 15),
  );
}
function support(s, id, x, y, ty, load, t) {
  const p = s.posts[id],
    broken = p.broken != null,
    braced = s.moves[id] === "Brace";
  const force = s.world ? p.load : load;
  column(x, broken ? 389 : y, 413, braced ? 36 : 24, (5 * force) / p.limit, t);
  if (broken) puff(x, y + 13, (s.tick - p.broken) / 55);
  else if (braced)
    for (let h = y + 12; h < 400; h += 32) box(x - 22, h, 44, 9, 3, mint, aqua);
  tag(
    x,
    ty,
    (braced ? "Ⅱ " : "") + id + "  " + fmt(force) + " / " + p.limit,
    broken ? "#a23f2d" : braced ? aqua : deep,
    14,
  );
  if (broken)
    tag(x, ty + 24, s.moves[id] === "Sever" ? "cut" : "snapped", "#a23f2d", 12);
  return !broken;
}
function pulley(s, d, x, y, width) {
  const on = s.values.Pulley;
  const drop =
    s.force < s.l.min
      ? 0
      : Math.max(
          0,
          Math.min(d.y - d.oy, (s.travel || s.n * 3) * (s.l.unit || 18)),
        );
  const end = d.oy + drop;
  if (on) {
    rod(x - width, y, x + width, y);
    for (let j = 0; j < s.n; j++) {
      const u = x + width * ((j * 2) / (s.n - 1) - 1);
      rod(u, y, u, end, "#fcd581", 2);
      wheel(u, y, 8, drop / 12);
      bolt(u, end, 5);
    }
  }
  if (!s.world || on)
    tag(x, y, on ? s.n + " ropes" : "＋ Pulley", on ? aqua : deep);
}
function screw(s, x, top, ty) {
  const enabled = s.values.Jack,
    miss =
      enabled &&
      !s.jack &&
      s.pins.find((q) => q.id === (s.l.type === "jack" ? "A" : "C")).fired !=
        null;
  if (s.world && !enabled) return;
  const h = miss ? 0 : enabled ? Math.min(1, s.tick / 180) : 0;
  const y = 355 - (355 - top) * h;
  if (enabled && !s.world) {
    g.setLineDash([5, 6]);
    box(x - 15, top, 30, 355 - top, 5, "#b8ffe533", aqua);
    g.setLineDash([]);
  }
  rod(x, y, x, 391, "#95c3c2", 16);
  for (let i = y + 10; i < 391; i += 10) line(x - 8, i, x + 8, i - 5, ink, 2);
  box(x - 28, y - 6, 56, 12, 4, gold, ink);
  box(x - 23, 374, 46, 33, 6, enabled ? aqua : steel, ink);
  box(x - 32, 402, 64, 11, 3, steel, ink);
  wheel(x, 386, 15, h * 19);
  tag(
    s.l.type === "bridge" ? 323 : x,
    ty,
    miss
      ? "Missed"
      : enabled
        ? h === 1
          ? "J " + (s.jackLoad || 0) + " / 24"
          : "J " + seconds(180 - s.tick) + " · 24"
        : "＋ Jack 1.5s",
    enabled ? aqua : deep,
    13,
  );
}
function press(s, t) {
  const { l, r, n, values: v, posts } = s,
    d = s.decks[0],
    on = v.Lever || v.Pulley;
  const load =
    on && s.line <= (posts.T?.limit ?? Infinity) && s.force >= l.min
      ? s.force
      : 0;
  if (s.pins.find((q) => q.id === "A").fired == null)
    column(69, 186, 412, 24, (5 * l.weight) / s.caps.A, t);
  const intact = support(s, "B", 331, 208, 340, load, t);
  const dy =
    posts.T?.broken != null || s.force < l.min
      ? 0
      : Math.min(Math.max(0, d.y - d.oy), Math.min(s.clear, s.travel) * l.unit);
  if (l.tools.includes("Pulley")) {
    pulley(s, d, 102, 88, 70);
    if (v.Pulley) {
      rod(172, 88, 331, 88, gold, 2);
      wheel(331, 88, 9, dy / 11);
      if (intact) rod(331, 88, 331, 206, gold, 2);
      box(324, 180 - (80 * dy) / (s.travel * l.unit), 14, 16, 3, aqua, ink);
    }
  }
  if (l.tools.includes("Lever")) {
    const pivot = 102 + (229 * r) / (r + 1);
    const angle = -Math.atan2(dy, pivot - 102);
    const end = 192 - dy / r;
    if (v.Lever) {
      if (intact) rod(331, 208, 331, end);
      rod(102, 192 + dy, 331, end, "#3fa994", 11);
      at(pivot, 192, angle, () => {
        for (let i = -4; i <= 4; i++) line(i * 12, -4, i * 12, 1, cream, 1.5);
      });
      column(pivot, 219, 413, 15, 1, t);
      path(
        [pivot - 19, 220, pivot, 184, pivot + 19, 220, pivot - 19, 220],
        gold,
        ink,
        2,
      );
      wheel(pivot, 192, 10, angle);
      bolt(102, 192 + dy, 6);
      bolt(331, end, 6);
    } else if (!s.world) {
      g.setLineDash([6, 5]);
      line(102, 194, 331, 194, ink, 2);
      g.setLineDash([]);
    }
    if (!s.world)
      tag(
        152,
        210,
        v.Lever ? r + ":1 lever" : "＋ Lever",
        v.Lever ? aqua : deep,
        13,
      );
  }
  if (!s.world || (on && s.moves.B !== "Sever")) {
    const rows = [l.weight + " load  ·  " + l.stroke + " stroke"];
    if (l.min) rows.push("Line " + fmt(s.line) + " / 6  ·  B ≥ 8");
    if (on)
      rows.push(
        l.weight + " ÷ " + n + " × " + r + " = " + fmt(s.force) + " force",
        s.travel + " drop in " + fmt(s.duration) + "s",
        fmt(s.speed) + " /s  ·  max 3",
      );
    else
      rows.push(
        l.tools.length === 2 ? "Line → brake" : "Connect to B",
        l.tools.includes("Lever")
          ? "Launch above 3 /s"
          : "Anchor limit " + posts.B.limit,
      );
    if (!s.world) card(293, 56, 198, rows);
    else
      card(285, 245, 177, [
        posts.T?.broken != null
          ? "Line snapped"
          : s.force < l.min
            ? "Brake slipped"
            : fmt(s.force) + " force · " + fmt(s.speed) + " /s",
        posts.T?.broken != null
          ? fmt(s.line) + " / 6"
          : s.force < l.min
            ? fmt(s.force) + " < " + l.min
            : fmt(Math.min(s.travel, s.clear)) +
              " drop in " +
              fmt(s.duration * Math.min(1, s.clear / s.travel)) +
              "s",
      ]);
  }
  if (!s.world) {
    const u = l.unit;
    for (let k = 0; k < s.clear; k++) {
      const y = 180 + k * u;
      line(5, y, 14, y, ink);
      if (k) text(23, y + 4, k, ink);
    }
    tag(155, 397, "Hay at " + fmt(s.clear), deep, 13);
  }
}
function jackLevel(s, t) {
  const d = s.decks[0];
  if (s.pins.find((p) => p.id === "A").fired == null)
    column(63, 166, 412, 28, (5 * d.load) / s.caps.A, t);
  if (
    support(
      s,
      "B",
      322,
      234,
      278,
      s.jack ? 0 : s.moves.D === "Sever" ? 6 : d.load,
      t,
    )
  )
    plank(322, 240, 68, 0.5, t);
  screw(s, 210, 196, 315);
  const y = s.released
    ? Math.min(395, 213 + 360 * (s.tick / 120) ** 2)
    : d.y + 54;
  if (!s.released) rod(137, d.y, 137, y);
  box(105, y - 18, 64, 36, 7, steel, iron);
  text(137, y + 5, "D · 12", cream, 15);
  if (!s.world && s.moves.D !== "Sever")
    tag(135, 245, s.moves.D ? "Ⅱ Link" : "Cargo", s.moves.D ? aqua : deep, 13);
  tag(
    194,
    79,
    s.released
      ? "6 load"
      : s.moves.D === "Sever"
        ? "18 − 12 = 6"
        : "6 deck + 12 cargo",
    deep,
    15,
  );
  if (!s.world && !s.values.Jack) tag(212, 343, "24 max", deep, 13);
}
function switchback(s, t) {
  const d = s.decks[0],
    r = s.route;
  if (s.pins.find((p) => p.id === "A").fired == null)
    column(54, 155, 412, 22, (5 * s.l.weight) / s.caps.A, t);
  for (const [id, q] of Object.entries(docks)) {
    const x = q.x,
      soft = s.moves[id] === "Cushion",
      here = r?.dock === id;
    const load = q.base + (here ? 6 * (soft ? 1 : r.mult) : 0);
    if (support(s, id, x, 347, 377, load, t)) {
      if (id === "N") plank(x, 340, 82, load / s.posts.N.limit, t);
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
      for (let i = -20; i <= 20; i += 10)
        line(x + i - 3, 345, x + i + 3, 335, ink, 3);
      if (!s.world)
        tag(
          x,
          355,
          soft ? "Cushion" : id === "N" ? "Near +0" : "Far +2",
          soft ? aqua : deep,
          12,
        );
    }
  }
  if (r) {
    const cart = s.values.Cart;
    if (cart) rod(70, 166, 70, 338, steel, 4);
    rod(70, cart ? 338 : 162, r.x, 338, aqua, 6);
    if (cart && d.fail == null)
      for (let dx of [-32, 32]) wheel(d.x + dx, d.y + 10, 9, d.x / 9);
    if (!s.world) {
      g.setLineDash([5, 4]);
      box(r.x - 51, 282, 102, 48, 8, "#4aedce20", aqua, 2);
      g.setLineDash([]);
      tag(r.x, 273, (r.dock || "gap") + " · x " + r.x, aqua, 13);
    }
  }
  card(282, 66, 200, [
    "Sled 6 · drop 176",
    r
      ? (s.values.Cart ? "Cart " + s.values.Cart : r.angle + "° ramp") +
        " · " +
        r.mult +
        "× hit"
      : "Aim for the stripes",
    r
      ? "Run " + (r.x - 70) + " · " + r.duration + "s"
      : "N at 198  ·  F at 312",
  ]);
  if (!s.world) tag(73, 177, r ? labelRoute(s) : "＋ Route", r ? aqua : deep);
}
function labelRoute(s) {
  return s.values.Cart ? s.values.Cart + " cart" : s.route.angle + "° ramp";
}
function bridge(s, t) {
  const [a, b, c] = s.decks;
  const wedge = s.values.Wedge;
  for (const p of s.pins)
    if ("ABC".includes(p.id) && p.fired == null)
      column(
        p.x,
        151,
        322,
        18,
        (5 * s.decks.find((d) => d.id === p.id).load) / s.caps[p.id],
        t,
      );
  const left = support(s, "M", 107, 320, 370, 12 - s.shift, t);
  const right = support(
    s,
    "N",
    300,
    320,
    370,
    s.jack ? 0 : (9 + s.shift) / s.n,
    t,
  );
  if (left) {
    plank(114, 322, 189, (12 - s.shift) / s.posts.M.limit, t);
    if (a.fail == null) rod(41, 321, 41, 216);
    if (wedge !== "Split" && b.fail == null)
      rod(171, 321, 171, wedge === "Lock" ? 204 : 216);
  }
  if (right) {
    plank(
      303,
      322,
      151,
      (s.jack ? 0 : (9 + s.shift) / s.n) / s.posts.N.limit,
      t,
    );
    if (!s.jack && c.fail == null) rod(366, 321, 366, 152 + 54 * s.n);
  }
  if (wedge && b.fail == null) {
    const split = wedge === "Split",
      y = split ? 218 : 206;
    rod(247, s.jack ? 295 : 321, 247, y - 4, aqua);
    rod(210, y - 2, 247, y - 2, aqua, 4);
    if (s.jack) rod(247, 295, 358, 295, aqua);
    at(211, y + 7, split ? Math.min(1, (b.y - 145) / 54) * 0.7 : 0, () => {
      path([-34, 10, 36, -12, 36, 10, -34, 10], gold, ink, 2);
      bolt(0, 0, 6);
    });
  }
  if (!s.world || wedge)
    tag(
      168,
      280,
      wedge
        ? wedge + " · M" + (6 - s.shift) + (s.jack ? " J" : " N") + s.shift
        : "＋ Wedge",
      wedge ? aqua : deep,
      13,
    );
  if (!s.world || s.values.Jack) screw(s, 358, 190, 279);
  pulley(s, c, 332, 73, 53);
  if (!s.world) {
    tag(68, 86, "A · 6");
    tag(200, 86, "B · 6");
    tag(332, 95, "C · 9", deep, 12);
    if (s.values.Pulley)
      tag(
        281,
        345,
        s.jack ? "Jack bypass" : 3 * s.n + " drop · " + fmt(0.4 * s.n) + "s",
        aqua,
        12,
      );
  }
}
export function paint(ctx, bg, s, t) {
  g = ctx;
  g.clearRect(0, 0, 400, 480);
  g.drawImage(bg, 0, 0, 400, 480);
  ({ press, jack: jackLevel, ramp: switchback, bridge })[s.l.type](s, t);
  for (const d of s.decks) {
    if (d.y > 460) continue;
    plank(d.x, d.y, d.w, d.fail != null ? 1 : 0.55, t);
  }
  for (const p of s.pins) charge(s, p, t);
  for (const [i, p] of s.pips.entries()) {
    const mood = p.saved
      ? "saved"
      : p.cracked
        ? "dizzy"
        : p.speed > 0.08
          ? "panic"
          : "idle";
    at(p.x, p.y, 0, () => chick(i, t, mood, p.cracks));
  }
}
