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
import { levels, parts, options, label, docks } from "./levels.js";
import { ready, diagram, simulation, rate, seconds, fmt } from "./sim.js";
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
  audio;
const byTarget = (id) => plan.find((a) => a.split(" ")[1] === id);
function reset(i = index, initial = []) {
  sim?.world.free();
  index = i;
  level = levels[i];
  plan = initial;
  sim = null;
  done = skip = false;
  speed = 1;
  beat = acc = 0;
  $("#speed").textContent = "4× Faster";
  $("#time").textContent = level.tutorial ? "TUTORIAL" : "ARMED";
  $("h1").textContent = "0" + (index + 1) + "  ·  " + level.name;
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
      fired: s.tick >= 180 ? 180 : null,
    });
  order.sort((a, b) => a.at - b.at);
  $("#timeline").innerHTML = order
    .map(
      (q) =>
        '<button data-pin="' +
        q.id +
        '" ' +
        (sim ? "disabled" : "") +
        ' class="' +
        (q.fired != null ? "spent" : q.verb ? "changed" : "") +
        '">' +
        q.id +
        " " +
        (q.fired != null
          ? q.id === "J"
            ? s.jack
              ? "set"
              : "late"
            : "cut"
          : seconds(Math.max(0, q.at - s.tick))) +
        "</button>",
    )
    .join("");
}
function ui() {
  board = diagram(level, plan);
  $("#story").textContent = sim
    ? done
      ? "Final loads shown · Retry keeps both changes."
      : "Watch the posts · Load / limit updates as each deck lands."
    : "Implosion armed · " +
      board.pips.length +
      " Pips inside · Tap a part to change the plan.";
  for (const k of ["targets", "actions", "verbs"]) $("#" + k).hidden = !!sim;
  $("#results").hidden = !done;
  $("#playback").hidden = !sim || done;
  timeline();
  if (sim) return;
  $("#hint").textContent =
    level.type === "bridge" && board.values.Wedge
      ? "M gets 6 + " +
        (6 - board.shift) +
        ". " +
        (board.jack
          ? "The jack takes " + board.shift + " from B, then 9 from C."
          : "N gets (9 + " +
            board.shift +
            ") ÷ " +
            board.n +
            ". C drops " +
            3 * board.n +
            " units.")
      : level.note;
  const list = parts(level);
  $("#targets").innerHTML = list
    .map(
      (p) =>
        '<button data-id="' +
        p.id +
        '" aria-label="Inspect ' +
        p.name +
        '" style="left:' +
        (p.x - p.w / 2) +
        "px;top:" +
        (p.y - p.h / 2 - 49) +
        "px;width:" +
        p.w +
        "px;height:" +
        p.h +
        'px"></button>',
    )
    .join("");
  $("#verbs").classList.toggle("many", list.length > 4);
  $("#verbs").innerHTML = list
    .map(
      (p) =>
        '<button data-pin="' +
        p.id +
        '" class="' +
        (byTarget(p.id) ? "active" : "") +
        '">' +
        p.name +
        "</button>",
    )
    .join("");
  $("#edits").innerHTML = [0, 1]
    .map((i) =>
      plan[i]
        ? '<button data-undo="' + i + '">' + label(plan[i]) + " ×</button>"
        : "<span>Change " + (i + 1) + "</span>",
    )
    .join("");
}
function details(p, s) {
  const l = s.l,
    id = p.id;
  if (id === "L")
    return "The long arm carries the Pips. Force and drop both multiply by the notch. Stroke times are 1, 0.5 and 1.5s before rigging. The 3:1 return is damped. A sudden stop above 3 units/s launches the riders. B takes the output.";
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
    return "B weighs 6. Lock lifts it 12 pixels and splits its load evenly. Split opens the hinge and sends all 6 to the right. A still loads M and C still loads N. Failure on either loaded side drops B.";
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
            ? "A and B each bring 6 unless redirected."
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
        (s.jack ? "Jack takes C" : fmt((9 + s.shift) / s.n) + " on N") +
        (s.jack
          ? " · bypasses rope"
          : " · C drops " + 3 * s.n + " in " + fmt(s.n * 0.4) + "s")
      );
    return (
      (l.min ? fmt(s.line) + " in · " : "") +
      fmt(s.force) +
      " out · " +
      s.travel +
      " drop in " +
      fmt(s.duration) +
      "s · " +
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
    return (
      "M +" +
      (6 - s.shift) +
      (s.jack ? " · J +" : " · N +") +
      s.shift +
      " from B"
    );
  if (k === "Brace")
    return (
      "Limit " + (s.posts[id]?.limit || s.caps[id]) + " · charges still cut"
    );
  if (k === "Delay")
    return "Cut at " + seconds(s.pins.find((p) => p.id === id).at);
  if (k === "Sever") return "Cut at 0s";
  return "One impact at 1×";
}
function inspect(id) {
  const p = parts(level).find((p) => p.id === id),
    rest = plan.filter((a) => a !== byTarget(id));
  const full = rest.length === 2;
  article.innerHTML =
    "<small>PART INSPECTOR　·　" +
    plan.length +
    "/2 CHANGES</small><h2>" +
    p.name +
    "</h2><p>" +
    details(p, board) +
    "</p>" +
    (p.tools.includes("Brace")
      ? "<p><b>Brace</b> doubles the limit. It cannot stop a cut.</p>"
      : "") +
    (full ? "<p>Remove one change to edit this part.</p>" : "") +
    (full
      ? ""
      : options(p)
          .map(
            (a) =>
              '<button class="choice ' +
              (plan.includes(a) ? "active" : "") +
              '" data-move="' +
              a +
              '" ' +
              (full ? "disabled" : "") +
              "><b>" +
              label(a) +
              (plan.includes(a) ? " ×" : "") +
              "</b><span>" +
              stats(a, diagram(level, [...rest, a])) +
              "</span></button>",
          )
          .join("")) +
    '<button id="back">← Back to plan</button>';
  panel.hidden = false;
  $("#back").onclick = () => (panel.hidden = true);
  article.querySelectorAll("[data-move]").forEach(
    (b) =>
      (b.onclick = () => {
        const a = b.dataset.move;
        plan = plan.includes(a) ? rest : [...rest, a];
        panel.hidden = true;
        ui();
      }),
  );
}
main.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (sim || !b || !panel.hidden) return;
  const { undo, pin, id } = b.dataset;
  if (undo != null) {
    plan.splice(+undo, 1);
    ui();
  } else if (pin || id) inspect(pin || id);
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
  if (sim) return;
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
    '<small>RESCUE ENGINEERING</small><h2>Trace the load</h2><p>Time is frozen. Tap a part or its name to inspect the numbers. Pick up to two changes on different parts. Tap a teal change to remove it or reopen its part to switch settings.</p><p>Red charges cut in order. <b>Delay</b> adds 1s. <b>Sever</b> cuts at 0s. <b>Brace</b> doubles a limit. A charged post still gets cut.</p><p>Read each load against its limit. Hot wood is strained. Going over snaps the post. A falling deck, reaching the hay or a launch cracks shells. A cushion absorbs one hit.</p><p>Predict which posts will hold, then press Fire. Retry keeps your settings.</p><button class="primary">Back to plan</button>';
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
    '</h2><div id="reason"></div><div id="flock"></div><div id="shareline"></div><div class="pair"><button id="inspect">View board</button><button id="copy">Copy result</button></div><button id="retry">↻ Retry this plan</button><button class="primary" id="next">' +
    (index === levels.length - 1 ? "Play again" : "Next level →") +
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
      $("#hint").textContent =
        sim.events.at(-1)?.msg ||
        (done ? "All charges spent." : "Watch the firing order.");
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
