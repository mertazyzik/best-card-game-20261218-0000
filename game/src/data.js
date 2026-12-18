'use strict';
/* Emberhand Ascendant — content data.
   168 hand-authored cards: 6 factions x 28. Tuple = [name, cost, type, rarity, icon, effects]
   type A=Attack S=Skill P=Power; rarity c/u/r/l.
   Effects: d damage, hits, blk block, dr draw, en energy, heal, burn, poi poison,
   weak, vul vulnerable, str strength, dex dexterity, stun (skip enemy turn),
   thorns, regen, gold, exh exhaust, purge (cleanse), selfdmg, maxhp. */
const FACTIONS = {
  ember:  { name: 'Ember',  color: '#ff7a3c', dark: '#7a2b00', motto: 'Burn first, bargain later.' },
  tide:   { name: 'Tide',   color: '#3fb6d9', dark: '#0d4a63', motto: 'The river always collects.' },
  thorn:  { name: 'Thorn',  color: '#7fc24f', dark: '#2e5216', motto: 'Every wall has teeth.' },
  void:   { name: 'Void',   color: '#b06ee8', dark: '#471a73', motto: 'Pay in pieces of yourself.' },
  gilded: { name: 'Gilded', color: '#e8b34b', dark: '#6e4d08', motto: 'Everything has a price. So do you.' },
  neutral:{ name: 'Neutral',color: '#c9b8a3', dark: '#57493a', motto: 'A steady hand beats a loud one.' },
};
const RAW_CARDS = {
ember: [
 ['Cinder Jab',1,'A','c','flame',{d:7,burn:2}],['Ember Lash',1,'A','c','flame',{d:9}],
 ['Kindled Guard',1,'S','c','shield',{blk:8,burn:1}],['Spark Shower',1,'A','c','spark',{d:4,hits:2}],
 ['Coalheart Stance',1,'P','u','flame',{str:1}],['Flare Up',0,'S','u','spark',{en:1,burn:2}],
 ['Magma Slam',2,'A','c','hammer',{d:15}],['Ashen Veil',1,'S','c','moon',{blk:7,weak:1}],
 ['Pyre Offering',1,'S','u','flame',{selfdmg:3,dr:2,en:1}],['Wildfire Arc',2,'A','u','flame',{d:11,burn:4}],
 ['Searing Riposte',1,'A','u','sword',{d:6,blk:6}],['Furnace Breath',2,'A','u','dragon',{d:8,burn:5}],
 ['Blaze Dancer',1,'A','u','feather',{d:5,hits:2,dr:1}],['Cinderskin',1,'P','u','shield',{thorns:3}],
 ['Inferno Heart',2,'P','r','flame',{str:2,burn:2}],['Meteor Call',3,'A','r','star',{d:26,burn:3,exh:1}],
 ['Phoenix Feather',2,'S','r','feather',{heal:12,dr:1,exh:1}],['Volcanic Temper',1,'S','r','hammer',{str:2,selfdmg:2}],
 ['Chain Lightning Pyre',2,'A','r','spark',{d:7,hits:3}],['Emberwall',2,'S','u','shield',{blk:14,thorns:2}],
 ['Smoldering Wrath',1,'A','r','flame',{d:6,vul:2,burn:2}],['Dragonmaw Bite',2,'A','r','dragon',{d:18,heal:4}],
 ['Solar Brand',1,'A','l','sun',{d:12,burn:6}],['Heart of the Forge',3,'P','l','hammer',{str:3,blk:10}],
 ['Apocalypse Bell',3,'A','l','bell',{d:16,hits:2,burn:4,exh:1}],['Last Ember',0,'S','r','flame',{en:2,selfdmg:4,exh:1}],
 ['Blast Furnace',2,'S','u','flame',{dr:2,burn:3}],['War Drums of Ash',1,'S','u','drum',{str:1,blk:5}],
],
tide: [
 ['Riptide Cut',1,'A','c','wave',{d:8}],['Foam Shield',1,'S','c','shield',{blk:9}],
 ['Undertow',1,'A','c','wave',{d:5,weak:2}],['Second Wind',1,'S','c','wind',{dr:2}],
 ['Tidal Rhythm',1,'P','u','wave',{dex:1}],['Splash Step',0,'S','u','wave',{blk:4,dr:1}],
 ['Crashing Wave',2,'A','c','wave',{d:14,weak:1}],['Pearl Diver',1,'S','u','gem',{gold:18,dr:1}],
 ['Maelstrom',2,'A','u','spiral',{d:6,hits:3}],['Healing Rain',1,'S','u','drop',{heal:7}],
 ['Frostbite Snap',1,'A','u','snow',{d:7,weak:2}],['Deep Current',2,'S','u','wave',{dr:3}],
 ['Coral Bulwark',2,'S','c','shield',{blk:15}],['Siren Song',1,'S','r','moon',{stun:1,exh:1}],
 ['Leviathan Wake',3,'A','r','dragon',{d:24,weak:2}],['Moonlit Tide',1,'P','r','moon',{regen:3}],
 ['Glacier Heart',2,'P','r','snow',{dex:2}],['Drown the Lantern',1,'A','r','drop',{d:9,vul:2}],
 ['Tsunami Decree',3,'A','l','wave',{d:20,hits:2,exh:1}],['Bottled Storm',1,'S','r','spark',{en:2,dr:1,exh:1}],
 ['Kelp Snare',1,'A','c','leaf',{d:4,weak:2,blk:4}],['Harbor Bell',1,'S','u','bell',{blk:6,dr:1}],
 ['Salt in the Wound',1,'A','u','sword',{d:10,vul:1}],['Abyssal Gaze',2,'A','r','eye',{d:12,stun:1,exh:1}],
 ['Queen of Currents',2,'P','l','crown',{dex:2,dr:1}],['Ebb and Flow',1,'S','u','spiral',{blk:6,en:1}],
 ['Harpoon Volley',2,'A','u','sword',{d:6,hits:2,vul:1}],['Stillwater Mirror',1,'S','r','eye',{blk:8,purge:1,dr:1}],
],
thorn: [
 ['Thorn Jab',1,'A','c','leaf',{d:6,poi:3}],['Barkskin',1,'S','c','shield',{blk:9}],
 ['Poisoned Dart',0,'A','u','feather',{d:3,poi:4}],['Root Snare',1,'S','c','leaf',{weak:2,blk:5}],
 ['Briar Coat',1,'P','u','leaf',{thorns:4}],['Photosynthesize',1,'S','u','sun',{heal:6,en:1}],
 ['Venom Fang',1,'A','c','fang',{d:5,poi:5}],['Overgrowth',2,'S','u','leaf',{blk:12,regen:2}],
 ['Spore Cloud',1,'A','u','spiral',{d:4,poi:3,weak:1}],['Ancient Oak',2,'P','r','tree',{dex:1,thorns:3}],
 ['Mantis Strike',1,'A','u','sword',{d:11}],['Carnivore Bloom',2,'A','r','flower',{d:13,heal:6}],
 ['Toxic Pollen',1,'S','u','flower',{poi:6}],['Stonebark Wall',2,'S','c','shield',{blk:16}],
 ['Nightshade Kiss',1,'A','r','moon',{d:6,poi:8,exh:1}],['Regrowth',2,'S','r','leaf',{heal:14,exh:1}],
 ['Thorn Volley',2,'A','u','leaf',{d:5,hits:3}],['Elder Treant',3,'A','r','tree',{d:20,blk:10}],
 ['Worldroot Blessing',3,'P','l','tree',{regen:5,thorns:4}],['Queen of Thorns',2,'A','l','crown',{d:14,poi:8}],
 ['Seed Bomb',1,'A','u','spark',{d:8,poi:2}],['Mossy Bandage',0,'S','c','leaf',{heal:4}],
 ['Bramble Cage',2,'S','r','leaf',{stun:1,blk:8,exh:1}],['Acid Sap',1,'A','u','drop',{d:7,vul:2}],
 ['Hedge Maze',1,'S','u','spiral',{blk:7,dr:1}],['Wasp Swarm',2,'A','u','feather',{d:3,hits:4,poi:2}],
 ['Verdant Surge',1,'S','r','leaf',{en:1,dr:2,heal:3}],['Ironwood Spear',2,'A','c','sword',{d:16}],
],
void: [
 ['Void Needle',1,'A','c','eye',{d:8,vul:1}],['Umbral Cloak',1,'S','c','moon',{blk:8,dr:1}],
 ['Mind Rend',1,'A','c','eye',{d:6,weak:2}],['Blood Pact',0,'S','u','drop',{selfdmg:3,en:2}],
 ['Whispering Dark',1,'P','u','moon',{str:1,dex:1,selfdmg:3}],['Hex Bolt',1,'A','c','spark',{d:7,poi:2}],
 ['Soul Siphon',2,'A','u','skull',{d:11,heal:6}],['Mirror Shard',1,'S','u','gem',{blk:6,dr:2}],
 ['Dread Gaze',1,'S','u','eye',{weak:3}],['Rift Slash',2,'A','u','sword',{d:16,vul:1}],
 ['Grave Chill',1,'A','u','snow',{d:6,weak:1,poi:2}],['Forbidden Tome',1,'S','r','book',{dr:3,selfdmg:2}],
 ['Starless Night',2,'P','r','moon',{dex:2,weak:1}],['Devour Light',2,'A','r','skull',{d:14,heal:8,exh:1}],
 ['Puppet Strings',2,'S','r','spiral',{stun:1,weak:2,exh:1}],['Event Horizon',3,'A','l','spiral',{d:30,exh:1}],
 ['Witchfire',1,'A','u','flame',{d:6,burn:3,poi:2}],['Bone Armor',1,'S','c','skull',{blk:10}],
 ['Spectral Blade',1,'A','u','sword',{d:9,dr:1}],['Curse of Rust',1,'S','u','hammer',{vul:3}],
 ['Nightmare Feast',2,'S','r','moon',{heal:10,dr:2,exh:1}],['Void Bloom',1,'P','r','flower',{regen:2,str:1}],
 ['Reaper Scythe',2,'A','r','skull',{d:19}],['Temporal Fracture',2,'S','l','hourglass',{en:2,dr:3,exh:1}],
 ['Gloom Lantern',1,'S','u','bell',{blk:5,weak:1,dr:1}],['Abyssal Contract',1,'S','r','book',{gold:40,selfdmg:5,exh:1}],
 ['Shadow Step',0,'S','r','feather',{dr:2,exh:1}],['Thousand Eyes',2,'A','u','eye',{d:4,hits:4}],
],
gilded: [
 ['Coin Toss',1,'A','c','coin',{d:7,gold:6}],['Gilded Parry',1,'S','c','shield',{blk:8,gold:4}],
 ['Bribe',1,'S','u','coin',{weak:2,gold:10}],['Jewelled Dagger',1,'A','c','gem',{d:9}],
 ['Merchant Prince',1,'P','u','crown',{gold:25}],['Lucky Charm',0,'S','u','star',{dr:1,gold:8}],
 ['Heavy Purse',2,'A','c','hammer',{d:15}],['Insurance Policy',1,'S','u','book',{blk:7,heal:4}],
 ['Golden Apple',1,'S','u','gem',{heal:9,exh:1}],['Auction Frenzy',2,'S','u','bell',{dr:2,gold:15}],
 ['Diamond Edge',1,'A','u','gem',{d:8,vul:1}],['Vault Door',2,'S','c','shield',{blk:15}],
 ['Tax Collector',1,'A','u','coin',{d:6,gold:20}],['Silk Gloves',1,'S','u','feather',{dex:1,dr:1}],
 ['Crown of Coins',2,'P','r','crown',{str:1,dex:1,gold:20}],['Jackpot Strike',2,'A','r','star',{d:12,gold:30}],
 ['Ruby Heart',2,'S','r','gem',{maxhp:6,heal:6,exh:1}],['Loan Shark',1,'S','r','fang',{en:2,gold:15,selfdmg:2,exh:1}],
 ['Midas Touch',1,'A','l','hand',{d:10,gold:60}],['Treasure Map',1,'S','r','book',{dr:2,gold:20,exh:1}],
 ['Ivory Tower',2,'P','r','shield',{dex:2}],['Champagne Sabre',1,'A','u','sword',{d:10,dr:1}],
 ['Golden Goose',2,'P','l','feather',{gold:50,regen:2}],['Debt Collector',2,'A','r','hammer',{d:17,weak:1}],
 ['Velvet Rope',1,'S','c','spiral',{blk:6,weak:1}],['Appraiser Eye',0,'S','u','eye',{dr:1,gold:6}],
 ['War Bonds',1,'S','u','book',{str:1,gold:12}],['Grand Finale Fireworks',3,'A','l','spark',{d:22,gold:40,exh:1}],
],
neutral: [
 ['Strike',1,'A','c','sword',{d:6}],['Defend',1,'S','c','shield',{blk:5}],
 ['Heavy Blow',2,'A','c','hammer',{d:14}],['Quick Jab',0,'A','c','feather',{d:4}],
 ['Battle Trance',1,'S','u','eye',{dr:2}],['Iron Will',1,'P','u','shield',{dex:1}],
 ['Adrenaline Rush',0,'S','u','spark',{en:1,dr:1,exh:1}],['Field Medic',1,'S','c','drop',{heal:8,exh:1}],
 ['Shield Bash',1,'A','u','shield',{d:7,blk:7}],['Twin Fangs',1,'A','u','fang',{d:5,hits:2}],
 ['War Cry',1,'S','u','drum',{str:2,exh:1}],['Footwork',1,'P','u','feather',{dex:2}],
 ['Cleave',2,'A','c','sword',{d:12,vul:1}],['Bandage Up',1,'S','c','leaf',{heal:6,dr:1}],
 ['Second Skin',2,'S','u','shield',{blk:13}],['Precise Shot',1,'A','u','eye',{d:10}],
 ['Smoke Bomb',1,'S','r','spiral',{weak:2,blk:8,exh:1}],['Rallying Banner',2,'P','r','drum',{str:2}],
 ['Executioner Axe',2,'A','r','hammer',{d:20}],['Lucky Dice',1,'S','r','star',{dr:2,en:1,exh:1}],
 ['Phoenix Down',2,'S','r','feather',{heal:16,exh:1}],['Masterwork Blade',1,'A','r','sword',{d:13}],
 ['Aegis of Dawn',2,'S','r','sun',{blk:16,heal:5}],['Dragon Slayer',3,'A','l','dragon',{d:28}],
 ['Time to Shine',1,'S','l','star',{en:2,dr:2,exh:1}],['Stone Skin',1,'P','r','shield',{thorns:3,dex:1}],
 ['Desperate Gambit',1,'A','r','coin',{d:16,selfdmg:4}],['Cleanse',1,'S','u','drop',{purge:1,heal:5,dr:1}],
],
};
const TYPE_NAMES = { A: 'Attack', S: 'Skill', P: 'Power' };
const RARITY_NAMES = { c: 'Common', u: 'Uncommon', r: 'Rare', l: 'Legendary' };
function cardText(fx) {
  const p = [];
  if (fx.d) p.push(`Deal <b>${fx.d}</b> damage${fx.hits > 1 ? ` <b>${fx.hits}</b> times` : ''}.`);
  if (fx.blk) p.push(`Gain <b>${fx.blk}</b> Block.`);
  if (fx.burn) p.push(`Apply <b>${fx.burn} Burn</b>.`);
  if (fx.poi) p.push(`Apply <b>${fx.poi} Poison</b>.`);
  if (fx.weak) p.push(`Apply <b>${fx.weak} Weak</b>.`);
  if (fx.vul) p.push(`Apply <b>${fx.vul} Vulnerable</b>.`);
  if (fx.stun) p.push('<b>Stun</b>: foe skips its turn.');
  if (fx.dr) p.push(`Draw <b>${fx.dr}</b> card${fx.dr > 1 ? 's' : ''}.`);
  if (fx.en) p.push(`Gain <b>${fx.en}</b> Energy.`);
  if (fx.heal) p.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.str) p.push(`Gain <b>${fx.str} Strength</b>.`);
  if (fx.dex) p.push(`Gain <b>${fx.dex} Dexterity</b>.`);
  if (fx.thorns) p.push(`Gain <b>${fx.thorns} Thorns</b>.`);
  if (fx.regen) p.push(`Gain <b>${fx.regen} Regen</b>.`);
  if (fx.gold) p.push(`Gain <b>${fx.gold} gold</b>.`);
  if (fx.maxhp) p.push(`Gain <b>${fx.maxhp} max HP</b>.`);
  if (fx.purge) p.push('<b>Cleanse</b> your debuffs.');
  if (fx.selfdmg) p.push(`Lose <b>${fx.selfdmg}</b> HP.`);
  if (fx.exh) p.push('<i>Exhaust.</i>');
  return p.join(' ');
}
const CARDS = [];
for (const [faction, list] of Object.entries(RAW_CARDS)) {
  list.forEach(([name, cost, type, rarity, icon, fx], i) => {
    CARDS.push({ id: `${faction}-${i}`, name, cost, type, rarity, icon, fx, faction,
      text: cardText(fx) });
  });
}
const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
function upgradedCard(card) {
  const fx = { ...card.fx };
  if (fx.d) fx.d += Math.max(2, Math.round(fx.d * 0.35));
  if (fx.blk) fx.blk += 3;
  if (fx.burn) fx.burn += 2;
  if (fx.poi) fx.poi += 2;
  if (fx.heal) fx.heal += 4;
  if (fx.dr && !fx.d && !fx.blk) fx.dr += 1;
  if (!fx.d && !fx.blk && !fx.heal && !fx.dr) { fx.str = (fx.str || 0) + 1; }
  return { ...card, name: `${card.name}+`, fx, text: cardText(fx), upgraded: true,
    id: `${card.id}+` };
}
const RELICS = [
 ['Ember Sigil','flame','Start each battle with 1 Strength.'],['Tide Pearl','drop','Draw 1 extra card on turn 1.'],
 ['Thorn Crown','crown','Start each battle with 3 Thorns.'],['Void Lens','eye','Foes start with 1 Vulnerable.'],
 ['Golden Abacus','coin','Gain 25% more gold.'],['Iron Rations','shield','Heal 6 HP after every battle.'],
 ['Phoenix Plume','feather','Once per run, survive death at 20 HP.'],['War Drum','drum','Start each battle with 8 Block.'],
 ['Star Compass','star','Shop prices are 20% lower.'],['Blood Vial','drop','Heal 2 HP whenever you play a Power.'],
 ['Storm Battery','spark','Gain 1 Energy on turn 1.'],['Ancient Tome','book','Card rewards offer 4 choices.'],
 ['Dragon Scale','dragon','Take 2 less damage from every hit.'],['Moon Dial','hourglass','Rest sites heal 50% more.'],
 ['Serpent Idol','fang','Poison you apply is +2.'],['Furnace Core','hammer','Burn you apply is +2.'],
 ['Silk Banner','feather','Gain 1 Dexterity each boss fight.'],['Grave Bell','bell','Elites drop an extra relic choice.'],
 ['Lucky Horseshoe','star','Events favor you: +30 gold per event.'],['Heartwood Charm','tree','+12 max HP.'],
 ['Mirror Mask','eye','Foes start with 1 Weak.'],['Coin Purse','coin','Start the run with 120 gold.'],
 ['Battle Standard','drum','Attacks deal +1 damage.'],['Regen Root','leaf','Regen 2 every battle.'],
].map(([name, icon, text], i) => ({ id: `relic-${i}`, name, icon, text }));
/* 12 rival duelists: portrait params + intent pattern (atk/block/buff/debuff/heal/charge). */
const RIVALS = [
 { name:'Bram the Cinder-Knight', title:'Act I gatekeeper of the Ashen Stair', faction:'ember', hp:62, quote:'"Your hand smells of fear and kindling."', horns:1, crown:0, hood:0, pattern:[['atk',9],['block',10],['atk',12],['buff',2],['atk',14]] },
 { name:'Sister Mirela', title:'Tide-priestess of the Drowned Chapel', faction:'tide', hp:70, quote:'"The river has already decided."', horns:0, crown:0, hood:1, pattern:[['debuff',1],['atk',10],['heal',8],['atk',13],['block',12]] },
 { name:'Old Man Bramble', title:'Warden of the Hedge Maze', faction:'thorn', hp:78, quote:'"Mind the thorns, little gardener."', horns:2, crown:0, hood:0, pattern:[['atk',8],['buff',2],['atk',11],['atk',7],['debuff',1]] },
 { name:'The Pale Cartographer', title:'He maps roads that should not exist', faction:'void', hp:86, quote:'"I have drawn your ending. Twice."', horns:0, crown:0, hood:1, pattern:[['debuff',2],['atk',12],['block',14],['charge',0],['atk',22]] },
 { name:'Madame Aurelia', title:'Casino sovereign of the Gilded Mile', faction:'gilded', hp:94, quote:'"Darling, the house always duels."', horns:0, crown:1, hood:0, pattern:[['atk',12],['buff',2],['atk',15],['heal',10],['atk',17]] },
 { name:'Karg the Furnace', title:'Champion of the Ember Pits', faction:'ember', hp:104, quote:'"MORE FIRE. ALWAYS MORE FIRE."', horns:2, crown:0, hood:0, pattern:[['atk',14],['atk',9],['charge',0],['atk',26],['buff',3]] },
 { name:'Captain Sabletide', title:'Pirate admiral of the Ninth Wave', faction:'tide', hp:112, quote:'"Your deck, your gold, your funeral."', horns:0, crown:0, hood:1, pattern:[['atk',11],['atk',11],['block',16],['debuff',2],['atk',18]] },
 { name:'Mother Nightshade', title:'Alchemist of the Poison Gardens', faction:'thorn', hp:120, quote:'"One sip. That is all I ask."', horns:1, crown:1, hood:0, pattern:[['debuff',2],['atk',13],['heal',12],['atk',16],['buff',2]] },
 { name:'The Hollow King', title:'Sovereign of the Starless Court', faction:'void', hp:132, quote:'"Kneel, or be unmade politely."', horns:2, crown:1, hood:0, pattern:[['atk',16],['debuff',2],['charge',0],['atk',30],['block',20]] },
 { name:'Baron von Ledger', title:'He forecloses on souls', faction:'gilded', hp:140, quote:'"Your account is overdue."', horns:1, crown:1, hood:0, pattern:[['buff',3],['atk',17],['atk',13],['heal',14],['atk',20]] },
 { name:'Pyra, Last Dragon', title:'The mountain that learned to duel', faction:'ember', hp:156, quote:'"Little ember. Come and be ash."', horns:2, crown:0, hood:0, pattern:[['atk',18],['charge',0],['atk',34],['block',22],['atk',21]] },
 { name:'The Ascendant', title:'Champion of all five factions', faction:'void', hp:178, quote:'"I am every hand you ever feared."', horns:2, crown:1, hood:1, pattern:[['debuff',2],['atk',20],['buff',3],['charge',0],['atk',36],['heal',16]] },
];
const EVENTS = [
 ['A wandering smith','Her anvil sings when struck.','Upgrade a card free','Take 60 gold instead'],
 ['The whispering well','Something below knows your name.','Drop 40 gold: heal 18','Walk away, gain 1 Strength next battle'],
 ['A duelist statue','Its stone hand holds a glowing card.','Take a rare card, lose 6 HP','Pray: heal 10'],
 ['Flooded vault','Coins glitter under black water.','Dive: gain 90 gold, lose 8 HP','Skim the edge: gain 35 gold'],
 ['The thorn oracle','She reads fortunes in scars.','Hear it: draw rewards improve, lose 5 HP','Refuse: gain 8 max HP'],
 ['A sleeping dragon','Its hoard is mostly spoons.','Steal a relic, take 12 damage','Tiptoe past: gain 50 gold'],
 ['The mirror duelist','Your reflection shuffles its own deck.','Duel it: win a rare card','Shatter it: remove a card from your deck'],
 ['Ember festival','Dancers leap through rings of fire.','Join: heal 14, gain 30 gold','Watch: upgrade a card'],
 ['The tide shrine','Offerings float in a stone bowl.','Offer 50 gold: gain a relic','Take the offerings: gain 70 gold, foes +Weak'],
 ['A card sharp ghost','He deals from a deck of moonlight.','Play him: gain 2 rare cards, lose 10 HP','Fold: heal 8'],
 ['The gilded toll','A bridge, a troll, a price list.','Pay 45 gold to pass safely','Fight the toll: gain 80 gold, lose 9 HP'],
 ['Void rift','Stars fall upward through it.','Reach in: gain a legendary, lose 12 HP','Seal it: gain 10 max HP'],
 ['The restless inn','Every bed is already occupied by you.','Sleep: heal 22','Drink with yourself: gain 1 Strength, lose 4 HP'],
 ['Ancient battlefield','Banners still argue in the wind.','Loot: gain 65 gold and a card','Bury the dead: heal 12, gain relic chance'],
 ['The singing stones','Each note is a different memory.','Listen: upgrade 2 cards, lose 6 HP','Hum along: draw rewards improve'],
 ['A merchant of hours','She sells minutes by the jar.','Buy: gain a relic for 80 gold','Sell an hour: gain 60 gold, lose 6 max HP'],
 ['The ash pilgrim','He carries his home in a lantern.','Share your fire: heal 16','Ask the road: reveal strength, gain 40 gold'],
 ['Final omen','Five faction banners burn in a circle.','Step in: gain 2 Strength permanently, lose 10 HP','Bow: heal 18'],
];
const ACT_NAMES = ['The Ashen Stair','The Drowned Chapel','The Hedge Maze','The Starless Court','The Ascendant Spire'];
