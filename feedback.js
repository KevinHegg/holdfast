// Only the results panel calls this module. Use the actual break, not
// a guess about what a particular edit was intended to do.
export function cause(s) {
  const {
    l,
    posts: p,
    moves: v,
    values: k,
    decks: [d],
  } = s;
  const cut = (id) => v[id] === "Sever";
  if (l.type === "press") {
    if (!k.Pulley && !k.Lever)
      return "Nothing connected the deck to the far post when the charge cut its support.";
    if (cut("B")) return "The cut took out the machine’s support.";
    if (l.roof)
      return d.launched
        ? "The long arm tossed the Pips into the roof."
        : "The Pips bounced back onto the deck below the roof.";
    if (p.T?.broken != null)
      return "The cable tore before the pull reached the brake.";
    if (s.force < l.min)
      return "The jaws hardly squeezed the wheel. The brake slipped.";
    if (p.B.broken != null)
      return "The lever pushed so hard that the brake post snapped.";
    if (d.fail != null)
      return "The ropes kept paying out until the deck reached the hay.";
    if (l.min)
      return "The ropes shared the pull. The lever squeezed the brake and the post held.";
    return "The ropes ran out with room to spare above the hay.";
  }
  if (l.type === "jack") {
    if (s.jack) return "The jack was up before the cut. It caught the deck.";
    if (cut("B")) return "The cut left no reserve post under the deck.";
    if (p.B.broken == null)
      return "The cargo dropped away and the strapped post held the lighter deck.";
    return (
      (k.Jack ? "The fuse ran out before the jack rose. " : "") +
      (s.released
        ? "Even without the cargo, the reserve post buckled."
        : "The deck and its cargo crushed the reserve post.")
    );
  }
  if (l.type === "ramp") {
    const id = s.route?.dock;
    if (!s.route)
      return (
        "Without a route the sled fell straight down, short of the docks." +
        (cut("F") ? " The far post was cut too." : "")
      );
    if (!id)
      return (
        "The slide ended in the gap before the near dock." +
        (cut("F") ? " The far post was cut too." : "")
      );
    if (cut(id)) return "The sled reached a dock whose post had been cut.";
    if (cut("F"))
      return "The far passenger lost the dock when its post was cut. The near post also buckled.";
    if (p[id].broken == null)
      return v[id] === "Cushion"
        ? "The pad flattened and took the hit. The dock carried the resting load."
        : "The straps stiffened the post enough to take the hit.";
    if (v[id] === "Cushion")
      return "The pad softened the hit. It still had to hold the sled and the passenger already there. Their combined weight snapped the post.";
    return id === "F"
      ? "The sled hit a dock already carrying a passenger. The far post buckled."
      : v.N === "Brace"
        ? "The straps strengthened the post, but the fast slide hit harder than it could take."
        : "The sled hit the near dock hard enough to snap its post.";
  }
  const reasons = [];
  if (p.M.broken != null)
    reasons.push(
      cut("M")
        ? "The left rail was cut."
        : "The middle deck landed on the same rail as the left deck. Their combined weight broke it.",
    );
  if (p.N.broken != null)
    reasons.push(
      cut("N")
        ? "The right support was cut."
        : k.Jack
          ? "The cut beat the jack and the right post buckled."
          : s.shift
            ? "The right post buckled under the load routed its way."
            : "The right deck overloaded its thin post.",
    );
  return (
    reasons.join(" ") ||
    (s.jack
      ? "The wedge diverted weight off the left rail. The raised jack took the load on the right."
      : "The wedge shared the middle load. The ropes divided the combined pull on the right.")
  );
}
export function stars(s, run) {
  return s.pips.every((p) => p.saved)
    ? 1 + Number(run.fires === 1) + Number(run.changes <= (s.l.budget ?? 2) + 1)
    : 0;
}
