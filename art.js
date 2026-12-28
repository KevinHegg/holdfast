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
function charge(s, p, t) {
  const verb = p.verb;
  let { x, y } = p;
  if (p.cargo && s.fold && p.broken == null) {
    const angle = s.decks[0].a;
    x = 200 - 71 * Math.cos(angle) - 41 * Math.sin(angle);
    y = 191 - 71 * Math.sin(angle) + 41 * Math.cos(angle);
  }
  if (p.fired != null) {
    const dt = (s.tick - p.fired) / 46;
    if (dt < 0.22) oval(x, y, 20, 20, "#ffef82");
    puff(x, y, dt);
  }
  if (p.broken != null) {
    if (p.reason === "overload") {
      puff(x, y, (s.tick - p.broken) / 62);
      tag(x, y, p.id + " snapped", "#924532", 12);
    }
    return;
  }
  const edited = !!verb;
  if (p.at != null && p.fired == null && verb !== "Sever") {
    const edge = x <= 200 ? 10 : 390;
    const wire = [x, y, x, y + 14, edge, y + 14, edge, 449];
    path(wire, null, "#853c39", 3.6);
    path(wire, null, "#f37760", 1.7);
    box(x - 15, y - 10, 30, 20, 4, red, "#70263a", 2);
    for (const dx of [-9, 9]) line(x + dx, y - 8, x + dx, y + 8, "#8f1d35", 3);
    oval(x, y, 4, 4, Math.sin(t * 8) > 0.1 ? "#fff6ae" : "#ff957b", wood, 1);
  }
  const tx = p.cargo
    ? Math.min(350, x + 52)
    : s.hinge
      ? x
      : p.i === 3
        ? x + 59
        : x + 62;
  const ty = p.cargo ? y : s.hinge ? y + 32 : y;
  const label =
    p.id +
    (p.fired != null
      ? " held"
      : p.at == null
        ? " · " + p.limit + " max"
        : "  " + seconds(Math.max(0, p.at - s.tick)));
  tag(
    tx,
    ty,
    label,
    p.at != null && p.fired == null
      ? verb === "Delay" || verb === "Sever"
        ? aqua
        : "#ad2e39"
      : deep,
    13,
  );
  if (edited)
    tag(
      p.cargo ? x + 48 : s.hinge ? x - 2 : p.i === 3 ? x : 137,
      p.cargo ? y + 27 : s.hinge ? y - 27 : p.i === 3 ? y + 32 : y,
      { Brace: "Ⅱ Brace", Delay: "+1 s", Sever: "✂ Cut" }[verb],
      aqua,
      12,
    );
}
function lever(s, t) {
  const d = s.decks[0];
  column(200, 192, 422, 31, 4, t);
  for (const side of [-1, 1]) {
    line(200, 371, 200 + side * 52, 415, wood, 12);
    line(200, 371, 200 + side * 52, 415, "#d59558", 8);
  }
  for (const p of s.pins)
    if (p.side != null && p.broken == null) {
      column(p.x, 195, 422, 23, (p.load / p.limit) * 5, t);
      box(p.x - 22, 199, 44, 10, 3, "#dda461", wood, 2);
      tag(p.x, 374, "max " + p.limit, p.verb === "Brace" ? aqua : wood, 13);
    }
  at(d.x, d.y, d.a, () => {
    plank(0, 0, d.w, Math.max(...s.arms) / 8, t);
    if (s.pins[2]?.broken == null && s.pins[2]) {
      line(-71, 7, -71, 82, ink, 9);
      line(-71, 7, -71, 82, "#b28051", 4);
      iron(-71, 83);
    }
    for (const [i, name] of ["L", "R"].entries())
      if (s.plan.includes("Counterweight " + name)) {
        const x = i ? 143 : -143;
        sack(x, -15);
        sack(x, -26);
        tag(x, -49, "+3", aqua, 13);
      }
  });
  if (s.cargo)
    iron(
      s.cargo.translation().x * 40,
      Math.min(426, s.cargo.translation().y * 40),
    );
  oval(200, 192, 16, 16, "#926138", wood);
  oval(200, 192, 12, 12, gold, paper, 2);
  path([193, 188, 200, 197, 207, 188], null, ink, 3);
  if (!s.fold) {
    tag(s.pins[2] ? 243 : 200, 226, "HINGE", wood, 11);
    for (const i of [0, 1]) {
      const x = i ? 282 : 118;
      const extra = !i && s.arms[0] !== s.base[0];
      tag(
        x,
        110,
        (i ? "Right  " : "Left  ") +
          (extra ? s.base[0] + " + 6 = " : "") +
          s.arms[i],
        deep,
        16,
      );
      line(x, 126, x, 134, ink, 2);
      path([x - 4, 131, x, 136, x + 4, 131], null, ink, 2);
    }
  }
}
function iron(x, y) {
  box(x - 23, y - 17, 46, 34, 5, "#5b5360", deep, 2);
  for (const dx of [-19, 15]) box(x + dx, y - 13, 4, 26, 1, gold);
  text(x, y + 6, "6", paper, 19);
}
function tower(s, t) {
  const { decks, pins, cushions } = s;
  for (const x of [49, 351]) {
    box(x - 4, 108, 8, 311, 3, "#a87e62", "#8d644c");
    for (let y = 128; y < 408; y += 37) bolt(x, y);
  }
  for (const d of decks) {
    const p = pins[d.i],
      below = decks[d.i + 1];
    if (p.broken == null && !d.falling && !d.on) {
      column(200, d.y + 7, below?.y - 6 || 422, 22, (p.load / p.limit) * 5, t);
      if (below) {
        for (const dir of [-1, 1])
          line(200, d.y + 58, 200 + dir * 39, d.y + 7, "#a27047", 6);
        if (!s.lost)
          tag(
            202,
            d.y + 78,
            "limit " + p.limit,
            p.verb === "Brace" ? aqua : wood,
            12,
          );
      }
    }
    if (!s.lost && d.y < 449) {
      plank(200, d.y, d.w, p.load / p.limit, t);
      if (!s.world) tag(328, d.y - 25, "load " + d.load, deep, 12);
      if (!d.i && pins[3].broken == null && !d.falling && !d.on)
        box(56, d.y + 7, 157, 10, 3, "#c28247", wood, 1.5);
    }
    if (!below) continue;
    const bag = cushions[d.i];
    if (s.lost) continue;
    if (!s.world) {
      g.setLineDash([4, 4]);
      box(
        298,
        below.y - 85,
        89,
        36,
        12,
        "#fffae9e8",
        bag.set ? aqua : wood,
        1.7,
      );
      g.setLineDash([]);
      text(
        342,
        below.y - 62,
        bag.set ? "✓ 1×" : d.i ? "Lower" : "Upper",
        bag.set ? aqua : ink,
        14,
      );
    }
    for (const x of [62, 338])
      if (bag.set) {
        const h =
          bag.hit == null ? 12 : Math.max(3, 28 - (s.tick - bag.hit) * 0.6);
        pad(x, below.y - 9, 29, h);
      }
  }
}
export function paint(ctx, bg, s, t) {
  g = ctx;
  g.clearRect(0, 0, 400, 480);
  g.drawImage(bg, 0, 0, 400, 480);
  if (s.hinge) lever(s, t);
  else tower(s, t);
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
