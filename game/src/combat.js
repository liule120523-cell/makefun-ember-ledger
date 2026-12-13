// Combat engine: energy, hand, draw/discard/exhaust piles, block, status
// effects (Vulnerable / Weak / Poison / Strength / Thorns) and telegraphed
// enemy intents. Pure state transitions — rendering lives in render.js.

import { ENEMIES } from './enemies.js';

export function startCombat(run, enemyIds, rng) {
  const c = {
    turn: 1,
    energy: 3, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    heroBlock: run.relics.includes('brassKey') ? 6 : 0,
    heroStrength: run.relics.includes('warBanner') ? 1 : 0,
    heroWeak: 0, heroVulnerable: 0,
    thorns: run.relics.includes('thornCrown') ? 2 : 0,
    keepBlock: false,
    targetUid: null,
    log: 'Your turn — play cards, then End Turn.',
    enemies: enemyIds.map((id, i) => {
      const def = ENEMIES[id];
      const hp = rng.int(def.hp[0], def.hp[1]) + run.floor * 2;
      return {
        uid: `${id}-${i}`, id, name: def.name, art: def.art,
        hp, maxHp: hp, block: 0, strength: 0,
        vulnerable: 0, weak: 0, poison: 0,
        moves: def.moves, moveIndex: rng.int(0, def.moves.length - 1),
        intent: null,
      };
    }),
  };
  for (const e of c.enemies) rollIntent(c, e, rng);
  c.targetUid = c.enemies[0].uid;
  drawCards(c, 5 + (run.relics.includes('loadedDie') ? 1 : 0), rng);
  return c;
}

export function rollIntent(c, enemy, rng) {
  enemy.intent = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex += 1;
  if (enemy.intent.kind === 'attack') {
    const per = Math.max(0, enemy.intent.value + enemy.strength - (enemy.weak > 0 ? 2 : 0));
    const hits = enemy.intent.hits || 1;
    enemy.intent = { ...enemy.intent, shown: per, hits,
      label: `⚔️ Attack ${per}${hits > 1 ? '×' + hits : ''}` };
  }
}

export function drawCards(c, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}

function dealDamage(c, run, enemy, base, events) {
  let dmg = base + c.heroStrength;
  if (c.heroWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  events.push({ type: 'damage', uid: enemy.uid, amount: through, blocked });
  if (enemy.hp <= 0 && !enemy.countedDead) {
    enemy.countedDead = true;
    events.push({ type: 'kill', uid: enemy.uid, name: enemy.name });
  }
}

export function playCard(run, c, cardUid, rng) {
  const idx = c.hand.findIndex((k) => k.uid === cardUid);
  if (idx < 0) return { ok: false, events: [] };
  const card = c.hand[idx];
  if (card.cost > c.energy) return { ok: false, reason: 'Not enough energy', events: [] };
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (!alive.length) return { ok: false, events: [] };
  let target = alive.find((e) => e.uid === c.targetUid) || alive[0];

  c.energy -= card.cost;
  c.hand.splice(idx, 1);
  const fx = card.fx;
  const events = [{ type: 'play', name: card.name }];

  if (fx.damage) {
    const targets = fx.all ? alive : [target];
    for (const t of targets) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        let base = fx.damage;
        if (fx.execute && t.vulnerable > 0) base *= 2;
        dealDamage(c, run, t, base, events);
      }
    }
  }
  if (fx.block) { c.heroBlock += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.draw) drawCards(c, fx.draw, rng);
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.strength) c.heroStrength += fx.strength;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.keepBlock) c.keepBlock = true;
  if (fx.vulnerable) target.vulnerable += fx.vulnerable;
  if (fx.weak) target.weak += fx.weak;
  if (fx.poison) target.poison += fx.poison;

  if (fx.exhaust || card.type === 'Power') c.exhaustPile.push(card);
  else c.discardPile.push(card);

  const stillAlive = c.enemies.filter((e) => e.hp > 0);
  if (stillAlive.length && !stillAlive.some((e) => e.uid === c.targetUid)) {
    c.targetUid = stillAlive[0].uid;
  }
  c.log = `Played ${card.name}.`;
  return { ok: true, events, won: stillAlive.length === 0 };
}

export function endTurn(run, c, rng) {
  const events = [];
  // Discard the hand, then enemies act on their telegraphed intents.
  c.discardPile.push(...c.hand);
  c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      events.push({ type: 'damage', uid: enemy.uid, amount: enemy.poison, poison: true });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { events.push({ type: 'kill', uid: enemy.uid, name: enemy.name }); continue; }
    }
    const intent = enemy.intent;
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = Math.max(0, intent.value + enemy.strength - (enemy.weak > 0 ? 2 : 0));
        if (c.heroVulnerable > 0) dmg = Math.floor(dmg * 1.5);
        const blocked = Math.min(c.heroBlock, dmg);
        c.heroBlock -= blocked;
        const through = dmg - blocked;
        run.hp -= through;
        events.push({ type: 'heroDamage', amount: through, blocked, from: enemy.name });
        if (c.thorns > 0) {
          enemy.hp -= c.thorns;
          events.push({ type: 'damage', uid: enemy.uid, amount: c.thorns, thorns: true });
        }
        if (run.hp <= 0 || enemy.hp <= 0) break;
      }
    } else if (intent.kind === 'defend') {
      enemy.block += intent.value;
      events.push({ type: 'enemyBlock', uid: enemy.uid, amount: intent.value });
    } else if (intent.kind === 'buff') {
      enemy.strength += intent.value;
      events.push({ type: 'enemyBuff', uid: enemy.uid });
    } else if (intent.kind === 'debuff') {
      if (enemy.id === 'wisp' || enemy.id === 'oracle') c.heroVulnerable += intent.value;
      else c.heroWeak += intent.value;
      events.push({ type: 'heroDebuff', from: enemy.name });
    }
    if (run.hp <= 0) break;
  }
  const won = c.enemies.every((e) => e.hp <= 0);
  if (run.hp <= 0) return { events, lost: true, won: false };
  if (won) return { events, lost: false, won: true };

  // New player turn: statuses tick down, block expires, fresh hand.
  c.turn += 1;
  if (!c.keepBlock) c.heroBlock = 0;
  c.heroWeak = Math.max(0, c.heroWeak - 1);
  c.heroVulnerable = Math.max(0, c.heroVulnerable - 1);
  for (const e of c.enemies) {
    e.vulnerable = Math.max(0, e.vulnerable - 1);
    e.weak = Math.max(0, e.weak - 1);
    e.block = 0;
    if (e.hp > 0) rollIntent(c, e, rng);
  }
  c.energy = c.maxEnergy;
  drawCards(c, 5, rng);
  c.log = `Turn ${c.turn} — the intents above are what hits you next.`;
  return { events, lost: false, won: false };
}
