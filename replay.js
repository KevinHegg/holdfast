import { simulation, ready, valid } from "./sim.js";
import { levels, plans } from "./levels.js";

export function cases(i) {
  const [left, right] = plans[i];
  const extra = [
    [
      [["Plank", 96, 348]],
      [["Plank", 66, 228]],
      [["Beam", 96, 366, 90]],
      [["Boulder", 96, 72]],
      [["Plank", 96, 296, 15]],
    ],
    [[["Plank", 96, 185]], [["Balloon", 304, 210]]],
    [[["Plank", 96, 267]], [["Jack", 94, 273, 355]]],
    [
      [
        ["Beam", 96, 260],
        ["Boulder", 96, 75],
      ],
      [["Plank", 304, 225]],
    ],
    [[["Plank", 304, 371]]],
  ];
  return [[], [left], [right], [left, right], ...extra[i]];
}
export async function replay(i, reverse = false) {
  await ready;
  const level = levels[i],
    results = [];
  for (const plan of cases(i)) {
    if (!valid(level, plan)) throw Error("Invalid " + JSON.stringify(plan));
    const s = simulation(level, reverse ? [...plan].reverse() : plan);
    const trace = [];
    let done;
    do {
      done = s.step();
      trace.push(s.line);
      for (const p of s.items) {
        const v = p.body.linvel();
        trace.push(
          p.x,
          p.y,
          p.angle,
          v.x,
          v.y,
          p.body.angvel(),
          p.pin || 0,
          p.cracks || 0,
          p.broken || 0,
          p.load || 0,
          p.bolts || 0,
        );
      }
    } while (!done);
    const flags = s.pips.map((p) => +p.saved).join("");
    results.push({ plan, tick: s.tick, flags, trace });
    s.world.free();
  }
  return results;
}
