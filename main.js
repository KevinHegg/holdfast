import { cause, stars } from "./feedback.js";
import Phaser from "phaser";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "./style.css";
import { paint, icon, landscape } from "./art.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  scene = $("#scene"),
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
  const innerWidth = fitted ? viewport.width : document.documentElement.clientWidth;
  const innerHeight = fitted ? viewport.height : document.documentElement.clientHeight;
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
import { levels, parts, options, label, docks } from "./levels.js";
import {
  preview,
  diagram,
  simulation,
  ready,
  rate,
  seconds,
  fmt,
} from "./sim.js";
import { symbol } from "./symbols.js";
let index = 0,
  level,
  plan,
  board,
  sim,
  acc,
  done,
  skip,
  speed,
  beat,
  audio,
  focusId;
const byTarget = (id) => plan.find((a) => a.split(" ")[1] === id);
const storageKey = "holdfast.prediction.v1";
const blank = () => ({
  changes: 0,
  fires: 0,
  best: 0,
  finished: false,
  plan: [],
});
const runs = levels.map((_, i) => {
  try {
    return JSON.parse(localStorage.getItem(storageKey + "." + i)) || blank();
  } catch {
    return blank();
  }
});
let run;
function storeRun() {
  run.plan = [...plan];
  try {
    localStorage.setItem(storageKey + "." + index, JSON.stringify(run));
  } catch {}
}
function reset(i = index, initial) {
  run = runs[i];
  if (initial === undefined) {
    if (run.finished) {
      run = runs[i] = { ...blank(), best: run.best };
    }
    initial = [...run.plan];
  }
  sim?.world.free();
  index = i;
  level = levels[i];
  plan = initial;
  sim = null;
  focusId = i === 0 ? "L" : i === 1 ? "P" : null;
  done = skip = false;
  speed = 1;
  beat = acc = 0;
  $("#speed").textContent = "4× Faster";
  $("#time").textContent = level.tutorial ? "TUTORIAL" : "ARMED";
  $("h1").textContent = level.name;
  panel.hidden = true;
  article.innerHTML = "";
  ui();
}
function timeline() {
  const s = sim || board;
  const order = [...s.pins];
  if (s.values.Jack)
    order.push({
      id: "J",
      at: 180,
      verb: "Jack",
      fired: s.world && s.tick >= 180 ? 180 : null,
    });
  order.sort((a, b) => a.at - b.at);
  $("#timeline").innerHTML = order
    .map((q) => {
      const isJack = q.id === "J",
        spent = q.fired != null;
      const name = isJack ? "Jack" : q.id;
      const sub = spent
        ? isJack
          ? s.jack
            ? "set"
            : "late"
          : "cut"
        : seconds(Math.max(0, q.at - s.tick));
      const pct = Math.min(
        1,
        isJack ? s.tick / 180 : Math.max(0, q.at - s.tick) / 384,
      );
      return (
        '<button data-pin="' +
        q.id +
        '" ' +
        (sim ? "disabled" : "") +
        ' class="' +
        (spent ? "spent" : q.verb ? "changed" : "") +
        '"><i style="--arc:' +
        pct * 360 +
        'deg"></i>' +
        name +
        " <small>" +
        sub +
        "</small></button>"
      );
    })
    .join("");
}
function partIcon(p) {
  return p.id === "R"
    ? "Ramp"
    : p.id === "D"
      ? "Cargo"
      : p.id === "J"
        ? "Jack"
        : p.name.includes("dock")
          ? "Dock"
          : p.name.split(" ")[0];
}
const shortName = (a) =>
  ({
    "Ramp R 36": "Gentle",
    "Ramp R 54": "Steep",
    "Ramp R 70": "Sheer",
    "Cart R Near": "Near cart",
    "Cart R Far": "Far cart",
    "Wedge W Lock": "Lock right",
    "Wedge W Split": "Split",
    "Jack J": "Turn jack — 1 change",
  })[a] || label(a);
function ui() {
  $("#story").textContent = level.note;
  for (const k of ["targets", "actions", "verbs"]) $("#" + k).hidden = !!sim;
  $("#results").hidden = !done;
  $("#playback").hidden = !sim || done;
  if (sim) {
    timeline();
    $("#hint").textContent = done
      ? "Retry keeps your changes."
      : "Watch the load move.";
    if (done) {
      const earned = stars(sim, run);
      run.finished = earned > 0;
      run.best = Math.max(earned, run.best);
      storeRun();
    }
    return;
  }
  const list = parts(level);
  const p = list.find((a) => a.id === focusId);
  board = preview(level, plan);
  $("#time").textContent = "Plan changes · " + run.changes;
  storeRun();

  timeline();
  $("#targets").innerHTML = list
    .map(
      (q) =>
        '<button data-id="' +
        q.id +
        '" aria-label="Inspect ' +
        q.name +
        '" style="left:' +
        (q.x - q.w / 2) +
        "px;top:" +
        (q.y - q.h / 2 - 49) +
        "px;width:" +
        q.w +
        "px;height:" +
        q.h +
        'px"></button>',
    )
    .join("");
  // The steel shaft and crank are also touch targets, away from the label.
  const hit = (id, x, y, w, h) =>
    '<button tabindex="-1" aria-hidden="true" data-pin="' +
    id +
    '" style="left:' +
    x +
    "px;top:" +
    (y - 49) +
    "px;width:" +
    w +
    "px;height:" +
    h +
    'px"></button>';
  const more =
    level.type === "jack"
      ? hit("J", 168, 346, 92, 68) + hit("B", 285, 315, 79, 94)
      : level.type === "bridge"
        ? hit("J", 328, 326, 70, 87) + hit("W", 201, 238, 54, 71)
        : level.type === "press"
          ? hit("B", 296, 216, 88, 85) + hit("B", 289, 378, 80, 36)
          : hit("R", 12, 198, 112, 26);
  $("#targets").insertAdjacentHTML("beforeend", more);
  const full = p && !byTarget(p.id) && plan.length === 2;
  $("#hint").innerHTML = p
    ? '<button id="all">‹ Parts</button><b>' +
      (p.id === "R"
        ? "Route · choose one"
        : level.type === "ramp" && board.moves[p.id] === "Cushion"
          ? "Pad softens impact"
          : level.type === "ramp" && board.moves[p.id] === "Brace"
            ? "Straps stiffen wood"
            : p.id === "M"
              ? "Rail slides · no brace"
              : p.name) +
      '</b><button id="numbers">Details</button>'
    : '<span class="legend"><em></em> Thick trails carry more</span><b>Tap a part</b>';
  $("#verbs").className =
    (!p && list.length > 4 ? "many " : "") + (p ? "choices" : "");
  $("#verbs").innerHTML =
    p && !p.tools.length
      ? "<span>Fixed part · See Details for its role.</span>"
      : full
        ? "<span>Tap a teal change below to free a space.</span>"
        : p
          ? options(p)
              .map((a) => {
                const on = plan.includes(a);
                return (
                  '<button aria-pressed="' +
                  on +
                  '" class="' +
                  (on ? "active" : "") +
                  '" data-move="' +
                  a +
                  '">' +
                  symbol(a) +
                  "<span>" +
                  (a === "Jack J" && on ? "Stop jack · undo" : shortName(a)) +
                  "</span></button>"
                );
              })
              .join("")
          : list
              .map(
                (q) =>
                  '<button data-pin="' +
                  q.id +
                  '" class="' +
                  (byTarget(q.id) ? "active" : "") +
                  '">' +
                  symbol(partIcon(q)) +
                  "<span>" +
                  q.name +
                  "</span></button>",
              )
              .join("");
  $("#edits").innerHTML = (level.budget === 1 ? [0] : [0, 1])
    .map((i) =>
      plan[i]
        ? '<button aria-label="Remove ' +
          label(plan[i]) +
          '" data-undo="' +
          i +
          '">' +
          label(plan[i]) +
          " ×</button>"
        : "<span>＋ Change</span>",
    )
    .join("");
}
function details(p, s) {
  const l = s.l,
    id = p.id;
  if (l.roof && id === "A")
    return "The charge cuts the post under the deck. Only the lever can be changed here.";
  if (l.roof && id === "L")
    return "The stop throws the riders upward. The loop traces their rebound. Their shells crack on contact with the roof. The even stroke takes 1s and the long stroke takes 0.5s.";
  if (id === "L")
    return (
      "The left arm carries the Pips. Force and drop multiply by the notch. " +
      (l.min
        ? "Stroke times are 1, 0.5 and 1.5s before rigging. The 3:1 return is damped. "
        : "Even arms take 1s. The long arm takes 0.5s. ") +
      "Stopping above 3 units/s launches the riders. B takes the output."
    );
  if (id === "P") {
    if (l.type === "bridge")
      return "Rig the shared N line. Divide all weight on N by the rope count, including B’s share. Only C pays the extra travel. It has 15 units before the hay.";
    return (
      "Divide " +
      l.weight +
      " by the rope count. Multiply the " +
      l.stroke +
      " unit stroke and its time by the count. " +
      (l.min ? "The line rating is 6 before the lever. " : "") +
      "Stay below " +
      fmt(s.clear) +
      " units of drop."
    );
  }
  if (id === "R")
    return "The sled drops 176 pixels. Its center must enter a striped dock. Steeper ramps hit harder. A cart drops onto a track and rolls farther for a harder stop. Add dock weight after impact.";
  if (id === "W")
    return "B weighs 6. Split lifts it 12 pixels and splits its load evenly. Lock opens the hinge and sends all 6 to the right. A still loads M and C still loads N. Failure on either loaded side drops B.";
  if (id === "J")
    return (
      "The screw turns for 1.5s to carry up to 24. It must be ready at the cut of " +
      (l.type === "bridge"
        ? "C. It also catches B’s right share if it arrives at or after 1.5s. B travels for 0.4s."
        : "A. Otherwise B gets the entire load.")
    );
  if (id === "D")
    return (
      "Cargo adds 12 to the deck’s 6. The link holds " +
      s.caps.D +
      ". Sever drops the cargo before the first charge."
    );
  if (s.posts[id]) {
    const post = s.posts[id];
    const rule =
      l.type === "press"
        ? l.min
          ? "The brake needs at least 8 force. The incoming line carries up to 6."
          : "The machine transfers its output here."
        : l.type === "bridge"
          ? id === "M"
            ? "A and B each bring 6 unless redirected. The sliding rail cannot take a brace."
            : "C brings 9 plus any load from B. A pulley divides the total."
          : l.type === "ramp"
            ? "Base " +
              docks[id].base +
              " plus 6 × impact. A cushion reduces one arrival to 1×."
            : "The deck weighs 6 plus 12 cargo.";
    return (
      rule +
      " Limit " +
      post.limit +
      ". Above the limit the post snaps and drops its riders."
    );
  }
  const pin = s.pins.find((q) => q.id === id);
  return (
    "Pin " +
    id +
    " carries " +
    s.decks.find((d) => d.id === id).load +
    " / " +
    s.caps[id] +
    ". Cut at " +
    seconds(pin.at) +
    ". " +
    (l.type === "bridge"
      ? {
          A: "A falls to M.",
          B: "B lands 0.4s later on the shared rail.",
          C: "C drops onto the N line.",
        }[id]
      : "The deck moves when this pin is cut.") +
    " Delay adds 1s. Sever cuts at the start."
  );
}
function stats(a, s) {
  const [k, id] = a.split(" "),
    l = s.l;
  if (k === "Lever" || k === "Pulley") {
    if (l.type === "bridge")
      return (
        fmt((9 + s.shift) / s.n) +
        " on N before jack · C drops " +
        3 * s.n +
        " in " +
        fmt(s.n * 0.4) +
        "s"
      );
    return (
      (l.min ? fmt(s.line) + " in · " : "") +
      fmt(s.force) +
      " out · " +
      s.travel +
      " drop ÷ " +
      fmt(s.duration) +
      "s = " +
      fmt(s.speed) +
      "/s"
    );
  }
  if (k === "Ramp" || k === "Cart")
    return (
      "x " +
      s.route.x +
      " · " +
      (s.route.dock || "gap") +
      " · " +
      s.route.mult +
      "× impact · " +
      s.route.duration +
      "s"
    );
  if (k === "Jack") return "Ready 1.5s · limit 24";
  if (k === "Wedge")
    return "M +" + (6 - s.shift) + " · right +" + s.shift + " from B";
  if (k === "Brace")
    return (
      "Limit " + (s.posts[id]?.limit || s.caps[id]) + " · charges still cut"
    );
  if (k === "Delay")
    return "Cut at " + seconds(s.pins.find((p) => p.id === id).at);
  if (k === "Sever") return "Cut at 0s";
  return "One impact at 1×";
}
function technicalName(a) {
  const [k, id, v] = a.split(" ");
  return k === "Lever"
    ? v + ":1 lever"
    : k === "Pulley"
      ? v + " ropes"
      : k === "Ramp"
        ? v + "° ramp"
        : label(a);
}
function inspect() {
  const p = parts(level).find((q) => q.id === focusId),
    rest = plan.filter((a) => a !== byTarget(p.id));
  panel.hidden = false;
  const reading = board.posts[p.id];
  article.innerHTML =
    "<small>PART INSPECTOR</small><h2>" +
    p.name +
    "</h2><p>" +
    details(p, board) +
    "</p>" +
    (reading
      ? "<p>Demand on intact path " +
        fmt(reading.load) +
        " / " +
        reading.limit +
        ".</p>"
      : "") +
    (p.tools.includes("Brace")
      ? "<p>Brace doubles capacity. Charges still cut.</p>"
      : "") +
    (rest.length === 2
      ? ""
      : options(p)
          .map(
            (a) =>
              '<div class="reading"><b>' +
              technicalName(a) +
              "</b><span>" +
              stats(a, diagram(level, [...rest, a])) +
              "</span></div>",
          )
          .join("")) +
    '<button id="back">Back to plan</button>';
  $("#back").onclick = () => (panel.hidden = true);
}
main.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || !panel.hidden || sim) return;
  const { pin, id, undo, move } = b.dataset;
  if (undo != null) {
    run.changes++;
    plan = plan.filter((_, i) => i !== +undo);
    focusId = null;
  } else if (move) {
    run.changes++;
    const rest = plan.filter((a) => a !== byTarget(focusId));
    plan = plan.includes(move) ? rest : [...rest, move];
  } else if (pin || id) focusId = pin || id;
  else if (b.id === "all") focusId = null;
  else if (b.id === "numbers") return inspect();
  else return;
  ui();
});
panel.onclick = (e) => {
  if (e.target === panel) panel.hidden = true;
};
document.onkeydown = (e) => {
  if (e.key === "Escape") panel.hidden = true;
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
$("#reset").onclick = () => {
  if (plan.length) run.changes += plan.length;
  reset(index, []);
};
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
          (runs[i].best ? "　" + "★".repeat(runs[i].best) : "") +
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
  if (sim) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {}
  sim = simulation(level, plan);
  run.fires++;
  storeRun();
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
    '<small>RESCUE THE PIPS</small><h2>Read the rig</h2><p>Charges cut their posts in fuse order. Keep the shells clear of the hay and the roof.</p><p>Dashed lines show travel with the rig intact. Gold trails show pull. Thicker trails carry more. Wood bends under load. A brace stiffens a post. A cushion softens a hit but leaves the resting weight. Dock arrows count riders.</p><p>Tap a part and choose a setting. A grey jack is idle. Compare its rise with the fuse. On the shared rail, B’s bar includes the fall after the cut. Details gives the measurements.</p><p>Changes are unlimited. Adding, replacing or removing a setting counts once. Retry keeps the plan and counts.</p><p>★ Save everyone. Add a star for the first firing and a star for using at most one change beyond the available slots. Replay a cleared level from Levels to start fresh.</p><button class="primary">Back to plan</button>';
  $("article button").onclick = () => (panel.hidden = true);
};
function result() {
  const score =
    sim.pips.filter((p) => p.saved).length +
    " of " +
    sim.pips.length +
    " Pips saved";
  const earned = stars(sim, run);
  const stamp = "★".repeat(earned);
  const record =
    run.changes +
    " plan change" +
    (run.changes === 1 ? "" : "s") +
    " · " +
    run.fires +
    " firing" +
    (run.fires === 1 ? "" : "s");
  const line =
    "Holdfast · " +
    level.name +
    " · " +
    score +
    " " +
    sim.pips.map((p) => (p.saved ? "🐣" : "💫")).join("") +
    " · " +
    record +
    " " +
    stamp;
  panel.hidden = false;
  article.innerHTML =
    "<small>" +
    level.name.toUpperCase() +
    "</small><h2>" +
    score +
    '</h2><div id="record">' +
    stamp +
    " " +
    record +
    '</div><p id="cause">' +
    cause(sim) +
    '</p><div id="flock"></div><details><summary>Loads and timing</summary><div id="reason"></div></details><div id="shareline"></div><div class="pair"><button id="inspect">View board</button><button id="copy">Copy result</button></div><button id="retry">↻ Retry this plan</button><button class="primary" id="next">' +
    (index === levels.length - 1 ? "Next → Levels" : "Next level →") +
    "</button>";
  $("#reason").innerHTML = sim.events
    .map(
      (e) =>
        "<div><b>" + seconds(e.tick) + "</b><span>" + e.msg + "</span></div>",
    )
    .join("");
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
    reset(index, last);
  };
  $("#next").onclick = () =>
    index === levels.length - 1 ? $("#levels").click() : reset(index + 1);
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
      const dt = Math.min(delta / 1000, 0.2);
      beat = Math.max(0, beat - dt);
      acc += skip ? 1000 : dt * rate * (beat ? 0.3 : speed);
      const before = sim.tick;
      while (acc >= 1 && !done) {
        done = sim.step();
        acc--;
        if (sim.sounded && !skip) {
          snip();
          if (!sim.first) {
            sim.first = true;
            beat = 0.78;
            acc = 0;
            break;
          }
        }
      }
      if (before !== sim.tick) timeline();
      $("#time").textContent =
        (done ? "END" : beat ? "0.3×" : speed + "×") +
        "  ·  " +
        seconds(sim.tick);
      if (done) {
        ui();
        const finished = sim;
        this.time.delayedCall(skip ? 1 : 750, () => {
          if (sim === finished && panel.hidden && !$("#inspect")) result();
        });
      }
    }
    paint(this.ctx, this.bg, sim || board, time / 1000);
  }
}
await Promise.all([ready, document.fonts.load("600 16px Fredoka")]);
resize();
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
