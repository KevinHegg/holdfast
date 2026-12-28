import { plans } from "./solutions.js";
import { levels } from "./levels.js";
import { ready, simulation } from "./sim.js";
export const cases = plans
  .flatMap((list, i) => [[], ...list].map((plan) => [i, plan]))
  .concat([
    [3, [["Rope", 1, 1]]],
    [
      5,
      [
        ["Pop", 2, -1, 210],
        ["Bags", 1, 4],
      ],
    ],
    [
      6,
      [
        ["Balloons", 0, 2],
        ["Pop", 4, 0, 150],
      ],
    ],
    [
      6,
      [
        ["Damper", 2],
        ["Spring", 1, 1],
      ],
    ],
  ]);
export async function replay(i, reverse = false) {
  await ready;
  const [n, plan] = cases[i];
  const reversed = [...plan].reverse().map((move) => {
    const [k, a, b] = move;
    return ["Bags", "Balloons"].includes(k) ? [k, b, a] : move;
  });
  const s = simulation(levels[n], reverse ? reversed : plan);
  const trace = [];
  let done;
  do {
    done = s.step();
    trace.push(
      [...s.decks, ...s.pips, ...s.extras]
        .map((p) => {
          const v = p.body.linvel();
          return [
            p.x,
            p.y,
            p.a,
            v.x,
            v.y,
            p.body.angvel(),
            p.cracks,
            p.cracked,
            p.saved,
          ];
        })
        .concat(
          s.pins.map((p) => [p.broken, p.cascade]),
          s.gear.map((g) => [g.spent, g.snap, g.flash, g.hit, g.stroke]),
        ),
    );
  } while (!done);
  s.world.free();
  return trace;
}
