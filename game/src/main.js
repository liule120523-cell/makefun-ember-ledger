// Ember Ledger — game controller. Owns the run state, routes between
// screens (title / map / battle / reward / rest / shop / event / end),
// and stages deterministic screenshot poses via ?shot=.

import { CARD_POOL, STARTER_DECK, RELICS, makeCard } from './cards.js';
import { ENCOUNTERS } from './enemies.js';
import { buildMap, nodeById } from './map.js';
import { startCombat, playCard, endTurn } from './combat.js';
import * as view from './render.js';
import { makeRng } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const rng = makeRng(seed);

let run = null;
let combat = null;
let screen = 'title';
let pendingReward = null;
let shopStock = null;

const EVENTS = [
  { art: '⛲', title: 'The Ink Fountain', body: 'Black ink bubbles up, smelling of rain and old libraries. A plaque reads: <i>drink deep, pay in pages.</i>',
    choices: [
      { art: '🍷', label: 'Drink', detail: 'Heal 12 HP, but add a cursed Doubt to your deck.', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 12); run.deck.push(makeCard('guard')); toast('Healed 12. A heavy page joins your deck.'); } },
      { art: '🪙', label: 'Fish for coins', detail: 'Gain 45 gold. The fountain bites: lose 5 HP.', apply: () => { run.gold += 45; run.hp -= 5; sfx.coin(); toast('+45 gold, −5 HP. Worth it?'); } },
      { art: '🚶', label: 'Walk away', detail: 'Nothing happens. Suspiciously.', apply: () => toast('You walk away. The fountain sighs.') },
    ] },
  { art: '🎭', title: 'The Masked Auditor', body: '“Your deck,” she says, “has… potential. I can sharpen one page, or buy your weakest.”',
    choices: [
      { art: '⚒️', label: 'Sharpen', detail: 'Upgrade a random card in your deck.', apply: () => { upgradeRandom(); toast('A card gleams sharper.'); } },
      { art: '💰', label: 'Sell the weak', detail: 'Remove a random starter card, gain 30 gold.', apply: () => { removeRandomStarter(); run.gold += 30; sfx.coin(); toast('Sold. +30 gold.'); } },
    ] },
  { art: '🕯️', title: 'Shrine of Embers', body: 'A candle that has burned for a hundred years. Its flame leans toward you, offering.',
    choices: [
      { art: '🔥', label: 'Take the flame', detail: 'Gain a random relic. Lose 8 HP.', apply: () => { run.hp -= 8; gainRandomRelic(); } },
      { art: '🙏', label: 'Pray', detail: 'Heal 8 HP.', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 8); sfx.heal(); toast('Warmth. +8 HP.'); } },
    ] },
];

function newRun() {
  run = {
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: buildMap(rng), currentNodeId: null, visited: [],
  };
  combat = null;
  screen = 'map';
  render();
}

function availableNodeIds() {
  if (!run.currentNodeId) return run.map[0].map((n) => n.id);
  const current = nodeById(run.map, run.currentNodeId);
  return current ? current.next : [];
}

function render() {
  document.getElementById('deck-count').textContent = run ? run.deck.length : 0;
  document.getElementById('run-stats').innerHTML = run
    ? `<span class="stat-hp">❤️ <b>${Math.max(0, run.hp)}/${run.maxHp}</b></span>
       <span class="stat-gold">🪙 <b>${run.gold}</b></span>
       <span>🗺️ Floor <b>${run.floor + 1}/8</b></span>
       <span>${run.relics.map((id) => RELICS[id].art).join(' ') || ''}</span>`
    : '';
  if (screen === 'title') stage.innerHTML = view.titleHtml();
  else if (screen === 'map') stage.innerHTML = view.mapHtml(run, availableNodeIds());
  else if (screen === 'battle') stage.innerHTML = view.battleHtml(run, combat);
  else if (screen === 'reward') stage.innerHTML = view.rewardHtml(run, pendingReward.cards, pendingReward.gold, pendingReward.relicId);
  else if (screen === 'rest') stage.innerHTML = view.restHtml(run);
  else if (screen === 'shop') stage.innerHTML = view.shopHtml(run, shopStock);
  else if (screen === 'event') stage.innerHTML = view.eventHtml(pendingReward.event);
  else if (screen === 'end') stage.innerHTML = view.endHtml(run, run.hp > 0);
  bindScreen();
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function floatNumber(text, cls, nearEl) {
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  const r = nearEl ? nearEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0 };
  el.style.left = `${r.left + r.width / 2 - 20 + rng.int(-24, 24)}px`;
  el.style.top = `${r.top + 30}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

function showEvents(events) {
  for (const ev of events) {
    if (ev.type === 'damage' && ev.amount > 0) {
      floatNumber(`−${ev.amount}`, '', stage.querySelector(`[data-enemy-uid="${ev.uid}"]`));
      const el = stage.querySelector(`[data-enemy-uid="${ev.uid}"]`);
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      sfx.hit();
    } else if (ev.type === 'heroDamage' && ev.amount > 0) {
      floatNumber(`−${ev.amount}`, '', document.getElementById('hero'));
      sfx.hurt();
    } else if (ev.type === 'heroDamage' && ev.blocked > 0) {
      floatNumber('BLOCKED', 'blocknum', document.getElementById('hero'));
      sfx.block();
    } else if (ev.type === 'heal') {
      floatNumber(`+${ev.amount}`, 'good', document.getElementById('hero'));
      sfx.heal();
    } else if (ev.type === 'block') {
      floatNumber(`🛡️ +${ev.amount}`, 'blocknum', document.getElementById('hero'));
      sfx.block();
    }
  }
}

function rewardCards(count, rareBoost = 0) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const [id, def] of Object.entries(CARD_POOL)) {
    if (byRarity[def.rarity]) byRarity[def.rarity].push(id);
  }
  const cards = [];
  const seen = new Set();
  while (cards.length < count) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const id = rng.pick(byRarity[rarity]);
    if (seen.has(id)) continue;
    seen.add(id);
    cards.push(makeCard(id, rng.chance(0.12)));
  }
  return cards;
}

function gainRandomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!pool.length) { run.gold += 50; toast('No relics left — +50 gold instead.'); return null; }
  const id = rng.pick(pool);
  run.relics.push(id);
  if (id === 'coinPurse') run.gold += 40;
  toast(`${RELICS[id].art} Relic: ${RELICS[id].name}`);
  return id;
}

function upgradeRandom() {
  const candidates = run.deck.filter((c) => !c.upgraded);
  if (!candidates.length) return;
  const card = rng.pick(candidates);
  const idx = run.deck.indexOf(card);
  run.deck[idx] = makeCard(card.id, true);
}

function removeRandomStarter() {
  const idx = run.deck.findIndex((c) => c.rarity === 'starter');
  if (idx >= 0) run.deck.splice(idx, 1);
}

function enterNode(nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node || !availableNodeIds().includes(nodeId)) return;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  run.visited.push(nodeId);
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    const pool = ENCOUNTERS[node.kind === 'boss' ? 'boss' : node.kind];
    combat = startCombat(run, rng.pick(pool), rng);
    combat.kind = node.kind;
    screen = 'battle';
  } else if (node.kind === 'rest') {
    screen = 'rest';
  } else if (node.kind === 'shop') {
    shopStock = rewardCards(3, 0.1).map((card) => ({
      card, sold: false,
      price: card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 60,
    }));
    screen = 'shop';
  } else if (node.kind === 'treasure') {
    const relicId = gainRandomRelic();
    pendingReward = { cards: rewardCards(3, 0.15), gold: 0, relicId };
    screen = 'reward';
  } else if (node.kind === 'event') {
    pendingReward = { event: rng.pick(EVENTS) };
    screen = 'event';
  }
  render();
}

function finishNode() {
  const node = nodeById(run.map, run.currentNodeId);
  if (node) node.done = true;
  if (run.hp <= 0) { screen = 'end'; sfx.lose(); render(); return; }
  if (node && node.kind === 'boss') { screen = 'end'; sfx.win(); render(); return; }
  screen = 'map';
  render();
}

function battleWon() {
  const kind = combat.kind;
  let gold = kind === 'elite' ? rng.int(35, 55) : rng.int(14, 26);
  if (run.relics.includes('coinPurse')) gold += 8;
  run.gold += gold;
  if (run.relics.includes('emberHeart')) run.hp = Math.min(run.maxHp, run.hp + 6);
  const relicId = kind === 'elite' ? gainRandomRelic() : null;
  pendingReward = { cards: rewardCards(3, kind === 'elite' ? 0.12 : 0), gold, relicId };
  combat = null;
  sfx.win(); sfx.coin();
  if (kind === 'boss') { finishNode(); return; }
  screen = 'reward';
  render();
}

function onPlayCard(uid) {
  const result = playCard(run, combat, uid, rng);
  if (!result.ok) { toast(result.reason || 'Cannot play that now.'); return; }
  sfx.play();
  render();
  showEvents(result.events);
  if (result.won) setTimeout(battleWon, 650);
}

function onEndTurn() {
  const result = endTurn(run, combat, rng);
  render();
  showEvents(result.events);
  if (result.lost) setTimeout(finishNode, 800);
  else if (result.won) setTimeout(battleWon, 650);
}

function showOverlay(title, cards, onPick) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = `<h2>${title}</h2><div class="grid">
    ${cards.map((c) => view.cardHtml(c)).join('')}</div>
    <button class="ghost-btn" id="overlay-close">Close ✕</button>`;
  overlay.hidden = false;
  overlay.querySelector('#overlay-close').onclick = () => { overlay.hidden = true; };
  if (onPick) {
    overlay.querySelectorAll('[data-card-uid]').forEach((el) => {
      el.onclick = () => { overlay.hidden = true; onPick(el.dataset.cardUid); };
    });
  }
}

function bindScreen() {
  const on = (sel, fn) => { const el = stage.querySelector(sel); if (el) el.onclick = fn; };
  on('#btn-start', newRun);
  on('#btn-again', newRun);
  on('#end-turn', onEndTurn);
  on('#btn-skip-reward', finishNode);
  on('#btn-leave-shop', finishNode);
  stage.querySelectorAll('[data-node-id]').forEach((el) => {
    el.onclick = () => enterNode(el.dataset.nodeId);
  });
  stage.querySelectorAll('[data-enemy-uid]').forEach((el) => {
    el.onclick = () => { combat.targetUid = el.dataset.enemyUid; render(); };
  });
  if (screen === 'battle') {
    stage.querySelectorAll('#hand [data-card-uid]').forEach((el) => {
      el.onclick = () => onPlayCard(el.dataset.cardUid);
    });
    on('#pile-draw', () => showOverlay(`🂠 Draw pile (${combat.drawPile.length}) — shuffled order hidden`,
      [...combat.drawPile].sort((a, b) => a.name.localeCompare(b.name))));
    on('#pile-discard', () => showOverlay(`🗑️ Discard pile (${combat.discardPile.length})`, combat.discardPile));
  }
  if (screen === 'reward') {
    stage.querySelectorAll('.card-row [data-card-uid]').forEach((el) => {
      el.onclick = () => {
        const card = pendingReward.cards.find((c) => c.uid === el.dataset.cardUid);
        run.deck.push(card);
        toast(`Added ${card.name} to your deck (${run.deck.length} cards).`);
        sfx.coin();
        finishNode();
      };
    });
  }
  on('#rest-heal', () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.heal(); finishNode();
  });
  on('#rest-upgrade', () => {
    showOverlay('⚒️ Choose a card to upgrade', run.deck.filter((c) => !c.upgraded), (uid) => {
      const idx = run.deck.findIndex((c) => c.uid === uid);
      if (idx >= 0) run.deck[idx] = makeCard(run.deck[idx].id, true);
      toast('Upgraded!');
      finishNode();
    });
  });
  if (screen === 'shop') {
    stage.querySelectorAll('[data-shop-index]').forEach((el) => {
      el.onclick = () => {
        const item = shopStock[Number(el.dataset.shopIndex)];
        if (item.sold) return;
        if (run.gold < item.price) { toast('Not enough gold.'); return; }
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(item.card);
        sfx.coin(); toast(`Bought ${item.card.name}.`);
        render();
      };
    });
    on('#shop-remove', () => {
      if (run.gold < 75) { toast('Removal costs 75 gold.'); return; }
      showOverlay('✂️ Choose a card to remove forever', run.deck, (uid) => {
        run.gold -= 75;
        run.deck = run.deck.filter((c) => c.uid !== uid);
        toast('Cut from the ledger.');
        render();
      });
    });
  }
  if (screen === 'event') {
    stage.querySelectorAll('[data-event-choice]').forEach((el) => {
      el.onclick = () => {
        pendingReward.event.choices[Number(el.dataset.eventChoice)].apply();
        if (run.hp <= 0) { finishNode(); return; }
        setTimeout(finishNode, 500);
      };
    });
  }
}

document.getElementById('btn-deck').onclick = () => {
  if (run) showOverlay(`🃏 Your deck (${run.deck.length} cards)`,
    [...run.deck].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name)));
};
document.getElementById('btn-map').onclick = () => {
  if (run && screen !== 'battle') { screen = 'map'; render(); }
  else if (run) toast('Finish the battle first — the map waits.');
};
document.getElementById('btn-restart').onclick = () => { if (run) newRun(); };
document.getElementById('btn-sound').onclick = (e) => {
  setMuted(!isMuted());
  e.target.textContent = `Sound: ${isMuted() ? 'off' : 'on'}`;
};

document.addEventListener('keydown', (e) => {
  if (screen !== 'battle' || !combat) {
    if (e.key.toLowerCase() === 'm') document.getElementById('btn-sound').click();
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onEndTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= combat.hand.length) onPlayCard(combat.hand[n - 1].uid);
  if (e.key.toLowerCase() === 'm') document.getElementById('btn-sound').click();
});

// ---- deterministic screenshot poses: real game states, staged ----
function stageShot(kind) {
  newRun();
  run.hp = 58; run.gold = 164; run.floor = 3;
  run.relics = ['emberHeart', 'brassKey'];
  run.deck = ['strike', 'strike', 'guard', 'guard', 'twin', 'expose', 'kindle',
    'heavy', 'second', 'venom', 'brace', 'spark'].map((id, i) => makeCard(id, i === 7));
  for (const floor of run.map.slice(0, 3)) for (const n of floor) n.done = true;
  run.currentNodeId = run.map[2][1].id;
  nodeById(run.map, run.currentNodeId).done = true;
  if (kind === 'map') { screen = 'map'; render(); return; }
  if (kind === 'reward') {
    pendingReward = {
      cards: [makeCard('inferno'), makeCard('rage', true), makeCard('flurry')],
      gold: 48, relicId: 'warBanner',
    };
    screen = 'reward'; render(); return;
  }
  const foes = kind === 'boss' ? ['archivist'] : ['knight', 'wisp'];
  if (kind === 'boss') run.floor = 7;
  combat = startCombat(run, foes, rng);
  if (kind === 'boss') {
    combat.enemies[0].intent = { kind: 'attack', value: 16, shown: 16, hits: 1, label: '⚔️ Attack 16' };
  }
  combat.kind = kind === 'boss' ? 'boss' : 'elite';
  combat.turn = kind === 'boss' ? 6 : 3;
  combat.heroBlock = 11;
  combat.heroStrength = 2;
  combat.enemies[0].vulnerable = 2;
  combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * (kind === 'boss' ? 0.62 : 0.7));
  if (combat.enemies[1]) combat.enemies[1].poison = 4;
  combat.hand = ['heavy', 'expose', 'twin', 'brace', 'kindle'].map((id) => makeCard(id, id === 'heavy'));
  combat.energy = 3;
  combat.log = kind === 'boss'
    ? 'The Archivist winds up — block 16 or finish the audit.'
    : 'Elite fight: read both intents, spend energy where it counts.';
  screen = 'battle';
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
