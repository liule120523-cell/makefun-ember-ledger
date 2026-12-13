// Ember Ledger bestiary: each enemy is a small intent machine. Intents are
// telegraphed one turn ahead so the player plans around the number shown.

export const ENEMIES = {
  moth: {
    name: 'Ledger Moth', art: '🦋', hp: [24, 30],
    moves: [
      { kind: 'attack', value: 6, label: '⚔️ Attack 6' },
      { kind: 'attack', value: 8, label: '⚔️ Attack 8' },
      { kind: 'debuff', value: 1, label: '🌀 Weakens you' },
    ],
  },
  imp: {
    name: 'Ink Imp', art: '👺', hp: [26, 34],
    moves: [
      { kind: 'attack', value: 7, label: '⚔️ Attack 7' },
      { kind: 'buff', value: 2, label: '💢 Gains Strength' },
      { kind: 'attack', value: 5, hits: 2, label: '⚔️ Attack 5×2' },
    ],
  },
  golem: {
    name: 'Page Golem', art: '🗿', hp: [44, 54],
    moves: [
      { kind: 'attack', value: 11, label: '⚔️ Attack 11' },
      { kind: 'defend', value: 12, label: '🛡️ Gains Block' },
      { kind: 'attack', value: 14, label: '⚔️ Attack 14' },
    ],
  },
  wisp: {
    name: 'Cinder Wisp', art: '👻', hp: [22, 28],
    moves: [
      { kind: 'attack', value: 4, hits: 3, label: '⚔️ Attack 4×3' },
      { kind: 'debuff', value: 1, label: '🌀 Makes you Vulnerable' },
      { kind: 'attack', value: 9, label: '⚔️ Attack 9' },
    ],
  },
  knight: {
    name: 'Ashen Knight', art: '♞', hp: [52, 62], elite: true,
    moves: [
      { kind: 'attack', value: 13, label: '⚔️ Attack 13' },
      { kind: 'defend', value: 10, label: '🛡️ Gains Block' },
      { kind: 'attack', value: 8, hits: 2, label: '⚔️ Attack 8×2' },
      { kind: 'buff', value: 2, label: '💢 Gains Strength' },
    ],
  },
  oracle: {
    name: 'The Margin Oracle', art: '🦉', hp: [58, 68], elite: true,
    moves: [
      { kind: 'debuff', value: 2, label: '🌀 Weakens you' },
      { kind: 'attack', value: 15, label: '⚔️ Attack 15' },
      { kind: 'attack', value: 6, hits: 3, label: '⚔️ Attack 6×3' },
      { kind: 'defend', value: 14, label: '🛡️ Gains Block' },
    ],
  },
  archivist: {
    name: 'THE ARCHIVIST', art: '🐉', hp: [118, 118], boss: true,
    moves: [
      { kind: 'attack', value: 16, label: '⚔️ Attack 16' },
      { kind: 'debuff', value: 2, label: '🌀 Weakens you' },
      { kind: 'attack', value: 7, hits: 3, label: '⚔️ Attack 7×3' },
      { kind: 'buff', value: 3, label: '💢 Gains Strength' },
      { kind: 'attack', value: 22, label: '⚔️ Attack 22' },
      { kind: 'defend', value: 18, label: '🛡️ Gains Block' },
    ],
  },
};

export const ENCOUNTERS = {
  normal: [
    ['moth'], ['imp'], ['wisp'], ['moth', 'imp'], ['golem'],
    ['imp', 'wisp'], ['moth', 'moth'], ['golem', 'wisp'],
  ],
  elite: [['knight'], ['oracle'], ['knight', 'moth']],
  boss: [['archivist']],
};
