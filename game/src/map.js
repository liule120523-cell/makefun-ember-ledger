// The run map: 8 floors of branching rooms that converge on the boss.
// Every floor offers a real choice — fight for cards, rest, shop, gamble.

export const NODE_KINDS = {
  battle: { art: '⚔️', label: 'Battle' },
  elite:  { art: '💀', label: 'Elite — relic reward' },
  rest:   { art: '🔥', label: 'Rest site' },
  shop:   { art: '🪙', label: 'Shop' },
  event:  { art: '❓', label: 'Strange event' },
  treasure: { art: '🎁', label: 'Treasure' },
  boss:   { art: '🐉', label: 'THE ARCHIVIST' },
};

const FLOOR_PLANS = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle'],
  ['elite', 'battle', 'shop'],
  ['battle', 'rest', 'battle'],
  ['event', 'elite', 'battle'],
  ['shop', 'battle', 'treasure'],
  ['rest', 'battle', 'rest'],
  ['boss'],
];

export function buildMap(rng) {
  const floors = FLOOR_PLANS.map((plan, f) => {
    const kinds = f === 0 || f === FLOOR_PLANS.length - 1 ? plan : rng.shuffle(plan);
    return kinds.map((kind, i) => ({
      id: `f${f}n${i}`, floor: f, index: i, kind,
      x: kinds.length === 1 ? 0.5 : 0.18 + (0.64 * i) / (kinds.length - 1),
      y: 0.92 - (0.84 * f) / (FLOOR_PLANS.length - 1),
      next: [], done: false,
    }));
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const targets = floors[f + 1];
      if (targets.length === 1) { node.next = [targets[0].id]; continue; }
      const near = targets.filter((t) => Math.abs(t.index - node.index) <= 1);
      node.next = rng.shuffle(near).slice(0, rng.chance(0.55) ? 2 : 1).map((t) => t.id);
      if (!node.next.length) node.next = [near[0].id];
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const t of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(t.id))) {
        const below = floors[f].reduce((a, b) =>
          Math.abs(b.index - t.index) < Math.abs(a.index - t.index) ? b : a);
        below.next.push(t.id);
      }
    }
  }
  return floors;
}

export function nodeById(floors, id) {
  for (const floor of floors) for (const n of floor) if (n.id === id) return n;
  return null;
}
