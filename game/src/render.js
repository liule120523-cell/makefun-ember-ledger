// Rendering: every screen is plain DOM built from run/combat state, so the
// cards, intents and map stay crisp and legible at screenshot size.

import { NODE_KINDS } from './map.js';
import { RELICS } from './cards.js';

export function cardHtml(card, opts = {}) {
  const cls = ['card', card.rarity === 'rare' ? 'rare' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  return `<div class="${cls}" data-card-uid="${card.uid}" title="${card.name}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="cart">${card.art}</div>
    <div class="ctype">${card.type}${card.rarity !== 'starter' ? ' · ' + card.rarity : ''}</div>
    <div class="ctext">${card.text}</div>
    ${opts.keyHint ? `<div class="key-hint">press ${opts.keyHint}</div>` : ''}
  </div>`;
}

function badges(pairs) {
  const shown = pairs.filter(([, v]) => v > 0)
    .map(([label, v, cls]) => `<span class="badge ${cls}">${label} ${v}</span>`).join('');
  return `<div class="badges">${shown}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill" style="width:${pct}%"></div>
    <div class="hptext">❤️ ${Math.max(0, hp)} / ${maxHp}</div></div>`;
}

export function battleHtml(run, c) {
  const enemies = c.enemies.map((e) => `
    <div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${c.targetUid === e.uid && e.hp > 0 ? 'targeted' : ''}"
         data-enemy-uid="${e.uid}">
      <div><span class="intent ${e.intent.kind}">${e.hp > 0 ? e.intent.label : '☠️ Defeated'}</span></div>
      <div class="enemy-figure">${e.art}</div>
      <div class="enemy-name">${e.name}</div>
      ${hpBar(e.hp, e.maxHp)}
      ${badges([['🛡️ Block', e.block, 'block'], ['💢 Str', e.strength, 'str'],
                ['🎯 Vuln', e.vulnerable, 'vuln'], ['🌀 Weak', e.weak, 'weak'],
                ['☠️ Poison', e.poison, 'poison']])}
    </div>`).join('');
  const hand = c.hand.map((card, i) =>
    cardHtml(card, { unplayable: card.cost > c.energy, keyHint: i + 1 })).join('');
  return `<div class="screen" id="battle-screen">
    <div id="turn-banner">⚔️ <b>Floor ${run.floor + 1}</b> · Turn ${c.turn} · ${c.log}
      ${c.enemies.length > 1 ? '· click an enemy to target it' : ''}</div>
    <div id="battle-arena">
      <div id="hero">
        <div class="hero-figure">🧙</div>
        <div class="hero-name">The Ledger-Keeper</div>
        ${hpBar(run.hp, run.maxHp)}
        ${badges([['🛡️ Block', c.heroBlock, 'block'], ['💢 Str', c.heroStrength, 'str'],
                  ['🌹 Thorns', c.thorns, 'poison'], ['🌀 Weak', c.heroWeak, 'weak'],
                  ['🎯 Vuln', c.heroVulnerable, 'vuln']])}
      </div>
      <div id="enemies">${enemies}</div>
    </div>
    <div id="battle-bottom">
      <div class="pile" id="pile-draw"><div class="pile-card">🂠</div>
        <label>Draw pile<br><b>${c.drawPile.length}</b></label></div>
      <div id="energy"><div id="energy-orb">${c.energy}/${c.maxEnergy}</div><label>ENERGY</label></div>
      <div id="hand">${hand || '<div style="color:var(--muted);font-size:18px;padding-bottom:90px">Hand empty — end the turn.</div>'}</div>
      <button id="end-turn">END<br>TURN ⏭️</button>
      <div class="pile discard" id="pile-discard"><div class="pile-card">🗑️</div>
        <label>Discard<br><b>${c.discardPile.length}</b> · Exhaust ${c.exhaustPile.length}</label></div>
    </div>
  </div>`;
}

export function mapHtml(run, availableIds) {
  const W = 100, H = 100;
  let lines = '';
  for (const floor of run.map) for (const n of floor) {
    for (const nextId of n.next) {
      const t = run.map.flat().find((m) => m.id === nextId);
      const lit = n.done || availableIds.includes(nextId);
      lines += `<line x1="${n.x * W}" y1="${n.y * H}" x2="${t.x * W}" y2="${t.y * H}"
        stroke="${lit ? '#ffb340' : '#3a4468'}" stroke-width="${lit ? 0.55 : 0.35}"
        stroke-dasharray="${lit ? '' : '1.6 1.2'}" opacity="${lit ? 0.95 : 0.6}"/>`;
    }
  }
  const nodes = run.map.flat().map((n) => {
    const cls = ['map-node', n.kind === 'boss' ? 'boss' : '',
      n.done ? 'done' : '', run.currentNodeId === n.id ? 'current' : '',
      availableIds.includes(n.id) ? 'available' : ''].join(' ');
    return `<div class="${cls}" data-node-id="${n.id}" title="${NODE_KINDS[n.kind].label}"
      style="left:${n.x * 100}%;top:${n.y * 100}%">${n.done ? '✓' : NODE_KINDS[n.kind].art}</div>`;
  }).join('');
  const relics = run.relics.length
    ? run.relics.map((id) => `<div>${RELICS[id].art} <b>${RELICS[id].name}</b> — ${RELICS[id].text}</div>`).join('')
    : '<div>No relics yet. Elites drop them.</div>';
  return `<div class="screen">
    <h1>🗺️ The Road to the Archivist</h1>
    <div class="sub">Pick a glowing room. Every route ends at the dragon on floor 8 — build a deck that survives it.</div>
    <div id="map-wrap" style="margin-top:16px">
      <div id="map-board">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}
      </div>
      <div id="map-side">
        <h2>Your run</h2>
        <p>❤️ <b>${run.hp} / ${run.maxHp} HP</b> · 🪙 <b>${run.gold} gold</b><br>
        🃏 <b>${run.deck.length} cards</b> in deck · Floor <b>${run.floor + 1} / 8</b></p>
        <div class="legend">
          ⚔️ Battle — win a card<br>💀 Elite — win a relic<br>🔥 Rest — heal or upgrade<br>
          🪙 Shop — buy &amp; remove<br>❓ Event — a gamble<br>🎁 Treasure — free relic<br>
          🐉 Boss — end the run
        </div>
        <div class="relic-list"><b style="color:var(--amber)">Relics</b>${relics}</div>
      </div>
    </div>
  </div>`;
}

export function rewardHtml(run, cards, gold, relicId) {
  const relic = relicId ? `<div class="sub" style="font-size:20px;color:var(--teal)">
    ${RELICS[relicId].art} Relic gained: <b>${RELICS[relicId].name}</b> — ${RELICS[relicId].text}</div>` : '';
  return `<div class="screen">
    <h1>🏆 Victory! +${gold} gold</h1>
    <div class="sub">Choose <b>1 card</b> to add to your deck (${run.deck.length} cards) — or skip to keep it lean.</div>
    ${relic}
    <div class="card-row">${cards.map((card) => cardHtml(card)).join('')}</div>
    <button class="ghost-btn" id="btn-skip-reward">Skip — take no card</button>
  </div>`;
}

export function restHtml(run) {
  const heal = Math.floor(run.maxHp * 0.3);
  return `<div class="screen">
    <h1>🔥 Rest Site</h1>
    <div class="sub">The ledger rests. So may you — once.</div>
    <div class="choice-row">
      <div class="choice" id="rest-heal"><div class="big">💤</div><h3>Rest</h3>
        <p>Heal <b>${heal} HP</b> (now ${run.hp} / ${run.maxHp}).</p></div>
      <div class="choice" id="rest-upgrade"><div class="big">⚒️</div><h3>Smith</h3>
        <p>Upgrade a card in your deck — bigger numbers, same cost.</p></div>
    </div>
  </div>`;
}

export function shopHtml(run, stock) {
  const cards = stock.map((item, i) => `
    <div><div data-shop-index="${i}">${cardHtml(item.card)}</div>
    <div class="price-tag">🪙 ${item.price}${item.sold ? ' · SOLD' : ''}</div></div>`).join('');
  return `<div class="screen">
    <h1>🪙 The Margin Merchant</h1>
    <div class="sub">You have <b>${run.gold} gold</b>. Click a card to buy it.</div>
    <div class="card-row">${cards}</div>
    <div class="choice-row" style="margin-top:22px">
      <div class="choice" id="shop-remove" style="width:320px"><div class="big">✂️</div>
        <h3>Card Removal — 🪙 75</h3><p>Cut one card from your deck forever. Lean decks win runs.</p></div>
    </div>
    <button class="big-btn" id="btn-leave-shop">Leave shop →</button>
  </div>`;
}

export function eventHtml(event) {
  return `<div class="screen">
    <h1>${event.art} ${event.title}</h1>
    <div class="sub" style="max-width:760px;margin:14px auto 0;font-size:18px;line-height:1.55">${event.body}</div>
    <div class="choice-row">
      ${event.choices.map((ch, i) => `<div class="choice" data-event-choice="${i}">
        <div class="big">${ch.art}</div><h3>${ch.label}</h3><p>${ch.detail}</p></div>`).join('')}
    </div>
  </div>`;
}

export function titleHtml() {
  return `<div class="screen">
    <div class="title-hero">
      <div class="flame">🔥</div>
      <h1>EMBER LEDGER</h1>
      <div class="sub" style="font-size:19px">A roguelike deckbuilder. Eight floors of rooms, one dragon
      auditing the books — and a deck you build card by card.</div>
    </div>
    <div class="howto">
      <div><b>🃏 Play your hand</b>3 Energy a turn, 5 cards drawn. Attacks, Block, Poison,
        Strength — combine them into a plan.</div>
      <div><b>👁️ Read the intent</b>Every enemy telegraphs its next move with a number.
        Block exactly enough, or kill it first.</div>
      <div><b>🗺️ Choose the road</b>Branching map: elites for relics, rests to heal or upgrade,
        shops to cut the dead weight. Then the Archivist.</div>
    </div>
    <button class="big-btn" id="btn-start">▶ Start the run</button>
    <div class="sub">Mouse or keys 1–5 to play cards · Space ends the turn · M mutes</div>
  </div>`;
}

export function endHtml(run, won) {
  return `<div class="screen">
    <div class="title-hero">
      <div class="flame">${won ? '🏆' : '💀'}</div>
      <h1>${won ? 'THE BOOKS BALANCE' : 'THE LEDGER CLOSES'}</h1>
      <div class="sub" style="font-size:19px">${won
        ? 'The Archivist stamps your page: PAID IN FULL. The ember keeps burning.'
        : `You fell on floor ${run.floor + 1}. The deck remembers. Run it back.`}</div>
      <div class="sub">Final deck: ${run.deck.length} cards · Relics: ${run.relics.length} ·
        Gold: ${run.gold} · HP: ${Math.max(0, run.hp)} / ${run.maxHp}</div>
    </div>
    <button class="big-btn" id="btn-again">↻ New run</button>
  </div>`;
}
