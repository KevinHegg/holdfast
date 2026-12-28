import R from "@dimforge/rapier2d-deterministic-compat";
import { legal } from "./levels.js";
export const ready = R.init(),
  rate = 120;
export const seconds = (t) => (t / rate).toFixed(2).replace(/0$/, "") + "s";
export function diagram(level, plan) {
  if (!legal(level, plan)) throw Error("Conflicting edits");
  const edit = (id) => plan.find((a) => a.endsWith(" " + id))?.split(" ")[0];
  const pins = level.members.map((m, i) => {
    const verb = edit(m.id),
      limit = m.cap * (verb === "Brace" ? 2 : 1);
    return {
      ...m,
      i,
      verb,
      limit,
      at:
        verb === "Sever"
          ? 0
          : m.time == null
            ? null
            : Math.round((m.time + (verb === "Delay" ? 1 : 0)) * rate),
    };
  });
  const queue = pins
    .filter((p) => p.at != null)
    .sort(
      (a, b) =>
        a.at - b.at ||
        Number(b.verb === "Sever") - Number(a.verb === "Sever") ||
        a.i - b.i,
    );
  const hinge = level.kind === "hinge";
  const decks = (hinge ? [191] : level.rows).map((y, i) => ({
    x: 200,
    y,
    start: y,
    i,
    a: 0,
    load: level.loads?.[i],
    w: hinge ? 346 : 308,
  }));
  const pips = [];
  if (hinge) {
    for (const [side, n] of level.riders.entries())
      for (let i = 0; i < n; i++)
        pips.push({
          x: side * 151 + 125 + 35 * (i - (n - 1) / 2),
          y: 168,
          row: 0,
        });
  } else
    for (const d of decks)
      for (const dx of [-93, -52, 83])
        pips.push({ x: 200 + dx, y: d.y - 23, row: d.i });
  const base = level.arms?.map((v, i) => v + (edit(i ? "R" : "L") ? 3 : 0));
  const arms = base?.slice();
  if (pins[2]?.cargo) arms[0] += pins[2].cargo;
  pins.forEach(
    (p, i) =>
      (p.load = hinge
        ? p.cargo || arms[p.side]
        : level.loads.slice(0, i === 3 ? 1 : i + 1).reduce((a, b) => a + b)),
  );
  const cushions = ["U", "Z"].map((id) => ({ id, set: !!edit(id) }));
  return {
    level,
    plan,
    hinge,
    pins,
    queue,
    decks,
    pips,
    base,
    arms,
    cushions,
    events: [],
    tick: 0,
  };
}
export function simulation(level, plan = []) {
  const s = diagram(level, plan),
    { pins, queue, decks, pips, hinge, cushions, arms, events } = s;
  const world = new R.World({ x: 0, y: 16 });
  world.timestep = 1 / rate;
  world.numSolverIterations = 6;
  const fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
  function rect(b, x, y, w, h, m = 0) {
    return world.createCollider(
      R.ColliderDesc.cuboid(w / 80, h / 80)
        .setTranslation(x / 40, y / 40)
        .setMass(m)
        .setFriction(0.62),
      b,
    );
  }
  rect(fixed, 200, 460, 440, 24);
  rect(fixed, -10, 220, 20, 500);
  rect(fixed, 410, 220, 20, 500);
  function body(x, y) {
    return world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(x / 40, y / 40)
        .setCcdEnabled(true),
    );
  }
  for (const d of decks) {
    const b = (d.body = body(d.x, d.y));
    d.collider = rect(
      b,
      0,
      0,
      d.w,
      14,
      d.load || level.arms[0] + level.arms[1],
    );
    if (hinge) {
      if (pins[2]) d.hook = rect(b, -71, 81, 8, 8);
      d.hook?.setSensor(true);
      world.createImpulseJoint(
        R.JointData.revolute({ x: 5, y: d.y / 40 }, { x: 0, y: 0 }),
        fixed,
        b,
        true,
      );
      for (const [i, key] of ["L", "R"].entries())
        if (plan.includes("Counterweight " + key))
          rect(b, i ? 145 : -145, 0, 16, 12, 3);
      b.lockRotations(true, true);
    } else {
      b.lockRotations(true, true);
      b.setEnabledTranslations(false, false, true);
    }
  }
  // Fixed insertion order and initial state. No random inputs.
  for (const p of pips) {
    const b = (p.body = body(p.x, p.y));
    world.createCollider(
      R.ColliderDesc.ball(0.4)
        .setMass(0.21)
        .setFriction(0.7)
        .setRestitution(0.24),
      b,
    );
    b.setAngularDamping(3);
  }
  function log(msg) {
    events.push({ tick: s.tick, msg });
  }
  function breakPin(p, reason) {
    if (p.broken != null) return;
    p.broken = s.tick;
    p.reason = reason;
    if (p.cargo) {
      arms[0] -= p.cargo;
      pins[0].load = arms[0];
      const at = decks[0].hook.translation();
      const b = body(at.x * 40, at.y * 40);
      rect(b, 0, 0, 39, 33, p.cargo).setSensor(true);
      s.cargo = b;
      log("C released 6. Left " + arms[0] + ", right " + arms[1] + ".");
    } else if (!hinge) {
      const d = decks[p.i === 3 ? 0 : p.i];
      if (d.falling || d.on) return;
      d.falling = true;
      d.body.setEnabledTranslations(false, true, true);
      if (reason === "overload") {
        for (const pip of pips) if (pip.row === p.i) pip.cracked = true;
      }
    }
  }
  function hingeStep() {
    const d = decks[0],
      b = d.body;
    if (!s.fold) {
      for (const p of pins)
        if (p.side != null && p.broken == null && p.load > p.limit) {
          log(p.id + " overloaded at " + p.load + " / " + p.limit + ".");
          breakPin(p, "overload");
        }
      const diff = arms[1] - arms[0];
      const low = diff > 0 ? 1 : 0,
        post = pins.find((p) => p.side === low);
      if (diff && post?.broken != null) {
        s.fold = Math.sign(diff);
        log(
          (low ? "Right" : "Left") +
            " folded. " +
            arms[low] +
            " outweighed " +
            arms[1 - low] +
            " with " +
            post.id +
            " gone.",
        );
        b.lockRotations(false, true);
        // The ratchet commits at first loss of support. The mass difference sets its initial speed.
        s.drive = 2.1 + Math.abs(diff) * 0.34;
      }
    }
    if (s.fold) {
      if (Math.abs(b.rotation()) >= 1.26) {
        b.setAngvel(0, true);
        b.lockRotations(true, true);
        d.collider.setSensor(true);
      } else b.setAngvel(s.fold * s.drive, true);
    }
  }
  // A post supports all floors resting on it. An air gap isolates a falling group.
  function stackStep() {
    for (let i = 0; i < decks.length; i++) {
      const d = decks[i],
        p = pins[i],
        lower = decks[i + 1];
      if (!d.falling || s.lost) continue;
      const b = d.body;
      if (lower && lower.y - d.y <= 62) {
        let receiver = lower;
        while (receiver.on) receiver = receiver.on;
        const post = pins[receiver.i],
          bag = cushions[i],
          soft = bag.set && bag.hit == null;
        const incoming = d.load,
          peak = receiver.load + incoming * (soft ? 1 : 4);
        if (soft) bag.hit = s.tick;
        d.falling = false;
        d.on = lower;
        for (let q = lower; q; q = q.on) q.load += incoming;
        post.load = receiver.load;
        if (post.broken == null) {
          log(
            post.id +
              " took " +
              (peak - incoming * (soft ? 1 : 4)) +
              " + " +
              incoming +
              " × " +
              (soft ? 1 : 4) +
              " = " +
              peak +
              " (limit " +
              post.limit +
              "). " +
              (peak > post.limit ? "It snapped." : "It held."),
          );
          if (peak > post.limit) {
            breakPin(post, "overload");
            receiver.body.setLinvel(
              { x: 0, y: (b.linvel().y * incoming) / receiver.load },
              true,
            );
          }
        }
        // Feet keep a 60 px refuge between decks. The guides move as one after contact.
        b.setEnabledTranslations(false, false, true);
        b.setLinvel({ x: 0, y: 0 }, true);
        b.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
        for (const pip of pips) if (pip.row === i && !soft) pip.cracks = 2;
      }
    }
    for (let i = decks.length - 1; i >= 0; i--) {
      const d = decks[i];
      if (d.on)
        d.body.setNextKinematicTranslation({ x: 5, y: (d.on.y - 60) / 40 });
      if (d.falling && i === 2 && d.y >= 410 && !s.lost) {
        s.lost = true;
        log("The base dropped into the hay.");
        for (const q of decks)
          if (!q.on) {
            q.falling = true;
            q.body.setEnabledTranslations(false, true, true);
          }
        for (const q of decks) q.collider.setSensor(true);
      }
    }
  }
  function step() {
    if (s.done) return true;
    s.sounded = false;
    for (const p of queue)
      if (p.at === s.tick && p.broken == null) {
        p.fired = s.tick;
        s.sounded = true;
        if (p.verb === "Brace") log(p.id + " resisted its charge.");
        else breakPin(p, p.verb === "Sever" ? "sever" : "charge");
        if (hinge) hingeStep();
      }
    if (hinge) hingeStep();
    else stackStep();
    world.step();
    for (const d of decks) {
      d.a = d.body.rotation();
      d.y = d.body.translation().y * 40;
    }
    for (const p of pips) {
      const pos = p.body.translation(),
        v = p.body.linvel();
      p.x = pos.x * 40;
      p.y = pos.y * 40;
      p.speed = v.x * v.x + v.y * v.y;
      if ((p.vy || 0) - v.y > 2.5) p.cracks = Math.min(3, (p.cracks || 0) + 1);
      p.vy = v.y;
      if (p.y >= 412 || s.lost || Math.abs(decks[0].a) > 1) p.cracked = true;
    }
    s.tick++;
    if (s.tick >= queue.at(-1).at + 348) {
      // No fluke saves from debris wedging a rider against the wall.
      for (const p of pips) {
        p.saved = !p.cracked;
      }
      s.done = true;
    }
    return !!s.done;
  }
  return Object.assign(s, { world, step });
}
