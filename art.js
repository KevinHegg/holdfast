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
function piece(p) {
  const { w, h, type, r } = p;
  if (type === "Balloon") {
    path([-4, 23, 0, 16, 4, 23], "#e94d47", ink, 1.4);
    oval(0, -2, 16, 20, "#fa7363", ink, 2);
    oval(-6, -10, 3, 6, "#ffdfbf", null, 0, 0.5);
  } else if (r) {
    oval(0, 0, r, r, p.wheel ? "#c88956" : "#88849c", ink, 2.5);
    if (p.wheel) {
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        path([0, 0, r - 3, 0], null, wood, 4);
      }
      oval(0, 0, 7, 7, "#f6cc80", ink);
    } else {
      oval(-4, -5, 15, 14, "#aca8bd");
      oval(-9, -10, 6, 3, "#dbd3de", null, 0, -0.6);
      oval(9, 9, 4, 3, "#615e77");
      oval(13, 2, 2, 2, "#615e77");
    }
  } else if (p.sweep) {
    box(-w / 2, -h / 2, w, h, 6, "#b74046", ink);
    for (let x = 0; x < 1; x++)
      path([x - 4, -9, x + 3, 0, x - 4, 9], null, cream, 4);
  } else if (p.fixed && !type && !p.fragile) {
    box(-w / 2, -h / 2, w, h, 5, "#a09895", ink, 2);
    for (let y = -h / 2; y < h / 2 - 10; y += 26) {
      box(-w / 2, y, w, 25, 5, "#bcb2a5", "#796566", 1.5);
      for (
        let x = -w / 2 + ((y + h / 2) % 52 ? 20 : 46);
        x < w / 2 - 4;
        x += 49
      )
        path([x, y, x, y + 24], null, "#796566", 1.6);
      path([-w / 2 + 4, y + 4, w / 2 - 5, y + 4], null, "#e2d7bc", 2);
    }
    box(-w / 2, -h / 2, w, 9, 3, "#87ad69", ink, 1.5);
  } else {
    const edge = type ? ink : wood;
    box(
      -w / 2,
      -h / 2,
      w,
      h,
      Math.min(5, h / 2),
      type ? (p.jack ? "#e75b44" : "#5bc1af") : "#d99555",
      edge,
      2.2,
    );
    path(
      [-w / 2 + 4, 3 - h / 2, w / 2 - 4, 3 - h / 2],
      null,
      type ? "#fff1ab" : "#ffd08a",
      2,
    );
    if (!type) {
      for (let j = 8; j < h - 2; j += 8)
        path(
          [
            -w * 0.37,
            j - h / 2,
            -w * 0.1,
            j - h / 2 + 2,
            w * 0.31,
            j - h / 2 - 1,
          ],
          null,
          "#99532f66",
          1.5,
        );
      if (w > 55) oval(-w * 0.17, 1, 7, 2, null, "#a75c37", 1.3);
    }
    if (p.jack)
      for (let x = -30; x <= 30; x += 15)
        path([x - 4, 3, x, -2, x + 4, 3], null, cream, 2);
    for (const side of [-1, 1])
      oval(
        w > h ? side * (w / 2 - 9) : 0,
        h > w ? side * (h / 2 - 10) : 0,
        2.4,
        2.4,
        type ? cream : "#ffe1a2",
        edge,
        1.4,
      );
  }
}
export function icon(canvas, p, i, mood) {
  g = surface(canvas, 64, 54);
  g.translate(32, 27);
  if (!p) {
    g.scale(1.04, 1.04);
    g.translate(0, 3);
    chick(i, 1, mood);
    return;
  }
  if (!p.r && p.type !== "Balloon") {
    g.rotate(-0.42);
    g.scale(50 / p.w, 0.78);
  }
  if (p.jack) {
    box(-38, 1, 76, 22, 3, teal, ink, 3);
    g.translate(0, -7);
  }
  piece(p);
}
function badge(x, y, label) {
  g.save();
  g.translate(Math.max(32, Math.min(368, x)), Math.min(466, Math.max(78, y)));
  box(-29, -10, 58, 20, 10, "#633951");
  g.fillStyle = cream;
  g.font = "600 12px Fredoka";
  g.textAlign = "center";
  g.fillText(label, 0, 4);
  g.restore();
}
export function handle(p) {
  const theta = (p.a * Math.PI) / 180;
  const x = 52 * Math.sin(theta),
    y = -52 * Math.cos(theta);
  if (p.jack && p.y - y < 452 && p.y - y > 20 && p.x - x > 18 && p.x - x < 382)
    return [p.x - x, p.y - y];
  const side =
    p.x + x < 19 || p.x + x > 381 || p.y + y > 452 || p.y + y < 20 ? -1 : 1;
  return [p.x + x * side, p.y + y * side];
}
function dust(x, y, t, amount = 5) {
  for (let i = 0; i < amount; i++) {
    const u = (t + i * 0.351) % 1;
    oval(
      x + Math.sin(i * 43 + 1) * u * 21,
      y + u * 24,
      1 + u * 2,
      1 + u * 2,
      "rgba(255,247,200," + (1 - u) + ")",
    );
  }
}
function stress(p, t) {
  const u = Math.min(1.35, p.stress || 0),
    weak = p.fragile;
  const root =
    p.bolts === 1 ? p.ends.find((e) => e.target).dir * p.w * 0.39 : 0;
  if (!weak && u < 0.3) return;
  g.save();
  g.translate(root, 0);
  if (u > 0.3)
    oval(0, 0, 16, 4, "rgba(255,249,205," + Math.min(0.88, u * 0.65) + ")");
  path([-6, -p.h / 2, -1, -2, -5, 1, 2, p.h / 2], null, "#783e37", 1.6);
  path([-4, 1, -13, 2], null, "#713934", 1.2);
  if (u > 0.55 || weak) {
    path([3, 3, 12, -4, 7, -2, 15, -10], null, "#ffeaab", 2);
    dust(1, 4, t * 1.8, 7);
  }
  g.restore();
}
function brace(p, t, ok, active) {
  const u = Math.min(1.5, p.stress || 0),
    h = p.h / 2,
    w = p.w / 2;
  const sag = Math.min(11, Math.sqrt(u) * 6);
  const start = p.ends[0].target ? 0 : sag,
    end = p.ends[1].target ? 0 : sag;
  const curve = (dy) =>
    g.quadraticCurveTo(0, sag * (p.bolts === 2 ? 1.7 : 0.45) + dy, w, end + dy);
  g.beginPath();
  g.moveTo(-w, start - h);
  curve(-h);
  g.lineTo(w, end + h);
  g.quadraticCurveTo(0, sag * (p.bolts === 2 ? 1.7 : 0.45) + h, -w, start + h);
  g.closePath();
  fill(u > 0.8 ? "#ffd790" : "#59bcaa", active && !ok ? "#c63526" : ink, 2);
  g.beginPath();
  g.moveTo(-w, start - h + 3);
  curve(-h + 3);
  fill(null, "#c3f4c5", 1.8);
  g.save();
  g.translate(0, p.bolts === 1 ? 0 : sag * 0.8);
  stress(p, t);
  g.restore();
  for (const e of p.ends) {
    if (!active && !e.target) continue;
    const x = e.dir * (w - 6),
      y = e.target ? 0 : sag;
    const attached = e.target && ok;
    oval(x, y, 7, 7, attached ? "#19864c" : "#c83f32", "#fffce7", 1.6);
    if (attached) {
      path([x - 3, y - 1, x - 1, y + 2, x + 4, y - 3], null, "white", 1.9);
    } else path([x - 3, y - 3, x + 3, y + 3], null, "white", 2);
    if (!attached) path([x - 3, y + 3, x + 3, y - 3], null, "white", 2);
  }
}
function beads(p, tick) {
  const u = (tick - p.broken) / 60;
  if (u >= 1) return;
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.angle || 0);
  g.globalAlpha = 1 - u;
  for (const d of [-1, 1]) {
    g.save();
    g.translate(d * (p.w / 4 + u * 12), 120 * u * u);
    g.rotate(d * -u * 1.4);
    box(
      -p.w / 4,
      -p.h / 2,
      p.w / 2 - 3,
      p.h,
      3,
      p.brace ? "#69bdac" : "#e2a163",
      wood,
    );
    g.restore();
  }
  dust(0, 0, u, 15);
  g.restore();
}
function backdrop(items) {
  // Truss and outer posts define the independent work areas.
  for (const x of [0, 200, 400]) {
    box(x - 7, 71, 14, 354, 5, "#ad7952", "#764e41", 2);
    for (let y = 78; y < 416; y += 23) {
      path([x - 5, y + 15, x + 5, y], null, "#f5c37f", 3);
      oval(x, y, 2, 2, "#f7de99", wood, 1);
    }
  }
  for (const p of items.filter((p) => p.fragile && !p.broken)) {
    const cx = p.x < 200 ? 96 : 304;
    for (const d of [-1, 1]) {
      const a = cx + d * 92,
        b = p.x + d * (p.w / 2 - 5);
      path([a, p.y - 58, b, p.y], null, wood, 3);
      path([a, p.y - 58, b, p.y], null, "#fde3ab", 1.5);
      oval(a, p.y - 58, 3, 3, "#ffe685", wood);
    }
  }
}
export function paint(ctx, bg, items, balloon, t, sim, selected, ok, level) {
  g = ctx;
  g.clearRect(0, 0, 400, 480);
  g.drawImage(bg, 0, 0, 400, 480);
  const tick = sim?.tick || 0,
    line = sim?.line ?? 412;
  backdrop(items);
  if (level.rise) {
    if (line < 412) {
      box(6, 426, 90, 42, 6, "#ffce5e");
      path([15, 458, 39, 438, 46, 446, 77, 439], null, "#edaf40", 3);
    }
    const high = 412 - level.rise;
    if (tick < level.delay + 144) {
      g.setLineDash([6, 5]);
      path([0, high, 400, high], null, "#9b622a", 2);
      g.setLineDash([]);
    }
    if (line < 412) {
      box(0, line, 400, 413 - line, 0, "#ffcd61");
      for (let j = 0; j < 170; j++) {
        const y = line + ((j * 31) % (413 - line)),
          x = (j * 73) % 400;
        path([x, y, x + 7, y + 4], null, j % 2 ? "#ffe79c" : "#eab24d", 3);
      }
      path([0, line, 400, line], null, "#98632d", 2);
    }
  }
  let i = 0;
  for (const p of [
    ...items.filter((p) => !p.pip),
    ...items.filter((p) => p.pip),
  ]) {
    if (p.broken) {
      beads(p, tick);
      continue;
    }
    g.save();
    g.translate(p.x, p.y);
    if (!p.pip)
      g.rotate(
        (p.angle ?? ((p.a || 0) * Math.PI) / 180) +
          (!sim && p.fragile ? 0.014 * Math.sin(t * 9 + p.x) : 0),
      );
    if (p.jack) {
      if (!sim) {
        g.save();
        g.globalAlpha = 0.48;
        g.setLineDash([5, 4]);
        box(-p.w / 2, -87, p.w, 18, 5, "#ff9b62", ink);
        path([0, 0, 0, -76], null, ink, 2);
        path([-8, -59, 0, -68, 8, -59], null, ink, 3);
        g.restore();
      }
      const d = Math.hypot(p.x - (p.ox ?? p.x), p.y - (p.oy ?? p.y));
      box(-11, 0, 22, d + 10, 4, "#9fc6bc", ink);
      for (let y = 10; y < d; y += 12) path([-10, y, 10, y + 7], null, teal, 3);
    }
    if (p.type && !p.brace)
      box(
        -p.w / 2 - 3,
        -p.h / 2 - 3,
        p.w + 6,
        p.h + 6,
        p.r ? 26 : 6,
        null,
        p === selected && !ok ? "#cf3224" : "#fffde8",
        3,
      );
    if (p.brace) brace(p, t, p !== selected || ok, !sim);
    else if (!p.pip) {
      piece(p);
      if (p.ice) {
        box(-p.w / 2, -p.h / 2, p.w, p.h, 5, "#95e4f2", "#427b93");
        for (let x = -p.w / 2 + 8; x < p.w / 2 - 6; x += 21)
          path([x, 5, x + 8, -5], null, "#f2ffff", 3);
      }
      if (p.strain > 0.18) {
        const x = Math.min(p.w * 0.4, Math.max(-p.w * 0.4, p.strainX || 0));
        g.save();
        g.translate(x, 0);
        oval(
          0,
          0,
          Math.min(p.w * 0.43, 19),
          5,
          "rgba(255,252,205," + Math.min(0.9, p.strain) + ")",
        );
        if (p.strain > 0.46)
          path([-6, -5, 1, 2, 6, -7, 4, -2, 10, -9], null, "#fff4c9", 2);
        g.restore();
      }
      if (p.fragile || p.stress) stress(p, t);
      if (p.latch) path([-10, -4, 0, 4, 10, -4], null, "#b63734", 3);
    } else {
      const mood =
        p.saved !== undefined
          ? p.saved
            ? "saved"
            : "dizzy"
          : p.y >= line || p.pin >= 36
            ? "dizzy"
            : p.speed > 0.04
              ? "panic"
              : "idle";
      chick(i++, t, mood, p.cracks);
    }
    g.restore();
  }
  if (balloon && !balloon.target) {
    g.save();
    g.translate(balloon.x, balloon.y);
    piece(balloon);
    g.restore();
  }
  if (balloon?.target) {
    const b = balloon,
      q = b.target;
    if (sim) {
      b.x = Math.min(
        q.x < 200 ? 174 : 382,
        Math.max(q.x < 200 ? 18 : 226, q.x + b.dx),
      );
      b.y = Math.min(449, Math.max(28, q.y + b.dy));
    }
    const r = q.r || 0;
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.angle || 0);
    box(
      -(r || q.w / 2) - 4,
      -(r || q.h / 2) - 4,
      (r * 2 || q.w) + 8,
      (r * 2 || q.h) + 8,
      r ? 24 : 6,
      null,
      "#fff",
      5,
    );
    box(
      -(r || q.w / 2) - 4,
      -(r || q.h / 2) - 4,
      (r * 2 || q.w) + 8,
      (r * 2 || q.h) + 8,
      r ? 24 : 6,
      null,
      "#e54739",
      2.6,
    );
    g.restore();
    const y = q.y - (r || q.h / 2);
    const anchorX = q.r
      ? q.x
      : q.x + Math.max(-q.w / 2 + 6, Math.min(q.w / 2 - 6, b.x - q.x));
    const tie = q.r ? q.x : anchorX;
    path([tie, y, b.x, b.y + 20], null, cream, 4);
    path([tie, y, b.x, b.y + 20], null, ink, 1.7);
    oval(tie, y, 4, 4, "#ffed94", ink, 1.4);
    g.save();
    g.translate(b.x, b.y);
    piece(b);
    g.restore();
  }
  const counter = (delay) =>
    Math.max(0.1, (delay - tick) / 120).toFixed(1) + "s";
  if (level.rise && tick < level.delay + 144)
    badge(
      200,
      412 - level.rise,
      tick < level.delay ? "↑ " + counter(level.delay) : "Rising",
    );
  for (const p of items) {
    if (p.jack && tick < 240)
      badge(
        p.x + (selected === p ? (p.x < 200 ? 36 : -36) : 0),
        p.y + 25,
        ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][Math.round(p.a / 45) % 8] +
          " " +
          counter(240),
      );
    if (p.rock && tick < p.drop) {
      path([52, 104, 85, 104, 85, 133], null, ink, 2);
      path([80, 127, 85, 134, 90, 127], null, ink, 2);
      badge(93, 91, "→ " + counter(p.drop));
    }
    if (p.sweep && tick < p.delay) {
      g.setLineDash([4, 4]);
      path([p.x, 305, 381, 305], null, "#ae3841", 2);
      g.setLineDash([]);
      path([373, 300, 381, 305, 373, 310], null, "#ae3841", 3);
      badge(304, 293, "→ " + counter(p.delay));
      for (const x of [225, 383])
        path([x - 4, 383, x, 388, x + 4, 383], null, "#ae3841", 3);
    }
  }
  if (selected && !selected.r && selected.type !== "Balloon") {
    const [x, y] = handle(selected);
    path([selected.x, selected.y, x, y], null, ink, 1.5);
    oval(x, y, 15, 15, "#fff9e5", ink, 1.6);
    g.beginPath();
    g.arc(x, y, 7, -1, 3.9);
    fill(null, ink, 2);
    path([x + 1, y - 7, x + 8, y - 8, x + 6, y - 1], ink);
  }
}
