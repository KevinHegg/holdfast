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
    fixed: ["Plank", "Beam"].includes(type),
    jack: type === "Jack",
  };
}
export function nearest(parts, { x, y }) {
  let best = Infinity,
    target;
  for (const p of parts)
    if (!p.fixed && !p.sweep) {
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
    if (p.x < 0 || p.x > 400 || p.y < 0 || p.y > hay) return false;
    if (p.type === "Balloon") return true;
    const ext = (v, x, y) =>
      v.r ||
      (Math.abs(x * sin(90 + v.a) + y * sin(v.a)) * v.w) / 2 +
        (Math.abs(y * sin(90 + v.a) - x * sin(v.a)) * v.h) / 2;
    if (p.x < ext(p, 1, 0) || 400 - p.x < ext(p, 1, 0) || p.y < ext(p, 0, 1))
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
export function simulation(level, plan = []) {
  if (!valid(level, plan))
    throw Error("Invalid placement " + JSON.stringify(plan));
  const world = new R.World({ x: 0, y: 16 });
  world.timestep = 1 / rate;
  world.numSolverIterations = 8;
  let seed = level.seed,
    tick = 0,
    quiet = 0;
  const noise = () =>
    (((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % 11) - 5) / 100;
  const pieces = level.parts.map((p) => ({ ...p }));
  const props = plan
    .map(prop)
    .sort(
      (a, b) =>
        Object.keys(sizes).indexOf(a.type) - Object.keys(sizes).indexOf(b.type),
    );
  const balloon = props.find((p) => p.type === "Balloon");
  if (balloon) balloon.target = nearest(pieces, balloon);
  const items = [...pieces, ...props.filter((p) => p !== balloon)];
  const pips = items.filter((p) => p.pip);
  const boundaries = [
    [200, 474, 850, 40],
    [-20, 220, 40, 540],
    [420, 220, 40, 540],
    [200, -20, 400, 40],
  ].map(([x, y, w, h]) => ({ x, y, w, h, fixed: true }));
  for (const p of [...items, ...boundaries]) {
    const desc = p.fixed
      ? R.RigidBodyDesc.fixed()
      : p.jack || p.sweep
        ? R.RigidBodyDesc.kinematicPositionBased()
        : R.RigidBodyDesc.dynamic();
    p.ox = p.x;
    p.oy = p.y;
    p.angle = ((p.a || 0) * Math.PI) / 180;
    desc.setTranslation(p.x / scale, p.y / scale).setRotation(p.angle);
    if (!p.fixed && !p.jack && !p.sweep) {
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
        .setFriction(0.78)
        .setRestitution(p.pip ? 0.32 : 0.02)
        .setDensity(p.pip ? 0.42 : p.type === "Boulder" ? 6 : 1),
      p.body,
    );
    if (p === balloon?.target) p.body.setGravityScale(-0.3, true);
  }
  // Never end a quiet scene while a scheduled actuator still has work to do.
  const timed = items.some((p) => p.sweep)
    ? 540
    : items.some((p) => p.jack)
      ? 324
      : 0;
  function step() {
    for (const p of items) {
      if (p.jack) {
        const u = Math.max(0, Math.min(1, (tick - 240 + 1) / 60)),
          d = 78 * u * u * (3 - 2 * u);
        p.body.setNextKinematicTranslation({
          x: (p.ox + d * sin(p.a)) / 40,
          y: (p.oy - d * sin(90 + p.a)) / 40,
        });
      }
      if (p.sweep)
        p.body.setNextKinematicTranslation({
          x: (p.ox + Math.max(0, Math.min(300, (tick - 360 + 1) * 2))) / 40,
          y: p.oy / 40,
        });
    }
    world.step();
    tick++;
    let still = true;
    for (const p of items) {
      const b = p.body,
        v = b.linvel(),
        pos = b.translation();
      p.x = pos.x * 40;
      p.y = pos.y * 40;
      p.angle = b.rotation();
      p.speed = v.x * v.x + v.y * v.y;
      if (p.speed > 0.004 || Math.abs(b.angvel()) > 0.09) still = false;
      if (p.pip) {
        // Count continuous pinning only. A passing collision clears on separation.
        let above = false,
          below = false;
        world.contactPairsWith(p.collider, (c) => {
          world.contactPair(p.collider, c, (m, flip) => {
            if (!m.numSolverContacts()) return;
            const n = m.normal().y * (flip ? -1 : 1);
            if (n > 0.55) below = true;
            if (
              n < -0.55 &&
              items.some((q) => q.collider === c && !q.pip && !q.fixed)
            )
              above = true;
          });
        });
        p.pin = above && below ? (p.pin || 0) + 1 : 0;
      }
    }
    quiet = still && tick >= timed ? quiet + 1 : 0;
    if (quiet >= 90 || tick >= 1440) {
      for (const p of pips) p.saved = p.y < hay && p.pin < 36;
      return true;
    }
    return false;
  }
  return {
    items,
    pips,
    balloon,
    world,
    step,
    get tick() {
      return tick;
    },
  };
}
