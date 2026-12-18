'use strict';
/* Emberhand Ascendant — roguelike deckbuilder duel.
   Climb 5 acts of node maps, draft from 168 cards, collect 24 relics,
   read telegraphed rival intents, and dethrone The Ascendant. */
const $app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let seedBase = params.has('seed') ? Number(params.get('seed')) || 1 : (Date.now() % 2147483647);
let rand = rng(seedBase);
const ri = (n) => Math.floor(rand() * n);
const pick = (arr) => arr[ri(arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const meta = (() => { try { return JSON.parse(localStorage.getItem('emberhand-meta') || '{}'); } catch (e) { return {}; } })();
meta.wins = meta.wins || 0; meta.runs = meta.runs || 0; meta.bestAct = meta.bestAct || 0;
meta.ascUnlocked = meta.ascUnlocked || 0; meta.seen = meta.seen || {};
function saveMeta() { try { localStorage.setItem('emberhand-meta', JSON.stringify(meta)); } catch (e) { /* private mode */ } }

const G = {
  screen: 'title', run: null, battle: null, ascension: 0, codexFilter: 'all',
  reward: null, shop: null, event: null, picker: null, shotMode: false, lastLog: '',
};
function resolveCard(entry) {
  const base = CARD_BY_ID[entry.id];
  return entry.up ? upgradedCard(base) : base;
}
function hasRelic(name) { return !!(G.run && G.run.relics.some((id) => RELICS.find((r) => r.id === id).name === name)); }
function toast(msg) {
  if (G.shotMode) return;
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.getElementById('toasts').appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function floatNum(text, cls, nearFoe) {
  const host = document.querySelector(nearFoe ? '.foe-card' : '.player-card');
  if (!host) return;
  const r = host.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-num ${cls || ''}`; el.textContent = text;
  el.style.left = `${r.left + r.width / 2 - 24 + ri(60) - 30}px`;
  el.style.top = `${r.top + 26}px`;
  document.body.appendChild(el); setTimeout(() => el.remove(), 1100);
}
function cardHtml(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const cls = ['card', card.upgraded ? 'upgraded' : '', opts.cls || ''].join(' ');
  const click = opts.onclick ? `onclick="${opts.onclick}"` : '';
  const style = `--fc:${f.color};${opts.style || ''}`;
  return `<div class="${cls}" style="${style}" ${click} title="${esc(card.name)} — ${esc(card.text.replace(/<[^>]+>/g, ''))}">
    <div class="cost">${card.cost}</div>
    <div class="rarity r-${RARITY_NAMES[card.rarity].toLowerCase()}">${RARITY_NAMES[card.rarity]}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="art">${cardArt(card)}</div>
    <div class="ctype">${f.name} ${TYPE_NAMES[card.type]}</div>
    <div class="ctext">${card.text}</div>
    <div class="cfoot"><span>${f.name.toUpperCase()}</span><span>${card.id.split('-')[1]}/28</span></div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}
function statusChips(s) {
  const defs = [['block', 'Block'], ['str', 'Strength'], ['dex', 'Dexterity'], ['burn', 'Burn'],
    ['poi', 'Poison'], ['weak', 'Weak'], ['vul', 'Vulnerable'], ['thorns', 'Thorns'], ['regen', 'Regen'], ['stun', 'Stunned']];
  return defs.filter(([k]) => s[k] > 0)
    .map(([k, label]) => `<span class="st st-${k}">${label} ${s[k]}</span>`).join('');
}
function topbar() {
  if (!G.run) return '';
  const r = G.run;
  return `<div class="topbar"><div class="left">
      <span class="logo-mini">EMBERHAND</span>
      <span class="chip">Act <b>${r.act + 1}/5</b> ${esc(ACT_NAMES[r.act])}</span>
      <span class="chip">HP <b>${Math.max(0, r.hp)}/${r.maxhp}</b></span>
      <span class="chip">Gold <b>${r.gold}</b></span>
      <span class="chip">Score <b>${r.score}</b></span>
      <span class="chip">Deck <b>${r.deck.length}</b> · Relics <b>${r.relics.length}</b></span>
    </div><div class="right">
      <button class="btn small" onclick="Act.deckView()">Deck (D)</button>
      <button class="btn small" onclick="Act.mute()">${Snd.muted ? 'Unmute' : 'Mute'} (M)</button>
      <button class="btn small" onclick="Act.toTitle()">Menu</button>
    </div></div>`;
}
function saveRun() {
  try {
    if (G.run && !G.run.over) localStorage.setItem('emberhand-run', JSON.stringify(G.run));
    else localStorage.removeItem('emberhand-run');
  } catch (e) { /* ignore */ }
}
function starterDeck() {
  const ids = ['ember-0', 'ember-0', 'ember-2', 'tide-0', 'tide-1', 'thorn-0', 'thorn-1',
    'void-0', 'gilded-0', 'neutral-0', 'neutral-0', 'neutral-1'];
  return ids.map((id) => ({ id, up: false }));
}
function genMap(act) {
  const rows = [];
  const kinds = ['battle', 'battle', 'battle', 'elite', 'event', 'shop', 'rest', 'treasure'];
  for (let row = 0; row < 6; row++) {
    const nodes = [];
    for (let col = 0; col < 4; col++) {
      let kind = pick(kinds);
      if (row === 0) kind = 'battle';
      if (row === 2 && col === 1) kind = 'treasure';
      if (row === 4 && (col === 0 || col === 3)) kind = 'rest';
      if (row === 5) kind = pick(['elite', 'rest', 'shop', 'battle']);
      nodes.push({ row, col, kind, done: false, edges: [] });
    }
    rows.push(nodes);
  }
  for (let row = 0; row < 5; row++) {
    for (const n of rows[row]) {
      const targets = [n.col - 1, n.col, n.col + 1].filter((c) => c >= 0 && c < 4);
      n.edges = shuffle([...targets]).slice(0, 1 + ri(2)).sort();
    }
    for (let col = 0; col < 4; col++) {
      if (!rows[row].some((n) => n.edges.includes(col))) {
        rows[row][Math.min(3, Math.max(0, col + (ri(2) ? 1 : -1)))].edges.push(col);
      }
    }
  }
  rows.push([{ row: 6, col: 1.5, kind: 'boss', done: false, edges: [] }]);
  for (const n of rows[5]) n.edges = [0];
  return rows;
}
function newRun() {
  meta.runs++; saveMeta();
  G.run = {
    hp: 72, maxhp: 72, gold: 90, deck: starterDeck(), relics: [], act: 0,
    map: genMap(0), pos: null, score: 0, over: false, ascension: G.ascension,
    stats: { battles: 0, elites: 0, bosses: 0, cardsPlayed: 0, damage: 0, goldEarned: 0, turns: 0 },
    permStr: 0, phoenixUsed: false,
  };
  G.battle = null;
  saveRun();
  G.screen = 'map'; render();
  toast('Act I — The Ashen Stair. Choose your first duel.');
}
function availableNodes() {
  const r = G.run;
  if (!r.pos) return r.map[0];
  const cur = r.map[r.pos.row][r.pos.col];
  if (cur.kind === 'boss') return [];
  return cur.edges.map((c) => r.map[r.pos.row + 1][c]);
}
function gainGold(n) {
  if (hasRelic('Golden Abacus')) n = Math.round(n * 1.25);
  G.run.gold += n; G.run.stats.goldEarned += n; G.run.score += n;
  return n;
}
function healPlayer(n, silent) {
  const before = G.run.hp;
  G.run.hp = Math.min(G.run.maxhp, G.run.hp + n);
  if (!silent && G.run.hp > before) { Snd.play('heal'); }
  return G.run.hp - before;
}
function randomCardChoice(count, boost) {
  const out = [];
  const seen = new Set();
  while (out.length < count) {
    const roll = rand();
    const rarity = roll < (boost ? 0.18 : 0.05) ? 'l' : roll < (boost ? 0.5 : 0.28) ? 'r' : roll < 0.68 ? 'u' : 'c';
    const pool = CARDS.filter((c) => c.rarity === rarity);
    const card = pick(pool);
    if (seen.has(card.id)) continue;
    seen.add(card.id); out.push(card);
  }
  return out;
}
function randomRelicChoices(count) {
  const owned = new Set(G.run.relics);
  return shuffle(RELICS.filter((r) => !owned.has(r.id))).slice(0, count);
}

/* ---------------- battle ---------------- */
const BOSS_IDX = [2, 4, 7, 9, 11];
function startBattle(kind) {
  const r = G.run;
  let rival;
  if (kind === 'boss') rival = RIVALS[BOSS_IDX[r.act]];
  else {
    const lo = Math.min(9, r.act * 2), hi = Math.min(11, lo + 3);
    rival = RIVALS[lo + ri(hi - lo + 1)];
  }
  const depth = r.pos ? r.pos.row : 0;
  const scale = (1 + r.act * 0.16 + depth * 0.03 + r.ascension * 0.08) * (kind === 'elite' ? 1.35 : 1);
  const maxhp = Math.round(rival.hp * scale);
  const drawPile = shuffle(r.deck.map((e) => ({ ...e })));
  G.battle = {
    kind, rival, turn: 1, log: [`<b>${esc(rival.name)}</b> bars the way. ${esc(rival.quote)}`],
    enemy: { hp: maxhp, maxhp, block: 0, str: 0, weak: hasRelic('Mirror Mask') ? 1 : 0,
      vul: hasRelic('Void Lens') ? 1 : 0, burn: 0, poi: 0, thorns: 0, regen: 0, stun: 0, intentIdx: ri(rival.pattern.length) },
    player: { block: hasRelic('War Drum') ? 8 : 0, str: r.permStr + (hasRelic('Ember Sigil') ? 1 : 0) + (kind === 'boss' && hasRelic('Silk Banner') ? 0 : 0),
      dex: kind === 'boss' && hasRelic('Silk Banner') ? 1 : 0, weak: 0, vul: 0, burn: 0, poi: 0,
      thorns: hasRelic('Thorn Crown') ? 3 : 0, regen: hasRelic('Regen Root') ? 2 : 0, stun: 0 },
    energy: 3 + (hasRelic('Storm Battery') ? 1 : 0), maxEnergy: 3,
    hand: [], drawPile, discard: [], exhaust: [], foeHand: 5, busy: false, over: false,
  };
  drawCards(5 + (hasRelic('Tide Pearl') ? 1 : 0));
  r.deck.forEach((e) => { meta.seen[e.id] = 1; });
  G.screen = 'battle'; render();
  Snd.play('draw');
}
function intentOf() {
  const b = G.battle, e = b.enemy;
  if (e.stun > 0) return { kind: 'stun', value: 0, label: 'STUNNED — skips turn', calm: true };
  const [kind, base] = b.rival.pattern[e.intentIdx % b.rival.pattern.length];
  const scale = 1 + G.run.act * 0.12 + G.run.ascension * 0.06 + (b.kind === 'elite' ? 0.18 : 0);
  const value = Math.round(base * scale) + (kind === 'atk' ? e.str : 0);
  const labels = {
    atk: `INTENT: Attack ${value}`, block: `INTENT: Block ${value}`,
    buff: `INTENT: Gain ${base} Strength`, debuff: `INTENT: Hex you (${base})`,
    heal: `INTENT: Heal ${value}`, charge: 'INTENT: Charging a huge blow…',
  };
  return { kind, value, base, label: labels[kind], calm: kind !== 'atk' && kind !== 'charge' };
}
function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (!b.drawPile.length) {
      if (!b.discard.length) break;
      b.drawPile = shuffle(b.discard); b.discard = [];
      b.log.unshift('Discard shuffled back into your deck.');
    }
    if (b.hand.length >= 10) { b.discard.push(b.drawPile.pop()); continue; }
    b.hand.push(b.drawPile.pop());
  }
}
function damageEnemy(raw, source) {
  const b = G.battle, e = b.enemy, p = b.player;
  let dmg = Math.max(0, Math.floor(raw * (p.weak > 0 ? 0.75 : 1) * (e.vul > 0 ? 1.5 : 1)));
  const blocked = Math.min(e.block, dmg); e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; G.run.stats.damage += dmg; G.run.score += dmg;
  floatNum(blocked && !dmg ? `Blocked ${blocked}` : `-${dmg}`, '', true);
  const foe = document.querySelector('.foe-card');
  if (foe) { foe.classList.remove('hit'); void foe.offsetWidth; foe.classList.add('hit'); }
  Snd.play(dmg > 0 ? 'hit' : 'block');
  return dmg;
}
function damagePlayer(raw, ignoreBlock) {
  const b = G.battle, e = b.enemy, p = b.player;
  let dmg = Math.max(0, Math.floor(raw * (e.weak > 0 ? 0.75 : 1) * (p.vul > 0 ? 1.5 : 1)));
  if (hasRelic('Dragon Scale') && dmg > 0) dmg = Math.max(0, dmg - 2);
  if (!ignoreBlock) { const blocked = Math.min(p.block, dmg); p.block -= blocked; dmg -= blocked; }
  G.run.hp -= dmg;
  floatNum(dmg > 0 ? `-${dmg}` : 'Blocked!', dmg > 0 ? 'hurt' : 'heal', false);
  if (dmg > 0) Snd.play('hurt'); else Snd.play('block');
  if (p.thorns > 0 && raw > 0 && !ignoreBlock) {
    e.hp -= p.thorns; floatNum(`Thorns -${p.thorns}`, '', true);
  }
  return dmg;
}
function checkBattleEnd() {
  const b = G.battle;
  if (!b || b.over) return true;
  if (b.enemy.hp <= 0) { b.over = true; setTimeout(winBattle, 650); return true; }
  if (G.run.hp <= 0) {
    if (hasRelic('Phoenix Plume') && !G.run.phoenixUsed) {
      G.run.phoenixUsed = true; G.run.hp = 20;
      b.log.unshift('<b>Phoenix Plume</b> burns away — you rise at 20 HP!');
      toast('Phoenix Plume saved you!'); Snd.play('relic'); render(); return false;
    }
    b.over = true; setTimeout(loseRun, 650); return true;
  }
  return false;
}
function playCard(index) {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  const entry = b.hand[index]; if (!entry) return;
  const card = resolveCard(entry);
  if (card.cost > b.energy) { toast('Not enough Energy.'); return; }
  b.energy -= card.cost;
  b.hand.splice(index, 1);
  G.run.stats.cardsPlayed++; G.run.score += 2;
  meta.seen[card.id.replace('+', '')] = 1;
  const fx = card.fx, p = b.player, e = b.enemy;
  const notes = [];
  Snd.play('card');
  if (fx.selfdmg) { G.run.hp -= fx.selfdmg; floatNum(`-${fx.selfdmg}`, 'hurt', false); notes.push(`you lose ${fx.selfdmg} HP`); }
  if (fx.d) {
    const hits = fx.hits || 1; let total = 0;
    for (let i = 0; i < hits; i++) total += damageEnemy(fx.d + p.str + (hasRelic('Battle Standard') ? 1 : 0), card);
    notes.push(`deals ${total} damage`);
  }
  if (fx.blk) { const gain = fx.blk + p.dex; p.block += gain; floatNum(`+${gain} Block`, 'heal', false); notes.push(`gains ${gain} Block`); }
  if (fx.burn) { e.burn += fx.burn + (hasRelic('Furnace Core') ? 2 : 0); notes.push(`applies ${fx.burn} Burn`); }
  if (fx.poi) { e.poi += fx.poi + (hasRelic('Serpent Idol') ? 2 : 0); notes.push(`applies ${fx.poi} Poison`); }
  if (fx.weak) { e.weak += fx.weak; notes.push(`applies ${fx.weak} Weak`); }
  if (fx.vul) { e.vul += fx.vul; notes.push(`applies ${fx.vul} Vulnerable`); }
  if (fx.stun) { e.stun += 1; notes.push('STUNS the foe'); }
  if (fx.str) { p.str += fx.str; notes.push(`+${fx.str} Strength`); }
  if (fx.dex) { p.dex += fx.dex; notes.push(`+${fx.dex} Dexterity`); }
  if (fx.thorns) { p.thorns += fx.thorns; notes.push(`+${fx.thorns} Thorns`); }
  if (fx.regen) { p.regen += fx.regen; notes.push(`+${fx.regen} Regen`); }
  if (fx.en) { b.energy += fx.en; notes.push(`+${fx.en} Energy`); }
  if (fx.heal) { const h = healPlayer(fx.heal); floatNum(`+${h} HP`, 'heal', false); notes.push(`heals ${h}`); }
  if (fx.maxhp) { G.run.maxhp += fx.maxhp; G.run.hp += fx.maxhp; notes.push(`+${fx.maxhp} max HP`); }
  if (fx.gold) { notes.push(`+${gainGold(fx.gold)} gold`); Snd.play('coin'); }
  if (fx.purge) { p.weak = 0; p.vul = 0; p.burn = 0; p.poi = 0; notes.push('cleanses debuffs'); }
  if (card.type === 'P' && hasRelic('Blood Vial')) healPlayer(2, true);
  if (fx.dr) { drawCards(fx.dr); notes.push(`draws ${fx.dr}`); Snd.play('draw'); }
  b.log.unshift(`You play <b>${esc(card.name)}</b>${notes.length ? ` — ${notes.join(', ')}` : ''}.`);
  if (fx.exh || card.type === 'P') b.exhaust.push(entry); else b.discard.push(entry);
  render();
  checkBattleEnd();
}
function endTurn() {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  b.busy = true;
  b.discard.push(...b.hand); b.hand = [];
  G.run.stats.turns++;
  render();
  setTimeout(() => {
    const e = b.enemy, p = b.player;
    if (e.burn > 0) { e.hp -= e.burn; floatNum(`Burn -${e.burn}`, '', true); e.burn = Math.max(0, e.burn - 1); }
    if (e.poi > 0) { e.hp -= e.poi; floatNum(`Poison -${e.poi}`, '', true); e.poi = Math.max(0, e.poi - 1); }
    if (e.regen > 0) e.hp = Math.min(e.maxhp, e.hp + e.regen);
    if (checkBattleEnd()) { render(); return; }
    const intent = intentOf();
    if (intent.kind === 'stun') {
      e.stun = 0; b.log.unshift(`<b>${esc(b.rival.name)}</b> is stunned and loses the turn!`);
    } else {
      e.block = 0;
      if (intent.kind === 'atk') {
        const dealt = damagePlayer(intent.value);
        b.log.unshift(`<b>${esc(b.rival.name)}</b> attacks for ${intent.value} — you take ${dealt}.`);
      } else if (intent.kind === 'block') {
        e.block += intent.value; b.log.unshift(`<b>${esc(b.rival.name)}</b> raises ${intent.value} Block.`);
        Snd.play('block');
      } else if (intent.kind === 'buff') {
        e.str += intent.base; b.log.unshift(`<b>${esc(b.rival.name)}</b> grows stronger (+${intent.base} Strength).`);
      } else if (intent.kind === 'debuff') {
        p.weak += intent.base; p.vul += 1;
        b.log.unshift(`<b>${esc(b.rival.name)}</b> hexes you: ${intent.base} Weak, 1 Vulnerable.`);
      } else if (intent.kind === 'heal') {
        e.hp = Math.min(e.maxhp, e.hp + intent.value);
        b.log.unshift(`<b>${esc(b.rival.name)}</b> mends ${intent.value} HP.`);
      } else if (intent.kind === 'charge') {
        e.str += 2; b.log.unshift(`<b>${esc(b.rival.name)}</b> charges a devastating blow…`);
      }
      e.intentIdx++;
    }
    b.foeHand = 4 + ri(3);
    if (checkBattleEnd()) { render(); return; }
    // New player turn.
    b.turn++;
    p.block = 0;
    if (p.burn > 0) { G.run.hp -= p.burn; floatNum(`Burn -${p.burn}`, 'hurt', false); p.burn = Math.max(0, p.burn - 1); }
    if (p.poi > 0) { G.run.hp -= p.poi; floatNum(`Poison -${p.poi}`, 'hurt', false); p.poi = Math.max(0, p.poi - 1); }
    if (p.regen > 0) healPlayer(p.regen, true);
    if (p.weak > 0) p.weak--;
    if (p.vul > 0) p.vul--;
    if (e.weak > 0) e.weak--;
    if (e.vul > 0) e.vul--;
    b.energy = b.maxEnergy;
    drawCards(5);
    b.busy = false;
    Snd.play('draw');
    render();
    checkBattleEnd();
  }, 620);
}
function winBattle() {
  const b = G.battle, r = G.run;
  r.stats.battles++;
  if (b.kind === 'elite') r.stats.elites++;
  if (b.kind === 'boss') r.stats.bosses++;
  r.score += b.kind === 'boss' ? 500 : b.kind === 'elite' ? 220 : 100;
  const gold = gainGold(b.kind === 'boss' ? 90 + ri(40) : b.kind === 'elite' ? 55 + ri(30) : 24 + ri(22));
  if (hasRelic('Iron Rations')) healPlayer(6, true);
  Snd.play('win'); Snd.play('coin');
  const count = hasRelic('Ancient Tome') ? 4 : 3;
  G.reward = {
    kind: b.kind, gold, rival: b.rival,
    cards: randomCardChoice(count, b.kind !== 'battle'),
    relics: (b.kind === 'elite' || b.kind === 'boss') ? randomRelicChoices(3) : [],
    relicPicked: b.kind === 'battle',
  };
  G.battle = null;
  G.screen = 'reward'; saveRun(); render();
}
function loseRun() {
  G.run.over = true;
  meta.bestAct = Math.max(meta.bestAct, G.run.act + 1); saveMeta(); saveRun();
  Snd.play('lose');
  G.screen = 'defeat'; render();
}
function winRun() {
  G.run.over = true;
  meta.wins++; meta.bestAct = 5;
  meta.ascUnlocked = Math.min(5, Math.max(meta.ascUnlocked, G.run.ascension + 1));
  saveMeta(); saveRun();
  Snd.play('win');
  G.screen = 'victory'; render();
}

/* ---------------- screens ---------------- */
function render() {
  const fn = { title: scrTitle, map: scrMap, battle: scrBattle, reward: scrReward,
    shop: scrShop, rest: scrRest, event: scrEvent, picker: scrPicker, codex: scrCodex,
    help: scrHelp, victory: scrVictory, defeat: scrDefeat, deck: scrDeck }[G.screen] || scrTitle;
  $app.innerHTML = fn();
}
function heroCards() {
  return ['ember-22', 'tide-18', 'thorn-19', 'void-15', 'gilded-18']
    .map((id, i) => cardHtml(CARD_BY_ID[id], { style: `transform:rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 14}px)` })).join('');
}
function scrTitle() {
  const hasSave = !G.shotMode && !!localStorage.getItem('emberhand-run');
  const embers = Array.from({ length: 22 }, (_, i) =>
    `<span class="ember-dot" style="left:${4 + (i * 43) % 92}%;bottom:-10px;width:${4 + i % 5}px;height:${4 + i % 5}px;animation-duration:${5 + (i % 7)}s;animation-delay:${(i % 9) * 0.7}s"></span>`).join('');
  return `<div class="screen">${embers}<div class="title-wrap">
    <div class="kicker">A roguelike deckbuilder duel</div>
    <h1 class="game-title">EMBERHAND<br>ASCENDANT</h1>
    <div class="game-sub">Draft a deck. Read the rival. Climb five acts of fire, tide, thorn, void and gold.</div>
    <div class="title-stage">
      <div class="hero-fan">${heroCards()}</div>
      <div class="title-menu">
        <button class="btn primary" onclick="Act.newRun()">New Run <span class="hint">Enter</span></button>
        ${hasSave ? '<button class="btn" onclick="Act.continueRun()">Continue Run <span class="hint">saved</span></button>' : ''}
        ${meta.ascUnlocked ? `<button class="btn" onclick="Act.cycleAsc()">Ascension ${G.ascension} <span class="hint">click to change</span></button>` : ''}
        <button class="btn" onclick="Act.go('codex')">Card Codex <span class="hint">168 cards</span></button>
        <button class="btn" onclick="Act.go('help')">How to Play <span class="hint">H</span></button>
        <button class="btn" onclick="Act.mute()">${Snd.muted ? 'Sound: Off' : 'Sound: On'} <span class="hint">M</span></button>
      </div>
    </div>
    <div class="title-stats">
      <span class="chip"><b>168</b> cards · 6 factions</span>
      <span class="chip"><b>12</b> rival duelists</span>
      <span class="chip"><b>24</b> relics</span>
      <span class="chip"><b>5</b> acts · node maps</span>
      <span class="chip"><b>18</b> events</span>
      <span class="chip">Wins <b>${meta.wins}</b> · Runs <b>${meta.runs}</b> · Best act <b>${meta.bestAct || '—'}</b></span>
    </div>
  </div></div>`;
}
function scrMap() {
  const r = G.run, avail = new Set(availableNodes());
  const W = 880, H = 462;
  const xy = (n) => [90 + n.col * 233, H - 38 - n.row * 64];
  let lines = '';
  for (const row of r.map) for (const n of row) {
    if (n.row >= 6) continue;
    for (const c of n.edges) {
      const [x1, y1] = xy(n), [x2, y2] = xy(r.map[n.row + 1][c]);
      const hot = r.pos && r.pos.row === n.row && r.pos.col === n.col && avail.has(r.map[n.row + 1][c]);
      lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? '#f6d488' : 'rgba(246,212,136,.35)'}" stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="${hot ? '' : '7 7'}"/>`;
    }
  }
  let nodes = '';
  for (const row of r.map) for (const n of row) {
    const [x, y] = xy(n);
    const isAvail = avail.has(n);
    const isCur = r.pos && r.pos.row === n.row && r.pos.col === n.col;
    nodes += `<div class="node ${n.kind === 'boss' ? 'boss' : ''} ${isAvail ? 'avail' : ''} ${n.done ? 'done' : ''} ${isCur ? 'current' : ''}"
      style="left:${x}px;top:${y}px" ${isAvail ? `onclick="Act.visit(${n.row},${n.col})"` : ''} title="${n.kind}">
      ${iconSvg(NODE_ICONS[n.kind], n.kind === 'boss' ? '#ffd9d0' : '#f6d488', n.kind === 'boss' ? 40 : 30)}
      <span class="nlabel">${n.kind === 'boss' ? RIVALS[BOSS_IDX[r.act]].name.split(',')[0] : n.kind}</span></div>`;
  }
  const relics = r.relics.map((id) => { const rel = RELICS.find((x) => x.id === id);
    return `<span class="chip" title="${esc(rel.text)}">${esc(rel.name)}</span>`; }).join(' ');
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">Act ${r.act + 1} — ${esc(ACT_NAMES[r.act])}</h2>
    <div class="screen-sub">Choose your path upward. Elites guard relics; the boss of this act waits at the summit.
      ${r.relics.length ? `<br>Relics: ${relics}` : ''}</div>
    <div class="map-wrap"><svg class="map-svg" viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}</div>
    <div class="legend"><span>Sword = duel</span><span>Skull = elite (relic)</span><span>Flame = rest / upgrade</span>
      <span>Coin = shop</span><span>Eye = event</span><span>Gem = treasure</span><span>Crown = act boss</span></div>
  </div></div>`;
}
function scrBattle() {
  const b = G.battle, r = G.run, e = b.enemy, p = b.player, intent = intentOf();
  const foeBacks = Array.from({ length: b.foeHand }, (_, i) =>
    `<div class="cardback" style="--fc:${FACTIONS[b.rival.faction].color};transform:rotate(${(i - (b.foeHand - 1) / 2) * 6}deg)">${cardBackSvg(b.rival.faction)}</div>`).join('');
  const hand = b.hand.map((entry, i) => {
    const card = resolveCard(entry);
    const playable = card.cost <= b.energy && !b.busy;
    const rot = (i - (b.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (b.hand.length - 1) / 2) * 7;
    return cardHtml(card, { key: i + 1, cls: playable ? 'playable' : 'unplayable',
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
      onclick: playable ? `Act.play(${i})` : '' });
  }).join('');
  const orbs = Array.from({ length: Math.max(b.maxEnergy, b.energy) }, (_, i) =>
    `<span class="orb ${i < b.energy ? '' : 'spent'}"></span>`).join('');
  return `<div class="screen">${topbar()}<div class="battle">
    <div class="foe-row">
      <div><div class="foe-hand">${foeBacks}</div>
        <div class="foe-hand-label">RIVAL HAND · ${b.foeHand} CARDS</div></div>
      <div class="foe-card" style="--fc:${FACTIONS[b.rival.faction].color}">
        <div class="intent ${intent.calm ? 'calm' : ''}">${intent.label}</div>
        <div class="portrait" style="--fc:${FACTIONS[b.rival.faction].color}">${portraitSvg(b.rival)}</div>
        <div>
          <div class="foe-name">${esc(b.rival.name)}</div>
          <div class="foe-title">${esc(b.rival.title)} · ${FACTIONS[b.rival.faction].name} faction${b.kind !== 'battle' ? ` · ${b.kind.toUpperCase()}` : ''}</div>
          <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></div>
            <span>${Math.max(0, e.hp)} / ${e.maxhp} HP</span></div>
          <div class="status-row">${statusChips(e) || '<span class="chip">No statuses</span>'}</div>
          <div class="foe-quote">${esc(b.rival.quote)}</div>
        </div>
      </div>
      <div class="pile"><div class="stack">${b.exhaust.length}</div><label>EXHAUST</label></div>
    </div>
    <div class="mid-row">
      <div class="pile"><div class="stack">${b.drawPile.length}</div><label>DRAW PILE</label></div>
      <div class="log">${b.log.slice(0, 3).join('<br>')}</div>
      <div class="pile"><div class="stack">${b.discard.length}</div><label>DISCARD</label></div>
    </div>
    <div class="player-row">
      <div class="player-card">
        <div class="pname">You — the Emberhand</div>
        <div class="hpbar" style="min-width:0;margin-top:6px"><div class="fill player" style="width:${Math.max(0, r.hp / r.maxhp * 100)}%"></div>
          <span>${Math.max(0, r.hp)} / ${r.maxhp} HP</span></div>
        <div class="energy">${orbs}<span class="energy-label">${b.energy} Energy</span></div>
        <div class="status-row">${statusChips(p) || '<span class="chip">No statuses</span>'}</div>
        <div style="font-size:12.5px;color:#e8d9b8;margin-top:4px">Turn ${b.turn} · Score ${r.score} · Gold ${r.gold}</div>
      </div>
      <div class="hand">${hand || '<div class="chip" style="margin-bottom:90px">Hand empty — end your turn (E)</div>'}</div>
      <div class="endturn">
        <button class="btn primary" onclick="Act.endTurn()" ${b.busy ? 'disabled' : ''}>End Turn</button>
        <button class="btn small" onclick="Act.deckView()">View Deck (D)</button>
        <div class="chip" style="justify-content:center">Keys 1–9 play · E ends turn</div>
      </div>
    </div>
  </div></div>`;
}
function relicHtml(rel, onclick) {
  return `<div class="relic" ${onclick ? `onclick="${onclick}" style="cursor:pointer"` : ''}>
    ${iconSvg(rel.icon, '#f6d488', 44)}<h4>${esc(rel.name)}</h4><p>${esc(rel.text)}</p></div>`;
}
function scrReward() {
  const rw = G.reward;
  const needRelic = !rw.relicPicked && rw.relics.length;
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">${rw.kind === 'boss' ? 'Act Boss Defeated!' : rw.kind === 'elite' ? 'Elite Defeated!' : 'Victory!'}</h2>
    <div class="screen-sub">${esc(rw.rival.name)} yields the table. Spoils: <b>${rw.gold} gold</b>.
      ${needRelic ? 'First, claim a relic:' : 'Draft one card into your deck — or skip to heal 5 HP.'}</div>
    ${needRelic ? `<div class="relic-row">${rw.relics.map((rel, i) => relicHtml(rel, `Act.pickRelic(${i})`)).join('')}</div>`
      : `<div class="pick-row">${rw.cards.map((card, i) =>
          `<div class="pick-card" onclick="Act.pickCard(${i})">${cardHtml(card)}</div>`).join('')}</div>
         <div style="margin-top:20px;display:flex;gap:12px">
           <button class="btn" onclick="Act.skipReward()">Skip card · heal 5 HP</button>
         </div>`}
  </div></div>`;
}
function afterNode() {
  const r = G.run;
  if (r.pos && r.pos.row === 6) {
    if (r.act >= 4) { winRun(); return; }
    r.act++; r.map = genMap(r.act); r.pos = null;
    meta.bestAct = Math.max(meta.bestAct, r.act + 1); saveMeta();
    healPlayer(Math.round(r.maxhp * 0.25), true);
    toast(`Act ${r.act + 1} — ${ACT_NAMES[r.act]}. You recover some strength.`);
  }
  saveRun();
  G.screen = 'map'; render();
}
function priceOf(card) {
  const base = { c: 45, u: 75, r: 130, l: 210 }[card.rarity];
  return Math.round(base * (hasRelic('Star Compass') ? 0.8 : 1));
}
function openShop() {
  G.shop = { cards: randomCardChoice(4, true), relic: randomRelicChoices(1)[0] || null,
    relicPrice: Math.round(160 * (hasRelic('Star Compass') ? 0.8 : 1)), removed: false };
  G.screen = 'shop'; render();
}
function scrShop() {
  const s = G.shop, r = G.run;
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">The Gilded Stall</h2>
    <div class="screen-sub">"Fine cards, finer prices." You carry <b>${r.gold} gold</b>.</div>
    <div class="shop-grid">${s.cards.map((card, i) => card ? `<div class="shop-item">
        <div class="pick-card" onclick="Act.buyCard(${i})">${cardHtml(card)}</div>
        <button class="btn small price" onclick="Act.buyCard(${i})" ${r.gold < priceOf(card) ? 'disabled' : ''}>Buy · ${priceOf(card)} gold</button></div>`
      : '<div class="shop-item" style="width:158px"><div class="chip" style="margin-top:90px">SOLD</div></div>').join('')}
    </div>
    <div style="display:flex;gap:14px;margin-top:18px;align-items:stretch">
      ${s.relic ? `<div>${relicHtml(s.relic)}<button class="btn small price" style="width:100%" onclick="Act.buyRelic()" ${r.gold < s.relicPrice ? 'disabled' : ''}>Buy relic · ${s.relicPrice} gold</button></div>` : ''}
      <div class="relic">${iconSvg('drop', '#9dffb0', 44)}<h4>Tonic</h4><p>Heal 25 HP.</p>
        <button class="btn small price" onclick="Act.buyHeal()" ${r.gold < 40 ? 'disabled' : ''}>40 gold</button></div>
      <div class="relic">${iconSvg('skull', '#ffb3a0', 44)}<h4>Card Removal</h4><p>Burn one card from your deck forever.</p>
        <button class="btn small price" onclick="Act.buyRemove()" ${r.gold < 60 || s.removed ? 'disabled' : ''}>${s.removed ? 'Used' : '60 gold'}</button></div>
      <div style="display:flex;align-items:center"><button class="btn primary" onclick="Act.leaveNode()">Leave Shop</button></div>
    </div>
  </div></div>`;
}
function scrRest() {
  const r = G.run;
  const healAmt = Math.round(r.maxhp * 0.3 * (hasRelic('Moon Dial') ? 1.5 : 1));
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">Campfire of the Ascendant</h2>
    <div class="screen-sub">Embers, broth, and a whetstone. Choose one, then climb on.</div>
    <div class="choice-col">
      <button class="btn" onclick="Act.restHeal()">Rest — heal ${healAmt} HP<small>Current HP ${r.hp}/${r.maxhp}</small></button>
      <button class="btn" onclick="Act.restUpgrade()">Smith — upgrade a card<small>Upgraded cards hit harder, block more, heal more</small></button>
      <button class="btn" onclick="Act.restMeditate()">Meditate — gain 8 max HP<small>And heal 8 HP now</small></button>
    </div>
  </div></div>`;
}
const EVENT_FX = [
  [{ upgrade: 1 }, { gold: 60 }], [{ gold: -40, heal: 18 }, { permStr: 1 }],
  [{ rare: 1, hp: -6 }, { heal: 10 }], [{ gold: 90, hp: -8 }, { gold: 35 }],
  [{ rare: 1, hp: -5 }, { maxhp: 8 }], [{ relic: 1, hp: -12 }, { gold: 50 }],
  [{ rare: 1 }, { remove: 1 }], [{ heal: 14, gold: 30 }, { upgrade: 1 }],
  [{ gold: -50, relic: 1 }, { gold: 70 }], [{ rare: 2, hp: -10 }, { heal: 8 }],
  [{ gold: -45 }, { gold: 80, hp: -9 }], [{ legendary: 1, hp: -12 }, { maxhp: 10 }],
  [{ heal: 22 }, { permStr: 1, hp: -4 }], [{ gold: 65, rare: 1 }, { heal: 12 }],
  [{ upgrade: 2, hp: -6 }, { rare: 1 }], [{ gold: -80, relic: 1 }, { gold: 60, maxhp: -6 }],
  [{ heal: 16 }, { gold: 40 }], [{ permStr: 2, hp: -10 }, { heal: 18 }],
];
function openEvent() {
  const idx = ri(EVENTS.length);
  G.event = { idx, done: false, result: '' };
  G.screen = 'event'; render();
}
function scrEvent() {
  const ev = EVENTS[G.event.idx];
  return `<div class="screen">${topbar()}<div class="center-col">
    <div style="margin-top:26px">${iconSvg('eye', '#e0b3ff', 72)}</div>
    <h2 class="screen-title">${esc(ev[0])}</h2>
    <div class="screen-sub" style="font-size:17px;font-style:italic">${esc(ev[1])}</div>
    ${G.event.done ? `<div class="panel" style="font-size:17px;max-width:640px;text-align:center">${esc(G.event.result)}</div>
      <button class="btn primary" style="margin-top:20px" onclick="Act.leaveNode()">Climb On</button>`
    : `<div class="choice-col">
        <button class="btn" onclick="Act.eventChoice(0)">${esc(ev[2])}</button>
        <button class="btn" onclick="Act.eventChoice(1)">${esc(ev[3])}</button>
      </div>`}
  </div></div>`;
}
function applyEventFx(fx) {
  const r = G.run, notes = [];
  if (fx.gold) { if (fx.gold > 0) { gainGold(fx.gold + (hasRelic('Lucky Horseshoe') ? 30 : 0)); notes.push(`+${fx.gold} gold`); Snd.play('coin'); }
    else { r.gold = Math.max(0, r.gold + fx.gold); notes.push(`${fx.gold} gold`); } }
  if (fx.hp) { r.hp += fx.hp; notes.push(`${fx.hp > 0 ? '+' : ''}${fx.hp} HP`); }
  if (fx.heal) notes.push(`healed ${healPlayer(fx.heal)} HP`);
  if (fx.maxhp) { r.maxhp += fx.maxhp; if (fx.maxhp > 0) r.hp += fx.maxhp; notes.push(`${fx.maxhp > 0 ? '+' : ''}${fx.maxhp} max HP`); }
  if (fx.permStr) { r.permStr += fx.permStr; notes.push(`+${fx.permStr} permanent Strength`); }
  if (fx.rare) for (let i = 0; i < fx.rare; i++) { const c = randomCardChoice(1, true)[0]; r.deck.push({ id: c.id, up: false }); notes.push(`gained ${c.name}`); }
  if (fx.legendary) { const c = pick(CARDS.filter((x) => x.rarity === 'l')); r.deck.push({ id: c.id, up: false }); notes.push(`gained LEGENDARY ${c.name}`); }
  if (fx.relic) { const rel = randomRelicChoices(1)[0]; if (rel) { r.relics.push(rel.id); notes.push(`gained relic ${rel.name}`); Snd.play('relic'); } }
  if (r.hp <= 0) { r.hp = 1; notes.push('you barely cling to life at 1 HP'); }
  return notes;
}
function scrPicker() {
  const p = G.picker, r = G.run;
  const title = { upgrade: 'Choose a card to upgrade', remove: 'Choose a card to remove forever' }[p.mode];
  const items = r.deck.map((entry, i) => {
    const card = resolveCard(entry);
    const dis = p.mode === 'upgrade' && entry.up;
    return `<div class="mini-card" style="--fc:${FACTIONS[card.faction].color};${dis ? 'opacity:.4' : ''}"
      ${dis ? '' : `onclick="Act.pickDeckCard(${i})"`}>
      <div class="mcost">${card.cost}</div><div class="mname">${esc(card.name)}</div>
      <div class="mtext">${card.text}</div></div>`;
  }).join('');
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">${title}</h2>
    <div class="screen-sub">Your deck: ${r.deck.length} cards.</div>
    <div class="deck-strip">${items}</div>
    ${p.optional ? '<button class="btn" style="margin-top:14px" onclick="Act.cancelPicker()">Back</button>' : ''}
  </div></div>`;
}
function scrDeck() {
  const r = G.run;
  const sorted = [...r.deck].sort((a, b) => resolveCard(a).name.localeCompare(resolveCard(b).name));
  const counts = {};
  for (const e of r.deck) counts[resolveCard(e).faction] = (counts[resolveCard(e).faction] || 0) + 1;
  return `<div class="screen">${topbar()}<div class="center-col">
    <h2 class="screen-title">Your Deck (${r.deck.length})</h2>
    <div class="screen-sub">${Object.entries(counts).map(([f, n]) => `${FACTIONS[f].name} ${n}`).join(' · ')}
      ${r.relics.length ? `<br>Relics: ${r.relics.map((id) => esc(RELICS.find((x) => x.id === id).name)).join(', ')}` : ''}</div>
    <div class="deck-strip">${sorted.map((entry) => { const card = resolveCard(entry);
      return `<div class="mini-card" style="--fc:${FACTIONS[card.faction].color}">
        <div class="mcost">${card.cost}</div><div class="mname">${esc(card.name)}</div>
        <div class="mtext">${card.text}</div></div>`; }).join('')}</div>
    <button class="btn primary" style="margin-top:16px" onclick="Act.backFromDeck()">Back (Esc)</button>
  </div></div>`;
}
function scrCodex() {
  const filters = ['all', ...Object.keys(FACTIONS)];
  const list = CARDS.filter((c) => G.codexFilter === 'all' || c.faction === G.codexFilter);
  return `<div class="screen"><div class="center-col" style="padding-top:18px">
    <h2 class="screen-title">Card Codex — ${list.length} of 168 cards</h2>
    <div class="screen-sub">Six factions, each with its own synergies. ${Object.keys(meta.seen).length} cards seen in your runs.</div>
    <div class="filter-row">${filters.map((f) =>
      `<button class="btn small ${G.codexFilter === f ? 'on' : ''}" onclick="Act.codexFilter('${f}')">${f === 'all' ? 'All 168' : FACTIONS[f].name}</button>`).join('')}
      <button class="btn small" onclick="Act.toTitle()">Back to Title</button></div>
    <div class="codex-grid">${list.map((c) => cardHtml(c)).join('')}</div>
  </div></div>`;
}
function scrHelp() {
  return `<div class="screen"><div class="center-col" style="padding-top:26px">
    <h2 class="screen-title">How to Play</h2>
    <div class="screen-sub">Climb 5 acts. Beat the boss of each act. Dethrone <b>The Ascendant</b> at the spire's top.</div>
    <div class="help-cols">
      <div class="panel"><h3>The duel</h3><ul>
        <li>You draw 5 cards and gain <b>3 Energy</b> each turn. Click a card (or press <kbd>1</kbd>–<kbd>9</kbd>) to play it.</li>
        <li>The rival's <b>intent</b> is telegraphed above their portrait — block the big hits, race the buffs, stun the charges.</li>
        <li><b>Block</b> absorbs damage and fades each turn. <b>Burn/Poison</b> tick through Block. <b>Weak</b> cuts damage by 25%, <b>Vulnerable</b> adds 50%.</li>
        <li>Press <kbd>E</kbd> to end your turn. Unplayed cards are discarded.</li></ul></div>
      <div class="panel"><h3>The climb</h3><ul>
        <li>Pick a path on each act's <b>node map</b>: duels, elites (relics), shops, rests, events, treasure.</li>
        <li>After every win, <b>draft 1 of 3 cards</b> from 168 across 6 factions — or skip to heal.</li>
        <li>Rest to heal or <b>upgrade</b> a card. Shops sell cards, relics, tonics and card removal.</li>
        <li>24 relics bend the rules. Win a run to unlock <b>Ascension</b> difficulty.</li>
        <li><kbd>D</kbd> deck · <kbd>M</kbd> mute · <kbd>Esc</kbd> back. Progress saves automatically.</li></ul></div>
    </div>
    <button class="btn primary" style="margin-top:20px" onclick="Act.toTitle()">Back to Title</button>
  </div></div>`;
}
function statsGrid() {
  const s = G.run.stats;
  const boxes = [[G.run.score, 'Score'], [`${s.battles}`, 'Duels won'], [s.elites, 'Elites slain'],
    [s.bosses, 'Bosses slain'], [s.cardsPlayed, 'Cards played'], [s.damage, 'Damage dealt'],
    [s.goldEarned, 'Gold earned'], [`${G.run.deck.length}`, 'Deck size']];
  return `<div class="stats-grid">${boxes.map(([v, k]) =>
    `<div class="stat-box"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}</div>`;
}
function scrVictory() {
  return `<div class="screen"><div class="center-col" style="padding-top:64px">
    <div class="kicker">The Ascendant has fallen</div>
    <div class="big-result">VICTORY</div>
    <div class="screen-sub" style="font-size:18px">You climbed all five acts and took the spire.
      Ascension ${Math.min(5, G.run.ascension + 1)} is now unlocked. Final HP ${Math.max(0, G.run.hp)}/${G.run.maxhp}.</div>
    ${statsGrid()}
    <div style="display:flex;gap:12px"><button class="btn primary" onclick="Act.newRun()">New Run</button>
    <button class="btn" onclick="Act.toTitle()">Title Screen</button></div>
  </div></div>`;
}
function scrDefeat() {
  const foe = G.battle ? G.battle.rival.name : 'the climb';
  return `<div class="screen"><div class="center-col" style="padding-top:64px">
    <div class="kicker">Act ${G.run.act + 1} — ${esc(ACT_NAMES[G.run.act])}</div>
    <div class="big-result loss">DEFEAT</div>
    <div class="screen-sub" style="font-size:18px">Your hand falls still, slain by <b>${esc(foe)}</b>.
      The embers remember you — draft sharper, block the telegraphed blows, and climb again.</div>
    ${statsGrid()}
    <div style="display:flex;gap:12px"><button class="btn primary" onclick="Act.newRun()">Try Again</button>
    <button class="btn" onclick="Act.toTitle()">Title Screen</button></div>
  </div></div>`;
}

/* ---------------- actions ---------------- */
let deckReturn = 'map';
const Act = {
  go(screen) { Snd.play('click'); G.screen = screen; render(); },
  toTitle() { Snd.play('click'); G.screen = 'title'; render(); },
  mute() { Snd.muted = !Snd.muted; render(); },
  cycleAsc() { G.ascension = (G.ascension + 1) % (meta.ascUnlocked + 1); render(); },
  codexFilter(f) { G.codexFilter = f; render(); },
  newRun() { Snd.play('click'); newRun(); },
  continueRun() {
    try {
      const saved = JSON.parse(localStorage.getItem('emberhand-run'));
      if (saved) { G.run = saved; G.screen = 'map'; render(); toast('Run restored.'); return; }
    } catch (e) { /* fall through */ }
    newRun();
  },
  visit(row, col) {
    const r = G.run, node = r.map[row][col];
    if (!availableNodes().includes(node)) return;
    r.pos = { row, col }; node.done = true;
    Snd.play('click'); saveRun();
    if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startBattle(node.kind);
    else if (node.kind === 'shop') openShop();
    else if (node.kind === 'rest') { G.screen = 'rest'; render(); }
    else if (node.kind === 'event') openEvent();
    else if (node.kind === 'treasure') {
      const rel = randomRelicChoices(1)[0];
      const gold = gainGold(40 + ri(30));
      if (rel) { r.relics.push(rel.id); toast(`Treasure! Relic: ${rel.name} (+${gold} gold)`); }
      else toast(`Treasure! +${gold} gold`);
      Snd.play('relic'); afterNode();
    }
  },
  play(i) { playCard(i); },
  endTurn() { endTurn(); },
  pickRelic(i) {
    const rel = G.reward.relics[i];
    G.run.relics.push(rel.id); G.reward.relicPicked = true;
    if (rel.name === 'Heartwood Charm') { G.run.maxhp += 12; G.run.hp += 12; }
    if (rel.name === 'Coin Purse') gainGold(120);
    toast(`Relic claimed: ${rel.name}`); Snd.play('relic'); saveRun(); render();
  },
  pickCard(i) {
    const card = G.reward.cards[i];
    G.run.deck.push({ id: card.id, up: false });
    meta.seen[card.id] = 1; saveMeta();
    toast(`Drafted ${card.name} into your deck.`); Snd.play('card');
    G.reward = null; afterNode();
  },
  skipReward() { healPlayer(5); G.reward = null; afterNode(); },
  buyCard(i) {
    const card = G.shop.cards[i];
    if (!card || G.run.gold < priceOf(card)) return;
    G.run.gold -= priceOf(card); G.run.deck.push({ id: card.id, up: false });
    G.shop.cards[i] = null; Snd.play('coin'); toast(`Bought ${card.name}.`); saveRun(); render();
  },
  buyRelic() {
    if (!G.shop.relic || G.run.gold < G.shop.relicPrice) return;
    G.run.gold -= G.shop.relicPrice;
    G.run.relics.push(G.shop.relic.id);
    if (G.shop.relic.name === 'Heartwood Charm') { G.run.maxhp += 12; G.run.hp += 12; }
    toast(`Relic bought: ${G.shop.relic.name}`); G.shop.relic = null;
    Snd.play('relic'); saveRun(); render();
  },
  buyHeal() {
    if (G.run.gold < 40) return;
    G.run.gold -= 40; healPlayer(25); saveRun(); render();
  },
  buyRemove() {
    if (G.run.gold < 60 || G.shop.removed) return;
    G.run.gold -= 60; G.shop.removed = true;
    G.picker = { mode: 'remove', returnTo: 'shop', optional: true };
    G.screen = 'picker'; render();
  },
  leaveNode() { Snd.play('click'); afterNode(); },
  restHeal() {
    const amt = Math.round(G.run.maxhp * 0.3 * (hasRelic('Moon Dial') ? 1.5 : 1));
    healPlayer(amt); toast(`You rest and recover ${amt} HP.`); afterNode();
  },
  restUpgrade() { G.picker = { mode: 'upgrade', returnTo: 'after', optional: false }; G.screen = 'picker'; render(); },
  restMeditate() { G.run.maxhp += 8; healPlayer(8); toast('+8 max HP.'); afterNode(); },
  eventChoice(i) {
    const fx = EVENT_FX[G.event.idx][i];
    if (hasRelic('Lucky Horseshoe')) gainGold(30);
    if (fx.upgrade || fx.remove) {
      G.event.done = true;
      G.picker = { mode: fx.upgrade ? 'upgrade' : 'remove', returnTo: 'event',
        optional: false, remaining: fx.upgrade || 1, fx };
      G.screen = 'picker'; render(); return;
    }
    const notes = applyEventFx(fx);
    G.event.done = true;
    G.event.result = notes.length ? `Result: ${notes.join(' · ')}.` : 'Nothing happens. The climb continues.';
    saveRun(); render();
  },
  pickDeckCard(i) {
    const p = G.picker, entry = G.run.deck[i];
    if (p.mode === 'upgrade') {
      entry.up = true;
      toast(`Upgraded ${resolveCard(entry).name}.`); Snd.play('relic');
      if (p.remaining > 1) { p.remaining--; render(); return; }
    } else {
      const [gone] = G.run.deck.splice(i, 1);
      toast(`Removed ${resolveCard(gone).name} from your deck.`);
    }
    G.picker = null; saveRun();
    if (p.returnTo === 'shop') { G.screen = 'shop'; render(); }
    else if (p.returnTo === 'event') {
      const notes = p.fx ? applyEventFx({ ...p.fx, upgrade: 0, remove: 0 }) : [];
      G.event.result = `Result: ${p.mode === 'upgrade' ? 'card upgraded' : 'card removed'}${notes.length ? ` · ${notes.join(' · ')}` : ''}.`;
      G.screen = 'event'; render();
    } else afterNode();
  },
  cancelPicker() {
    const p = G.picker; G.picker = null;
    G.screen = p && p.returnTo === 'shop' ? 'shop' : 'map'; render();
  },
  deckView() {
    if (!G.run) return;
    deckReturn = G.screen; G.screen = 'deck'; render();
  },
  backFromDeck() { G.screen = deckReturn === 'deck' ? 'map' : deckReturn; render(); },
};
window.Act = Act;
document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { Act.mute(); return; }
  if (G.screen === 'title') {
    if (k === 'enter') Act.newRun();
    if (k === 'h') Act.go('help');
    return;
  }
  if (k === 'escape') {
    if (G.screen === 'deck') Act.backFromDeck();
    else if (G.screen === 'codex' || G.screen === 'help') Act.toTitle();
    return;
  }
  if (k === 'd' && G.run && G.screen !== 'deck') { Act.deckView(); return; }
  if (G.screen === 'battle') {
    if (k === 'e' || k === ' ') { ev.preventDefault(); endTurn(); }
    const n = Number(k);
    if (n >= 1 && n <= 9) playCard(n - 1);
  }
});
document.addEventListener('pointerdown', () => Snd.ensure(), { once: true });

/* Screenshot staging: ?shot=title|battle|map|win|loss&seed=N (deterministic). */
function stageShot(shot) {
  G.shotMode = true;
  if (shot === 'title') { G.screen = 'title'; render(); return; }
  newRun();
  const r = G.run;
  r.act = 2; r.map = genMap(2); r.hp = 58; r.maxhp = 84; r.gold = 214; r.score = 1830;
  r.relics = [RELICS[0].id, RELICS[3].id, RELICS[12].id, RELICS[15].id];
  r.deck.push({ id: 'ember-22', up: true }, { id: 'void-15', up: false },
    { id: 'tide-18', up: false }, { id: 'thorn-19', up: false }, { id: 'gilded-15', up: true });
  r.stats = { battles: 11, elites: 2, bosses: 2, cardsPlayed: 96, damage: 842, goldEarned: 640, turns: 41 };
  if (shot === 'map') {
    r.pos = { row: 2, col: 1 };
    r.map[0][1].done = true; r.map[1][1].done = true; r.map[2][1].done = true;
    G.screen = 'map'; render(); return;
  }
  if (shot === 'win') {
    r.act = 4; r.hp = 37; r.score = 4210;
    r.stats = { battles: 27, elites: 6, bosses: 5, cardsPlayed: 214, damage: 1960, goldEarned: 1480, turns: 98 };
    G.screen = 'victory'; render(); return;
  }
  r.pos = { row: 3, col: 2 };
  startBattle('elite');
  const b = G.battle;
  b.rival = RIVALS[7];
  b.enemy.hp = 74; b.enemy.maxhp = 118; b.enemy.burn = 4; b.enemy.poi = 3; b.enemy.vul = 1;
  b.enemy.intentIdx = 3; // attack 16
  b.player.block = 11; b.player.str = 2; b.player.thorns = 3;
  b.turn = 4; b.energy = 3;
  b.hand = [{ id: 'ember-22', up: true }, { id: 'tide-14', up: false }, { id: 'thorn-14', up: false },
    { id: 'void-13', up: false }, { id: 'gilded-15', up: true }, { id: 'ember-9', up: false }];
  b.foeHand = 5;
  b.log = ['You play <b>Solar Brand+</b> — deals 19 damage, applies 8 Burn.',
    '<b>Mother Nightshade</b> hexes you: 2 Weak, 1 Vulnerable.',
    'Turn 4 — her intent is lethal. Block, stun, or finish her.'];
  if (shot === 'loss') { r.hp = 0; G.screen = 'defeat'; render(); return; }
  G.screen = 'battle'; render();
}
const shot = params.get('shot');
if (shot) stageShot(shot); else render();
window.__ember = { G, CARDS, RELICS, RIVALS, EVENTS, Act, newRun, startBattle, playCard, endTurn, resolveCard };
