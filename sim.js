import R from "@dimforge/rapier2d-deterministic-compat";
import { sizes } from "./levels.js";
export const ready = R.init();
export const rate = 120,
  hay = 412,
  scale = 40;
// Precomputed 5 degree samples keep transcendental functions out of physics.
const sine = [
  0, 0.08715574, 0.17364818, 0.25881905, 0.34202014, 0.42261826, 0.5,
  0.57357644, 0.64278761, 0.70710678, 0.76604444, 0.81915204, 0.8660254,
  0.90630779, 0.93969262, 0.96592583, 0.98480775, 0.9961947, 1,
];
function sin(a) {
  const i = (((a / 5) % 72) + 72) % 72;
  return (i >= 36 ? -1 : 1) * sine[Math.min(i % 36, 36 - (i % 36))];
}
export function prop([type, x, y, a = 0]) {
  const [w, h] = sizes[type];
  return {
    type,
    x,
    y,
    a,
    w,
    h,
    r: type === "Boulder" ? 22 : 0,
    brace: ["Plank", "Beam"].includes(type),
    jack: type === "Jack",
  };
}
export function nearest(parts, { x, y }) {
  let best = Infinity,
    target;
  for (const p of parts)
    if (!p.fixed && !p.sweep && !p.rock && side(p.x) === side(x)) {
      const d = p.r
        ? Math.max(0, Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2) - p.r) ** 2
        : Math.max(0, Math.abs(p.x - x) - p.w / 2) ** 2 +
          Math.max(0, Math.abs(p.y - y) - p.h / 2) ** 2;
      if (d < best) {
        best = d;
        target = p;
      }
    }
  return target;
}
export function valid(level, plan) {
  const props = plan.map(prop);
  if (plan.length > 2 || new Set(plan.map((p) => p[0])).size !== plan.length)
    return false;
  return props.every((p, i) => {
    const c = sin(90 + p.a),
      s = sin(p.a);
    if (p.x < 0 || p.x > 400 || p.y < 0 || p.y > (p.brace ? 454 : hay))
      return false;
    if (p.type === "Balloon")
      return (
        !!nearest(level.parts, p) &&
        p.x >= 17 &&
        p.x <= 383 &&
        Math.abs(p.x - 200) >= 25 &&
        p.y >= 23
      );
    if (p.a % 5 !== 0) return false;
    const ext = (v, x, y) =>
      v.r ||
      (Math.abs(x * sin(90 + v.a) + y * sin(v.a)) * v.w) / 2 +
        (Math.abs(y * sin(90 + v.a) - x * sin(v.a)) * v.h) / 2;
    const bound = ext(p, 1, 0),
      height = ext(p, 0, 1);
    const dx = p.jack ? 78 * s : 0;
    if (
      Math.min(p.x, p.x + dx) - bound < side(p.x) * 208 - 0.001 ||
      Math.max(p.x, p.x + dx) + bound > side(p.x) * 208 + 192 + 0.001 ||
      p.y < height ||
      p.y + height > 454.001
    )
      return false;
    return [...level.parts, ...props.slice(0, i)].every((q) => {
      if (q.type === "Balloon") return true;
      const dx = q.x - p.x,
        dy = q.y - p.y;
      if (p.r && q.r) return dx * dx + dy * dy >= (p.r + q.r) ** 2;
      if (p.r || q.r) {
        const v = p.r ? q : p,
          b = v.a || 0,
          u = sin(90 + b),
          t = sin(b);
        return (
          Math.max(0, Math.abs(dx * u + dy * t) - v.w / 2) ** 2 +
            Math.max(0, Math.abs(dy * u - dx * t) - v.h / 2) ** 2 >=
          (p.r || q.r) ** 2
        );
      }
      const b = q.a || 0,
        k = sin(90 + b),
        l = sin(b);
      return [
        [c, s],
        [-s, c],
        [k, l],
        [-l, k],
      ].some(
        ([x, y]) =>
          Math.abs(dx * x + dy * y) + 0.001 >=
          ext(p, x, y) + ext({ ...q, a: b }, x, y),
      );
    });
  });
}

const side = (x) => +(x >= 200);
export function sockets(parts, p) {
  if (!p.brace) return [];
  const c = sin(90 + p.a),
    s = sin(p.a);
  return [-1, 1].map((dir) => {
    const x = p.x + ((dir * p.w) / 2) * c,
      y = p.y + ((dir * p.w) / 2) * s;
    let target = null,
      dist = 4.001;
    for (const t of [
      ...parts,
      { ground: true, fixed: true, x: p.x, y: 474, w: 500, h: 40 },
    ]) {
      if (t.r || t.sweep || (!t.ground && side(t.x) !== side(p.x))) continue;
      for (const offset of [-p.h / 2, 0, p.h / 2]) {
        const d = Math.max(
          0,
          Math.abs(x - s * offset - t.x) - t.w / 2,
          Math.abs(y + c * offset - t.y) - t.h / 2,
        );
        if (
          d < dist ||
          (d <= 4 &&
            t.fixed &&
            !t.fragile &&
            (!target?.fixed || target.fragile))
        ) {
          dist = d;
          target = t;
        }
      }
    }
    return { dir, x, y, target };
  });
}
export function preview(parts, tuple) {
  const p = prop(tuple);
  p.ends = sockets(parts, p);
  p.bolts = p.ends.filter((e) => e.target).length;
  return p;
}
export function simulation(level, plan = []) {
  if (!valid(level, plan))
    throw Error("Invalid placement " + JSON.stringify(plan));
  const bays = [0, 1].map((i) =>
    makeBay(
      level,
      plan.filter((t) => side(t[1]) === i),
      i,
    ),
  );
  const items = bays.flatMap((b) => b.items),
    pips = items.filter((p) => p.pip);
  let tick = 0;
  return {
    items,
    pips,
    balloon: bays.find((b) => b.balloon)?.balloon,
    level,
    get tick() {
      return tick;
    },
    get line() {
      return (
        hay -
        (level.rise || 0) *
          Math.min(1, Math.max(0, (tick - (level.delay || 0)) / 144))
      );
    },
    step() {
      tick++;
      for (const b of bays) if (!b.done) b.done = b.step(this.line);
      return bays.every((b) => b.done);
    },
    world: {
      free() {
        for (const b of bays) b.world.free();
      },
    },
  };
}
function makeBay(level, plan, id) {
  const world = new R.World({ x: 0, y: 16 });
  world.timestep = 1 / rate;
  world.numSolverIterations = 8;
  let seed = level.seed,
    tick = 0,
    quiet = 0;
  const noise = () =>
    (((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % 11) - 5) / 100;
  const pieces = level.parts
    .filter((p) => side(p.x) === id)
    .map((p) => ({ ...p }));
  const props = plan
    .map((t) => preview(pieces, t))
    .sort(
      (a, b) =>
        Object.keys(sizes).indexOf(a.type) - Object.keys(sizes).indexOf(b.type),
    );
  const balloon = props.find((p) => p.type === "Balloon");
  if (balloon) balloon.target = nearest(pieces, balloon);
  const items = [...pieces, ...props.filter((p) => p !== balloon)];
  const pips = items.filter((p) => p.pip);
  for (const p of props)
    if (p.brace) {
      p.fixed = p.ends.some((e) => e.target?.fixed);
      p.limit = p.bolts === 2 ? 125 : 19;
    }
  const boundaries = [
    [200, 474, 850, 40],
    [id * 208 - 20, 220, 40, 540],
    [id * 208 + 212, 220, 40, 540],
    [200, -20, 400, 40],
  ].map(([x, y, w, h]) => ({ x, y, w, h, fixed: true }));
  for (const p of [...items, ...boundaries]) {
    const desc =
      p.fixed || p.rock
        ? R.RigidBodyDesc.fixed()
        : p.jack || p.sweep
          ? R.RigidBodyDesc.kinematicPositionBased()
          : R.RigidBodyDesc.dynamic();
    p.ox = p.x;
    p.oy = p.y;
    p.angle = ((p.a || 0) * Math.PI) / 180;
    desc.setTranslation(p.x / scale, p.y / scale).setRotation(p.angle);
    if (!p.rock && !p.fixed && !p.jack && !p.sweep) {
      desc
        .setLinvel(((p.vx || 0) + noise()) / scale, 0)
        .setAngularDamping(p.pip ? 6 : 0.65)
        .setLinearDamping(0.18)
        .setCcdEnabled(true);
      if (p.wheel) desc.setAngvel(3.5);
    }
    p.body = world.createRigidBody(desc);
    const shape = p.r
      ? R.ColliderDesc.ball(p.r / scale)
      : R.ColliderDesc.cuboid(p.w / 80, p.h / 80);
    p.collider = world.createCollider(
      shape
        .setFriction(p.ice ? 0.005 : 0.78)
        .setFrictionCombineRule(
          p.ice
            ? R.CoefficientCombineRule.Min
            : R.CoefficientCombineRule.Average,
        )
        .setRestitution(p.pip ? 0.32 : 0.02)
        .setDensity(p.pip ? 0.42 : p.rock || p.type === "Boulder" ? 6 : 1),
      p.body,
    );
    if (p === balloon?.target) p.body.setGravityScale(-0.7, true);
  }

  // Pin moving anchors to their actual bodies. An ungrounded pair can still fall.
  for (const p of props)
    if (p.brace) {
      const targets = new Set();
      for (const e of p.ends) {
        const q = e.target;
        if (!q || q.fixed || targets.has(q)) continue;
        targets.add(q);
        world.createImpulseJoint(
          R.JointData.fixed(
            { x: (e.dir * p.w) / 80, y: 0 },
            0,
            { x: (e.x - q.x) / 40, y: (e.y - q.y) / 40 },
            p.angle,
          ),
          p.body,
          q.body,
          true,
        );
      }
      p.fastened = [...targets];
    }
  const timed = Math.max(
    level.rise ? level.delay + 144 : 0,
    ...items.map((p) => (p.sweep ? p.delay + 72 : p.jack ? 300 : p.drop || 0)),
  );
  function contacts(p, fn) {
    world.contactPairsWith(p.collider, (c) =>
      world.contactPair(p.collider, c, (m, flip) => {
        if (!m.numSolverContacts()) return;
        let impulse = 0;
        for (let i = 0; i < m.numContacts(); i++)
          impulse += Math.abs(m.contactImpulse(i));
        fn(m.normal().y * (flip ? -1 : 1), impulse, c, m);
      }),
    );
  }
  function fracture(p) {
    p.broken = tick;
    p.body.setEnabled(false);
    for (const b of props)
      if (b.brace && !b.broken) {
        for (const e of b.ends) if (e.target === p) e.target = null;
        if (b.fixed && !b.ends.some((e) => e.target?.fixed)) {
          b.fixed = false;
          b.body.setBodyType(R.RigidBodyType.Dynamic, true);
        }
        b.bolts = b.ends.filter((e) => e.target).length;
        b.limit = b.bolts === 2 ? 125 : 19;
      }
  }
  function step(line) {
    for (const p of items) {
      if (p === balloon?.target && p.y < 155) {
        const v = p.body.linvel().y;
        p.body.setGravityScale(
          Math.min(2, Math.max(-1, (140 - p.y) * 0.035 - v * 0.65 - 0.58)),
          true,
        );
      }
      if (p.latch && tick === 360) fracture(p);
      if (p.rock && tick === p.drop) {
        p.body.setBodyType(R.RigidBodyType.Dynamic, true);
        p.body.setLinvel({ x: 2.8, y: 0 }, true);
        p.body.setAngvel(5, true);
      }
      if (p.jack) {
        const u = Math.max(0, Math.min(1, (tick - 239) / 60)),
          d = 78 * u * u * (3 - 2 * u);
        p.body.setNextKinematicTranslation({
          x: (p.ox + d * sin(p.a)) / 40,
          y: (p.oy - d * sin(90 + p.a)) / 40,
        });
      }
      if (p.sweep)
        p.body.setNextKinematicTranslation({
          x:
            (p.ox + Math.max(0, Math.min(158, (tick - p.delay + 1) * 2.5))) /
            40,
          y: p.oy / 40,
        });
    }
    world.step();
    tick++;
    let still = true;
    for (const p of items) {
      if (p.broken) continue;
      const b = p.body,
        v = b.linvel(),
        pos = b.translation();
      p.x = pos.x * 40;
      p.y = pos.y * 40;
      p.angle = b.rotation();
      p.speed = v.x * v.x + v.y * v.y;
      if (p.speed > 0.004 || Math.abs(b.angvel()) > 0.09) still = false;
      if (p.pip) {
        let above = false,
          below = false,
          impact = 0;
        contacts(p, (n, imp, c) => {
          if (n > 0.55) below = true;
          if (
            n < -0.55 &&
            items.some((q) => q.collider === c && !q.pip && !q.fixed)
          )
            above = true;
          impact += imp;
        });
        if (impact > 0.65 && tick - (p.hit || -40) > 14) {
          p.hit = tick;
          p.cracks = Math.min(3, (p.cracks || 0) + 1);
        }
        p.pin = above && below ? (p.pin || 0) + 1 : 0;
      }
      if (!p.r && !p.type && !p.fixed && !p.sweep) {
        let peak = 0;
        contacts(p, (n, imp, c, m) => {
          if (imp > peak) {
            peak = imp;
            p.strainX = m.solverContactPoint(0).x * 40 - p.x;
          }
        });
        p.strain = Math.max((peak * rate) / 100, (p.strain || 0) * 0.93);
      }
      if (p.fragile || (p.brace && p.bolts)) {
        let load = 0;
        contacts(p, (n, imp) => {
          if (n < -0.15 || p.brace) load += imp * rate;
        });
        if (p.fastened && p.fixed)
          for (const q of p.fastened) load += q.body.mass() * 16;
        p.load = (p.load || 0) * 0.94 + load * 0.06;
        p.stress = p.load / (p.fragile ? 2.4 : p.limit);
        p.fatigue = p.stress > 1 ? (p.fatigue || 0) + 1 : 0;
        if (p.fatigue >= (p.fragile ? 18 : 10)) {
          fracture(p);
          still = false;
        }
      }
    }
    quiet = still && tick >= timed ? quiet + 1 : 0;
    if (quiet >= 90 || tick >= 1440) {
      for (const p of pips) p.saved = p.y < line && p.pin < 36;
      return true;
    }
    return false;
  }
  return { items, pips, balloon, world, step };
}
