import R from "@dimforge/rapier2d-deterministic-compat";
import { tools } from "./levels.js";
export const ready = R.init(),
  rate = 120,
  hay = 412;
export const directions = [
  [0, -1],
  [0.70710678, -0.70710678],
  [1, 0],
  [0.70710678, 0.70710678],
  [0, 1],
  [-0.70710678, 0.70710678],
  [-1, 0],
  [-0.70710678, -0.70710678],
];
const V = (x, y) => ({ x: x / 40, y: y / 40 });
export function build(level) {
  const decks = [],
    pips = [],
    pins = [],
    mounts = [],
    hooks = [],
    points = [];
  function add(d, n) {
    d.i = decks.length;
    d.ox = d.x;
    d.oy = d.y;
    d.a = 0;
    d.n = n;
    d.mass = d.mass || 1.55;
    d.load = d.mass + n * 0.21 + (d.weight || 0);
    decks.push(d);
    for (let i = 0; i < n; i++)
      pips.push({
        x: d.x + (i - (n - 1) / 2) * (d.w > 200 ? 61 : 38),
        y: d.y - 23,
        deck: d.i,
        pip: true,
        r: 16,
      });
    for (const dir of [-1, 1]) {
      const m = { d: d.i, dir, x: d.x + dir * (d.w / 2 - 12), y: d.y };
      mounts.push(m);
    }
  }
  function pin(d, x, time, what) {
    pins.push({
      d: d.i,
      x,
      y: d.y + 15,
      at: time == null ? null : Math.round(time * rate),
      what,
    });
  }
  for (const t of level.towers) {
    const x = t.x;
    if (t.ys) {
      let upper;
      for (const [j, y] of t.ys.entries()) {
        const d = {
          x,
          y,
          w: t.wide ? 264 : 146,
          guide: true,
          mass: t.masses?.[j] || 1.55,
        };
        add(d, t.counts[j]);
        if (upper) {
          upper.next = d.i;
          d.prev = upper.i;
          points.push({ d: upper.i, x, y: y - 27, landing: true });
        }
        pin(d, x, t.times[j], "post");
        upper = d;
      }
    } else {
      const d = {
        x,
        y: t.y,
        w: 138,
        rise: t.rise || 0,
        paired: t.other != null,
        bias: t.bias,
        weight: t.weight,
        pivot: x - t.bias,
        dir: Math.sign(t.bias),
        mass: t.mass || 1.65,
      };
      if (t.weight) {
        d.bias = -10 * d.dir;
        d.pivot = x - d.bias;
      }
      add(d, t.count);
      pin(d, x + d.dir * 55, t.time, "post");
      if (t.weight) pin(d, x + d.dir * 77, null, "weight");
      if (t.other != null) pin(d, x - d.dir * 55, t.other, "back");
    }
    if (!hooks.some((h) => h.x === x - 76))
      hooks.push({ x: x - 76, y: 81 }, { x: x + 76, y: 81 });
  }
  return { decks, pips, pins, mounts, hooks, points };
}
// A move is [tool, first mount, second mount or option, timer in ticks].
// All coordinate rounding is upstream of this integer-only interface.
export function choices(scene, k) {
  const { mounts, pins, points } = scene;
  if (k === "Pop") return pins;
  if (["Airbag", "Spring"].includes(k)) return points;
  if (k === "Damper")
    return [
      ...points,
      ...pins.filter((p) => p.what === "post" && !scene.decks[p.d].guide),
    ];
  return mounts;
}
export function* moves(l, k) {
  const scene = build(l),
    nodes = choices(scene, k);
  for (let a = 0; a < nodes.length; a++) {
    if (k === "Pop") {
      for (const t of [30, 90, 150, 210, 270])
        for (const b of [-1, 0, 2, 4, 6]) yield [k, a, b, t];
    } else if (k === "Spring") {
      for (const b of [-1, 0, 1]) yield [k, a, b];
    } else if (k === "Rope") {
      for (const [b, h] of scene.hooks.entries())
        if (Math.abs(nodes[a].x - h.x) < 180) yield [k, a, b];
    } else if (k === "Balloons" || k === "Bags") {
      for (let b = a; b < nodes.length; b++) yield [k, a, b];
    } else yield [k, a];
  }
}
export function point(d, dx, dy = 0) {
  // Rendering only. Simulation uses Rapier's own transforms.
  const c = Math.cos(d.a),
    s = Math.sin(d.a);
  return { x: d.x + dx * c - dy * s, y: d.y + dy * c + dx * s };
}
export function rig(scene, plan) {
  return [...plan]
    .sort(
      (a, b) =>
        Object.keys(tools).indexOf(a[0]) - Object.keys(tools).indexOf(b[0]),
    )
    .map(([k, a, b, t]) => {
      if ((k === "Bags" || k === "Balloons") && b != null && b < a)
        [a, b] = [b, a];
      const nodes = choices(scene, k),
        m = nodes[a];
      return {
        k,
        a,
        b,
        t,
        m,
        d: scene.decks[m.d],
        second: k === "Rope" ? scene.hooks[b] : nodes[b],
      };
    });
}
export function simulation(l, plan = []) {
  const scene = build(l),
    { decks, pips, pins } = scene,
    gear = rig(scene, plan);
  const world = new R.World({ x: 0, y: 16 });
  world.timestep = 1 / rate;
  world.numSolverIterations = 6;
  let tick = 0,
    seed = l.seed,
    quiet = 0;
  const rand = () =>
    (((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) % 11) - 5) *
    0.0002;
  const fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
  function rect(body, x, y, w, h, m = 0, fr = 0.77) {
    return world.createCollider(
      R.ColliderDesc.cuboid(w / 80, h / 80)
        .setTranslation(x / 40, y / 40)
        .setMass(m)
        .setFriction(fr),
      body,
    );
  }
  rect(fixed, 200, 464, 500, 24);
  rect(fixed, -10, 210, 20, 520);
  rect(fixed, 410, 210, 20, 520);
  rect(fixed, 200, -10, 400, 20);
  for (const d of decks) {
    const b = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(d.x / 40, d.y / 40)
        .setAngularDamping(0.48)
        .setCcdEnabled(true),
    );
    d.body = b;
    d.c = rect(b, 0, 0, d.w, 14, d.mass);
    if (d.guide) {
      b.setEnabledTranslations(false, true, true);
      b.lockRotations(true, true);
      if (d.next != null)
        for (const dir of [-1, 1]) rect(b, dir * (d.w / 2 - 6), 29, 10, 44);
    } else {
      const hinge = world.createImpulseJoint(
        R.JointData.revolute(V(d.pivot, d.y + d.rise), V(-d.bias, d.rise)),
        fixed,
        b,
        true,
      );
      if (d.rise) hinge.setLimits(-1.52, 1.52);
      if (d.rise) rect(b, -d.bias, d.rise / 2, 11, d.rise);
      // The short side has a low catch. A slight lip retains Pips on the safe tilt.
      rect(fixed, d.x - d.dir * 54, d.y + 18, 18, 12);
      rect(b, -d.dir * 65, -13, 8, 13);
      if (d.weight) d.ballast = rect(b, d.dir * 79, 0, 18, 32, d.weight);
    }
  }
  for (const p of pins) {
    const d = decks[p.d];
    if (p.what !== "weight")
      p.c = rect(fixed, p.x, d.y + 13, d.guide ? 36 : 18, 12);
  }
  for (const p of pips) {
    p.body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(p.x / 40, p.y / 40)
        .setLinvel(rand(), 0)
        .setAngularDamping(4)
        .setCcdEnabled(true),
    );
    p.c = world.createCollider(
      R.ColliderDesc.ball(0.4)
        .setMass(0.21)
        .setFriction(0.85)
        .setRestitution(0.18),
      p.body,
    );
  }
  const extras = [];
  for (const g of gear) {
    const { k, m, second, d } = g;
    if (k === "Bags")
      for (const n of [m, second]) {
        const q = decks[n.d];
        const bag = rect(q.body, n.x - q.ox, 0, 17, 18, 1.55, 2.2);
        bag.setFrictionCombineRule(R.CoefficientCombineRule.Max);
      }
    if (k === "Rope") {
      const dx = m.x - second.x,
        dy = m.y - second.y;
      g.length = Math.sqrt(dx * dx + dy * dy) + 1;
      g.joint = world.createImpulseJoint(
        R.JointData.rope(
          g.length / 40,
          V(second.x, second.y),
          V(m.x - d.ox, 0),
        ),
        fixed,
        d.body,
        true,
      );
    }
  }
  const last = Math.max(
    0,
    ...pins.map((p) => p.at || 0),
    ...gear.map((g) => g.t || 0),
  );
  function cut(p) {
    if (p.broken != null) return;
    p.broken = tick;
    const host = decks[p.d];
    if (host.paired && !host.lean) {
      host.lean = Math.sign(p.x - host.pivot);
      host.body.setAngvel(host.lean * 0.55, true);
    }
    const d = decks[p.d];
    if (p.what === "weight") {
      const pos = d.ballast.translation();
      world.removeCollider(d.ballast, true);
      const b = world.createRigidBody(
        R.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y).setRotation(d.a),
      );
      rect(b, 0, 0, 18, 32, d.weight);
      extras.push({ body: b });
    } else world.removeCollider(p.c, true);
    d.body.wakeUp();
  }
  function bImpulse(p) {
    return p.body.mass() * 13;
  }
  function shove(g) {
    const [u, v] = directions[g.b];
    for (const p of [...decks, ...pips]) {
      const dx = p.x - g.m.x,
        dy = p.y - g.m.y,
        r = dx * dx + dy * dy;
      if (r < 400 || r > 145 * 145 || dx * u + dy * v < 0.65 * Math.sqrt(r))
        continue;
      const strength =
        (1 - Math.sqrt(r) / 180) *
        (g.d.guide ? bImpulse(p) : p.pip ? 0.55 : 18);
      if (p.pip && g.d.guide)
        p.body.applyImpulse({ x: u * strength, y: v * strength }, true);
      else
        p.body.applyImpulseAtPoint(
          { x: u * strength, y: v * strength },
          V(p.x - dx * 0.7, p.y - dy * 0.7),
          true,
        );
      if (p.pip && g.d.guide) p.vy = p.body.linvel().y;
    }
  }
  function step() {
    for (const p of pins) if (p.at === tick) cut(p);
    for (const d of decks) {
      d.body.resetForces(true);
      d.body.resetTorques(true);
      d.before = d.body.linvel().y;
    }
    for (const g of gear) {
      const { k, m, second, d } = g,
        b = d.body;
      if (k === "Pop" && g.t === tick) {
        g.flash = tick;
        if (g.b === -1) cut(m);
        else shove(g);
      }
      if (k === "Balloons")
        for (const n of [m, second]) {
          const q = decks[n.d],
            pos = q.c.translation();
          q.body.addForceAtPoint(
            { x: 0, y: -12 },
            { x: pos.x + (n.x - q.ox) / 40, y: pos.y },
            true,
          );
        }
      if (
        k === "Rope" &&
        !g.snap &&
        pins.some((p) => p.d === d.i && p.what === "post" && p.broken != null)
      ) {
        const torque = Math.abs(
          (b.worldCom().x - d.pivot / 40) * b.mass() * 16,
        );
        if (
          (d.guide ? b.mass() * 16 : torque) > 67 ||
          Math.abs(b.angvel()) > 5.2
        ) {
          world.removeImpulseJoint(g.joint, true);
          g.snap = tick + 1;
        }
      }
      if (k === "Damper" && !d.guide && m.broken != null) {
        const travel = (m.x - d.pivot) * d.a;
        if (travel > 19 || b.mass() > 8) g.spent = true;
        if (!g.spent) b.addTorque(-(d.a * 620 + b.angvel() * 48), true);
      }
      if (!m.landing) continue;
      const lower = decks[d.next],
        gap = lower.y - d.y - 58,
        rel = d.before - lower.before;
      if (k === "Damper" && rel > 0) {
        g.stroke = Math.max(0, lower.oy - d.oy - 58 - gap);
        if (g.stroke > 112 || b.mass() > 3.6) g.spent = true;
        if (!g.spent) b.addForce({ x: 0, y: -Math.min(66, rel * 23) }, true);
      }
      if (k === "Airbag" && gap <= 34 && rel > 1 && !g.hit) g.hit = tick;
      if (k === "Airbag" && g.hit && tick - g.hit < 63 && rel > 0 && gap > 0) {
        b.addForce({ x: 0, y: -Math.min(212, rel * 47) }, true);
      }
      if (k === "Spring" && gap < 7 && rel > 1 && !g.hit) {
        g.hit = tick;
        b.setLinvel({ x: 0, y: lower.before - 0.26 * rel }, true);
        for (const p of pips)
          if (p.deck === d.i && Math.abs(p.y - d.y) < 40) {
            p.body.setLinvel({ x: g.b * 5.7, y: -0.34 * rel }, true);
            p.vy = -0.34 * rel;
          }
      }
    }
    for (const d of decks) d.before = d.body.linvel().y;
    world.step();
    tick++;
    let still = true;
    for (const p of [...decks, ...pips, ...extras]) {
      const b = p.body,
        v = b.linvel(),
        pos = b.translation();
      p.x = pos.x * 40;
      p.y = pos.y * 40;
      p.a = b.rotation();
      p.speed = v.x * v.x + v.y * v.y;
      if (p.speed > 0.0025 || Math.abs(b.angvel()) > 0.06) still = false;
      if (p.pip) {
        const dv = (p.vy || 0) - v.y;
        p.vy = v.y;
        if (dv > 2.5 && tick - (p.hit || -30) > 14) {
          p.cracks = Math.min(3, (p.cracks || 0) + 1);
          p.hit = tick;
        }
        if (dv > 6.3 || p.y >= hay) p.cracked = true;
      }
    }
    for (const d of decks)
      if (d.next != null) {
        const lower = decks[d.next],
          speed = d.before - lower.before;
        if (
          lower.y - d.y < 59 &&
          speed > 4.1 &&
          !gear.some((g) => g.d === d && g.k === "Spring" && g.hit === tick - 1)
        ) {
          if (speed > 6.3)
            for (const p of pips)
              if (Math.abs(p.y - d.y + 23) < 6 && p.deck === d.i)
                p.cracked = true;
          const post = pins.find((p) => p.d === lower.i);
          if (post.broken == null) {
            post.cascade = true;
            cut(post);
          }
        }
      }
    quiet = still && tick > last ? quiet + 1 : 0;
    if (quiet >= 66 || tick >= 960) {
      for (const p of pips) p.saved = !p.cracked && p.y < hay;
      return true;
    }
    return false;
  }
  return {
    ...scene,
    gear,
    extras,
    world,
    step,
    get tick() {
      return tick;
    },
  };
}
// Offset tap targets so the armed charges and Pips stay visible while editing.
export function marker(m) {
  if (m.landing) return { x: m.x + 60, y: m.y };
  if (m.what === "weight") return { x: m.x, y: m.y - 20 };
  if (m.at != null) {
    const side = m.x < 54 ? 1 : m.x > 346 ? -1 : m.x < 200 ? -1 : 1;
    return { x: m.x - side * 13, y: m.y + 24 };
  }
  return m;
}
