import Phaser from "phaser";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "./style.css";
import { ready, simulation, valid, prop, nearest, rate } from "./sim.js";
import { levels, sizes } from "./levels.js";
import { icon, paint, landscape, handle } from "./art.js";

const $ = (s) => document.querySelector(s),
  main = $("main"),
  scene = $("#scene"),
  tray = $("#tray"),
  panel = $("aside"),
  article = $("article");
function resize() {
  const scale = Math.min(innerWidth / 400, innerHeight / 760);
  main.style.transform = "scale(" + scale + ")";
  main.style.position = "absolute";
  main.style.top = (innerHeight - 760) / 2 + "px";
  main.style.left = (innerWidth - 400) / 2 + "px";
}
window.addEventListener("resize", resize);
resize();
let level, index, plan, draft, drag, sim, elapsed, acc, done;
const instructions = {
  Balloon: "Tether to the nearest Pip or piece",
  Boulder: "Falls on release",
  Jack: "Expands at 2.0s",
  Beam: "Long, thin support",
  Plank: "Fixed support",
};
function placements() {
  return draft ? [...plan.filter((p) => p[0] !== draft[0]), draft] : plan;
}
function reset(i = index) {
  index = i;
  level = levels[i];
  plan = [];
  draft = drag = null;
  sim?.world.free();
  sim = null;
  elapsed = acc = 0;
  done = false;
  panel.hidden = true;
  $("h1").textContent = level.name;
  $("#level").textContent = "LEVEL 0" + (i + 1) + " / 0" + levels.length;
  $("#time").textContent = "Ⅱ  Time frozen";
  $("#hint").textContent = level.hint || "";
  $("#release").innerHTML = "<span>▶</span> Release";
  ui();
}
function ui() {
  const ok = valid(level, placements());
  $("#actions").hidden = !!draft;
  $("#edit").hidden = !draft;
  $("#confirm").disabled = !ok;
  $("#left").disabled = $("#right").disabled = ["Balloon", "Boulder"].includes(
    draft?.[0],
  );
  $("#instruction").innerHTML =
    (sim
      ? "Watch the Pips"
      : draft
        ? ok
          ? instructions[draft[0]]
          : "Move to clear space"
        : plan.length === 2
          ? "Ready to release!"
          : plan.length
            ? "Add a prop or release"
            : "Drag up to two props") +
    "<em>" +
    (draft ? draft[3] + "°" : plan.length + " / 2 placed") +
    "</em>";
  for (const button of tray.children) {
    const key = button.dataset.key,
      used = plan.some((p) => p[0] === key);
    button.disabled = !!sim || (!used && plan.length >= 2);
    button.className = key === draft?.[0] ? "selected" : used ? "placed" : "";
  }
}
function start(key) {
  draft = [...(plan.find((p) => p[0] === key) || [key, 200, 370, 0])];
  if (!valid(level, placements())) {
    for (let y = 400; y >= 60; y -= 5) {
      draft[2] = y;
      if (valid(level, placements())) break;
    }
  }
  ui();
}
function point(e) {
  const rect = scene.getBoundingClientRect();
  return [
    ((e.clientX - rect.left) * 400) / rect.width,
    ((e.clientY - rect.top) * 480) / rect.height,
  ];
}
function position(x, y) {
  const [type, , , a] = draft;
  x = Phaser.Math.Clamp(Math.round(x), 0, 400);
  y = Phaser.Math.Clamp(Math.round(y), 0, 412);
  draft = [type, x, y, a];
  if (type !== "Balloon" && type !== "Boulder" && a % 90 === 0) {
    const half = sizes[type][a % 180 ? 0 : 1] / 2;
    const surfaces = [
      ...level.parts,
      ...plan.filter((p) => p[0] !== type).map(prop),
    ].filter(
      (p) =>
        !p.r &&
        p.type !== "Balloon" &&
        Math.abs(p.x - x) < (p.w + sizes[type][a % 180 ? 1 : 0]) / 2,
    );
    const options = surfaces
      .map((p) => p.y + p.h / 2 + half)
      .filter((v) => Math.abs(v - y) <= 12)
      .sort((a, b) => Math.abs(a - y) - Math.abs(b - y));
    for (const v of options) {
      draft[2] = v;
      if (valid(level, placements())) {
        ui();
        return;
      }
    }
    draft[2] = y;
  }
  ui();
}
function begin(e, dx = 0, dy = 0) {
  drag = { id: e.pointerId, dx, dy };
  e.currentTarget.setPointerCapture(e.pointerId);
}
for (const key of Object.keys(sizes)) {
  const button = document.createElement("button");
  button.dataset.key = key;
  button.innerHTML =
    "<canvas></canvas>" + key + (key === "Jack" ? "<sup>2.0s</sup>" : "");
  icon(button.firstChild, prop([key, 0, 0]));
  tray.append(button);
  button.onpointerdown = (e) => {
    if (!button.disabled && e.isPrimary) {
      start(key);
      begin(e);
    }
  };
  button.onclick = (e) => {
    if (e.detail === 0 && !button.disabled) start(key);
  };
}
function hit([type, x, y, a], px, py) {
  const [w, h] = sizes[type],
    r = (a * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r);
  return (
    Math.abs((px - x) * c + (py - y) * s) <= w / 2 + 9 &&
    Math.abs((py - y) * c - (px - x) * s) <= Math.max(23, h / 2)
  );
}
scene.onpointerdown = (e) => {
  if (sim || !e.isPrimary) return;
  const [x, y] = point(e);
  if (draft && !$("#left").disabled) {
    const [hx, hy] = handle(prop(draft));
    if (Math.hypot(x - hx, y - hy) < 21) {
      begin(e);
      drag.turn =
        draft[3] - (Math.atan2(y - draft[2], x - draft[1]) * 180) / Math.PI;
      return;
    }
  }
  if (!draft) {
    const p = plan.find((p) => hit(p, x, y));
    if (!p) return;
    start(p[0]);
  }
  if (hit(draft, x, y)) begin(e, draft[1] - x, draft[2] - y);
  else {
    position(x, y);
    begin(e);
  }
};
window.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id || !draft) return;
  const [x, y] = point(e);
  if (drag.turn !== undefined) {
    const angle =
      drag.turn + (Math.atan2(y - draft[2], x - draft[1]) * 180) / Math.PI;
    draft[3] = (Math.round(angle / 5) * 5 + 720) % 360;
    ui();
    return;
  }
  if (y <= 480) position(x + drag.dx, y + drag.dy);
};
window.onpointercancel = window.onpointerup = (e) => {
  if (e.pointerId === drag?.id) drag = null;
};
function rotate(n) {
  if (draft && !$("#left").disabled) {
    draft[3] = (draft[3] + n + 360) % 360;
    position(draft[1], draft[2]);
  }
}
scene.onwheel = (e) => {
  e.preventDefault();
  rotate(e.deltaY > 0 ? 5 : -5);
};
$("#left").onclick = () => rotate(-15);
$("#right").onclick = () => rotate(15);
$("#confirm").onclick = () => {
  plan = placements();
  draft = null;
  ui();
};
$("#remove").onclick = () => {
  plan = plan.filter((p) => p[0] !== draft[0]);
  draft = null;
  ui();
};
$("#reset").onclick = () => reset();
$("#release").onclick = () => {
  if (sim) {
    reset();
    return;
  }
  sim = simulation(level, plan);
  const b = sim.balloon;
  if (b) {
    b.dx = b.x - b.target.x;
    b.dy = b.y - b.target.y;
  }
  $("#release").textContent = "↻  Retry";
  $("#hint").textContent = "";
  ui();
};
$("#help").onclick = () => {
  if (done) return;
  panel.hidden = false;
  article.innerHTML =
    '<h2>Save the Pips</h2><p>Keep every Pip above the hay and clear of falling wood. You can use up to two different props.</p><p>Drag from the tray or tap a prop, then tap the scene. Drag the round handle, tap the arrows or scroll to rotate. Choose Place to lock it in. Tap it again to adjust or remove.</p><p>Planks and beams stay put. Boulders fall. The balloon lifts the nearest piece or Pip. The Jack pushes in the direction of its arrows at 2 seconds.</p><button class="primary">Got it</button>';
  $("article button").onclick = () => (panel.hidden = true);
};
function result() {
  const score =
    sim.pips.filter((p) => p.saved).length +
    " of " +
    sim.pips.length +
    " Pips saved";
  const line =
    "Holdfast · " +
    level.name +
    " · " +
    score +
    " " +
    sim.pips.map((p) => (p.saved ? "🐣" : "💫")).join("");
  panel.hidden = false;
  article.innerHTML =
    "<small>" +
    level.name.toUpperCase() +
    "</small><h2>" +
    score +
    '</h2><div id="flock"></div><div id="shareline"></div><button id="copy">Copy result</button><button id="retry">↻ Retry</button><button class="primary" id="next">' +
    (index === levels.length - 1 ? "Play again" : "Next level →") +
    "</button>";
  sim.pips.forEach((p, i) => {
    const div = document.createElement("div"),
      status = p.saved ? "Saved" : "Dizzy";
    div.innerHTML = "<canvas></canvas>" + status;
    $("#flock").append(div);
    icon(div.firstChild, null, i, status.toLowerCase());
  });
  $("#shareline").textContent = line;
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(line);
      $("#copy").textContent = "Copied ✓";
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("#shareline"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $("#copy").textContent = document.execCommand("copy")
        ? "Copied ✓"
        : "Select text to copy";
    }
  };
  $("#retry").onclick = () => reset();
  $("#next").onclick = () => reset((index + 1) % levels.length);
}
class Holdfast extends Phaser.Scene {
  create() {
    const tex = this.textures.createCanvas("board", 800, 960);
    this.add.image(400, 480, "board");
    this.ctx = tex.context;
    this.ctx.scale(2, 2);
    this.ctx.lineCap = this.ctx.lineJoin = "round";
    this.bg = landscape();
  }
  update(time, delta) {
    if (!panel.hidden) return;
    if (sim && !done) {
      const dt = Math.min(1, delta / 1000),
        slow = Math.min(dt, Math.max(0, 1 - elapsed));
      elapsed += dt;
      acc += (dt - 0.65 * slow) * rate;
      while (acc >= 1 && !done) {
        done = sim.step();
        acc--;
      }
      $("#time").textContent =
        (elapsed < 1 ? "0.35×  ·  " : "") + (sim.tick / rate).toFixed(1) + " s";
      if (done) {
        const last = sim;
        this.time.delayedCall(850, () => {
          if (sim === last) result();
        });
      }
    }
    const props = placements().map(prop),
      b = props.find((p) => p.type === "Balloon");
    if (b) b.target = nearest(level.parts, b);
    paint(
      this.ctx,
      this.bg,
      sim?.items || [...level.parts, ...props.filter((p) => p !== b)],
      sim?.balloon || b,
      time / 1000,
      sim,
      draft && props.at(-1),
      valid(level, placements()),
    );
  }
}
await Promise.all([ready, document.fonts.load("600 16px Fredoka")]);
reset(0);
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "scene",
  width: 800,
  height: 960,
  scene: Holdfast,
  banner: false,
  // Preserve real elapsed time even when a frame takes longer than 200 ms.
  fps: { smoothStep: false },
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
});
