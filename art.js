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
function chick(i, t, mood) {
  const c = palette[i % 8],
    panic = mood === "panic",
    dizzy = mood === "dizzy",
    happy = mood === "saved";
  const wave = Math.sin(t * 4 + i * 1.75);
  g.save();
  g.translate(0, happy ? -Math.abs(wave) * 5 : 0);
  g.rotate(dizzy ? 0.22 : wave * (panic ? 0.14 : 0.055));
  for (const side of [-1, 1]) {
    oval(side * 7, 14, 4.6, 2.6, "#f3a33b", ink, 1.3);
    oval(
      side * (happy || panic ? 17 : 14),
      happy ? -6 : panic ? Math.sin(t * 32) * 6 : 5,
      4,
      7,
      c,
      ink,
      1.5,
      side * (happy ? 0.85 : panic ? 1.3 : -0.5),
    );
  }
  g.beginPath();
  g.moveTo(0, -17);
  g.bezierCurveTo(18, -17, 25, 16, 0, 15);
  g.bezierCurveTo(-25, 16, -18, -17, 0, -17);
  fill(c, ink, 1.8);
  oval(0, 8, 10, 6, "#fffbdf75");
  oval(-3, -18, 2.3, 5, c, ink, 1.3, -0.7);
  oval(2, -18, 2.2, 4.5, c, ink, 1.3, 0.55);
  for (const side of [-1, 1]) {
    const x = side * 6;
    oval(x * 1.7, 4, 3, 1.8, "#ee737599");
    if (dizzy) {
      const pts = [];
      for (let a = 0; a < 13; a += 0.35)
        pts.push(x + a * 0.28 * Math.cos(a), -2 + a * 0.28 * Math.sin(a));
      path(pts, null, ink, 1.25);
    } else if (happy || (!panic && (t + i * 0.7) % 4 < 0.13))
      path([x - 2.8, -1, x, -4, x + 2.8, -1], null, ink, 1.8);
    else {
      if (panic) oval(x, -2, 5, 6, "white", ink, 1);
      oval(x, -2, panic ? 2.5 : 3.1, 4, "#392735");
      oval(x - 1, -3.5, 1.1, 1.3, "white");
    }
  }
  if (panic || happy) oval(0, 4, 2.8, 3, "#ad4943", ink, 1);
  path([-3, 2, 0, 0, 3, 2, 0, 4, -3, 2], "#ffa636", "#985224", 0.9);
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
    box(-28, -27, 56, 54, 6, "#b74046", ink);
    for (let x = -14; x < 17; x += 14)
      path([x - 4, -9, x + 3, 0, x - 4, 9], null, cream, 4);
  } else if (p.fixed && !type) {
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
    g.scale(1.18, 1.18);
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
  g.translate(Math.max(32, Math.min(368, x)), y);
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
  const side =
    p.x + x < 19 || p.x + x > 381 || p.y + y > 452 || p.y + y < 20 ? -1 : 1;
  return [p.x + x * side, p.y + y * side];
}
export function paint(ctx, bg, items, balloon, t, sim, selected, ok) {
  g = ctx;
  g.drawImage(bg, 0, 0, 400, 480);
  let i = 0;
  for (const p of items) {
    g.save();
    g.translate(p.x, p.y);
    if (!p.pip) g.rotate(p.angle ?? ((p.a || 0) * Math.PI) / 180);
    if (p.jack) {
      const d = Math.hypot(p.x - (p.ox ?? p.x), p.y - (p.oy ?? p.y));
      box(-11, 0, 22, d + 10, 4, "#9fc6bc", ink);
      for (let y = 10; y < d; y += 12) path([-10, y, 10, y + 7], null, teal, 3);
    }
    if (p.type) {
      g.shadowColor = p === selected && !ok ? "#ec2616" : "#fffce1";
      g.shadowBlur = 9;
      box(
        -p.w / 2 - 3,
        -p.h / 2 - 3,
        p.w + 6,
        p.h + 6,
        p.r ? 26 : 6,
        null,
        p === selected ? (ok ? "#fff" : "#eb3325") : "#ffffca",
        3,
      );
      g.shadowBlur = 0;
    }
    if (!p.pip) {
      if (!sim && !p.fixed && !p.type) {
        g.shadowColor = "#fffbe8";
        g.shadowBlur = 6;
      }
      piece(p);
    } else {
      const mood =
        p.saved !== undefined
          ? p.saved
            ? "saved"
            : "dizzy"
          : p.y >= 412 || p.pin >= 36
            ? "dizzy"
            : p.speed > 0.04
              ? "panic"
              : "idle";
      chick(i++, t, mood);
    }
    g.restore();
  }
  if (balloon) {
    const b = balloon,
      q = b.target;
    if (sim) {
      b.x = Math.min(382, Math.max(18, q.x + b.dx));
      b.y = Math.min(449, Math.max(24, q.y + b.dy));
    }
    if (selected === b) oval(b.x, b.y, 21, 25, null, "white", 3);
    path([q.x, q.y, b.x, b.y + 20], null, ink, 1.6);
    oval(q.x, q.y, 4, 4, "#ffed94", ink, 1.4);
    g.save();
    g.translate(b.x, b.y);
    piece(b);
    g.restore();
  }
  for (const p of items) {
    if (p.jack && (!sim || sim.tick < 240))
      badge(
        p.x,
        p.y + 25,
        "↑ " + (2 - (sim?.tick || 0) / 120).toFixed(1) + "s",
      );
    if (p.sweep && (!sim || sim.tick < 360))
      badge(
        p.x,
        p.y - 38,
        "→ " + (3 - (sim?.tick || 0) / 120).toFixed(1) + "s",
      );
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
