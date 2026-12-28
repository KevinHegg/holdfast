import Phaser from "phaser";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "./style.css";
import { build, marker, choices, rig, ready, simulation, rate } from "./sim.js";
import { levels, tools } from "./levels.js";
import { paint, icon, landscape } from "./art.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  scene = $("#scene"),
  tray = $("#tray"),
  panel = $("aside"),
  article = $("article");
const viewport = window.visualViewport,
  fit = $("#fit");
let fitted = false;
function resize() {
  const zoom = viewport?.scale || 1;
  if (zoom < 1.015) fitted = false;
  fit.hidden = zoom < 1.015 || fitted;
  const left = viewport?.pageLeft || 0,
    top = viewport?.pageTop || 0;
  fit.style.transform =
    "translate(" +
    (left + 8 / zoom) +
    "px," +
    (top + 8 / zoom) +
    "px) scale(" +
    1 / zoom +
    ")";
  fit.style.left = fit.style.top = "0";
  const innerWidth = fitted ? viewport.width : window.innerWidth;
  const innerHeight = fitted ? viewport.height : window.innerHeight;
  const scale = Math.min(innerWidth / 400, innerHeight / 760);
  const spare = Math.max(0, Math.min(88, innerHeight / scale - 760));
  main.style.setProperty("--extra", spare + "px");
  main.classList.toggle("tall", spare >= 52);
  main.style.transform = "scale(" + scale + ")";
  main.style.position = "absolute";
  main.style.top = (fitted ? top : 0) + (innerHeight - 760 - spare) / 2 + "px";
  main.style.left = (fitted ? left : 0) + (innerWidth - 400) / 2 + "px";
}
window.addEventListener("resize", resize);
viewport?.addEventListener("scroll", resize);
viewport?.addEventListener("resize", () => {
  fitted = false;
  resize();
});
fit.onclick = () => {
  fitted = true;
  resize();
};
const historyStack = [];
function change(next) {
  historyStack.push(plan);
  plan = next;
  draft = drag = null;
  ui();
}
$("#undo").onclick = () => {
  if (historyStack.length) {
    plan = historyStack.pop();
    draft = drag = null;
    ui();
  }
};
function removeTool(k) {
  change(plan.filter((p) => p[0] !== k));
}

resize();
let index = 0,
  level,
  sceneData,
  plan,
  draft,
  drag,
  sim,
  elapsed,
  acc,
  done,
  skip,
  speed,
  beat,
  audio;
const two = (k) => ["Balloons", "Bags", "Rope"].includes(k);
const mode = () => draft?.[0];
function placed() {
  return draft && draft[1] != null && (!two(mode()) || draft[2] != null)
    ? [...plan.filter((p) => p[0] !== mode()), draft]
    : plan.filter((p) => p[0] !== mode());
}
function targets() {
  if (!draft) return [];
  const [k, a, b] = draft;
  if (k === "Rope" && a != null && b == null)
    return sceneData.hooks.filter(
      (h) => Math.abs(sceneData.mounts[a].x - h.x) < 180,
    );
  return choices(sceneData, k);
}
function selected() {
  if (!draft) return [];
  const [k, a, b] = draft,
    nodes = choices(sceneData, k);
  return [
    nodes[a],
    two(k) && (k === "Rope" ? sceneData.hooks[b] : nodes[b]),
  ].filter(Boolean);
}
const lesson = () => level.hint;
function reset(i = index) {
  index = i;
  level = levels[i];
  sceneData = build(level);
  plan = [];
  historyStack.length = 0;
  draft = drag = null;
  sim?.world.free();
  sim = null;
  elapsed = acc = beat = 0;
  speed = 1;
  skip = done = false;
  panel.hidden = true;
  article.innerHTML = "";
  $("h1").textContent = level.name;
  $("#level").textContent =
    String(i + 1).padStart(2, "0") +
    " / " +
    String(levels.length).padStart(2, "0") +
    "  ·  " +
    level.kind.toUpperCase();
  $("#time").textContent = "❚❚  Frozen";
  $("#speed").textContent = "4× Faster";
  tray.replaceChildren();
  for (const k of level.hand) {
    const b = document.createElement("button");
    b.dataset.key = k;
    b.innerHTML = "<canvas></canvas>" + k;
    b.setAttribute("aria-label", k + " · " + tools[k][0]);
    icon(b.firstChild, k);
    tray.append(b);
    b.onpointerdown = (e) => {
      if (b.disabled || !e.isPrimary) return;
      const prev = draft;
      start(k);
      begin(e, prev);
    };
    b.onclick = (e) => {
      if (!e.detail) start(k);
    };
  }
  ui();
}
function ui() {
  const k = mode(),
    enough = plan.length === 2;
  const complete = draft && draft[1] != null && (!two(k) || draft[2] != null);
  for (const b of tray.children) {
    const used = plan.some((p) => p[0] === b.dataset.key);
    b.className = k === b.dataset.key ? "selected" : used ? "placed" : "";
    b.disabled = !!sim || (!used && enough);
  }
  $("#reset").hidden = !!sim;
  $("#actions").hidden = !!draft || !!sim;
  $("#edit").hidden = !draft;
  $("#playback").hidden = !sim || done;
  $("#results").hidden = !done;
  $("#release").disabled = !enough;
  $("#confirm").disabled = !complete;
  $("#remove").textContent = plan.some((p) => p[0] === k) ? "Remove" : "Cancel";
  $("#instruction").textContent = done
    ? "Inspect the final scene"
    : sim
      ? "Firing sequence in progress"
      : draft
        ? k === "Rope"
          ? draft[1] == null
            ? "Steer · Pick a beam end"
            : draft[2] == null
              ? "Steer · Pick a high anchor"
              : "Rope ready · tap to retie"
          : two(k)
            ? tools[k][0] +
              " · " +
              (complete
                ? "Pair ready"
                : draft[1] == null
                  ? "Pick the first pad"
                  : "Pick another pad or stack")
            : k === "Pop"
              ? "Pop · Tap mode or timer to change"
              : tools[k][0] + " · Tap a highlighted mount"
        : plan.length
          ? enough
            ? "Both props set. Ready to fire?"
            : "One prop set. Choose one more."
          : "Implosion armed · " +
            sceneData.pips.length +
            " Pips inside · two props";
  const row = $("#instruction");
  const slots = !sim && !draft && plan.length > 0;
  row.classList.toggle("slots", slots);
  if (slots) {
    row.replaceChildren();
    for (const [name] of plan) {
      const b = document.createElement("button");
      b.textContent = "×  " + name;
      b.setAttribute("aria-label", "Remove " + name);
      b.onclick = () => removeTool(name);
      row.append(b);
    }
    if (!enough) {
      const label = document.createElement("span");
      label.textContent = "Pick one more";
      row.append(label);
    }
  }
  $("#undo").hidden = !historyStack.length;
  const manual = k === "Pop" || k === "Spring";
  $("#confirm").hidden = !manual && !plan.some((p) => p[0] === k);
  $("#confirm").textContent = manual ? "Set ✓" : "Done";
  if (draft && !manual && !complete && !two(k))
    row.textContent = tools[k][0] + " · Tap + to place";
  if (k === "Pop" || k === "Spring")
    row.textContent = complete
      ? "Adjust, then tap Set"
      : "Choose a mount and adjust below";

  $("#lesson").textContent = done
    ? "View the score to retry or advance."
    : sim
      ? "Skip still runs every physics step."
      : k
        ? tools[k][1]
        : lesson();
  $("#hint").textContent = sim ? "" : k ? tools[k][1] : lesson();
  if (slots) {
    const tip = "Tap a tool to move it or × to remove it.";
    $("#lesson").textContent = $("#hint").textContent = tip;
  }
  $("#options").hidden = !draft;
  $("#options").replaceChildren();
  if (draft) {
    const opt = (title, cb) => {
      const el = document.createElement("button");
      el.textContent = title;
      el.onclick = () => {
        cb();
        ui();
      };
      $("#options").append(el);
    };
    if (k === "Pop") {
      opt(
        draft[2] === -1 ? "Sever" : "Shove",
        () => (draft[2] = draft[2] === -1 ? 0 : -1),
      );
      if (draft[2] !== -1)
        opt(
          ["↑", "→", "↓", "←"][draft[2] / 2],
          () => (draft[2] = (draft[2] + 2) % 8),
        );
      opt(
        (draft[3] / 120).toFixed(2) + "s",
        () => (draft[3] = draft[3] === 270 ? 30 : draft[3] + 60),
      );
    } else if (k === "Spring")
      opt(
        ["↖ Left", "↑ Up", "↗ Right"][draft[2] + 1],
        () => (draft[2] = draft[2] === 1 ? -1 : draft[2] + 1),
      );
    else if (two(k) && draft[1] != null)
      opt(draft[2] != null ? "Reposition" : "Back", () => (draft = [k]));
  }
}
function start(k) {
  draft = [
    ...(plan.find((p) => p[0] === k) ||
      (k === "Pop" ? [k, null, -1, 90] : k === "Spring" ? [k, null, 0] : [k])),
  ];
  ui();
}
function coords(e) {
  const r = scene.getBoundingClientRect();
  return [
    ((e.clientX - r.left) * 400) / r.width,
    ((e.clientY - r.top) * 480) / r.height,
  ];
}
function near(a, x, y, limit) {
  let best = limit * limit,
    result;
  for (const item of a) {
    const dot = marker(item),
      r = (dot.x - x) ** 2 + (dot.y - y) ** 2;
    if (r < best) {
      best = r;
      result = item;
    }
  }
  return result;
}
function aim(x, y) {
  const k = mode(),
    m = near(targets(), x, y, 48);
  if (!m) return false;
  const nodes = choices(sceneData, k);
  if (two(k) && draft[1] != null && draft[2] == null)
    draft[2] = (k === "Rope" ? sceneData.hooks : nodes).indexOf(m);
  else if (two(k)) draft = [k, nodes.indexOf(m)];
  else draft[1] = nodes.indexOf(m);
  return true;
}
// Hit-test the drawn prop as well as its mounting point.
function toolAt(x, y) {
  let picked,
    dist = 29;
  for (const { k, m, d, second } of rig(sceneData, plan)) {
    const hit = (a, b) => {
      const delta = Math.hypot(x - a, y - b);
      if (delta < dist) {
        picked = k;
        dist = delta;
      }
    };
    const spot = marker(m);
    hit(spot.x, spot.y);
    if (second && two(k)) hit(second.x, second.y);
    if (k === "Balloons")
      for (const n of [m, second]) hit(n.x, Math.max(69, n.y - 57));
    if (k === "Rope")
      for (let i = 1; i < 10; i++)
        hit(
          m.x + ((second.x - m.x) * i) / 10,
          m.y + ((second.y - m.y) * i) / 10,
        );
    if (m.landing)
      for (const sign of [-1, 1]) {
        const left = d.x + sign * (d.w / 2 - 7),
          bottom = sceneData.decks[d.next].y - 14;
        hit(left, bottom);
        if (k === "Damper")
          for (let y = d.y + 50; y < bottom; y += 16) hit(left, y);
      }
    if (k === "Pop") {
      const dir = m.x > 308 || m.x === 300 ? -1 : 1;
      const u = m.x + dir * (d.guide ? 49 : 18),
        v =
          m.y +
          (m.what === "weight" ? (m.x < 50 ? -75 : -44) : d.guide ? 19 : 48);
      hit(u, v);
      hit(u + dir * 34, v);
    }
  }
  return picked;
}
function begin(e, prev) {
  drag = { id: e.pointerId, base: [...draft], prev };
  e.currentTarget.setPointerCapture(e.pointerId);
}
function preview(e) {
  const [x, y] = coords(e);
  draft = [...drag.base];
  drag.hit = false;
  if (y >= 0 && y <= 455 && x >= 0 && x <= 400) drag.hit = aim(x, y);
  ui();
}
scene.onpointerdown = (e) => {
  if (sim || !e.isPrimary) return;
  const prev = draft;
  if (!draft) {
    const k = toolAt(...coords(e));
    if (!k) return;
    start(k);
    begin(e, prev);
    drag.opened = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
  } else {
    begin(e, prev);
    preview(e);
  }
};
window.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.opened && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9)
    return;
  drag.opened = false;
  preview(e);
};
function abort() {
  if (!drag) return;
  draft = drag.prev;
  drag = null;
  ui();
}
window.addEventListener(
  "pointerdown",
  (e) => {
    if (!e.isPrimary) abort();
  },
  true,
);
window.onpointercancel = abort;
window.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const { hit } = drag;
  drag = null;
  if (
    hit &&
    !["Pop", "Spring"].includes(mode()) &&
    draft[1] != null &&
    (!two(mode()) || draft[2] != null)
  )
    change(placed());
};
$("#confirm").onclick = () => {
  if (
    JSON.stringify(plan.find((p) => p[0] === mode())) === JSON.stringify(draft)
  ) {
    draft = null;
    ui();
    return;
  }
  change(placed());
};
$("#remove").onclick = () => {
  if (plan.some((p) => p[0] === mode())) removeTool(mode());
  else {
    draft = null;
    ui();
  }
};
function snip(party = false) {
  if (!audio || audio.state !== "running" || skip) return;
  const t = audio.currentTime,
    o = audio.createOscillator(),
    v = audio.createGain();
  o.type = party ? "sine" : "triangle";
  o.frequency.setValueAtTime(party ? 350 : 1550, t);
  o.frequency.exponentialRampToValueAtTime(
    party ? 970 : 120,
    t + (party ? 0.14 : 0.055),
  );
  v.gain.setValueAtTime(0.084, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + (party ? 0.19 : 0.07));
  o.connect(v);
  v.connect(audio.destination);
  o.start();
  o.stop(t + 0.21);
}
$("#reset").onclick = () => reset();
$("#levels").onclick = () => {
  panel.hidden = true;
  article.innerHTML =
    "<small>HOLDFAST</small><h2>Choose a level</h2>" +
    levels
      .map(
        (l, i) =>
          '<button data-level="' +
          i +
          '" class="' +
          (index === i ? "primary" : "") +
          '">0' +
          (i + 1) +
          "　" +
          l.name +
          "</button>",
      )
      .join("") +
    '<button id="back">← Back to board</button>';
  article
    .querySelectorAll("[data-level]")
    .forEach((b) => (b.onclick = () => reset(+b.dataset.level)));
  $("#back").onclick = () => (panel.hidden = true);
  panel.hidden = false;
};
$("#release").onclick = () => {
  if (plan.length !== 2 || sim) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {}
  sim = simulation(level, plan);
  ui();
};
$("#speed").onclick = () => {
  speed = speed === 1 ? 4 : 1;
  $("#speed").textContent = speed === 1 ? "4× Faster" : "1× Normal";
};
$("#skip").onclick = () => {
  if (sim && !done) skip = true;
};
$("#results").onclick = () => result();
$("#help").onclick = () => {
  panel.hidden = false;
  article.innerHTML =
    '<small>RESCUE ENGINEER</small><h2>Read the load path</h2><p>You’re the rescue engineer. The firing sequence is frozen until you press the plunger. Red charges cut on their timers. Hot wood carries more weight. Unwired joints can snap when a falling deck hits.</p><p>Guided floors telescope. Cushion their impact. Hinged decks turn around gold pins. Shift their balance or catch an end.</p><p>Tap a tool, then a teal mount. Placement is automatic except for Pop and Spring. Tap Set for those. Tap twice to stack bags or balloons. For a rope, choose a beam and a high hook. Tap a tool to edit it or × to remove it.</p><p>The teal Pop cuts a joint or shoves in a cone. Tap its mode, arrow and time to change them. Protect every shell from hard stops and hay.</p><button class="primary">Back to rescue</button>';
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
    '</h2><div id="flock"></div><div id="shareline"></div><div class="pair"><button id="inspect">View board</button><button id="copy">Copy result</button></div><button id="retry">↻ Retry with these props</button><button class="primary" id="next">' +
    (index === levels.length - 1 ? "Play again" : "Next level →") +
    "</button>";
  sim.pips.forEach((p, i) => {
    const div = document.createElement("div"),
      status = p.saved ? "Saved" : "Cracked";
    div.innerHTML = "<canvas></canvas>" + status;
    $("#flock").append(div);
    icon(div.firstChild, null, i, p.saved ? "saved" : "dizzy");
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
  $("#inspect").onclick = () => (panel.hidden = true);
  $("#retry").onclick = () => {
    const last = plan;
    reset();
    plan = last;
    ui();
  };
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
      const dt = Math.min(1, delta / 1000);
      const slow = Math.min(dt, Math.max(0, 1 - elapsed));
      elapsed += dt;
      acc += skip
        ? 1000
        : (slow * 0.35 + (dt - slow) * (beat > 0 ? 0.24 : speed)) * rate;
      beat = Math.max(0, beat - dt);
      while (acc >= 1 && !done) {
        done = sim.step();
        acc--;
        if (sim.pins.some((p) => p.at === sim.tick - 1 && p.broken === p.at))
          snip();
        if (!skip && sim.gear.some((g) => g.flash === sim.tick - 1)) {
          snip(true);
          beat = 0.36;
          acc = 0;
          break;
        }
      }
      $("#time").textContent =
        (done
          ? "End · "
          : beat
            ? "Pop! "
            : elapsed < 1
              ? "0.35× · "
              : speed + "× · ") +
        (sim.tick / rate).toFixed(2) +
        "s";
      if (done) {
        ui();
        const last = sim;
        this.time.delayedCall(skip ? 1 : 650, () => {
          if (
            sim === last &&
            panel.hidden &&
            !article.querySelector("#inspect")
          )
            result();
        });
      }
    }
    if (!sim) {
      sceneData.gear = rig(sceneData, placed());
      if (
        draft &&
        ["Balloons", "Bags"].includes(mode()) &&
        draft[1] != null &&
        draft[2] == null
      )
        sceneData.gear.push(...rig(sceneData, [draft]));
    }
    paint(
      this.ctx,
      this.bg,
      sim || sceneData,
      time / 1000,
      targets(),
      selected(),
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
