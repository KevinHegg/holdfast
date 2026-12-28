// Load units include the Pips. Arms have equal length. Times are seconds.
export const levels = [
  {
    name: "The long arm",
    kind: "hinge",
    arms: [2, 5],
    riders: [1, 3],
    members: [
      { id: "A", name: "Right post", side: 1, time: 0, cap: 6, x: 335, y: 288 },
    ],
    rule: "The heavier side needs its post. Equal loads stay level on the gold hinge.",
  },
  {
    name: "Changing sides",
    kind: "hinge",
    arms: [2, 5],
    riders: [2, 3],
    members: [
      { id: "A", name: "Left post", side: 0, time: 0.5, cap: 8, x: 55, y: 291 },
      { id: "B", name: "Right post", side: 1, time: 1, cap: 6, x: 345, y: 291 },
      {
        id: "C",
        name: "Cargo link",
        cargo: 6,
        time: 1.25,
        cap: 6,
        x: 129,
        y: 232,
      },
    ],
    rule: "C drops 6 from the left. The heavier side needs its post. The first fold locks.",
  },
  {
    name: "Down the line",
    kind: "stack",
    rows: [110, 240, 370],
    loads: [3, 3, 3],
    members: [
      { id: "A", name: "Upper post", time: 0, cap: 3, x: 200, y: 149 },
      { id: "B", name: "Middle post", time: 1.5, cap: 6, x: 200, y: 279 },
      { id: "C", name: "Base post", cap: 10, x: 200, y: 399 },
      { id: "D", name: "Upper beam", time: 0.65, cap: 3, x: 80, y: 120 },
    ],
    rule: "A or D drops the top. Impact = 4× falling load + floor load. A snapped post cracks its riders.",
  },
];
export const verbs = ["Brace", "Delay", "Sever", "Counterweight", "Cushion"];
export const tips = {
  Brace:
    "Choose a post or link. It resists its charge and carries twice its limit.",
  Delay: "Tap a red charge or its time below to add 1 second.",
  Sever: "Choose a post or link to cut before the first charge.",
  Counterweight: "Tap the left or right deck to add 3 load units.",
  Cushion: "Choose a landing. It absorbs one impact, then deflates.",
};
export const targetNames = {
  L: "Left deck",
  R: "Right deck",
  U: "Upper landing",
  Z: "Lower landing",
};
export function actions(level) {
  const moves = [];
  for (const m of level.members) {
    moves.push("Brace " + m.id, "Sever " + m.id);
    if (m.time != null) moves.push("Delay " + m.id);
  }
  return moves.concat(
    level.kind === "stack"
      ? ["Cushion U", "Cushion Z"]
      : ["Counterweight L", "Counterweight R"],
  );
}
export function legal(level, plan) {
  return (
    plan.length <= 2 &&
    plan.every((a) => actions(level).includes(a)) &&
    new Set(plan.map((a) => a.split(" ")[1])).size === plan.length
  );
}
export function* cases(level) {
  yield [];
  const list = actions(level);
  for (const [i, a] of list.entries()) {
    yield [a];
    for (const b of list.slice(i + 1)) if (legal(level, [a, b])) yield [a, b];
  }
}
