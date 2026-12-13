// Ember Ledger card pool: every card is data — cost, type, and an effect
// descriptor the combat engine interprets. Upgraded copies carry a '+'.

export const CARD_POOL = {
  // --- starting deck ---
  strike:    { name: 'Ember Strike', cost: 1, type: 'Attack', art: '🗡️', rarity: 'starter',
               text: 'Deal <b>6</b> damage.', fx: { damage: 6 }, up: { damage: 9 } },
  guard:     { name: 'Ledger Guard', cost: 1, type: 'Skill', art: '🛡️', rarity: 'starter',
               text: 'Gain <b>5</b> Block.', fx: { block: 5 }, up: { block: 8 } },
  spark:     { name: 'Loose Spark', cost: 0, type: 'Attack', art: '✨', rarity: 'starter',
               text: 'Deal <b>3</b> damage. Draw <b>1</b> card.', fx: { damage: 3, draw: 1 }, up: { damage: 5 } },

  // --- common rewards ---
  twin:      { name: 'Twin Cinders', cost: 1, type: 'Attack', art: '🔥', rarity: 'common',
               text: 'Deal <b>4</b> damage twice.', fx: { damage: 4, hits: 2 }, up: { damage: 6 } },
  brace:     { name: 'Iron Brace', cost: 1, type: 'Skill', art: '⛓️', rarity: 'common',
               text: 'Gain <b>8</b> Block.', fx: { block: 8 }, up: { block: 11 } },
  kindle:    { name: 'Kindle', cost: 0, type: 'Skill', art: '🕯️', rarity: 'common',
               text: 'Gain <b>1</b> Energy. Exhaust.', fx: { energy: 1, exhaust: true }, up: { energy: 2 } },
  jab:       { name: 'Ashen Jab', cost: 1, type: 'Attack', art: '👊', rarity: 'common',
               text: 'Deal <b>5</b> damage. Apply <b>1</b> Weak.', fx: { damage: 5, weak: 1 }, up: { damage: 7, weak: 2 } },
  expose:    { name: 'Expose the Seam', cost: 1, type: 'Skill', art: '🔍', rarity: 'common',
               text: 'Apply <b>2</b> Vulnerable.', fx: { vulnerable: 2 }, up: { vulnerable: 3 } },
  sweep:     { name: 'Cinder Sweep', cost: 1, type: 'Attack', art: '🌪️', rarity: 'common',
               text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.', fx: { damage: 5, all: true }, up: { damage: 8 } },
  second:    { name: 'Second Draft', cost: 1, type: 'Skill', art: '📜', rarity: 'common',
               text: 'Draw <b>2</b> cards.', fx: { draw: 2 }, up: { draw: 3 } },
  venom:     { name: 'Ink Venom', cost: 1, type: 'Skill', art: '🖋️', rarity: 'common',
               text: 'Apply <b>4</b> Poison.', fx: { poison: 4 }, up: { poison: 6 } },

  // --- uncommon rewards ---
  heavy:     { name: 'Anvil Blow', cost: 2, type: 'Attack', art: '⚒️', rarity: 'uncommon',
               text: 'Deal <b>16</b> damage.', fx: { damage: 16 }, up: { damage: 22 } },
  wall:      { name: 'Vault Door', cost: 2, type: 'Skill', art: '🚪', rarity: 'uncommon',
               text: 'Gain <b>14</b> Block.', fx: { block: 14 }, up: { block: 18 } },
  rage:      { name: 'Banked Rage', cost: 1, type: 'Power', art: '💢', rarity: 'uncommon',
               text: 'Gain <b>2</b> Strength.', fx: { strength: 2 }, up: { strength: 3 } },
  flurry:    { name: 'Paper Flurry', cost: 1, type: 'Attack', art: '🃏', rarity: 'uncommon',
               text: 'Deal <b>3</b> damage <b>3</b> times.', fx: { damage: 3, hits: 3 }, up: { damage: 4 } },
  drain:     { name: 'Siphon Ink', cost: 1, type: 'Attack', art: '🦑', rarity: 'uncommon',
               text: 'Deal <b>7</b> damage. Heal <b>3</b> HP.', fx: { damage: 7, heal: 3 }, up: { damage: 10, heal: 4 } },
  barricade: { name: 'Stone Ledger', cost: 2, type: 'Power', art: '🧱', rarity: 'uncommon',
               text: 'Block no longer expires at turn start.', fx: { keepBlock: true }, up: { block: 6 } },
  gamble:    { name: 'Loaded Page', cost: 0, type: 'Skill', art: '🎲', rarity: 'uncommon',
               text: 'Draw <b>2</b>. Gain <b>1</b> Energy. Exhaust.', fx: { draw: 2, energy: 1, exhaust: true }, up: { draw: 3 } },
  thorns:    { name: 'Briar Binding', cost: 1, type: 'Power', art: '🌹', rarity: 'uncommon',
               text: 'Gain <b>3</b> Thorns.', fx: { thorns: 3 }, up: { thorns: 5 } },

  // --- rare rewards ---
  inferno:   { name: 'Ledger Inferno', cost: 2, type: 'Attack', art: '☄️', rarity: 'rare',
               text: 'Deal <b>12</b> damage to <b>ALL</b> enemies. Exhaust.', fx: { damage: 12, all: true, exhaust: true }, up: { damage: 16 } },
  phoenix:   { name: 'Phoenix Clause', cost: 2, type: 'Skill', art: '🦅', rarity: 'rare',
               text: 'Heal <b>10</b> HP. Draw <b>2</b>. Exhaust.', fx: { heal: 10, draw: 2, exhaust: true }, up: { heal: 14 } },
  execution: { name: 'Final Audit', cost: 2, type: 'Attack', art: '⚖️', rarity: 'rare',
               text: 'Deal <b>10</b> damage, <b>double</b> if the enemy is Vulnerable.', fx: { damage: 10, execute: true }, up: { damage: 14 } },
  fortress:  { name: 'Ember Fortress', cost: 3, type: 'Power', art: '🏰', rarity: 'rare',
               text: 'Gain <b>12</b> Block and <b>2</b> Strength.', fx: { block: 12, strength: 2 }, up: { block: 16, strength: 3 } },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'spark',
];

export function makeCard(id, upgraded = false) {
  const base = CARD_POOL[id];
  const fx = { ...base.fx, ...(upgraded ? base.up : {}) };
  let text = base.text;
  if (upgraded) {
    // Rebuild the numbers in the text from the upgraded effect where simple.
    text = text.replace(/<b>(\d+)<\/b>/g, (m, n) => m);
    if (fx.damage && base.fx.damage) text = text.replace(`<b>${base.fx.damage}</b>`, `<b>${fx.damage}</b>`);
    if (fx.block && base.fx.block) text = text.replace(`<b>${base.fx.block}</b>`, `<b>${fx.block}</b>`);
    if (fx.draw && base.fx.draw) text = text.replace(`<b>${base.fx.draw}</b>`, `<b>${fx.draw}</b>`);
    if (fx.heal && base.fx.heal) text = text.replace(`<b>${base.fx.heal}</b>`, `<b>${fx.heal}</b>`);
    if (fx.strength && base.fx.strength) text = text.replace(`<b>${base.fx.strength}</b>`, `<b>${fx.strength}</b>`);
    if (fx.poison && base.fx.poison) text = text.replace(`<b>${base.fx.poison}</b>`, `<b>${fx.poison}</b>`);
    if (fx.vulnerable && base.fx.vulnerable) text = text.replace(`<b>${base.fx.vulnerable}</b>`, `<b>${fx.vulnerable}</b>`);
    if (fx.energy && base.fx.energy) text = text.replace(`<b>${base.fx.energy}</b>`, `<b>${fx.energy}</b>`);
    if (fx.thorns && base.fx.thorns) text = text.replace(`<b>${base.fx.thorns}</b>`, `<b>${fx.thorns}</b>`);
    if (fx.block && !base.fx.block) text += ` Gain <b>${fx.block}</b> Block.`;
  }
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, upgraded, name: base.name + (upgraded ? '+' : ''),
    cost: base.cost, type: base.type, art: base.art, rarity: base.rarity, text, fx,
  };
}

export const RELICS = {
  emberHeart: { name: 'Ember Heart', art: '❤️‍🔥', text: 'Heal 6 HP after every battle.' },
  brassKey:   { name: 'Brass Key', art: '🗝️', text: 'Start each battle with 6 Block.' },
  loadedDie:  { name: 'Loaded Die', art: '🎲', text: 'Draw 1 extra card on turn 1.' },
  warBanner:  { name: 'War Banner', art: '🚩', text: 'Start each battle with 1 Strength.' },
  coinPurse:  { name: 'Coin Purse', art: '👛', text: 'Gain 40 gold now, battles pay +8 gold.' },
  thornCrown: { name: 'Thorn Crown', art: '👑', text: 'Start each battle with 2 Thorns.' },
};
