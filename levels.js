// Coordinates are local to a 192px bay. The center truss occupies x=192..208.
const board = (x, y, w, h = 16, extra = {}) => ({ x, y, w, h, ...extra });
const shelf = (x, y, w) => board(x, y + 8, w, 16, { fixed: true });
const sockets = (width, top) => [
  shelf(width / 2, top, width),
  shelf(192 - width / 2, top, width),
];
const flock = (y, ...xs) => xs.map((x) => ({ x, y, r: 16, pip: true }));
const brittle = (x, y, w) => board(x, y, w, 12, { fragile: true, fixed: true });
const deck = (y, xs, extra = {}) => [
  board(96, y, 146, 16, extra),
  ...flock(y - 24, ...xs),
];
const three = [52, 96, 140],
  four = [39, 77, 115, 153];
function stage(name, seed, left, right, hazard = {}) {
  return {
    name,
    seed,
    parts: [...left, ...right.map((p) => ({ ...p, x: p.x + 208 }))],
    ...hazard,
  };
}
export const levels = [
  stage(
    "Splinter Steps",
    41,
    [brittle(96, 150, 148), ...flock(128, ...three), ...sockets(38, 237)],
    [brittle(96, 222, 154), ...flock(200, ...four), ...sockets(15, 306)],
  ),
  stage(
    "Ice Run",
    67,
    [
      ...deck(133, three, { ice: true, vx: 45 }),
      brittle(96, 147, 148),
      ...sockets(15, 193),
    ],
    [
      ...deck(278, four),
      { x: 52, y: 305, r: 19, wheel: true },
      { x: 140, y: 305, r: 19, wheel: true },
      brittle(96, 330, 142),
    ],
    { rise: 106, delay: 216 },
  ),
  stage(
    "Rockfall",
    93,
    [
      shelf(26, 121, 52),
      { r: 20, x: 28, y: 101, rock: true, drop: 156 },
      brittle(109, 244, 144),
      ...flock(222, 60, 104, 148),
      ...sockets(38, 276),
    ],
    [...deck(167, four), brittle(96, 181, 150), ...sockets(15, 232)],
  ),
  stage(
    "The High Tide",
    117,
    [
      ...deck(146, three),
      board(58, 187, 18, 66),
      board(134, 187, 18, 66),
      brittle(96, 226, 152),
      ...sockets(18, 265),
    ],
    [
      brittle(96, 139, 150),
      ...flock(117, ...four),
      board(96, 210, 120, 12, { ice: true, vx: -35 }),
      ...sockets(36, 257),
    ],
    { rise: 133, delay: 180 },
  ),
  stage(
    "Against the Clock",
    173,
    [
      ...deck(136, four, { ice: true, vx: 55 }),
      brittle(96, 150, 146),
      ...sockets(16, 209),
    ],
    [
      board(96, 354, 150),
      ...sockets(34, 362).map((p) => ({ ...p, latch: true })),
      ...flock(330, 39, 153),
      brittle(96, 157, 92),
      ...flock(135, 77, 115),
      board(10, 334, 18, 48, { sweep: true, delay: 360 }),
    ],
  ),
];
export const sizes = {
  Plank: [124, 18],
  Beam: [176, 10],
  Boulder: [44, 44],
  Balloon: [34, 42],
  Jack: [112, 18],
};
export const plans = [
  [
    ["Plank", 96, 228],
    ["Beam", 304, 301],
  ],
  [
    ["Beam", 96, 188],
    ["Balloon", 230, 282],
  ],
  [
    ["Jack", 96, 267],
    ["Beam", 304, 227],
  ],
  [
    ["Beam", 96, 260],
    ["Plank", 304, 248],
  ],
  [
    ["Beam", 96, 204],
    ["Jack", 304, 371],
  ],
];
