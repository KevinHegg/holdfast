// The coordinates are board pixels. Timings in this file are simulated seconds.
export const tools = {
  Airbag: ["Catch", "Cushions one impact above a landing."],
  Damper: ["Slow", "Compresses between floors. Watch its stroke."],
  Spring: ["Redirect", "Choose a launch angle on a landing."],
  Pop: ["Cut or shove", "Attach to a joint. Set its mode and timer."],
  Balloons: ["Lift", "Lift works best on light loads and long arms."],
  Rope: ["Steer", "Pick a deck eye and a fixed high hook."],
  Bags: ["Weight", "Tap two pads. Stack for extra weight."],
};
const T = (x, ys, counts, times, opts = {}) => ({
  x,
  ys,
  counts,
  times,
  ...opts,
});
const F = (x, y, bias, time, count = 3, opts = {}) => ({
  x,
  y,
  bias,
  time,
  count,
  ...opts,
});
const stage = (name, hint, hand, towers, extra = {}) => ({
  name,
  hint,
  hand: hand.split(" "),
  towers,
  ...extra,
});
export const levels = [
  stage(
    "Soft Landing",
    "Cushion the landing below each falling deck.",
    "Airbag Damper Rope Bags Pop",
    [T(100, [149, 315], [3, 0], [0.4]), T(300, [196, 357], [2, 0], [1.7])],
  ),
  stage(
    "Long Lever",
    "Put weight opposite the long arm of a hinge.",
    "Bags Rope Balloons Damper Pop",
    [
      F(100, 185, 24, 0.65, 3, { mass: 3.05, rise: 42 }),
      F(300, 244, -18, 2, 2, { rise: 54 }),
    ],
  ),
  stage(
    "Aftershock",
    "Bounce before the falling deck hits the next floor.",
    "Spring Damper Rope Bags Pop",
    [T(100, [132, 270], [2, 2], [0.5]), T(300, [178, 341], [3, 0], [1.8])],
  ),
  stage(
    "Cut Loose",
    "The striped ballast can be cut before the pin goes.",
    "Pop Rope Bags Balloons Damper",
    [
      F(100, 183, 18, 1.45, 2, { weight: 12 }),
      F(300, 231, -24, 2.4, 3, { mass: 2.85 }),
    ],
  ),
  stage(
    "Double Drop",
    "Read the order. A second drop can break the foundation.",
    "Airbag Damper Pop Rope Bags",
    [T(200, [122, 262, 382], [2, 3, 2], [0.5, 2.1], { wide: true })],
  ),
  stage(
    "Backswing",
    "The first cut tips the notched tower. Reverse the order.",
    "Pop Balloons Bags Rope Damper",
    [
      F(100, 138, -15, 1.2, 2, { rise: 30, mass: 3.2 }),
      F(300, 227, 1, 1.6, 3, { mass: 3.1, rise: 59, other: 2.6 }),
      F(100, 310, 16, 0.5, 2, { rise: 29, mass: 3.2 }),
    ],
  ),
  stage(
    "Last Resort",
    "The iron deck falls first. Three floors follow.",
    "Spring Damper Balloons Pop Rope",
    [
      T(100, [123, 232, 341], [2, 2, 2], [0.65, 2.55], {
        masses: [0.7, 0.68],
      }),
      T(300, [175, 319], [2, 0], [0.25], { masses: [4.5] }),
    ],
  ),
  stage(
    "The Last Pin",
    "Two pins fire just 0.05 seconds apart.",
    "Pop Rope Balloons Bags Damper",
    [
      F(100, 139, -19, 0.5, 2, { weight: 12 }),
      F(300, 218, 20, 2.7, 3, { rise: 62 }),
      F(100, 319, -16, 0.45, 2, { rise: 32 }),
    ],
  ),
];
levels.forEach((l, i) => {
  l.seed = 672 + i * 97;
  l.kind = i % 2 ? "Felling" : "Telescoping";
});
