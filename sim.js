import R from "@dimforge/rapier2d-deterministic-compat";
import { parts, legal, ratioTimes, routes, docks } from "./levels.js";
export const ready = R.init(),
  rate = 120;
export const fmt = (x) => String(Math.round(x * 100) / 100);
export const seconds = (t) => fmt(t / rate) + "s";
const ticks = (s) => Math.round(rate * s);
export function diagram(l, plan) {
  if (!legal(l, plan)) throw Error("Invalid plan");
  const moves = {},
    values = {};
  for (const a of plan) {
    const [k, id, v] = a.split(" ");
    moves[id] = k;
    values[k] = v || true;
  }
  const pins = [],
    decks = [],
    pips = [],
    posts = {};
  function deck(id, x, y, w, count, load) {
    const i = decks.length,
      d = { id, x, y, w, ox: x, oy: y, i, count, load };
    decks.push(d);
    for (let j = 0; j < count; j++)
      pips.push({
        row: i,
        dx: (j - (count - 1) / 2) * 34,
        x: x + (j - (count - 1) / 2) * 34,
        y: y - 23,
      });
  }
  for (const p of parts(l)) {
    const time = l.times
      ? l.times["ABC".indexOf(p.id)]
      : p.id === "A"
        ? l.time
        : null;
    if (time != null || moves[p.id] === "Sever")
      pins.push({
        ...p,
        verb: moves[p.id],
        at:
          moves[p.id] === "Sever"
            ? 0
            : ticks(time + (moves[p.id] === "Delay" ? 1 : 0)),
      });
  }
  pins.sort(
    (a, b) =>
      a.at - b.at ||
      Number(b.verb === "Sever") - Number(a.verb === "Sever") ||
      a.id.charCodeAt(0) - b.id.charCodeAt(0),
  );

  const post = (id, cap) =>
    (posts[id] = { id, limit: cap * (moves[id] === "Brace" ? 2 : 1), load: 0 });
  const n = +values.Pulley || 1,
    r = +values.Lever || 1;
  const s = {
    l,
    plan,
    moves,
    values,
    pins,
    decks,
    pips,
    posts,
    n,
    r,
    tick: 0,
    events: [],
  };
  s.caps = {};
  if (l.type === "press") {
    deck("A", 102, 180, 153, 4, l.weight);
    post("B", l.limit);
    if (l.min) post("T", 6);
    const travel = l.stroke * n * r,
      duration = n * (values.Lever ? ratioTimes[r] : 1.2);
    Object.assign(s, {
      travel,
      duration,
      speed: travel / duration,
      line: l.weight / n,
      force: (l.weight * r) / n,
      clear: 240 / l.unit,
    });
  } else if (l.type === "jack") {
    deck("A", 190, 159, 324, 5, 18);
    post("B", l.limit);
  } else if (l.type === "ramp") {
    deck("A", 70, 150, 104, 3, 6);
    deck("F", 318, 340, 144, 1, 2);
    pips.at(-1).dx = 53;
    pips.at(-1).x = 371;
    for (const [id, d] of Object.entries(docks)) post(id, d.cap);
    posts.F.load = 2;
    s.route =
      routes.find((q) => q.angle === +values.Ramp) ||
      (values.Cart
        ? {
            x: values.Cart === "Near" ? 198 : 312,
            dock: values.Cart === "Near" ? "N" : "F",
            mult: values.Cart === "Near" ? 2 : 3,
            duration: 1.4,
          }
        : null);
  } else {
    for (let i = 0; i < 3; i++)
      deck("ABC"[i], 68 + 132 * i, 145, 110, 2, l.weights[i]);
    post("M", 9);
    post("N", 4);
    s.shift = values.Wedge === "Split" ? 3 : values.Wedge === "Lock" ? 6 : 0;
  }
  // The charged pins are sized for the initial static load. They have no
  // secondary load path. Increasing this capacity never changes the fuse.
  for (const d of decks)
    if (!posts[d.id]) s.caps[d.id] = d.load * (moves[d.id] === "Brace" ? 2 : 1);
  if (l.type === "jack") s.caps.D = 12 * (moves.D === "Brace" ? 2 : 1);
  return s;
}
export function simulation(l, plan = []) {
  const s = diagram(l, plan),
    { decks, pips, pins, posts, moves, values, n, r } = s;
  if (values.Jack)
    s.jack =
      pins.find((p) => p.id === (l.type === "bridge" ? "C" : "A")).at >= 180;
  const world = new R.World({ x: 0, y: 18 });
  world.timestep = 1 / rate;
  world.numSolverIterations = 6;
  const fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
  function box(b, x, y, w, h) {
    return world.createCollider(
      R.ColliderDesc.cuboid(w / 80, h / 80).setTranslation(x / 40, y / 40),
      b,
    );
  }
  if (l.roof) box(fixed, 130, l.roof - 9, 240, 18);
  box(fixed, 200, 460, 460, 24);
  box(fixed, -10, 230, 20, 520);
  box(fixed, 410, 230, 20, 520);
  // Guided assemblies follow the calculated stroke. Released riders use Rapier gravity, walls and hay.
  for (const q of [...decks, ...pips]) {
    q.body = world.createRigidBody(
      R.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(q.x / 40, q.y / 40)
        .setCcdEnabled(true),
    );
    if (q.row != null)
      q.collider = world.createCollider(
        R.ColliderDesc.ball(0.4)
          .setMass(0.21)
          .setRestitution(0.3)
          .setFriction(0.65),
        q.body,
      );
    else {
      q.collider = box(q.body, 0, 0, q.w, 12);
      q.collider.setSensor(true);
    }
  }
  let landing = false;
  function log(msg) {
    s.events.push({ tick: s.tick + Number(landing), msg });
  }
  function drop(d) {
    if (d.fail != null) return;
    d.fail = s.tick;
    d.body.setBodyType(R.RigidBodyType.Dynamic, true);
    d.body.setLinvel({ x: 0, y: 1 }, true);
    for (const p of pips)
      if (p.row === d.i) {
        if (landing) p.cracks = 1;
        p.body.setBodyType(R.RigidBodyType.Dynamic, true);
        p.body.setLinvel({ x: p.dx * 0.018, y: 1 }, true);
      }
  }
  function breakPost(id) {
    const p = posts[id];
    if (p.broken != null) return;
    p.broken = s.tick;
    if (id === "F") drop(decks[1]);
    for (const d of decks) if (d.supports?.includes(id)) drop(d);
  }
  function test(id, load) {
    const p = posts[id];
    if (p.broken != null) return false;
    p.load = load;
    if (load > p.limit) {
      breakPost(id);
      return false;
    }
    return true;
  }
  function run(d, x, y, seconds, kind) {
    d.destination = { x, y, kind };
    d.motion = { start: s.tick, x, y, duration: ticks(seconds), kind };
  }
  function activate(d) {
    const { x, y } = d;
    if (l.type === "press") {
      if (!values.Pulley && !values.Lever) {
        log("No connection to B. The deck fell.");
        drop(d);
        return;
      }
      if (posts.B.broken != null) {
        log("B is gone. The machine has no support.");
        drop(d);
        return;
      }
      log(
        l.weight +
          " ÷ " +
          n +
          " × " +
          r +
          " = " +
          fmt(s.force) +
          " force. " +
          l.stroke +
          " × " +
          n +
          " × " +
          r +
          " = " +
          s.travel +
          " travel.",
      );
      if (l.min && !test("T", s.line)) {
        log("The line snapped at " + fmt(s.line) + " / " + posts.T.limit + ".");
        drop(d);
        return;
      }

      run(
        d,
        x,
        y + Math.min(s.travel, s.clear) * l.unit,
        s.duration * Math.min(1, s.clear / s.travel),
        "press",
      );
    } else if (l.type === "jack") {
      const weight = s.released ? 6 : 18;
      if (s.jack) {
        d.supports = [];
        s.jackLoad = weight;
        log("Jack ready at 1.5s. It took " + weight + " / 24.");
        run(d, x, 183, 0.35, "jack");
      } else {
        if (values.Jack) log("A fired before 1.5s. The jack missed.");
        if (posts.B.broken != null) {
          log("No reserve post under the deck.");
          drop(d);
          return;
        }
        d.supports = ["B"];
        d.load = weight;
        run(d, x, 226, 0.48, "reserve");
      }
    } else if (l.type === "ramp") {
      if (!s.route) {
        log("No route to a dock.");
        drop(d);
      } else
        run(
          d,
          s.route.x,
          326,
          s.route.duration,
          values.Cart ? "cart" : "slide",
        );
    } else {
      const i = d.i;
      if (i === 2 && values.Jack && !s.jack)
        log("C fired before 1.5s. The jack missed.");
      if (i === 2 && s.jack) {
        d.supports = [];
        run(d, x, 176, 0.36, "jack");
        s.jackLoad = (s.jackLoad || 0) + 9;
        log("Jack took C. Total " + s.jackLoad + " / 24.");
        return;
      }
      const raised = i === 1 && values.Wedge === "Split";
      const stroke = i === 2 ? 3 * n : 3;
      run(
        d,
        x + (i === 1 && values.Wedge === "Lock" ? 32 : 0),
        y + stroke * 18 - (raised ? 12 : 0),
        0.4 * (i === 2 ? n : 1),
        "rail",
      );
    }
  }
  function arrive(d) {
    const m = d.motion;
    d.landed = s.tick + 1;
    d.motion = null;
    if (m.kind === "press") {
      d.supports = l.min ? ["T", "B"] : ["B"];
      if (s.force < l.min) {
        posts.B.load = s.force;
        log(
          "The brake slipped. " +
            fmt(s.force) +
            " push is below " +
            l.min +
            ".",
        );
        drop(d);
        return;
      }
      const held = test("B", s.force);
      if (!held || s.travel >= s.clear) {
        log(
          !held
            ? "B broke. Limit " + posts.B.limit + "."
            : "The hay stopped the stroke at " + fmt(s.clear) + ".",
        );
        drop(d);
      } else if (l.roof) {
        // The same throw on both settings. Shell damage requires actual contact.
        d.collider.setSensor(false);
        for (const p of pips) {
          p.body.setBodyType(R.RigidBodyType.Dynamic, true);
          p.body.setLinvel({ x: 0, y: -rebound(s) }, true);
        }
        log(
          "The deck stopped. Rebound height " +
            fmt((rebound(s) ** 2 * 40) / 36) +
            " pixels.",
        );
      } else if (s.speed > 3) {
        log(
          "B held. " + fmt(s.speed) + " units/s exceeded 3. Riders launched.",
        );
        for (const p of pips) {
          p.cracked = true;
          p.cracks = 2;
          p.hit = s.tick;
          d.launched = true;
          p.body.setBodyType(R.RigidBodyType.Dynamic, true);
          p.body.setLinvel({ x: p.dx * 0.02, y: -6 }, true);
        }
        d.collider.setSensor(false);
      } else
        log(
          "B held at " +
            fmt(s.force) +
            " / " +
            posts.B.limit +
            ". Speed " +
            fmt(s.speed) +
            " ≤ 3.",
        );
    } else if (m.kind === "reserve") {
      const ok = test("B", d.load);
      log(
        "B took " +
          d.load +
          " / " +
          posts.B.limit +
          ". " +
          (ok ? "Held." : "Snapped."),
      );
      if (!ok) drop(d);
    } else if (m.kind === "slide" || m.kind === "cart") {
      const { dock: id, mult } = s.route;
      if (!id) {
        log("The slope missed both docks.");
        drop(d);
        return;
      }
      if (posts[id].broken != null) {
        log("The sled reached the cut dock " + id + ".");
        drop(d);
        return;
      }
      const soft = moves[id] === "Cushion",
        force = 6 * (soft ? 1 : mult) + docks[id].base;
      s.hit = soft ? s.tick : null;
      d.supports = [id];
      const ok = test(id, force);
      log(
        id +
          " took 6 × " +
          (soft ? 1 : mult) +
          " + " +
          docks[id].base +
          " = " +
          force +
          " of " +
          posts[id].limit +
          ". " +
          (ok ? "Held." : "Failed."),
      );
      if (!ok) drop(d);
      else if (!soft) for (const p of pips) if (p.row === 0) p.cracks = 1;
    } else if (m.kind === "rail") {
      const input =
        d.i === 0 ? [6, 0] : d.i === 1 ? [6 - s.shift, s.shift] : [0, 9];
      d.supports = [];
      for (const [j, id] of ["M", "N"].entries())
        if (input[j]) {
          if (j && values.Jack && d.landed >= 180 && s.jack) {
            s.jackLoad = (s.jackLoad || 0) + input[j];
            log("Jack caught B’s share. Total " + s.jackLoad + " / 24.");
            continue;
          }
          d.supports.push(id);
          const p = posts[id];
          if (p.broken != null) {
            log(d.id + " found no support at " + id + ".");
            drop(d);
            continue;
          }
          p.raw = (p.raw || 0) + input[j];
          const force = p.raw / (j ? n : 1);
          const ok = test(id, force);
          const incoming = p.raw - input[j];
          const sum = incoming ? incoming + " + " + input[j] : String(input[j]);
          const expression = j && n > 1 ? "(" + sum + ") ÷ " + n : sum;
          log(
            d.id +
              " → " +
              id +
              " · " +
              expression +
              (expression === fmt(force) ? "" : " = " + fmt(force)) +
              " of " +
              p.limit +
              (ok ? "." : " · snapped."),
          );
          if (!ok) drop(d);
        }
    }
  }
  function step() {
    if (s.done) return true;
    s.sounded = false;
    for (const p of pins)
      if (s.tick === p.at) {
        p.fired = s.tick;
        s.sounded = true;
        if (moves[p.id] === "Brace")
          log(p.id + " cut through its brace at " + seconds(s.tick) + ".");
        if (posts[p.id]) {
          log(p.id + " was cut.");
          breakPost(p.id);
        } else if (p.id === "D") {
          s.released = true;
          decks[0].load = 6;
          log("D shed 12. 18 − 12 = 6.");
        } else activate(decks.find((q) => q.id === p.id));
      }
    for (const d of decks) {
      if (d.fail != null) continue;
      let x = d.x,
        y = d.y;
      if (d.motion) {
        const m = d.motion,
          u = Math.min(1, (s.tick - m.start + 1) / m.duration);
        x = d.ox + (m.x - d.ox) * u;
        y = d.oy + (m.y - d.oy) * u;
        if (m.kind === "cart" || m.kind === "slide") {
          const pos = sledPose(s, u);
          x = pos.x;
          y = pos.y;
        }
        if (u === 1) {
          // Pin the exact contact pose before switching to a dynamic body.
          d.body.setTranslation({ x: x / 40, y: y / 40 }, true);
          for (const p of pips)
            if (p.row === d.i)
              p.body.setTranslation(
                { x: (x + p.dx) / 40, y: (y - 23) / 40 },
                true,
              );
          landing = true;
          arrive(d);
          landing = false;
        }
      }
      if (d.fail == null)
        d.body.setNextKinematicTranslation({ x: x / 40, y: y / 40 });
      for (const p of pips)
        if (p.row === d.i && p.body.isKinematic())
          p.body.setNextKinematicTranslation({
            x: (x + p.dx) / 40,
            y: (y - 23) / 40,
          });
    }
    world.step();
    for (const q of [...decks, ...pips]) {
      const pos = q.body.translation();
      q.x = pos.x * 40;
      q.y = pos.y * 40;
      if (q.row != null) {
        const v = q.body.linvel();
        q.speed = v.x * v.x + v.y * v.y;
        if (l.roof && q.y <= l.roof + 16.5 && !q.cracked) {
          if (!decks[0].launched)
            log("The long arm launched the Pips into the roof.");
          decks[0].launched = true;
          q.cracked = true;
          q.hit = s.tick;
          q.cracks = 2;
        }
        if (q.y >= 410 && !q.cracked) {
          q.cracks = 2;
          q.cracked = true;
          q.hit = s.tick;
        }
      }
    }
    s.tick++;
    if (
      s.tick >=
      pins.at(-1).at + ticks(Math.max(3.8, (s.duration || 0) + 2))
    ) {
      for (const p of pips) p.saved = !p.cracked;
      s.done = true;
    }
    return !!s.done;
  }
  return Object.assign(s, { world, step });
}

// The drawing board has no world, collision flags, or conditional stops.
// Trace nominal demand on the *intact* apparatus. Show jack and fallback
// independently so that comparing their deadlines belongs to the player.
export function rebound(s) {
  return s.speed * 3.125;
}
export function preview(l, plan = []) {
  const s = diagram(l, [...plan].sort()),
    { posts: p, moves: v, values: k } = s;
  if (l.type === "press" && (k.Lever || k.Pulley)) {
    if (p.T) p.T.load = s.line;
    p.B.load = s.force;
  } else if (l.type === "jack") {
    p.B.load = v.D === "Sever" ? 6 : 18;
  } else if (l.type === "bridge") {
    p.M.load = 12 - s.shift;
    p.N.load = (9 + s.shift) / s.n;
  } else if (s.route?.dock) {
    const id = s.route.dock;
    p[id].load += l.weight * (v[id] === "Cushion" ? 1 : s.route.mult);
  }
  return s;
}

// Draw and run the same stroke. A cushion spends the last part of the
// slide (or the final wheel approach) compressing against the load.
export function sledPose(s, u) {
  const r = s.route,
    cart = !!s.values.Cart;
  const soft = r.dock && s.moves[r.dock] === "Cushion";
  const squeeze = soft ? Math.max(0, (u - 0.8) / 0.2) : 0;
  const last = 1 - (1 - squeeze) ** 2;
  const stop = Math.sqrt(155 / 176);
  const slide = soft
    ? u <= 0.8
      ? (stop * u) / 0.8
      : stop + (1 - stop) * last
    : u;
  const h = cart
    ? Math.max(0, 2 * (soft && u > 0.8 ? 0.8 + 0.2 * last : u) - 1)
    : slide * slide;
  const v = cart ? Math.min(1, 2 * u) : slide * slide;
  return { x: 70 + (r.x - 70) * h, y: 150 + 176 * v, pad: 24 - 21 * last };
}
