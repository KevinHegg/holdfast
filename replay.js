import { simulation, ready, valid } from "./sim.js";
import { levels, plans } from "./levels.js";
// Per-Pip outcomes in data order, including the two single-prop finale runs.
const expected = [
  ["111100", "111111", "111110", "000110"],
  ["0000001", "1111111"],
  ["001100", "111111"],
  ["1111101", "1111111"],
  ["00010010", "11111111", "11110000", "00011111"],
];
export async function replay(reverse = false) {
  await ready;
  const output = [];
  for (const [i, level] of levels.entries()) {
    const cases = [[], plans[i]];
    if (i === 0)
      cases.push(
        [
          ["Balloon", 209, 72],
          ["Boulder", 86, 180],
        ],
        [["Jack", 268, 380, 355]],
      );
    if (i === 4) cases.push([plans[i][0]], [plans[i][1]]);
    for (const plan of cases) {
      if (!valid(level, plan)) throw Error("Invalid " + JSON.stringify(plan));
      const s = simulation(level, reverse ? [...plan].reverse() : plan),
        trace = [];
      let done;
      do {
        done = s.step();
        for (const p of s.items) {
          const v = p.body.linvel();
          trace.push(p.x, p.y, p.angle, v.x, v.y, p.body.angvel(), p.pin || 0);
        }
      } while (!done);
      const flags = s.pips.map((p) => +p.saved).join("");
      if (flags !== expected[i][cases.indexOf(plan)])
        throw Error(level.name + " " + flags);
      output.push({ name: level.name, plan, tick: s.tick, flags, trace });
      s.world.free();
    }
  }
  return output;
}
