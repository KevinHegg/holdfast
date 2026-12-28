import { levels, cases } from "./levels.js";
import { ready, simulation } from "./sim.js";
export const runs = levels.flatMap((l, i) =>
  Array.from(cases(l), (plan) => [i, plan]),
);
export async function replay(i, reverse = false) {
  await ready;
  const [n, plan] = runs[i],
    s = simulation(levels[n], reverse ? [...plan].reverse() : plan);
  const trace = [];
  do {
    const done = s.step();
    const bodies = [...s.decks, ...s.pips];
    if (s.cargo) bodies.push({ body: s.cargo });
    trace.push([
      ...bodies.map((p) => {
        const b = p.body,
          pos = b.translation(),
          v = b.linvel();
        return [
          pos.x,
          pos.y,
          b.rotation(),
          v.x,
          v.y,
          b.angvel(),
          p.load,
          p.cracks,
          p.cracked,
          p.saved,
        ];
      }),
      ...s.pins.map((p) => [p.broken, p.fired, p.load]),
      ...s.cushions.map((c) => c.hit),
      s.fold,
      s.lost,
      s.events.length,
    ]);
    if (done) break;
  } while (true);
  s.world.free();
  return trace;
}
