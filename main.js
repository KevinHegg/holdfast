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
import { levels, verbs, tips, actions, targetNames } from "./levels.js";
import { ready, diagram, simulation, rate, seconds } from "./sim.js";
let index = 0,
  level,
  plan,
  board,
  sim,
  verb,
  target,
  notice,
  acc,
  done,
  skip,
  speed,
  beat,
  audio;
const byTarget = (id) => plan.find((a) => a.endsWith(" " + id));
const short = { Counterweight: "Weight", Cushion: "Cushion" };
function reset(i = index, initial = []) {
  sim?.world.free();
  index = i;
  level = levels[i];
  plan = initial;
  verb = target = sim = null;
  notice = "";
  acc = beat = 0;
  speed = 1;
  done = skip = false;
  panel.hidden = true;
  article.replaceChildren();
  $("h1").textContent = "0" + (index + 1) + "   ·   " + level.name;
  $("#time").textContent = "Ⅱ  ARMED · FROZEN";
  $("#speed").textContent = "4× Faster";
  ui();
}
function button(parent, label, click) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = click;
  $(parent).append(b);
  return b;
}
function apply(id) {
  const old = byTarget(id);
  if (old && (!verb || old === verb + " " + id))
    plan = plan.filter((p) => p !== old);
  else if (!verb) {
    target = target === id ? null : id;
    notice = "";
    ui();
    return;
  } else if (!actions(level).includes(verb + " " + id)) {
    notice = tips[verb];
    ui();
    return;
  } else if (!old && plan.length === 2) {
    notice = "Both changes used. Tap × on one below to replace it.";
    ui();
    return;
  } else plan = [...plan.filter((p) => p !== old), verb + " " + id];
  verb = target = null;
  notice = "";
  ui();
}
function aim(k) {
  notice = "";
  if (target) {
    verb = k;
    apply(target);
    return;
  }
  verb = verb === k ? null : k;
  ui();
}
function hit(id, x, y, w, h, label) {
  const b = button("#targets", "", () => apply(id));
  b.setAttribute("aria-label", label);
  b.dataset.id = id;
  b.classList.toggle("focus", target === id);
  Object.assign(b.style, {
    left: x + "px",
    top: y - 49 + "px",
    width: w + "px",
    height: h + "px",
  });
}
function timeline() {
  const line = $("#timeline");
  line.replaceChildren();
  for (const p of (sim || board).queue) {
    const spent = p.fired != null || p.broken != null;
    const b = button(
      "#timeline",
      p.id +
        "  " +
        (spent
          ? p.reason === "overload"
            ? "broke"
            : p.verb === "Brace"
              ? "held"
              : "cut"
          : p.verb === "Sever"
            ? "cut 0s"
            : seconds(Math.max(0, p.at - (sim?.tick || 0)))),
      () => apply(p.id),
    );
    b.className = spent ? "spent" : p.verb ? "changed" : "";
    b.disabled = !!sim;
    b.dataset.pin = p.id;
  }
}
function ui() {
  const frozen = !sim;
  if (frozen) board = diagram(level, plan);
  $("#story").textContent = frozen
    ? "Implosion in 10 seconds. " +
      board.pips.length +
      " Pips inside. You may change two things."
    : done
      ? "Inspect the final load paths or reopen the results."
      : "Red charges fire on time unless their member breaks first.";
  $("#reset").hidden = !frozen;
  $("#verbs").hidden = $("#actions").hidden = !frozen;
  $("#playback").hidden = frozen || done;
  $("#results").hidden = !done;
  for (const id of ["targets", "verbs", "edits"]) $("#" + id).replaceChildren();
  timeline();
  if (!frozen) return;
  const possible = actions(level);
  for (const k of verbs) {
    if (!possible.some((a) => a.startsWith(k + " "))) continue;
    const b = button("#verbs", k, () => aim(k));
    b.classList.toggle("active", verb === k);
    b.dataset.action = k;
    b.disabled = !!target && !possible.includes(k + " " + target);
  }
  const member = board.pins.find((p) => p.id === target);
  $("#hint").textContent =
    notice ||
    (verb
      ? tips[verb]
      : target
        ? (member
            ? member.name +
              " · load " +
              member.load +
              " / limit " +
              member.limit
            : targetNames[target] +
              (board.hinge ? " · add 3" : " · one soft landing")) +
          " — choose a change below."
        : level.rule);
  for (const a of plan) {
    const [k, id] = a.split(" ");
    const name = { U: "upper", Z: "lower", L: "left", R: "right" }[id] || id;
    const b = button("#edits", "× " + (short[k] || k) + " " + name, () => {
      verb = target = null;
      apply(id);
    });
    b.setAttribute("aria-label", "Remove " + a);
  }
  for (let i = plan.length; i < 2; i++) {
    const span = document.createElement("span");
    span.textContent =
      i === 0 ? "Tap a part" : plan.length ? "1 spare" : "or an action";
    $("#edits").append(span);
  }
  if (board.hinge) {
    hit("L", 12, 80, 186, 124, "Left deck");
    hit("R", 202, 80, 186, 124, "Right deck");
    for (const p of board.pins)
      hit(p.id, p.x - 38, 205, p.cargo ? 135 : 76, p.cargo ? 106 : 193, p.name);
  } else {
    hit("A", 110, 130, 202, 64, "Upper post");
    hit("B", 110, 249, 185, 75, "Middle post");
    hit("C", 121, 380, 180, 65, "Base post");
    hit("D", 35, 82, 150, 48, "Upper beam");
    hit("U", 296, 146, 100, 56, "Upper landing");
    hit("Z", 296, 275, 100, 56, "Lower landing");
  }
}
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
    '<small>RESCUE ENGINEERING</small><h2>Read the firing order</h2><p>Time is frozen until you press Fire. Read the red charges from left to right on the strip. An unwired post can still snap under strain.</p><p>Tap a change and then a part, or start with the part. Tap it again to remove. One change per target, two in total. You can also fire with none.</p><p><b>Brace</b> resists a charge and doubles capacity. <b>Delay</b> adds 1 second. <b>Sever</b> cuts before all charges.</p><p><b>Counterweight</b> adds 3 to a deck side. The heavier side folds without its post. All Pips on a folded deck crack. A tie stays level. Overloaded posts snap immediately.</p><p><b>Cushion</b> reduces one impact from 4× to 1×. A floor takes its own load plus the impact. If its post snaps, its Pips crack and its weight joins the fall. Lose the base and all Pips crack.</p><button class="primary">Back to the plan</button>';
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
  $("#reason").textContent =
    sim.events.map((e) => e.msg).join(" ") +
    (sim.hinge && !sim.fold ? " The deck stayed level." : "");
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
        (done ? "The hinge stayed level." : "Watch the firing order.");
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
