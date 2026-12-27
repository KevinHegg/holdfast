const wood = (x, y, w, h = 18, opts = {}) => ({ x, y, w, h, ...opts });
const pier = (x, top, w) =>
  wood(x, (top + 470) / 2, w, 470 - top, { fixed: true });
const flock = (y, ...xs) => xs.map((x) => ({ x, y, r: 16, pip: true }));
const wheel = (x) => ({ x, y: 324, r: 24, wheel: true, vx: 140 });
export const levels = [
  {
    name: "Tipping Tower",
    seed: 41,
    parts: [
      pier(162, 346, 64),
      wood(211, 335, 196, 22),
      wood(181, 284, 28, 80),
      wood(253, 284, 28, 80),
      wood(221, 234, 228, 20),
      wood(250, 187, 40, 74),
      wood(249, 140, 134, 20),
      ...flock(114, 212, 251, 290),
      ...flock(208, 136, 179),
      ...flock(308, 289),
    ],
  },
  {
    name: "Snapping Bridge",
    seed: 67,
    parts: [
      pier(42, 250, 64),
      pier(358, 250, 64),
      wood(111, 240, 176, 20),
      wood(289, 240, 176, 20),
      ...flock(214, 51, 100, 149, 187, 229, 277, 346),
    ],
  },
  {
    name: "Rolling Scaffold",
    seed: 93,
    parts: [
      pier(137, 348, 170),
      wheel(103),
      wheel(217),
      wood(160, 290, 202, 20, { vx: 140 }),
      wood(102, 236, 22, 88),
      wood(218, 236, 22, 88),
      wood(160, 182, 202, 20),
      ...flock(156, 82, 131, 184, 237),
      ...flock(264, 137, 182),
    ],
  },
  {
    name: "Collapsing Arch",
    seed: 117,
    parts: [
      pier(65, 344, 62),
      pier(335, 344, 62),
      wood(88, 285, 44, 118),
      wood(312, 285, 44, 118),
      wood(120, 216, 124, 20),
      wood(280, 216, 124, 20),
      wood(161, 176, 38, 60),
      wood(239, 176, 38, 60),
      wood(200, 136, 148, 20),
      ...flock(110, 151, 200, 249),
      ...flock(190, 80, 121, 279, 320),
    ],
  },
  {
    name: "Just in Time",
    seed: 173,
    hint: "Lift the low deck before the sweep at 3s.",
    parts: [
      pier(76, 240, 52),
      wood(125, 230, 178, 20),
      ...flock(204, 62, 108, 155, 194),
      wood(258, 382, 164, 20),
      ...flock(356, 197, 238, 279, 320),
      wood(33, 365, 56, 54, { sweep: true }),
    ],
  },
];
export const sizes = {
  Plank: [124, 18],
  Beam: [198, 10],
  Boulder: [44, 44],
  Balloon: [34, 42],
  Jack: [112, 18],
};
export const plans = [
  [["Plank", 270, 355]],
  [["Beam", 200, 255]],
  [["Plank", 272, 286, 90]],
  [
    ["Plank", 145, 288, 90],
    ["Beam", 255, 325, 90],
  ],
  [
    ["Plank", 167, 249],
    ["Jack", 258, 401],
  ],
];
