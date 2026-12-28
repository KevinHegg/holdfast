// Timings are simulated seconds. All interactive parts are declared here.
export const levels = [
  {
    name: "The little seesaw",
    type: "press",
    tutorial: true,
    roof: 84,
    budget: 1,
    weight: 4,
    limit: 12,
    min: 0,
    stroke: 1,
    unit: 44,
    tools: ["Lever"],
    time: 0.5,
    note: "The deck drops and the Pips rebound under a low roof.",
  },
  {
    name: "Out of rope",
    type: "press",
    tutorial: true,
    weight: 12,
    limit: 6,
    min: 0,
    stroke: 3,
    unit: 30,
    tools: ["Pulley"],
    time: 0.6,
    note: "The rope pays out above a bed of deep hay.",
  },
  {
    name: "Catch the brake",
    type: "press",
    weight: 12,
    limit: 12,
    min: 8,
    stroke: 0.5,
    unit: 60,
    tools: ["Lever", "Pulley"],
    time: 0.8,
    note: "The cable is thin and the brake jaws are far apart.",
  },
  {
    name: "Beat the fuse",
    type: "jack",
    weight: 18,
    time: 0.75,
    limit: 5,
    note: "The charge cuts the post under a loaded deck.",
  },
  {
    name: "The switchback",
    type: "ramp",
    weight: 6,
    time: 0.6,
    note: "The far dock already carries a passenger.",
  },
  {
    name: "The shared rail",
    type: "bridge",
    times: [0.5, 1.15, 2.1],
    weights: [6, 6, 9],
    note: "The left rail takes both the left and middle decks.",
  },
];
export const ratioTimes = [0, 1, 0.5, 1.5];
export const routes = [
  { angle: 36, x: 312, mult: 2, duration: 1.6 },
  { angle: 54, x: 198, mult: 3, duration: 1.1 },
  { angle: 70, x: 134, mult: 4, duration: 0.8 },
];
export const docks = {
  N: { x: 198, base: 0, cap: 8 },
  F: { x: 312, base: 2, cap: 7 },
};
for (const r of routes)
  r.dock =
    Object.keys(docks).find((id) => Math.abs(docks[id].x - r.x) <= 24) ?? null;
export const settings = {
  Lever: [1, 2, 3],
  Pulley: [2, 3],
  Ramp: routes.map((r) => r.angle),
  Wedge: ["Lock", "Split"],
  Cart: ["Near", "Far"],
};
export function parts(l) {
  const list = [];
  function add(id, name, x, y, w, h, ...tools) {
    list.push({ id, name, x, y, w, h, tools });
  }
  const pin = (id, x, y) =>
    add(id, "Charge " + id, x, y, 88, 65, "Delay", "Sever", "Brace");
  const post = (id, x, y) =>
    add(id, "Post " + id, x, y, 105, 72, "Brace", "Sever");
  if (l.type === "press") {
    pin("A", 69, 270);
    if (l.tools.includes("Lever"))
      add("L", "Lever", 198, 190, 228, 80, "Lever");
    if (l.tools.includes("Pulley"))
      add("P", "Pulley", 94, 90, 175, 67, "Pulley");
    post("B", 331, 340);
    if (l.tutorial && l.tools.includes("Lever")) {
      list.find((p) => p.id === "L").notches = [1, 2];
      for (const p of list) if (p.id !== "L") p.tools = [];
    }
  } else if (l.type === "jack") {
    pin("A", 63, 260);
    post("B", 322, 278);
    add("J", "Screw jack", 210, 318, 111, 74, "Jack");
    add("D", "Cargo link", 148, 213, 78, 90, "Sever", "Brace");
  } else if (l.type === "ramp") {
    pin("A", 54, 259);
    add("R", "Route", 73, 154, 139, 94, "Ramp", "Cart");
    for (const [id, d] of Object.entries(docks))
      add(
        id,
        (id === "N" ? "Near" : "Far") + " dock",
        d.x,
        361,
        108,
        103,
        "Cushion",
        "Brace",
        "Sever",
      );
  } else {
    for (let i = 0; i < 3; i++)
      pin("ABC"[i], i === 1 ? 154 : 68 + i * 132, i === 1 ? 179 : 240);
    add("P", "Pulley", 327, 90, 135, 68, "Pulley");
    add("W", "Wedge", 198, 256, 119, 88, "Wedge");
    add("J", "Screw jack", 329, 295, 120, 59, "Jack");
    add("M", "Rail M", 107, 370, 105, 72, "Sever");
    post("N", 300, 370);
  }
  return list;
}
export function options(p) {
  return p.tools.flatMap((k) =>
    (p.notches || settings[k] || [""]).map((v) =>
      (k + " " + p.id + " " + v).trim(),
    ),
  );
}
export function legal(l, a) {
  return (
    a.length <= (l.budget ?? 2) &&
    new Set(a.map((t) => t.split(" ")[1])).size === a.length &&
    a.every((t) => parts(l).flatMap(options).includes(t))
  );
}
export function* cases(l) {
  const all = parts(l).flatMap(options);
  yield [];
  for (const [i, a] of all.entries()) {
    yield [a];
    for (const b of all.slice(i + 1)) if (legal(l, [a, b])) yield [a, b];
  }
}
export function label(a) {
  const [k, id, v] = a.split(" ");
  return (
    {
      Lever: ["", "Even arms", "Long arm", "Longest"][v],
      Pulley: v === "2" ? "Twin lines" : "Triple lines",
      Ramp: { 36: "Gentle", 54: "Steep", 70: "Sheer" }[v] + " ramp",
      Cart: v + " cart",
      Jack: "Jack on",
      Wedge: v + " B",
    }[k] || k + " " + id
  );
}
