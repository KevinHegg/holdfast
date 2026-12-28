// Pictograms use the same arm lengths, rope counts and slopes as the board.
export function symbol(action) {
  const [k, id, v] = action.split(" ");
  const gold = "#ffbd53",
    teal = "#42bcab",
    plum = "#483546",
    pink = "#ef614f";
  const circle = (x, y, r, c) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const path = (d, c = "none", stroke = plum) =>
    '<path d="' + d + '" fill="' + c + '" stroke="' + stroke + '"/>';
  let a = "";
  if (k === "Lever") {
    const x = 6 + (44 * (+v || 1)) / ((+v || 1) + 1);
    a =
      path("M" + x + " 14l-9 16h18Z", gold) +
      path("M5 8h46v7H5Z", teal) +
      circle(x, 12, 3, gold) +
      circle(10, 5, 4, pink);
  } else if (k === "Pulley") {
    for (let j = 0; j < (+v || 2); j++) {
      const x = 13 + (30 * j) / ((+v || 2) - 1);
      a +=
        path("M" + x + " 9v18") + circle(x, 9, 6, gold) + circle(x, 9, 1, plum);
    }
    a += path("M7 24h42v6H7Z", teal);
  } else if (k === "Ramp") {
    const x = { 36: 42, 54: 28, 70: 19 }[v] || 38;
    a =
      path("M10 5L" + x + " 28H10Z", gold) +
      path("M7 30h43") +
      circle(13, 6, 5, teal);
  } else if (k === "Cart")
    a =
      path("M6 9h44l-5 13H11Z", teal) +
      circle(15, 26, 5, gold) +
      circle(41, 26, 5, gold) +
      path(v === "Far" ? "M32 15h10m-4 -4 4 4-4 4" : "M14 15h10m-6 -4-4 4 4 4");
  else if (k === "Wedge")
    a =
      path("M7 30l30-16v16Z", gold) +
      path(
        v === "Lock"
          ? "M7 7h40m-7-5 7 5-7 5"
          : "M28 2v6L9 18m-1-6 1 6 8-1M28 8l20 8m-2-6 2 6-8 1",
      );
  else if (k === "Jack")
    a =
      path("M22 7h12v18H22Z", teal) +
      path("M21 14l14-5M21 20l14-5M21 26l14-5M33 18h12v-5") +
      path("M13 2h30v6H13ZM10 25h36v6H10Z", gold) +
      circle(45, 12, 4, pink);
  else if (k === "Cushion")
    a =
      '<rect x="6" y="11" width="44" height="18" fill="' +
      gold +
      '" rx="8"/>' +
      path("M28 11v18M11 17h8M18 3l3 4M38 3l-3 4");
  else if (k === "Delay")
    a =
      circle(27, 17, 14, gold) +
      circle(27, 17, 10, "#fff8e4") +
      path("M27 10v8l6 3");
  else if (k === "Sever")
    a =
      circle(14, 8, 6, teal) +
      circle(14, 25, 6, teal) +
      path("M20 10l25 16M20 23L45 6");
  else if (k === "Charge")
    a =
      path("M37 13Q37 1 46 6M9 11h33v17H9Z", pink) +
      path("M17 11v17M34 11v17") +
      circle(26, 19, 4, gold);
  else if (k === "Dock")
    a =
      path("M22 10h12v21H22Z", gold) +
      path("M4 5h48v10H4Z", teal) +
      path("M15 6l-6 8m18-8-6 8m18-8-6 8m18-8-6 8");
  else if (k === "Cargo")
    a =
      path("M24 11V4h8v7M18 11h20l7 19H11Z", "#788899") +
      path("M20 16h13", "none", "#fff5cf");
  else
    a =
      path("M21 2h14v29H21Z", gold) +
      (k === "Brace"
        ? path("M14 6h28v7H14ZM14 21h28v7H14Z", teal)
        : path("M15 2h26v5H15ZM15 26h26v5H15Z", "#bc7651"));
  return (
    '<svg aria-hidden="true" viewBox="0 0 56 34" stroke="' +
    plum +
    '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    a +
    "</svg>"
  );
}
