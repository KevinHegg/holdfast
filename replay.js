import { levels, cases } from "./levels.js";
import { ready, simulation } from "./sim.js";
export const runs = levels.flatMap((l, i) =>
  Array.from(cases(l), (plan) => [i, plan]),
);
export async function replay(i, reverse = false) {
  await ready;
  const [index, plan] = runs[i],
    s = simulation(levels[index], reverse ? [...plan].reverse() : plan),
    trace = [];
  try {
    do {
      s.step();
      const row = [];
      for (const q of [...s.decks, ...s.pips]) {
        const v = q.body.linvel();
        row.push(
          q.x,
          q.y,
          v.x,
          v.y,
          q.body.rotation(),
          q.body.angvel(),
          q.fail,
          q.cracks,
          q.cracked,
          q.saved,
        );
      }
      for (const p of Object.values(s.posts)) row.push(p.load, p.broken);
      for (const p of s.pins) row.push(p.fired);
      row.push(s.hit, s.jackLoad, s.released, s.events.length);
      trace.push(row);
    } while (!s.done);
    return trace;
  } finally {
    s.world.free();
  }
}
