/* Breadventure Land: the shared world (10 Nov 2026). One map for every player on the site (user, 9 Nov: "No separate classes.
   All players same world"), but since 12 Dec 2026 each player has their OWN progress through it: their own chapter and their
   own fallen bosses (state.beat / state.chapter, see "personal progression" below). Chests, the day, events and other players'
   positions are still shared. No server: the first signed-in visit after midnight claims a lock and runs the night for everyone.
   Used by adventurer-map.html (play) and /admin/ (controls). Needs firebase (database compat) and, for names/looks, nothing else.

   Realtime Database bland/
     world  = { started, day (date of the last night run, YYYY-MM-DD), boss: { '2,2': hp of the shared fight in progress, … },
                hit: { '2,2': { uid: true } }, log: [summary lines of the last night], lock: { day, by, at }, phase: 1 }
     state/{uid} = { at, health, mana, moves, visited[], lifted[], shield, dens: { k: { hp } | { back: dayNum } }, brews: {},
                     beat: { _v: 1, k: dayNum it fell for you }, chapter,
                     report: [html lines], reportDay, pending: { coins, items[] }, joined }      (written by the night run and by the player)
     pub/{uid}   = { name, look, eq, lvl, str, hp, mag, plan: { day: world.day, steps: ['7,3', …] }, t }   (written only by the player)
   A plan counts for the night after world.day it was made on, so old plans are ignored without anyone clearing them.
   Boss health never scales (user, 10 Nov: "Boss health shouldn't change once it's been unveiled"). */
const BL = (() => {
/* ===================== the world ===================== */
/* ~ sea, o lake, = river (all water: can't walk), B bridge over the river,
   F woods, f meadow, P fields, M peaks, S snow, m marsh, d dunes, s beach, T town,
   b Petri Swamp (bacteria), j Scrap Heap Hills (rust), r the Glowing Wastes (old reactor) */
const ROWS_TXT = [
  '~~~~~FSSSSM~~~~~~~~~',
  '~~FFFFPSSSMMM~~~~~~~',
  '~FFFFFPP=MMMMMM~~~~~',
  '~FFooFPP=PMMMMjj~~~~',
  '~sFoofPTBPPMMPjjjj~~',
  '~sFFfPTP=PPdddPjjrr~',
  '~smmPPfP=PddddPrrrr~',
  '~~mmmmPPBPdddPPrrrr~',
  '~~bmmmmP=PddPPrrrr~~',
  '~~bbbmPs=sPPddrr~~~~',
  '~bbbbbPP=PPPdd~~~~~~',
  '~~bbbbPPBPPs~~~~~~~~',
  '~~~~bb~~=~~~~~~~~~~~',
  /* rows 13–16: solid rock between the two layers (thick enough that nothing on top can see or reach below) */
  '####################',
  '####################',
  '####################',
  '####################',
  /* rows 17–25: the Underworld (17 Nov 2026; rebuilt 12 Dec 2026). Same grid, so moves, fog, fights and the night all work as on top.
     # rock, L lava, u the Sunless Lake (none can be crossed) · c Hollow Road, g Glowshroom Grove, x Crystal Gallery, a Ember Flats, k Fossil Beds,
     i Dripstone Hollow, h the Sunless Shore, p the Old Pipeworks (the First Lab's geothermal main), v the Magma Vents.
     12 Dec expansion (rows 25–33): e the Geode Hollows, n the Root Tangle, t the Thermal Springs (a safe camp, a stall and a spring),
     the Deep Road (c) looping back underneath, and three SEALED areas you can see but not enter yet (q the Deep Vault,
     z the Drowned Archive, l the Collapsed Tunnels), each behind a locked door for a later chapter.
     12 Dec rebuild rule: walkable squares only ever change to other walkable squares, so nobody standing down here gets stuck in rock. */
  '###gg#iii#xxxx######',
  '##gggcciicxxxxc#aa##',
  '#ggguucccccxxcccaaa#',
  '#gguuucc#cc##ccLLaa#',
  '##ghuhcc##kkkccLLaaa',
  '##hhhh#ckkkkkpccLaav',
  '####cccckkkkppcccavv',
  '#####c##kkk#pppcavv#',
  '#####c###k#####c####',
  '##eeeee#nnn#qq#tttt#',
  '#eeeeeennnn#qq#tttt#',
  '#eeueeennnn#qq#ttut#',
  '#eeeee#nnnn####tttt#',
  '####ccccccccccccc###',
  '#zz##############ll#',
  'zzz##############lll',
  '####################',
];
const SURF_ROWS = 13, UNDER0 = 17, MINE = '12,4', LIFT = '9,19';   // the lift joins the two layers: ride it from the mine once you've dug through
const COLS = 20, ROWS = ROWS_TXT.length, HEXR = 30, W3 = Math.sqrt(3) * HEXR;
const VB_W = Math.ceil(W3 * (COLS + 0.5) + 8), VB_H = Math.ceil(HEXR * 1.5 * (ROWS - 1) + 2 * HEXR + 8);
const T_AT = (c, r) => (ROWS_TXT[r] || '')[c] || '~';
const WATER = new Set(['~', 'o', '=', '#', 'L', 'u']);   // everything you can't walk on
const LAND = {
  F: { col: '#5a9e4b', name: 'Greenhouse Woods', decor: [['tree', 3], ['pine', 2], ['mushroom', .3]] },
  f: { col: '#9fcf6e', name: 'Pollen Meadows', decor: [['flower', 2], ['tree', .5], ['grass', 1]] },
  P: { col: '#b9d77f', name: 'The Open Fields', decor: [['grass', 1.4], ['flower', .4], ['rock', .3]] },
  M: { col: '#b8b0a2', name: 'Gravity Peaks', decor: [['peak', 2], ['rock', .8]] },
  S: { col: '#e8edf3', name: 'Cold Store Hills', decor: [['snowpeak', 2], ['pine', .4]] },
  m: { col: '#7fa77a', name: 'Acid Marsh', decor: [['reeds', 1.5], ['bubble', .8], ['mushroom', .3]] },
  d: { col: '#e8cf8f', name: 'Dry Lab Dunes', decor: [['cactus', 1], ['rock', .6]] },
  s: { col: '#efe0b0', name: 'The Beach', decor: [['rock', .3]] },
  T: { col: '#e7d3a1', name: 'Homeroom Town', decor: [['house', 2]] },
  b: { col: '#79b4a3', name: 'The Petri Swamp', decor: [['germ', 1.5], ['reeds', .8], ['bubble', .6]] },
  j: { col: '#b38b6d', name: 'Scrap Heap Hills', decor: [['cog', 1.2], ['rock', .8]] },
  r: { col: '#c9cf7f', name: 'The Glowing Wastes', decor: [['barrel', 1], ['deadtree', .9], ['rock', .4]] },
  B: { col: null, name: 'Bridge over the River Tangent', decor: [] },
  c: { col: '#6b6475', name: 'The Hollow Road', decor: [['rock', .6], ['spire', .6]] },
  g: { col: '#3f6b63', name: 'Glowshroom Grove', decor: [['glowcap', 2.2], ['spire', .3]] },
  x: { col: '#5b6aa8', name: 'The Crystal Gallery', decor: [['gem', 2], ['rock', .3]] },
  a: { col: '#7a4a3a', name: 'The Ember Flats', decor: [['ember', 1.5], ['rock', .5]] },
  k: { col: '#8a7f6a', name: 'The Fossil Beds', decor: [['bone', 1.6], ['rock', .5]] },
  i: { col: '#4b5563', name: 'Dripstone Hollow', decor: [['spire', 2.4], ['rock', .4]] },
  h: { col: '#2f3a4a', name: 'The Sunless Shore', decor: [['rock', .9], ['bone', .3]] },
  p: { col: '#6b5a48', name: 'The Old Pipeworks', decor: [['pipe', 1.6], ['cog', .6]] },
  v: { col: '#5b2c22', name: 'The Magma Vents', decor: [['ember', 1.4], ['rock', .4]] },
  e: { col: '#4c3f63', name: 'The Geode Hollows', decor: [['gem', 1.6], ['rock', .5]] },
  n: { col: '#4a3b2a', name: 'The Root Tangle', decor: [['root', 2], ['mushroom', .4]] },
  t: { col: '#3f5a5a', name: 'The Thermal Springs', safe: true, decor: [['bubble', 1.2], ['rock', .3]] },
  /* sealed: drawn on the map (and named) but nobody can walk in until a later chapter opens the door */
  q: { col: '#3b3448', name: 'The Deep Vault', sealed: true, decor: [['gem', .6], ['cog', .7]] },
  z: { col: '#1f3a4a', name: 'The Drowned Archive', sealed: true, decor: [['wave', .8], ['bone', .4]] },
  l: { col: '#4b4040', name: 'The Collapsed Tunnels', sealed: true, decor: [['rock', 2]] },
};
const WATER_NAME = { '~': ['The Revision Sea', 'Endless. Salty. You cannot swim in a lab coat.'], o: ['Lost Property Lake', 'Full of single gloves and PE kits. Too deep to wade.'], '=': ['The River Tangent', 'Flows off in a direction nobody expected. Cross at a bridge.'],
  '#': ['Solid rock', 'No way through. It has been here for 300 million years and is not moving for you.'], L: ['The Lava Lake', 'Molten rock. Hot enough to melt your shoes, your sword and your plans.'], u: ['The Sunless Lake', 'Black, still and very cold. Something ripples. Best not.'] };

const PLACES = {
  '7,4': { type: 'home', name: 'The Cakelab', icon: 'home', text: 'Your base: a lab that smells of baking. Everyone starts here and comes back here when knocked out. Safe — nothing attacks you here, and resting refills your Health.' },
  '6,5': { type: 'shop', name: 'The Tuck Shop', icon: 'shop', text: 'Spend your coins on brews. Stand here to buy; drink them anywhere (Spells & brews).', stock: true },
  '6,6': { type: 'event', name: 'Suspicious Puddle', icon: 'puddle', text: 'Something glints at the bottom. A random event every night: a coin, a brew, or a very wet sock.' },
  /* the starter boss (17 Nov balance pass): two squares from the Cakelab, beatable alone by a brand-new player in about
     three nights without being knocked out, and back two days after it falls so every new player gets one */
  '6,2': { type: 'boss', ch: 1, starter: true, respawn: 2, science: 'b', name: 'The Crumb Goblin', icon: 'goblin', max: 90, power: 2, tier: 'Starter', coins: 25, brew: 'slushie',
    text: 'Crumbmaw\'s lookout, guarding the crumb trail with a stolen cake fork. Small, greedy and beatable on your own: a good first boss. It comes back two days after it falls.', loot: ['+25 coins each', 'an Electrolyte Slushie each'] },
  /* chapter 1: Crumbmaw's three stubborn living safety-deposit boxes — mutated First-Lab specimens */
  '2,2': { type: 'boss', ch: 1, science: 'b', name: 'The Spore Lord', icon: 'spore', max: 650, power: 5, tier: 'Tough',
    text: 'Once a prize First-Lab oyster-mushroom culture, now a house-sized fungus in Greenhouse Woods convinced it is a plant that forgot to be green. Crumbmaw entrusted it with Key Piece 1 because it is far too stubborn to ever let go.', item: 'mito', loot: ['Key piece 1 of 3', 'Mitochondria Gauntlet (Lowkey Iconic)', '+40 coins each'] },
  '11,2': { type: 'boss', ch: 1, science: 'p', name: 'Granitus the Stone Golem', icon: 'golem', max: 800, power: 6, tier: 'Very tough',
    text: 'A static-soaked First-Lab geology boulder wandering Gravity Peaks. It refuses to budge unless an unbalanced force convinces it how inertia really works. Guards Key Piece 2 like a living vault.', item: 'frictionless', loot: ['Key piece 2 of 3', 'Frictionless Slippers (Lowkey Iconic)', '+40 coins each'] },
  '4,7': { type: 'boss', ch: 1, science: 'c', name: 'The Acid Hydra', icon: 'hydra', max: 450, power: 4, tier: 'Next step',
    text: 'A three-necked First-Lab distillation flask fused with a panicky marsh salamander. All three heads argue over whether weak acids melt stone. Guards Key Piece 3.', item: 'shield', loot: ['Key piece 3 of 3', 'Periodic Table Shield (Rare)', '+40 coins each'] },
  '7,0': { type: 'worldboss', name: 'Crumbmaw the Dragon', icon: 'dragonzz', text: 'The last Ancient Calorimetric Dragon — curled atop stolen lab equipment (and one stolen Professor) in Cold Store Hills. Gold has 0 kJ/g; cake has glorious chemical energy. When it wakes, everyone resolves the Pact together.' },
  '7,1': { type: 'cage', name: 'The Professor\'s Cage', icon: 'prof', text: 'The Professor is locked in here, looking surprisingly guilty, missing his left goggle, and smelling faintly of sulphur instead of snow. The lock needs all three key pieces — win them from the Spore Lord, Granitus and the Acid Hydra.' },
  /* chapter 2: confused Misconceptions wake as the Underworld Seal trembles */
  '3,10': { type: 'boss', ch: 2, science: 'b', name: 'The Superbug', icon: 'superbug', max: 1000, power: 6, tier: 'Tough',
    text: 'A giant, shivering bacterium in the Petri Swamp — terrified of the cold and frantically trying to choose new mutations on purpose to survive, misunderstanding natural selection.', item: 'grass', brew: 'slushie', loot: ['Touch-Grass Boots (Rare)', 'Electrolyte Slushie', '+50 coins each'] },
  '16,4': { type: 'boss', ch: 2, science: 'c', name: 'The Rust Wyrm', icon: 'rustwyrm', max: 1000, power: 7, tier: 'Tough',
    text: 'A giant iron serpent in Scrap Heap Hills, flaking apart in distress and hoarding rain puddles to "heal" itself — unaware that water plus oxygen is what is oxidising its scales.', item: 'chainmail', brew: 'fizz', loot: ['Chainmail of Covalent Bonds (Rare)', 'Fizzy Courage', '+50 coins each'] },
  '17,6': { type: 'boss', ch: 2, science: 'p', name: 'The Half-Life Horror', icon: 'halflife', max: 1200, power: 8, tier: 'Very tough',
    text: 'A trembling, glowing silhouette by the Old Reactor — terrified that after two half-lives it will vanish into nothing, not realising radioactive decay is exponential.', item: 'kilt', brew: 'aura', loot: ['Kilt of Kinetic Energy (Rare)', 'Bottled Aura', '+50 coins each'] },
  '16,7': { type: 'dungeon', ch: 2, science: 'p', name: 'The Old Reactor', icon: 'reactor', subs: ['P7b', 'P7c'], rooms: ['the control room', 'the turbine hall', 'the reactor core'], text: 'A broken-down nuclear power station, cracked and humming. Three floors of radioactivity questions (wear a very sensible lead suit).' },
  '2,5': { type: 'dungeon', science: 'b', name: 'The Petri Dish Pit', icon: 'petri', subs: ['B1b', 'B2b', 'B2c', 'B5a', 'B5c'], rooms: ['the agar slopes', 'the colony caves', 'the incubator'], text: 'Three floors deep and faintly warm. Every floor is a room of questions on cells, microbes and enzymes.' },
  '12,6': { type: 'dungeon', science: 'p', name: 'Black Hole Basement', icon: 'blackhole', subs: ['P8b', 'P8c', 'P1c'], rooms: ['the orbit stairs', 'the red giant gallery', 'the event horizon'], text: 'Things go in. Some come out. Three floors of questions on gravity, orbits and stars.' },
  '5,8': { type: 'dungeon', science: 'c', name: 'Fume Cupboard of Doom', icon: 'fume', subs: ['C2e', 'C2f', 'C2g', 'C3b'], rooms: ['the reagent shelves', 'the titration tunnel', 'the back of the cupboard'], text: 'Keep the sash down. Three floors of questions on acids, salts, tests and rates.' },
  '18,7': { type: 'locked', name: 'The Ancient Gate', icon: 'gate', text: 'A stone gate humming with blue containment runes at the far edge of the Glowing Wastes. Professor Cake says he needs an intact brass conduit from the Underworld Vent Pipe to re-link it — a later chapter.' },
  '0,4': { type: 'locked', name: 'The Broken Bridge', icon: 'bridge', text: 'Half a bridge, snapped in Year 0, leading west into the sea mist. Across the gap, a stern figure in a Crammer\'s cloak — Prefect Vance — taps a glowing Red-Ink Stylus and mutters about "unapproved island tremors" before vanishing into the fog. Needs an Underworld brass conduit to repair.' },
  /* the mine (17 Nov): five floors, and your depth is kept from day to day. Clear the bottom floor once and the lift to the Underworld is yours. */
  '12,4': { type: 'dungeon', keep: true, name: 'The Abandoned Mine', icon: 'mine', subs: ['C2a', 'C2d', 'C1f', 'C3a', 'P4b', 'P4c', 'P6b'],
    rooms: ['the boarded-up entrance', 'the cart tracks', 'the flooded gallery', 'the old workings', 'the deep seam'],
    text: 'Dug in Year 800 by rogue Newtonian and Periodic League miners hunting geothermal heat — they punched into the Underworld, saw Magmaw, panicked, and boarded it up overnight. Somebody has recently pried the boards back off. Five floors deep, keeping your place day to day.' },
  /* ---------- the Underworld ---------- */
  '9,19': { type: 'lift', name: 'The Mine Lift', icon: 'lift', text: 'A rusty cage on a very long cable. It goes up to the Abandoned Mine and, more reluctantly, back down.' },
  '18,21': { type: 'boss', ch: 1, deep: true, coins: 100, science: 'p', name: 'Magmaw', icon: 'magmaw', max: 1500, power: 9, tier: 'Hardest',
    text: 'One of the three primordial Pre-Spec Ancients (Physics · Geothermal Heat), sitting by the Lava Lake at the hot end of the Ember Flats. Because the First Lab\'s northern vents are clogged, Magmaw is dangerously overheated and shouting confused thermal science.', item: 'magmacrown', brew: 'fizz', loot: ['Crown of Convection (Mythic)', '+100 coins each', 'a Fizzy Courage each'] },
  '9,23': { type: 'dungeon', science: 'b', name: 'The Bone Library', icon: 'bonelib', subs: ['B3a', 'B3b', 'B4b', 'B5b'], rooms: ['the fossil stacks', 'the family-tree room', 'the extinct wing'], text: 'Every shelf is a rock layer. Three floors of questions on reproduction, inheritance and energy in ecosystems.' },
  '11,17': { type: 'dungeon', science: 'c', name: 'The Crystal Vault', icon: 'crystalvault', subs: ['C1c', 'C1d', 'C1f', 'C1g'], rooms: ['the ionic hall', 'the covalent corridor', 'the giant lattice'], text: 'Everything in here has a very regular structure. Three floors of questions on atoms, the Periodic Table and bonding.' },
  /* the Underworld rebuild (12 Dec 2026): a second boss, three landmarks and the three sealed blast doors from the lore */
  '4,22': { type: 'boss', ch: 1, deep: true, coins: 100, science: 'c', name: 'The Crude Kraken', icon: 'kraken', max: 1300, power: 8, tier: 'Very tough',
    text: 'Something huge and oily lives in the Sunless Lake and hauls itself up onto the black sand whenever anyone walks the shore. It is coated in crude oil and very proud of being "one pure substance".', item: 'krakenoil', brew: 'aura', loot: ['Oilskin of Fractions (Mythic)', '+100 coins each', 'a Bottled Aura each'] },
  '13,18': { type: 'sight', name: 'The Crystal Arch', icon: 'crystalarch', text: 'Two pillars of giant crystals that grew towards each other for a hundred thousand years and finally met in the middle. Crystals grow from a solution as the particles pack into a regular, repeating pattern: slow cooling, big crystals.' },
  '10,24': { type: 'sight', name: 'The Great Fossil', icon: 'fossilskel', text: 'The skeleton of something enormous, set into the rock. Its bones were slowly replaced by minerals, so what you are looking at is really stone in the shape of an animal that lived long before anyone wrote anything down.' },
  '13,23': { type: 'sight', name: 'The First-Lab Vent Pipe', icon: 'ventpipe', text: 'A huge brass pipe stamped <i>FIRST LAB · GEOTHERMAL MAIN · DO NOT BLOCK</i>, rattling wildly where the Underworld Seal has freshly cracked. Lying right beside the loose brass conduit needed to mend the Broken Bridge is something unmistakable: <b>Professor Cake\'s missing left goggle</b>, smeared with fresh sulphur. He was down here right before Crumbmaw took him.' },
  '0,19': { type: 'locked', name: 'The West Blast Door', icon: 'blastdoor', text: 'A round steel door in the cave wall, painted with a faded arrow and the words <i>SEED VAULT</i>. It is sealed from the other side. It leads somewhere new — a later chapter.' },
  '14,17': { type: 'locked', name: 'The Gallery Blast Door', icon: 'blastdoor', text: 'A steel door set into the Crystal Gallery wall. Blue crystals have grown over its bolts, and a smell of copper sulphate leaks round the edges. It leads somewhere new — a later chapter.' },
  '12,25': { type: 'locked', name: 'The Deep Vault Door', icon: 'blastdoor', text: 'The biggest door down here, at the very bottom of the Old Pipeworks. A small plate reads <i>FIRST LAB · AUTHORISED PERSONNEL ONLY</i>. Through a crack you can just see a vault full of brass machinery, humming. It leads somewhere new — a much later chapter.' },
  /* 12 Dec expansion: the Geode Hollows, the Root Tangle, the Thermal Springs camp and the Deep Road, plus two more sealed doors */
  '3,27': { type: 'sight', name: 'The Giant Geode', icon: 'geode', text: 'A hollow rock the size of a house, split open to show a lining of purple crystals. Water full of dissolved minerals seeped in for thousands of years and the crystals grew slowly inwards as it evaporated.' },
  '8,28': { type: 'sight', name: 'The Root Tangle', icon: 'rootslm', text: 'The roots of Greenhouse Woods, pushing all the way down through the cave roof. No light reaches them: roots don\'t photosynthesise. They take in water and mineral ions, and the leaves far above do the rest.' },
  '16,26': { type: 'rest', name: 'The Miner\'s Rest', icon: 'camp', text: 'An old miners\' camp by the warm springs, with a kettle that still works. Safe: nothing attacks you here, and resting refills some Health (once a day, shared with the Cakelab).' },
  '18,27': { type: 'shop', name: 'The Mole-Folk Stall', icon: 'shop', text: 'Three moles in hard hats sell brews out of an upturned mine cart. Same prices as the Tuck Shop, better view of the lava.', stock: true },
  '16,29': { type: 'event', name: 'The Bubbling Spring', icon: 'puddle', text: 'A hot spring that burps up odd things from deep down. A random find once a day (shared with the Suspicious Puddle up top).' },
  '3,31': { type: 'locked', name: 'The Flooded Door', icon: 'blastdoor', text: 'A blast door at the end of the Deep Road, with cold water seeping under it. On the other side, through the porthole: shelves of soggy books. <i>FIRST LAB ARCHIVE</i>. It leads somewhere new — a later chapter.' },
  '16,31': { type: 'locked', name: 'The Great Rockfall', icon: 'rock', text: 'The Deep Road used to carry on east, towards the mainland. Then the roof came down. You can hear an echo on the other side, repeating everything you say about 0.1 seconds later. It leads somewhere new — a later chapter.' },
};
/* small monsters you can beat on your own in a night or two (respawn 2 days after they're beaten) */
const DENS = {
  '5,3': ['Fruit Fly Swarm', 'bat', '#a16207', 'b', 30, 2, 'A buzzing cloud that came for the cake and stayed for the fight.'],
  '3,1': ['Slime Mould', 'slime', '#65a30d', 'b', 38, 3, 'Not quite a fungus, not quite an animal, definitely sticky.'],
  '12,3': ['Rogue Electron', 'star', '#38bdf8', 'p', 35, 3, 'Escaped from a shell and is very negative about it.'],
  '3,6': ['Acid Frog', 'jelly', '#84cc16', 'c', 38, 3, 'pH 2 and proud. Don\'t lick it.'],
  '11,7': ['Static Sandling', 'cloud', '#eab308', 'p', 42, 3, 'Rubbed against too many sand dunes. Now it zaps.'],
  '2,9': ['Germ Gang', 'spike', '#10b981', 'b', 48, 4, 'Three bacteria in a trench coat. Divides when nervous.'],
  '17,4': ['Rust Mite', 'crab', '#c2410c', 'c', 48, 4, 'Eats iron, leaves flakes. Keep your sword dry.'],
  '16,8': ['Glow Rat', 'imp', '#bef264', 'p', 55, 4, 'Lives near the reactor. Glows faintly. Nobody pets it.'],
  /* the Underworld: tougher than anything on top */
  '3,18': ['Glowshroom Gobbler', 'plant', '#2dd4bf', 'b', 60, 5, 'Makes its own light but not its own food: there is no photosynthesis down here.'],
  '12,18': ['Lattice Lurker', 'crystal', '#67e8f9', 'c', 65, 5, 'A giant ionic lattice with a short temper. High melting point, low patience.'],
  '6,21': ['Lodestone Lurker', 'magnet', '#ef4444', 'p', 68, 5, 'Only attracts iron, steel, nickel and cobalt. Takes that personally.'],
  '10,22': ['Fossil Fidget', 'worm', '#d6d3d1', 'b', 70, 5, 'Extinct for 300 million years and still fidgeting.'],
  '17,19': ['Convection Wisp', 'flame', '#fb923c', 'p', 75, 6, 'Hot, less dense and rising. Will not stop telling you about it.'],
  /* 12 Dec rebuild: one for each new part of the Underworld */
  '7,17': ['Drip Bat', 'bat', '#94a3b8', 'p', 62, 5, 'Hangs off the stalactites. It does not see in the dark: it shrieks and listens for the echo coming back.'],
  '2,22': ['Oil-Slick Eel', 'worm', '#4c1d95', 'c', 70, 5, 'Slithers out of the Sunless Lake dripping crude oil, which is a mixture of hydrocarbons, not one substance. Sticky either way.'],
  '18,24': ['Steam Vent Imp', 'flame', '#e2e8f0', 'p', 72, 6, 'Calls itself a cloud of steam. Real steam is invisible: the white puff is tiny water droplets that have already condensed.'],
  '2,29': ['Quartz Mite', 'crystal', '#c4b5fd', 'c', 74, 6, 'Lives inside the geodes. Gets very cross if you call crystals alive: they grow by particles packing on in a regular pattern, not by eating.'],
  '10,26': ['Root Weevil', 'spike', '#a16207', 'b', 72, 6, 'Chews the roots and insists they photosynthesise. They don\'t: there is no light down here, and roots have no chloroplasts.'],
  '10,30': ['Carbon Monoxide Wisp', 'ghost', '#cbd5e1', 'c', 78, 6, 'Colourless, odourless and poisonous, made when fuels burn without enough oxygen. Miners once carried canaries to warn them.'],
};
Object.entries(DENS).forEach(([k, [name, shape, col, sci, max, power, text]]) => { PLACES[k] = { type: 'monster', name, icon: shape, col, science: sci, max, power, text }; });
const WILD = { F: 'a Grumpy Woodlouse', f: 'a Pollen Sprite', P: 'a Lost Proton', M: 'a Falling Rock', S: 'a Frostbite Imp', m: 'a Bog Bubble', d: 'a Dust Devil', b: 'a Stray Bacterium', j: 'a Loose Bolt', r: 'a Two-Headed Pigeon', T: 'a Runaway Shopping Trolley', s: 'a Crabby Crab',
  c: 'a Dripping Stalactite', g: 'a Spore Puff', x: 'a Sharp Reflection', a: 'a Spitting Ember', k: 'a Restless Trilobite',
  i: 'a Cave Cricket', h: 'a Blind Cave Crab', p: 'a Hissing Steam Leak', v: 'a Scalding Spurt', e: 'a Shower of Geode Chips', n: 'a Snagging Root' };   // (no critters in the Thermal Springs: it's a safe camp)
const HEAL = { mission: 2, card: 1, rest: 5 };   // Health per correct mission answer, per due flashcard, per night resting in the Cakelab
/* the crumb trail from the Cakelab to the dragon's lair (shows through the fog) */
const CRUMBS = ['7,3', '7,2'];

/* ===================== brews (the Tuck Shop's stock; coins come from missions, flashcards and the map) =====================
   now: used straight away (client); night: a flag on your state that tonight's fights read, then it wears off */
const BREWS = {
  slushie: { name: 'Electrolyte Slushie', px: 'slushie', ic: '', cost: 20, when: 'now', what: 'Refills your Health straight away.' },
  aura: { name: 'Bottled Aura', px: 'aura', ic: '', cost: 30, when: 'night', what: '+5 Strength in tonight\'s fights.' },
  fizz: { name: 'Fizzy Courage', px: 'fizz', ic: '', cost: 40, when: 'night', what: 'Your hits do half as much again tonight.' },
  calm: { name: 'Decaf Panic', px: 'calm', ic: '', cost: 25, when: 'night', what: 'You can\'t be knocked out tonight (you stop at 1 Health).' },
  elixir: { name: 'Gold-Leaf Elixir', px: 'elixir', ic: '', cost: 95, when: 'now', rare: true, days: [1, 3, 5], what: 'Luxury brew (Mon/Wed/Fri): refills BOTH Health & Mana to 100% right now!' },
  rocket: { name: 'Rocket-Fuel Espresso', px: 'rocket', ic: '', cost: 120, when: 'now', rare: true, days: [2, 4, 6], what: 'Rotating stock (Tue/Thu/Sat): +3 moves right now (up to 10 normal moves)!' },
  titan: { name: 'Titanium Boss Tonic', px: 'titan', ic: '', cost: 160, when: 'night', rare: true, days: [0, 5, 6], what: 'Weekend Special (Fri–Sun): +10 Strength AND 1.5× damage tonight!' }
};
function tuckStockToday(dateObj) {
  const d = dateObj || new Date(todayNow() + 'T12:00:00Z');
  const dow = dateObj ? d.getDay() : d.getUTCDay(); // 0=Sun..6=Sat
  const core = ['slushie', 'calm', 'aura', 'fizz'];
  const rotating = Object.keys(BREWS).filter(k => BREWS[k].rare && Array.isArray(BREWS[k].days) && BREWS[k].days.includes(dow));
  return [...core, ...rotating];
}
function pickBrew(rareChance = 0, rnd = Math.random) {
  const core = Object.keys(BREWS).filter(k => !BREWS[k].rare);
  const rare = Object.keys(BREWS).filter(k => BREWS[k].rare);
  const pool = (rareChance > 0 && rare.length && rnd() < rareChance) ? rare : core;
  return pool[Math.floor(rnd() * pool.length)] || 'slushie';
}
/* spells (mana) and dungeon floor coins: the numbers live here so the map and the admin showcase read the same list (17 Nov) */
const SPELL_INFO = [
  { id: 'heal', px: 'patch', ic: '', name: 'Patch Up', cost: 3, what: '+5 Health now (+1 per 5 Magic).' },
  { id: 'shield', px: 'shield', ic: '', name: 'Jam Shield', cost: 4, what: 'Take half damage tonight.' },
  { id: 'fog', px: 'fog', ic: '', name: 'Lift the Fog', cost: 5, what: 'Clears the fog 4 steps around where you are now, for good.' },
];
const FLOOR_COINS = [8, 12, 15, 18, 22];
const BREW_OLD = { 'Fizzy Courage': 'fizz', 'Bottled Aura': 'aura', 'Electrolyte Slushie': 'slushie', 'Decaf Panic': 'calm' };   // dungeon finds before 10 Nov used names

/* ===================== visual dungeon room-graph maps (all 7 Cakeland & Underworld dungeons) ===================== */
const DUNGEON_THEME = {
  '2,5':  { bg: '#052e16', wall: '#15803d', path: '#4ade80', acc: '#a3e635', shape: 'dish', endLbl: 'Incubator Vault', pts: [[84, 56], [240, 86], [396, 56]] },
  '12,6': { bg: '#0f172a', wall: '#4f46e5', path: '#818cf8', acc: '#facc15', shape: 'orbit', endLbl: 'Event Horizon', pts: [[84, 72], [240, 44], [396, 72]] },
  '5,8':  { bg: '#1e1b2e', wall: '#9333ea', path: '#c084fc', acc: '#bef264', shape: 'hex', endLbl: 'Reagent Vault', pts: [[84, 82], [240, 50], [396, 82]] },
  '16,7': { bg: '#1c1917', wall: '#b45309', path: '#f59e0b', acc: '#bef264', shape: 'rect', endLbl: 'Reactor Core', pts: [[84, 66], [240, 66], [396, 66]] },
  '12,4': { bg: '#1c1917', wall: '#78350f', path: '#d97706', acc: '#fde047', shape: 'mine', endLbl: 'Underworld Lift', pts: [[56, 44], [148, 86], [240, 44], [332, 86], [424, 54]] },
  '9,23': { bg: '#292524', wall: '#78716c', path: '#d6d3d1', acc: '#fde68a', shape: 'strata', endLbl: 'Extinct Wing', pts: [[84, 48], [240, 72], [396, 92]] },
  '11,17':{ bg: '#1e1b4b', wall: '#0284c7', path: '#38bdf8', acc: '#c4b5fd', shape: 'crystal', endLbl: 'Giant Lattice', pts: [[84, 74], [240, 44], [396, 74]] }
};
function dungeonSVG(k, curFloor = 0, opts = {}) {
  const P = PLACES[k]; if (!P || P.type !== 'dungeon') return '';
  const th = DUNGEON_THEME[k] || { bg: '#18181b', wall: '#52525b', path: '#a1a1aa', acc: '#facc15', shape: 'rect', endLbl: 'Vault', pts: [[84, 66], [240, 66], [396, 66]] };
  const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rooms = P.rooms || [], n = rooms.length, preview = !!opts.preview, unlockedEnd = !!opts.unlockedEnd;
  const W = 480, H = 136;
  let bgDec = '';
  if (th.shape === 'dish') bgDec = `<circle cx="84" cy="56" r="40" fill="none" stroke="${th.wall}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="5 4"/><circle cx="240" cy="86" r="42" fill="none" stroke="${th.wall}" stroke-opacity=".35" stroke-width="2"/><circle cx="396" cy="56" r="40" fill="none" stroke="${th.acc}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 3"/>`;
  else if (th.shape === 'orbit') bgDec = `<ellipse cx="240" cy="68" rx="205" ry="44" fill="none" stroke="${th.wall}" stroke-opacity=".38" stroke-width="1.5" stroke-dasharray="5 5"/><ellipse cx="396" cy="72" rx="34" ry="20" fill="none" stroke="${th.acc}" stroke-opacity=".5" stroke-width="1.8"/>`;
  else if (th.shape === 'mine') bgDec = `<line x1="20" y1="22" x2="460" y2="22" stroke="#44403c" stroke-width="2"/><line x1="20" y1="112" x2="460" y2="112" stroke="#7c2d12" stroke-width="2" stroke-dasharray="6 4"/>`;
  else if (th.shape === 'strata') bgDec = `<rect y="36" width="480" height="32" fill="#44403c" opacity=".32"/><rect y="68" width="480" height="34" fill="#57534e" opacity=".38"/><rect y="102" width="480" height="34" fill="#292524" opacity=".6"/>`;
  else if (th.shape === 'crystal') bgDec = `<polygon points="240,10 278,68 240,126 202,68" fill="none" stroke="${th.path}" stroke-opacity=".28" stroke-width="2"/><polygon points="396,24 432,74 396,120 360,74" fill="none" stroke="${th.acc}" stroke-opacity=".35" stroke-width="1.8"/>`;
  else bgDec = `<rect x="14" y="14" width="452" height="108" rx="6" fill="none" stroke="${th.wall}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="8 5"/>`;

  let corridors = '', nodes = '';
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = th.pts[i], [x2, y2] = th.pts[i + 1];
    const done = !preview && i < curFloor;
    corridors += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#09090b" stroke-width="12" stroke-linecap="round"/>`
      + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${done ? '#22c55e' : th.wall}" stroke-width="6" stroke-linecap="round"/>`
      + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${done ? '#bbf7d0' : th.path}" stroke-width="2" stroke-linecap="round" stroke-dasharray="${th.shape === 'mine' ? '5 4' : '3 5'}"/>`;
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = th.pts[i], isLast = i === n - 1;
    const done = !preview && i < curFloor, active = !preview && i === curFloor;
    const fill = done ? '#14532d' : active ? '#422006' : isLast ? '#312e81' : '#27272a';
    const stroke = done ? '#4ade80' : active ? '#facc15' : isLast ? th.acc : th.path;
    const r = n > 3 ? 21 : 24;
    const shortNm = (rooms[i] || `Floor ${i + 1}`).replace(/^the /i, '').replace(/^(.)/, m => m.toUpperCase());
    const badge = done ? '✓' : active ? '★' : isLast ? (k === MINE ? '⛏' : '🎁') : String(i + 1);
    const lblY = y > 76 ? y - r - 6 : y + r + 13;
    nodes += `<g>`
      + (active ? `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="#facc15" stroke-width="2.5" stroke-dasharray="5 3" opacity=".9"/>` : '')
      + (th.shape === 'crystal' || th.shape === 'hex'
        ? `<polygon points="${x},${y - r} ${x + r * 0.9},${y - r * 0.45} ${x + r * 0.9},${y + r * 0.45} ${x},${y + r} ${x - r * 0.9},${y + r * 0.45} ${x - r * 0.9},${y - r * 0.45}" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>`
        : th.shape === 'rect' || th.shape === 'mine'
          ? `<rect x="${x - r}" y="${y - r + 3}" width="${r * 2}" height="${r * 2 - 6}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>`
          : `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/>`)
      + `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="${active || done ? 18 : 16}" fill="${done ? '#86efac' : active ? '#fde047' : '#fff'}">${badge}</text>`
      + `<text x="${x}" y="${lblY}" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-weight="700" font-size="10.5" fill="#f4f4f5" paint-order="stroke" stroke="#09090b" stroke-width="3">${escH(shortNm)}</text>`
      + `</g>`;
  }
  const tag = preview ? `${n} FLOORS · ${P.keep ? 'SAVES DEPTH' : 'DAILY RUN'}` : `FLOOR ${Math.min(n, curFloor + 1)} OF ${n}${unlockedEnd ? ' · LIFT OPEN' : ''}`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;width:100%;max-width:520px;height:auto;border:2px solid #111;border-radius:4px;margin:6px auto 8px;background:${th.bg}" role="img" aria-label="Dungeon room map for ${escH(P.name)}">`
    + `<rect width="${W}" height="${H}" fill="${th.bg}"/>${bgDec}${corridors}${nodes}`
    + `<rect x="8" y="6" width="${Math.min(220, tag.length * 7 + 16)}" height="17" rx="3" fill="#09090bcc" stroke="${th.acc}" stroke-width="1"/>`
    + `<text x="16" y="18" font-family="ui-monospace,Consolas,monospace" font-weight="800" font-size="9.5" fill="${th.acc}">${escH(tag)}</text>`
    + `</svg>`;
}

/* ===================== geometry ===================== */
const key = (c, r) => c + ',' + r, unkey = k => k.split(',').map(Number);
function nb(c, r, dir) {
  const odd = r & 1;
  return [[c + 1, r], [c + odd, r + 1], [c - 1 + odd, r + 1], [c - 1, r], [c - 1 + odd, r - 1], [c + odd, r - 1]][dir];
}
const inMap = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS;
const neighbours = (c, r) => [0, 1, 2, 3, 4, 5].map(d => nb(c, r, d)).filter(([x, y]) => inMap(x, y));
const isWater = (c, r) => !inMap(c, r) || WATER.has(T_AT(c, r));
const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
const dist = (a, b) => { const p = cube(...a), q = cube(...b); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };
const hash = (c, r, s = 0) => { let h = (c * 374761393 + r * 668265263 + s * 2246822519) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const CH1 = ['2,2', '11,2', '4,7'];
const HOME = '7,4', SIGHT = 2, MOVE_BANK = 4, FIRST_MOVES = 6, DAILY_MOVES = 2;
const keysOf = w => CH1.filter(k => (w.boss || {})[k] === 0).length;
/* ===================== personal progression (12 Dec 2026) =====================
   User: "make the game not shared so different students can see different chapters and different boss and gate states".
   Every player has their own chapter and their own fallen bosses: state.beat = { _v: 1, 'c,r': dayNum it fell for them }.
   A boss's health is still shared by whoever is fighting it (so groups matter), but ONLY the players standing on its square
   when it falls get the kill. For them it stays a fallen body for good (the starter comes back after its respawn days);
   for everyone else it is back at full health the next day.
   Old saves (no beat map yet): only players who already held all three key pieces keep their bosses; everyone else
   starts Chapter 1 again (user, 12 Dec: "i do want to rollback most students to chapter 1"). The teacher can adjust
   any student in the admin console. */
const CH2 = ['3,10', '16,4', '17,6'], MAX_CHAPTER = 3;
function beatOf(st) {
  if (st && st.beat && st.beat._v) return st.beat;
  const old = (st && st.bBeat) || {}, b = { _v: 1 };
  if (CH1.every(k => old[k])) Object.keys(old).forEach(k => { const P = PLACES[k]; if (old[k] && P && P.type === 'boss' && !P.respawn) b[k] = 1; });
  return b;
}
const hasBeat = (st, k, today) => {
  if (k === '_v') return false;
  const d = beatOf(st)[k], P = PLACES[k];
  if (d == null || !P) return false;
  return !P.respawn || dayNum(today || todayNow()) < d + P.respawn;
};
const keysFor = (st, today) => CH1.filter(k => hasBeat(st, k, today)).length;
function chapterOf(st, today) {
  let ch = Math.max(1, Math.min(MAX_CHAPTER, Math.round(+((st && st.chapter) || 1)) || 1));
  if (CH1.every(k => hasBeat(st, k, today))) ch = Math.max(ch, 2);
  if (ch >= 2 && CH2.every(k => hasBeat(st, k, today))) ch = Math.max(ch, 3);
  return ch;
}
/* what one player sees: their fallen bosses at 0, every other boss at the shared fight's health (full if nobody is on it) */
function bossView(w, st, today) {
  const b = bossNow(w), out = {};
  Object.keys(BOSS_MAX).forEach(k => { out[k] = hasBeat(st, k, today) ? 0 : (b[k] > 0 ? b[k] : BOSS_MAX[k]); });
  return out;
}
const viewOf = (w, st, today) => ({ chapter: chapterOf(st, today), boss: bossView(w, st, today) });
const toArr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
const sealedIn = (w, P) => P && (['locked', 'worldboss'].includes(P.type) || (P.type === 'cage' && w.chapter < 2 && keysOf(w) < 3) || (P.ch || 1) > w.chapter);
const walkableIn = (w, c, r) => inMap(c, r) && !isWater(c, r) && !(LAND[T_AT(c, r)] || {}).sealed && !sealedIn(w, PLACES[key(c, r)]);
const visibleOf = (st, sight = SIGHT) => { const v = new Set(), rawVis = toArr(st && st.visited), seen = (rawVis.length ? rawVis : [HOME]).map(unkey), lifted = toArr(st && st.lifted).map(unkey);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (seen.some(p => dist(p, [c, r]) <= sight) || lifted.some(p => dist(p, [c, r]) <= 4)) v.add(key(c, r));
  return v; };

/* ===================== dates (server-calibrated via CBSNet; ?today= gated to localhost/sim/admin) ===================== */
const dstr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayNow = () => (window.CBSNet && typeof CBSNet.today === 'function') ? CBSNet.today() : dstr(new Date());
const dayNum = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
/* Strict whitelist sanitizer for overnight report lines so untrusted RTDB strings can never inject scripts/HTML */
function safeReportLine(s) {
  const e = String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return e
    .replace(/&lt;p class=&quot;(good|bad|lt|new)&quot;&gt;/g, '<p class="$1">')
    .replace(/&lt;p&gt;/g, '<p>')
    .replace(/&lt;\/p&gt;/g, '</p>')
    .replace(/&lt;b&gt;/g, '<b>')
    .replace(/&lt;\/b&gt;/g, '</b>')
    .replace(/&lt;i&gt;/g, '<i>')
    .replace(/&lt;\/i&gt;/g, '</i>')
    .replace(/&lt;br&gt;/g, '<br>');
}
function safeReport(rep) {
  const list = Array.isArray(rep) ? rep : (rep && typeof rep === 'object' ? Object.values(rep) : (rep ? [String(rep)] : []));
  return list.map(safeReportLine);
}
const BOSS_MAX = {}; Object.entries(PLACES).forEach(([k, P]) => { if (P.type === 'boss') BOSS_MAX[k] = P.max; });
/* 17 Nov balance pass: bosses already hurt in the live world keep the same share of damage under their new maximum */
const OLD_MAX = { '2,2': 900, '11,2': 1000, '4,7': 820, '3,10': 1000, '16,4': 950, '17,6': 1100, '18,21': 1300 };
function bossNow(w) {
  const b = Object.assign({}, BOSS_MAX, (w && w.boss) || {});
  if (w && !w.bal) Object.keys(OLD_MAX).forEach(k => { if (w.boss && w.boss[k] != null && w.boss[k] > 0) b[k] = Math.max(1, Math.min(BOSS_MAX[k], Math.round(w.boss[k] * BOSS_MAX[k] / OLD_MAX[k]))); });
  Object.keys(b).forEach(k => { if (BOSS_MAX[k] != null) b[k] = Math.min(b[k], BOSS_MAX[k]); });
  return b;
}
const newWorld = () => { const t = todayNow(); return { started: t, day: t, dayNum: dayNum(t), chapter: 1, boss: Object.assign({}, BOSS_MAX), hit: {}, log: [], bal: 1 }; };
/* bonus = extra moves given by the teacher (admin console): no cap, kept until used, spent after the normal moves */
const movesOf = st => ((st && st.moves) || 0) + ((st && st.bonus) || 0);
const newState = hp => { const t = todayNow(); return ({ at: HOME, health: hp, mana: 0, moves: FIRST_MOVES, visited: [HOME], lifted: [], shield: false, dens: {}, brews: {},
  beat: { _v: 1 }, chapter: 1, report: null, reportDay: null, pending: null, joined: t, rev: 1 }); };

/* ---------- boss stories (16 Nov): a few lines each, used in the morning report and the map panel.
   meet = the first time you fight it, taunt = when it is hit, low = when it drops under a third, fall = its defeat.
   Each boss is built on a misconception from its science; keep the science inside the Double Award spec. ---------- */
const BOSS_STORY = {
  '6,2': { meet: 'A small green goblin with a cake fork jumps out. “Crumbs only spread if someone carries them,” it squeaks. (Not so: particles spread out on their own, from where there are lots to where there are few. That\'s diffusion, and it needs no energy.)',
    taunt: ['“Mine! All the crumbs are MINE!”', '“Active transport? Far too much effort.”', 'It hides a crumb behind its back. Badly.'],
    low: 'The Crumb Goblin is out of breath and nearly out of crumbs.', fall: 'The Crumb Goblin drops its fork and scarpers north. It\'ll be back for more crumbs in a couple of days.' },
  '2,2': { meet: 'The Spore Lord looms out of the mist, clutching Key Piece 1. “Fungi are just plants that forgot to be green!” it insists nervously. (They are not: no chlorophyll, no photosynthesis, cell walls of chitin.)',
    taunt: ['“I just need more sunlight! Why aren\'t my hyphae turning green?!”', '“Don\'t take the key! The dragon said nobody else is stubborn enough to keep it safe!”', '“Spores! Maybe if I scatter enough, one will photosynthesise!”'],
    low: 'The Spore Lord’s cap droops as the truth sinks in: saprotrophic nutrition is nothing to be ashamed of.', fall: 'With a quiet sigh, the Spore Lord lets go of its broken science and settles peacefully into the moss, offering up a gleaming piece of the cage key.' },
  '11,2': { meet: 'Granitus opens two anxious amber eyes. “IF I STOP PUSHING, EVERYTHING STOPS! THAT\'S WHY I NEVER MOVE!” (Newton would gently disagree: with balanced forces, an object keeps its constant velocity.)',
    taunt: ['“BALANCED FORCES MEAN ZERO MOTION — ALWAYS!”', '“IF I ROLL DOWNHILL I\'LL NEVER UNDERSTAND WHY!”', '“HOLD ON, THE DRAGON TRUSTED ME WITH THIS KEY!”'],
    low: 'The static sparks around Granitus soften. Balanced forces vs unbalanced forces are finally starting to make sense.', fall: 'Granitus exhales a cloud of pebble-dust, nods calmly, and rolls aside — uncovering a piece of the cage key beneath its stone palm.' },
  '4,7': { meet: 'Three glass-necked heads rise from the marsh in a panic. “All acids burn straight through everything!” hisses one. “Even our own beaker?!” cries another. (No: weak acids like citric acid are in your lunch.)',
    taunt: ['“pH 1! Everything below 7 melts the world!”', '“Don\'t come closer — we might dissolve the key!”', 'Two heads argue over Universal Indicator colours while the third sobs quietly.'],
    low: 'The Acid Hydra stops spitting and watches the marsh indicator settle to calm, neutral green.', fall: 'All three heads blink in relief as the fizzing subsides into harmless salt and water, gently bobbing a piece of the cage key toward your boots.' },
  '3,10': { meet: 'The Superbug shivers in the Petri Swamp, terrified of the cold. “I HAVE to choose a warmer mutation right now or I\'ll freeze!” it pleads. (It can\'t: mutations are random; natural selection only favours traits already present.)',
    taunt: ['“Concentrate! Mutate a thicker coat! Why isn\'t willpower working?!”', '“Antibiotics taught me to try harder — didn\'t they?!”', '“If I stop forcing myself to evolve, I\'ll vanish!”'],
    low: 'The Superbug stops shivering so furiously as it realises survival was never a test it had to force.', fall: 'Understanding washes over the Superbug. It curls up peacefully in a warm puddle of agar, its panic finally quieted.' },
  '16,4': { meet: 'A giant iron serpent uncoils in distress, splashing muddy water onto its flaking scales. “Water heals everything living — why am I falling apart faster?!” (Rusting is iron reacting with BOTH water and oxygen.)',
    taunt: ['“More rain! Wash the orange dust off me!”', '“It\'s just dirt! If I soak long enough it\'ll rinse clean!”', 'A shower of iron(III) oxide flakes off as it coils deeper into a puddle.'],
    low: 'The Rust Wyrm hesitates at the edge of the puddle, finally noticing the dry iron scales aren\'t flaking.', fall: 'The Rust Wyrm slithers onto a dry sun-warmed ridge and settles calmly into stillness, its painful oxidising finally understood.' },
  '18,21': { meet: 'Magmaw\'s overheated crust cracks with white-hot steam. “HEAT RISES! WHY IS IT TRAPPED DOWN HERE?!” (Hot <i>fluids</i> rise because they are less dense; thermal energy transfers from hot to cold in every direction.)',
    taunt: ['“MY ROCK SHELL MUST BE A GREAT CONDUCTOR — WHY WON\'T IT COOL?!” (Rock is a poor conductor.)', '“THE COLD IS ATTACKING ME!” (Cold does not move; energy transfers outward.)', 'Magmaw radiates fiercely — dull black rock is an eager emitter once the vent clears.'],
    low: 'Magmaw\'s blinding white glow eases to steady volcanic orange as heat transfer clicks back into balance.', fall: 'Magmaw does not crumble — the ancient giant lets out a deep tectonic sigh, cools to a steady amber equilibrium, and settles back beside the Lava Lake to wait for the Seal to be mended.' },
  '4,22': { meet: 'Eight oily arms slap onto the black sand. “I AM CRUDE OIL,” booms the Kraken. “ONE PURE, PERFECT SUBSTANCE.” (It is not: crude oil is a mixture of hydrocarbons, separated by fractional distillation because they have different boiling points.)',
    taunt: ['“Distil me? You would need a very tall column.” (A fractionating column: hot at the bottom, cooler at the top.)', '“My smallest molecules are the stickiest!” (Backwards: the longest chains are the most viscous.)', 'It sprays ink. The ink is also crude oil. It is very committed to the bit.'],
    low: 'The Kraken is separating: the light, runny fractions are drifting up and the thick, tarry chains are sinking to the bottom.', fall: 'The Crude Kraken relaxes and separates cleanly into neat, calm fractions — refinery gases, petrol, kerosene, diesel, fuel oil and a peaceful blob of bitumen — sliding quietly back into the Sunless Lake in six separate pieces.' },
  '17,6': { meet: 'A trembling, glowing silhouette drifts out of the Old Reactor. “One half-life gone… one more and there\'ll be NOTHING left of me!” it whispers in terror. (No: radioactive decay is exponential — after two half-lives, a quarter still remains.)',
    taunt: ['“Half plus half equals zero! I\'m about to disappear!”', '“Tick… tick… why can\'t I predict which nucleus goes next?!” (Decay is random.)', '“Don\'t leave me alone in the dark!”'],
    low: 'The Horror\'s frantic flickering slows as the exponential curve — ½, ¼, ⅛, 1/16 — finally brings it comfort.', fall: 'The Half-Life Horror exhales a soft blue glow. Realising it will never abruptly hit zero, it settles peacefully back into the quiet hum of the reactor.' },
};
/* ---------- weekly events (16 Nov): one a week, the same for everyone, picked from the date ---------- */
const EVENTS = [
  { id: 'coins', px: 'coin', ic: '', name: 'Market week', text: 'Small monsters and the puddle pay double coins.' },
  { id: 'rage', px: 'rage', ic: '', name: 'Boss rage week', text: 'Bosses hit half as hard again, but they get careless: your attacks do 25% more damage.' },
  { id: 'quiet', px: 'leaf', ic: '', name: 'Quiet week', text: 'The wild critters are staying home. Nothing jumps you on open land.' },
  { id: 'rest', px: 'bed', ic: '', name: 'Cosy week', text: 'A night’s rest in the Cakelab heals twice as much.' },
  { id: 'rally', px: 'horn', ic: '', name: 'Rally week', text: 'Fighting a boss side by side gives double the rally bonus.' },
];
const eventOf = day => EVENTS[Math.floor((dayNum(day) + 3) / 7) % EVENTS.length];   // weeks run Monday to Sunday
const RALLY = 0.1;   // +10% boss damage for each ally on the square at the same step (max +40%)

/* ===================== treasure chests (17 Nov, user: "treasure chests … that spawn on the map at some periodicity …
   Everyone should see it even with fog") =====================
   world.chests = { k: { t: kind, d: dayNum it appeared, m: 1 if it is secretly a mimic } }. Each night tops the surface up
   to CHEST_TARGET (at most 2 new a night) and, half the time, the Underworld to CHEST_UNDER. A chest lasts CHEST_DAYS days.
   Everyone sees every chest, even through the fog (map page). The first player to step on one opens it: claimChest() deletes
   it in a transaction, so only one person gets it. What's inside is rolled on the map page (items live in adventurer-items.js):
   coins in the range, an item of one of the rarities (dark items first in cursed chests; one you don't own yet), maybe a brew.
   world.finds = the last few openings [{ n, t, it, day }] (written by the player who opened it); the morning report tells everyone. */
const CHESTS = {
  wood: { name: 'Wooden chest', col: '#57534e', glow: '#fbbf24', coins: [8, 15], rar: ['common', 'uncommon'], brew: 0, odds: 'Common or Uncommon item' },
  silver: { name: 'Silver chest', col: '#cbd5e1', glow: '#f1f5f9', coins: [15, 25], rar: ['uncommon', 'rare', 'rare'], brew: .3, odds: 'Uncommon or Rare item, maybe a brew' },
  gold: { name: 'Golden chest', col: '#facc15', glow: '#fde047', coins: [30, 45], rar: ['rare', 'lowkey', 'lowkey', 'unhinged'], brew: 1, odds: 'Rare, Lowkey Iconic or (very rarely) Mythic item, plus a brew' },
  cursed: { name: 'Cursed chest', col: '#7c3aed', glow: '#c084fc', coins: [20, 30], rar: ['uncommon', 'rare', 'lowkey'], dark: true, brew: .5, under: true, odds: 'one of the dark items, maybe a brew' },
};
const CHEST_TARGET = 3, CHEST_UNDER = 1, CHEST_DAYS = 5, MIMIC = 0.15;
const isUnder = k => unkey(k)[1] >= UNDER0;
/* tidy up old chests and make new ones; n = drop exactly n on the surface now (admin), kind optional. Returns the new keys. */
function spawnChests(w, states, today, rnd, n, kind) {
  w.chests = w.chests || {}; const now = dayNum(today), made = [];
  if (!n) Object.keys(w.chests).forEach(k => { if (now - (w.chests[k].d || now) >= CHEST_DAYS) delete w.chests[k]; });
  const taken = new Set([...Object.keys(w.chests), ...Object.values(states || {}).map(st => st && st.at), HOME, ...CRUMBS]);
  const spots = under => { const out = []; for (let r = under ? UNDER0 : 0; r < (under ? ROWS : SURF_ROWS); r++) for (let c = 0; c < COLS; c++) { const k = key(c, r);
    if (!PLACES[k] && !taken.has(k) && T_AT(c, r) !== 'B' && walkableIn(w, c, r) && (under || dist([c, r], unkey(HOME)) >= 2)) out.push(k); } return out; };
  const add = (under, t) => { const sp = spots(under); if (!sp.length) return; const k = sp[Math.floor(rnd() * sp.length)], r = rnd();
    t = t || (under ? (r < .6 ? 'cursed' : r < .85 ? 'silver' : 'gold') : (r < .6 ? 'wood' : r < .9 ? 'silver' : 'gold'));
    w.chests[k] = { t, d: now }; if (t === 'wood' && rnd() < MIMIC) w.chests[k].m = 1; taken.add(k); made.push(k); };
  const count = under => Object.keys(w.chests).filter(k => isUnder(k) === under).length;
  if (n) { for (let i = 0; i < n; i++) add(kind === 'cursed', kind); return made; }
  for (let i = 0; i < 2 && count(false) < CHEST_TARGET; i++) add(false);
  if (count(true) < CHEST_UNDER && rnd() < .5) add(true);
  return made;
}

/* ===================== the night (rewritten 17 Nov: moves now happen when you make them) =====================
   Walking, small monsters, critters, the puddle, resting, shops and dungeons all happen at once on the map page.
   Only boss fights wait: stepping onto a living boss makes camp (state.camp = {k, n, day}); every move spent there is one
   attack at midnight, and everyone camped at the same boss fights together, round by round (rally = the others in that round).
   resolve(world, pubs, states, today) → { world, states, rescued } (new objects). Deterministic for a given day.
   Also: refills moves, wears off tonight's brews and shield, writes each player's short morning report. */
function resolve(w0, pubs, st0, today, opts = {}) {
  const w = JSON.parse(JSON.stringify(w0)), S = JSON.parse(JSON.stringify(st0 || {}));
  let seed = 7; for (const ch of today) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const elapsed = Math.max(1, Math.min(7, dayNum(today) - dayNum(w.day || today)));
  const campDay = (opts && opts.campDay) || w0.day || today;
  const EV = eventOf(campDay).id;   // the event of the day the camps were made
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P_ = uid => pubs[uid] || {};
  const nameOf = u => esc((P_(u).name || 'Someone').split(' ')[0]);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  w.boss = bossNow(w); w.bal = 1; w.hit = w.hit || {}; w.log = toArr(w.log);
  /* personal progression: the shared fight never stays dead. Anything at 0 (an old shared kill, or the starter's old
     world-wide respawn timer) is back at full health for whoever hasn't beaten it yet. */
  Object.keys(BOSS_MAX).forEach(k => { if (!(w.boss[k] > 0)) { w.boss[k] = BOSS_MAX[k]; w.hit[k] = {}; } });
  delete w.back; w.phase = 1;
  const ids = Object.keys(S).filter(u => S[u] && S[u].at);   // a state the admin made just to hold extra moves waits until its player joins
  const lines = {}, out = {}, rewards = {}, fought = {}, privFought = {}, chBefore = {}, tNum = dayNum(today);
  const say = (u, h) => lines[u].push(h);
  /* gear (22 Nov): pub/{uid}.fx = what the player's worn items do (adventurer-items.js ADV_FX): boss, armour (own damage),
     rally (+% for everyone else in the same round), guard (−% damage for everyone else in the same round), move (+1 a night) */
  const FX_ = u => P_(u).fx || {};
  const ouch = (u, h, guard = 0) => { h = Math.round(h * (1 - Math.min(50, FX_(u).armour || 0) / 100) * (1 - Math.min(50, guard) / 100)); h = Math.max(1, h); return S[u].shield ? Math.ceil(h / 2) : h; };
  /* science affinity: Biology (Health) and Chemistry (Magic) specialists hit matching-science bosses just as hard as Strength */
  const strOf = (u, sci) => {
    const p = P_(u), l = p.lvl || 1, str = p.str || 10;
    const eff = sci === 'b' ? Math.max(str, (p.hp || 15) - 7 - l) : sci === 'c' ? Math.max(str, 8 + l + (p.mag || 0)) : str;
    return (eff + (S[u].titan ? 10 : S[u].aura ? 5 : 0)) * (S[u].titan || S[u].fizz ? 1.5 : 1);
  };
  const hurt = (u, h) => { const curH = (S[u].health != null && isFinite(S[u].health)) ? S[u].health : (P_(u).hp || 15); S[u].health = Math.max(S[u].calm ? 1 : 0, curH - h); };
  const give = (u, coins, item) => { const r = rewards[u] = rewards[u] || { coins: 0, items: [] }; r.coins += coins || 0; if (item) r.items.push(item); };
  ids.forEach(u => { lines[u] = []; S[u].dens = S[u].dens || {}; S[u].brews = S[u].brews || {};
    const defHp = P_(u).hp || 15; S[u].health = (S[u].health != null && isFinite(S[u].health)) ? S[u].health : defHp;
    S[u].beat = Object.assign({}, beatOf(S[u])); S[u].chapter = chapterOf(S[u], today); chBefore[u] = S[u].chapter; });
  /* the camps: by boss, each player with the number of attacks they queued (only bosses still alive in THEIR world) */
  const camps = {};
  ids.forEach(u => { const c = S[u].camp, P = c && PLACES[c.k];
    if (c && (c.day === w0.day || c.day === campDay) && S[u].at === c.k && P && P.type === 'boss' && (P.ch || 1) <= S[u].chapter && !hasBeat(S[u], c.k, today) && c.n > 0) { const ck = P_(u).admin ? c.k + '|admin|' + u : c.k; (camps[ck] = camps[ck] || []).push([u, c.n]); } });
  Object.entries(camps).forEach(([ck, team]) => {
    /* an admin testing fights a private copy of the boss (fresh each night) that never touches the students' shared fight */
    const k = ck.split('|')[0], priv = ck !== k, B = priv ? { [k]: BOSS_MAX[k] } : w.boss;
    const P = PLACES[k], ST = BOSS_STORY[k] || {}, hk = priv ? {} : (w.hit[k] = w.hit[k] || {}), start = B[k];
    const rounds = Math.max(...team.map(([, n]) => n)), dealt = {};
    team.forEach(([u]) => { if (!(S[u].bFought || {})[k] && ST.meet) say(u, `<p class="new">${ST.meet}</p>`); hk[u] = true; S[u].bFought = Object.assign({}, S[u].bFought, { [k]: true }); dealt[u] = 0; if (priv) privFought[u] = P.name; else fought[u] = P.name; });
    for (let i = 0; i < rounds && B[k] > 0; i++) {
      const now = team.filter(([u, n]) => n > i && !out[u]).map(([u]) => u); if (!now.length) break;
      const bonus = Math.min(4, now.length - 1) * RALLY * (EV === 'rally' ? 2 : 1), mult = (1 + bonus) * (EV === 'rage' ? 1.25 : 1);
      const others = (u, f) => now.filter(x => x !== u).reduce((a, x) => a + (FX_(x)[f] || 0), 0);   // what the others in this round give you
      now.forEach(u => { const d = Math.round(strOf(u, P.science) * (0.6 + rnd() * 0.8) * mult * (1 + (Math.min(60, FX_(u).boss || 0) + Math.min(60, others(u, 'rally'))) / 100)); dealt[u] += d; B[k] = Math.max(0, B[k] - d); });
      if (B[k] > 0) now.forEach(u => { const h = ouch(u, Math.round(P.power * (0.5 + rnd()) * (EV === 'rage' ? 1.5 : 1)), others(u, 'guard')); hurt(u, h); dealt['hit_' + u] = (dealt['hit_' + u] || 0) + h;
        if (S[u].health === 0) { out[u] = true; S[u].at = HOME; S[u].health = Math.max(1, Math.round((P_(u).hp || 15) / 4)); } });
    }
    const total = start - B[k], ST2 = BOSS_STORY[k] || {};
    team.forEach(([u, n]) => {
      const mates = team.filter(([x]) => x !== u).map(([x]) => nameOf(x));
      say(u, `<p class="good">At midnight ${mates.length ? `you and ${list(mates)} attack ${P.name} together` : `you attack ${P.name}`}: ${total} damage in all${mates.length ? ` (you did ${dealt[u]})` : ''}.${mates.length ? ` Rally bonus for fighting side by side.` : ''}</p>`);
      if (dealt['hit_' + u]) say(u, `<p class="bad">${P.name} hits back: −${dealt['hit_' + u]} Health.</p>`);
      if (out[u]) say(u, `<p class="bad">You are knocked out and wake up in the Cakelab on ${S[u].health} Health. Missions (+${HEAL.mission} per right answer) and flashcards (+${HEAL.card} per card) heal you.</p>`);
      else if (B[k] > 0) say(u, B[k] <= P.max / 3 && start > P.max / 3 && ST2.low ? `<p class="new">${ST2.low}</p>` : ST2.taunt ? `<p>${P.name}: <i>${ST2.taunt[Math.floor(rnd() * ST2.taunt.length)]}</i></p>` : '');
    });
    if (B[k] === 0) {
      /* only the players still standing on the square when it falls get the kill (knocked-out players were sent home) */
      const coins = P.coins || ((P.ch || 1) > 1 ? 50 : 40), there = team.map(([u]) => u).filter(u => !out[u]), missed = team.map(([u]) => u).filter(u => out[u]);
      there.forEach(u => { S[u].beat[k] = tNum; S[u].bBeat = Object.assign({}, S[u].bBeat, { [k]: true }); give(u, coins, P.item); if (P.brew) { S[u].brews[P.brew] = Math.min(99, (S[u].brews[P.brew] || 0) + 1); }
        if (ST2.fall) say(u, `<p class="new">${ST2.fall}</p>`);
        say(u, `<p class="lt">★ ${P.name} is defeated! You were standing there when it fell, so it's yours: ${P.loot.join(', ')}.${P.respawn ? ` It will be back in your world in ${P.respawn} days.` : ' In your world it stays down for good.'}</p>`);
        if (CH1.includes(k)) say(u, `<p class="new">You now have <b>${keysFor(S[u], today)}/3</b> key pieces.</p>`); });
      missed.forEach(u => say(u, `<p class="bad">${P.name} fell after you were knocked out. Only the players still standing there get the kill, so in your world it is back at full health tomorrow.</p>`));
      if (!priv) { w.boss[k] = BOSS_MAX[k]; w.hit[k] = {}; }   // back at full health for everyone who didn't get the kill
      if (!priv) {
        w.log.push(`${P.name} fell for ${there.length} player${there.length === 1 ? '' : 's'}.`);
      }
    }
  });
  /* treasure chests: who found what yesterday, then tonight's new ones */
  const rawFinds = toArr(w0.finds);
  const finds = rawFinds.filter(f => f && (f.day === w0.day || f.day === campDay));
  const newChests = spawnChests(w, S, today, rnd);
  /* chapters move on per player: the cage opens for YOU the night you hold all three key pieces */
  let rescued = false;
  const freed = {}, ch3 = {};
  ids.forEach(u => { const now = chapterOf(S[u], today); S[u].chapter = now;
    if (now >= 2 && chBefore[u] < 2) { freed[u] = rescued = true; if (!P_(u).admin) w.log.push(`${(P_(u).name || 'Someone').split(' ')[0]} freed the Professor: Chapter 2 begins for them.`); }
    if (now >= 3 && chBefore[u] < 3) ch3[u] = true; });
  ids.forEach(u => {
    const st = S[u];
    if (freed[u]) lines[u].unshift('<p class="lt">With all three key pieces, the cage opens. <b>The Professor is free!</b> Chapter 2 begins for you.</p>');
    if (ch3[u]) lines[u].unshift('<p class="lt">The Superbug, the Rust Wyrm and the Half-Life Horror have all fallen in your world. <b>Chapter 3 begins:</b> the Professor unrolls his ancestor\'s blueprints for the Broken Bridge and the Ancient Gate.</p>');
    if (st.shield) lines[u].push('<p class="lt">Your Jam Shield has worn off.</p>');
    if (st.titan) { lines[u].push(`<p class="lt">Your ${BREWS.titan.name} has worn off.</p>`); st.titan = false; st.aura = false; st.fizz = false; }
    else ['aura', 'fizz'].forEach(b => { if (st[b]) lines[u].push(`<p class="lt">Your ${BREWS[b].name} has worn off.</p>`); st[b] = false; });
    if (st.calm) lines[u].push(`<p class="lt">Your ${BREWS.calm.name} has worn off.</p>`);
    st.calm = false;
    st.shield = false; st.camp = null;
    Object.keys(st.brews).forEach(n => { if (BREW_OLD[n]) { st.brews[BREW_OLD[n]] = Math.min(99, (st.brews[BREW_OLD[n]] || 0) + st.brews[n]); delete st.brews[n]; } else if (st.brews[n] > 99) { st.brews[n] = 99; } });
    /* new moves & passive overnight mana regen (+1 + floor(mag/10) a night). Someone who joined today keeps their 6 first-day moves. */
    const before = st.moves || 0, curM = st.mana || 0;
    const xm = Math.min(1, FX_(u).move || 0);   // gear: +1 move a night (and room to bank it)
    let manaUp = 0;
    if (st.joined !== today) {
      st.moves = Math.max(before, Math.min(MOVE_BANK + xm, before + (DAILY_MOVES + xm) * elapsed));
      const mag = P_(u).mag || 0, maxM = 10 + mag;
      if (curM < maxM) { st.mana = Math.min(maxM, curM + (1 + Math.floor(mag / 10)) * elapsed); manaUp = st.mana - curM; }
    }
    if (rewards[u]) {
      const p = st.pending || { coins: 0, items: [] };
      const curItems = Array.isArray(p.items) ? p.items : Object.values(p.items || {});
      p.coins = (p.coins || 0) + rewards[u].coins;
      p.items = [...curItems, ...rewards[u].items];
      st.pending = p;
    }
    const others = ids.filter(x => x !== u && fought[x] && fought[x] !== fought[u]).map(x => `<b>${nameOf(x)}</b> fought ${fought[x]}${out[x] ? ' and was knocked out' : ''}`);
    if (others.length) lines[u].push(`<p>Elsewhere last night: ${others.join('; ')}.</p>`);
    if (finds.length) lines[u].push(`<p>Treasure found yesterday: ${finds.map(f => `<b>${esc(f.n)}</b> opened ${f.t === 'gold' ? 'a golden' : f.t === 'silver' ? 'a silver' : f.t === 'cursed' ? 'a cursed' : 'a wooden'} chest${f.it ? ` (${esc(f.it)})` : ''}`).join('; ')}.</p>`);
    if (newChests.length) lines[u].push(`<p class="new">${newChests.length === 1 ? 'A new treasure chest has' : newChests.length + ' new treasure chests have'} appeared in the night${newChests.some(isUnder) ? ' (one of them in the Underworld)' : ''}. You can see chests glinting even through the fog. First to reach one gets what's inside.</p>`);
    const ev1 = eventOf(today); if (ev1.id !== EV || dayNum(today) % 7 === 4) lines[u].push(`<p class="lt">This week is <b>${ev1.name}</b>: ${ev1.text}</p>`);
    lines[u].push(`<p>A new day: you have <b>${movesOf(st)}</b> move${movesOf(st) === 1 ? '' : 's'}${manaUp > 0 && (P_(u).lvl || 1) >= 2 ? ` · +${manaUp} mana` : ''}.</p>`);
    st.report = lines[u]; st.reportDay = today; st.big = !!(fought[u] || privFought[u] || freed[u] || ch3[u] || lines[u].some(l => /defeated!/.test(l)));   // big = worth a pop-up
    st.rev = (st.rev || 0) + 1;
  });
  if (w.log.length > 60) w.log = w.log.slice(-60);
  w.day = today; w.dayNum = dayNum(today); delete w.lock;
  w.lastNight = { day: today, players: ids.length, moved: Object.keys(fought).length };
  return { world: w, states: S, rescued };
}

/* ===================== the roaming arm-wrestler (12 Dec 2026) =====================
   User: "a roaming character you can challenge to a one-day fight on cakeland. Like an arm wrestle ... funny science related ...
   They wander around and you can interact and they should be tough, even scale with you somewhat. Give some brews or something random."
   Flex Lactic wanders the surface by himself. Everyone sees him on the same square: it is worked out from the date and the time
   (one step every 90 minutes from 7am), so nothing needs saving. He never stands on a place, a bridge, the water or the crumb trail.
   The match itself happens on the map page (adventurer-map.html, wrestle()): once a day per player, right there and then. */
const ROAMER = {
  name: 'Flex Lactic', icon: 'flexer', step: 90, science: 'b',
  text: 'A walking bicep in a sweatband who roams Breadventure Land challenging anyone to an arm wrestle. He is very proud of "the burn". (It is lactic acid from anaerobic respiration: when your muscles can\'t get oxygen fast enough they respire without it, which releases much less energy.)',
  taunts: ['"FEEL THE BURN! That\'s lactic acid, that is!"', '"My muscles are respiring ANAEROBICALLY. No oxygen needed. Very efficient." (It isn\'t: anaerobic respiration releases far less energy than aerobic.)', '"Do you even glucose, bro?"', '"Hold on, just breathing heavily to pay off my oxygen debt."', '"I trained ALL my muscles. Even the cardiac one. Especially the cardiac one."', '"Arm day is every day. My biceps contract, my triceps relax. TEAMWORK."'],
  win: 'Flex Lactic slumps over the table, panting. "Oxygen debt... too big... need to breathe deeply until all this lactic acid is broken down." He hands over a prize with a trembling, very large hand.',
  lose: 'Flex Lactic slams your hand down and flexes at nobody in particular. "Come back when you\'ve done more cardio. And revision. Mostly revision." He gives you a sweaty high-five for trying.'
};
function roamerAt(day, mins) {
  day = day || todayNow();
  if (mins == null) { const d = new Date(); mins = d.getHours() * 60 + d.getMinutes(); }
  let seed = ((Math.imul(dayNum(String(day)) + 7, 2654435761) >>> 0) % 2147483646) + 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  rnd(); rnd(); rnd();   // warm up so neighbouring dates start far apart
  const ok = (c, r) => inMap(c, r) && r < SURF_ROWS && !isWater(c, r) && T_AT(c, r) !== 'B' && !PLACES[key(c, r)] && !CRUMBS.includes(key(c, r)) && key(c, r) !== HOME;
  const spots = []; for (let r = 0; r < SURF_ROWS; r++) for (let c = 0; c < COLS; c++) if (ok(c, r)) spots.push([c, r]);
  let [c, r] = spots[Math.floor(rnd() * spots.length)];
  const steps = Math.max(0, Math.floor((mins - 7 * 60) / ROAMER.step));
  for (let i = 0; i < steps; i++) { const next = neighbours(c, r).filter(([x, y]) => ok(x, y)); if (next.length) [c, r] = next[Math.floor(rnd() * next.length)]; }
  return key(c, r);
}

/* ===================== reading and writing the shared world ===================== */
let db = null, uid = null, world = null, pubs = {}, states = {}, myRev = null;
const within = (p, ms = 12000) => (window.CBSNet && CBSNet.within) ? CBSNet.within(p, ms) : new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('timeout')), ms);
  Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); });
});
function stepErr(step, e) {
  const err = new Error(`${step}: ${(e && e.message) || e || 'failed'}`);
  err.step = step; err.cause = e;
  return err;
}
/* All RTDB reads, writes and transactions route through CBSNet (js/firebase-config.js) so school Wi-Fi
   that blocks WebSockets or *.firebasedatabase.app still works via the same-origin /_fb/rtdb HTTPS proxy. */
async function rtGet(path, ms = 15000) {
  if (window.CBSNet) return CBSNet.rtGet(path, ms);
  if (typeof QE !== 'undefined' && QE.rtGet) return QE.rtGet(path, ms);
  return within(db.ref(path).once('value').then(x => x.val()), ms);
}
async function rtSet(path, val, ms = 12000) {
  if (window.CBSNet) return CBSNet.rtSet(path, val, ms);
  return within(db.ref(path).set(val), ms);
}
async function rtUpdate(path, fields, ms = 12000) {
  if (window.CBSNet) return CBSNet.rtUpdate(path, fields, ms);
  return within(db.ref(path).update(fields), ms);
}
async function rtTx(path, fn, ms = 12000) {
  if (window.CBSNet) return CBSNet.rtTx(path, fn, ms);
  const r = await within(db.ref(path).transaction(fn), ms);
  return { committed: !!(r && r.committed), value: r && r.snapshot ? r.snapshot.val() : null };
}
function init(rtdb, user) { db = rtdb; const nextUid = user ? user.uid : null; if (nextUid !== uid) myRev = null; uid = nextUid; }
async function load() {
  const v = (await rtGet('bland', 15000).catch(e => { throw stepErr('Load shared world (bland)', e); })) || {};
  world = v.world ? Object.assign(newWorld(), v.world) : null; pubs = v.pub || {}; states = v.state || {};
  if (uid && states[uid] && states[uid].at) myRev = states[uid].rev || 0;
  return { world, pubs, states };
}
/* first player ever creates the world; a new player gets a state in the Cakelab */
async function join(profile) {
  if (!world) {
    const r = await rtTx('bland/world', cur => cur || newWorld(), 12000).catch(e => { throw stepErr('Create shared world (bland/world)', e); });
    world = Object.assign(newWorld(), r.value || {});
  }
  if (!states[uid] || !states[uid].at) {
    const r = await rtTx('bland/state/' + uid, cur => {
      if (cur && cur.at) return cur;
      return Object.assign(newState(profile.hp), cur || {}, { rev: ((cur && cur.rev) || 0) + 1 });
    }, 12000).catch(e => { throw stepErr('Create player state (bland/state)', e); });   // (may already hold extra moves from the teacher)
    const st = r.value || Object.assign(newState(profile.hp), states[uid] || {});
    states[uid] = st;
    myRev = st.rev || 1;
  } else {
    myRev = states[uid].rev || 0;
  }
  await publish(profile).catch(e => { throw stepErr('Publish adventurer profile (bland/pub)', e); });
}
async function publish(profile, plan) {
  const cur = pubs[uid] || {};
  const p = Object.assign({}, cur, profile, { t: Date.now() });
  if (plan !== undefined) p.plan = { day: world.day, steps: plan };
  await rtSet('bland/pub/' + uid, p, 12000);
  pubs[uid] = p;
}
const savePlan = steps => publish({}, steps);
/* teamwork (16 Nov): give a brew to, or patch up, another player (their state is writable by any signed-in player) */
async function aid(to, what, from) {
  if (what.brew) {
    const r = await rtTx(`bland/state/${to}/brews/${what.brew}`, n => (n || 0) >= 99 ? undefined : (n || 0) + 1, 10000).catch(e => { throw stepErr('Send brew (bland/state)', e); });
    if (!r.committed) throw new Error('That adventurer cannot carry any more of that brew (max 99).');
  }
  if (what.heal) await rtTx(`bland/state/${to}/health`, h => Math.max(h || 0, Math.min((pubs[to] || {}).hp || 15, (h || 0) + what.heal)), 10000).catch(e => { throw stepErr('Patch up player (bland/state)', e); });
  await rtTx(`bland/state/${to}/inbox`, a => toArr(a).concat(what.brew ? `${from} gave you ${BREWS[what.brew].name}.` : `${from} patched you up: +${what.heal} Health.`).slice(-5), 10000).catch(() => {});
  if (states[to]) { if (what.brew) { states[to].brews = states[to].brews || {}; states[to].brews[what.brew] = Math.min(99, (states[to].brews[what.brew] || 0) + 1); } }
}
/* treasure: the first to step on a chest gets it. Returns the chest if you got it, null if someone else already had. */
async function claimChest(k) {
  let took = null;
  const r = await rtTx('bland/world/chests/' + k, cur => { took = cur; return cur ? null : undefined; }, 10000).catch(e => { throw stepErr('Claim treasure chest (bland/world/chests)', e); });
  if (r.committed && took && world && world.chests) delete world.chests[k];
  return r.committed && took ? took : null;
}
const logFind = f => rtTx('bland/world/finds', a => toArr(a).concat(f).slice(-10), 10000);
/* admin: drop chests on the surface now (or one cursed chest in the Underworld) */
async function dropChests(n, kind) {
  await load(); if (!world) return [];
  const tNow = todayNow();
  const w = { chests: Object.assign({}, world.chests || {}), chapter: world.chapter, boss: world.boss };
  const made = spawnChests(w, states, tNow, Math.random, n, kind), upd = {};
  made.forEach(k => { upd['world/chests/' + k] = w.chests[k]; }); if (made.length) await rtUpdate('bland', upd, 12000);
  world.chests = w.chests; return made;
}
/* Atomic claim-and-clear of overnight boss rewards so multiple tabs/devices can never double-collect.
   Callers always flush Firestore rewards BEFORE calling takePending(), so pending is never lost on network failure. */
async function takePending(forUid) {
  const u = forUid || uid;
  if (!u) return null;
  let took = null;
  const r = await rtTx(`bland/state/${u}/pending`, cur => { took = cur; return cur ? null : undefined; }, 10000).catch(e => { throw stepErr('Claim overnight rewards (bland/state/pending)', e); });
  if (r.committed && took) { if (states[u]) states[u].pending = null; return took; }
  return null;
}
/* Shared race-safe boss reward claimer + boss-drop self-heal: works from World Map, My Adventurer (Home) & Wardrobe! */
async function claimPendingRewards({ user, state, onToast, onLog } = {}) {
  const u = (user && user.uid) || uid || (typeof QE !== 'undefined' && QE.user && QE.user.uid);
  if (!u || typeof QE === 'undefined') return { claimed: false, coins: 0, items: [], recovered: [] };
  const st = state || (states && states[u]) || await rtGet('bland/state/' + u, 10000).catch(() => null);
  if (!st) return { claimed: false, coins: 0, items: [], recovered: [] };
  const prevBusy = QE.busy;
  QE.busy = true;
  let claimed = false, totalCoins = 0;
  const got = [], recovered = [];
  try {
    if (st.pending) {
      const p = st.pending;
      const rawItems = Array.isArray(p.items) ? p.items : Object.values(p.items || {});
      const claimId = `${st.reportDay || todayNow()}:${p.coins || 0}:${rawItems.join(',')}`;
      if (QE.reloadRemote) await QE.reloadRemote().catch(() => {});
      const items = rawItems.filter(id => typeof ADV_ITEMS === 'undefined' || ADV_ITEMS.some(i => i.id === id));
      totalCoins = p.coins || 0;
      if (QE.game.lastPendingClaim !== claimId) {
        QE.game.coins = (QE.game.coins || 0) + totalCoins;
        QE.game.bag = QE.game.bag || [];
        items.forEach(id => {
          if (!QE.game.bag.includes(id)) {
            QE.game.bag.push(id); QE.game.lastLoot = id;
            const it = typeof ADV_ITEMS !== 'undefined' && ADV_ITEMS.find(i => i.id === id);
            got.push(it ? it.name : id);
          } else { QE.game.coins += 20; totalCoins += 20; }
        });
        QE.game.lastPendingClaim = claimId;
        QE.game.updatedAt = Date.now();
        await QE.save(true);
        if (QE.online && QE.status !== 'saved') return { claimed: false, coins: 0, items: [], recovered: [] };
      }
      const taken = await takePending(u);
      if (taken) {
        claimed = true;
        if (st) st.pending = null;
        if (onToast) onToast(`🎁 Boss loot collected: +${totalCoins} coins${got.length ? ' · ' + got.join(', ') : ''}`);
        if (onLog) onLog(`Collected rewards from the night: +${totalCoins} coins${got.length ? ', ' + got.join(', ') : ''}`);
      }
    }
    if (typeof ADV_ITEMS !== 'undefined') {
      const missing = [];
      Object.entries(PLACES).forEach(([k, P]) => {
        if (P.type !== 'boss' || !P.item || P.respawn) return;
        if (hasBeat(st, k) && !(QE.game.bag || []).includes(P.item) && ADV_ITEMS.some(i => i.id === P.item)) {
          missing.push(P.item);
        }
      });
      if (missing.length) {
        if (QE.reloadRemote) await QE.reloadRemote().catch(() => {});
        QE.game.bag = QE.game.bag || [];
        missing.forEach(id => {
          if (!QE.game.bag.includes(id)) {
            QE.game.bag.push(id); QE.game.lastLoot = id;
            const it = ADV_ITEMS.find(i => i.id === id);
            recovered.push(it ? it.name : id);
          }
        });
        if (recovered.length) {
          QE.game.updatedAt = Date.now();
          await QE.save(true);
          if (QE.online && QE.status !== 'saved') return { claimed, coins: totalCoins, items: got, recovered: [] };
          if (onToast) onToast(`🎁 Recovered boss loot: <b>${recovered.join(', ')}</b> (check your Wardrobe!)`);
          if (onLog) onLog(`Recovered missing boss loot: ${recovered.join(', ')}`);
        }
      }
    }
    return { claimed, coins: totalCoins, items: got, recovered };
  } finally {
    QE.busy = prevBusy;
  }
}
/* Atomic application of revision Health/mana/+1 move into RTDB so two tabs/devices never credit the daily move twice */
async function applyRevision({ hp = 0, mana = 0, move = 0, day, cap = 5, maxHp = 15, maxMana = 10 } = {}) {
  let applied = false;
  const r = await rtTx('bland/state/' + uid, cur => {
    if (!cur || !cur.at) return undefined;
    applied = true;
    const next = Object.assign({}, cur);
    const curMoves = next.moves || 0;
    if (move > 0 && day && next.revDay !== day) {
      next.moves = Math.max(curMoves, Math.min(cap, curMoves + move));
      next.revDay = day;
    }
    if (hp > 0) next.health = Math.min(maxHp, (next.health ?? maxHp) + hp);
    if (mana > 0) next.mana = Math.min(maxMana, (next.mana || 0) + mana);
    next.rev = (next.rev || 0) + 1;
    return next;
  }, 12000).catch(e => { throw stepErr('Apply revision bonus (bland/state)', e); });
  if (r.committed && applied && r.value) {
    states[uid] = r.value;
    myRev = r.value.rev || 0;
  }
  return r.committed && applied ? r.value : null;
}
/* Optimistic-concurrency (rev) state save: serialised per-tab so back-to-back calls (e.g. hazard HP + move spend)
   never collide on the same myRev, while still rejecting stale tabs/devices and preserving teammate aid() & teacher bonus. */
let saveMineQueue = Promise.resolve();
function saveMine(fields, opts = {}) {
  if (opts.raw) {
    return rtUpdate('bland/state/' + uid, fields, 12000)
      .then(() => { if (states[uid]) Object.assign(states[uid], fields); return states[uid]; })
      .catch(e => { throw stepErr('Save map state (bland/state)', e); });
  }
  const run = async () => {
    let conflict = false, insufficient = false, missing = false;
    const r = await rtTx('bland/state/' + uid, cur => {
      conflict = false; insufficient = false; missing = false;
      if (!cur || !cur.at) { missing = true; return undefined; }
      const curRev = cur.rev || 0;
      if (myRev !== null && curRev !== myRev) { conflict = true; return undefined; }
      const next = Object.assign({}, cur);
      Object.entries(fields || {}).forEach(([k, v]) => {
        if (k === 'bonus' && typeof opts.bonusSpent === 'number') return;
        if (k === 'brews' && opts.brewDelta) return;
        if (k === 'health' && typeof opts.healthDelta === 'number') return;
        if (v === null || v === undefined) delete next[k];
        else next[k] = v;
      });
      if (typeof opts.bonusSpent === 'number') {
        const nb = Math.max(0, (cur.bonus || 0) - opts.bonusSpent);
        if (nb > 0) next.bonus = nb; else delete next.bonus;
      }
      if (typeof opts.healthDelta === 'number') {
        const baseH = cur.health != null ? cur.health : (fields.health != null ? fields.health : 15);
        const minH = opts.healthFloor != null ? opts.healthFloor : 0;
        const maxH = opts.healthCap != null ? opts.healthCap : 999;
        next.health = opts.healthSet != null ? opts.healthSet : Math.max(minH, Math.min(maxH, baseH + opts.healthDelta));
      }
      if (opts.brewDelta) {
        const nb = Object.assign({}, cur.brews || {});
        for (const [b, d] of Object.entries(opts.brewDelta)) {
          const after = (nb[b] || 0) + d;
          if (d < 0 && after < 0) { insufficient = true; return undefined; }
          if (after > 0) nb[b] = Math.min(99, after); else delete nb[b];
        }
        if (Object.keys(nb).length) next.brews = nb; else delete next.brews;
      }
      next.rev = curRev + 1;
      return next;
    }, 12000).catch(e => { throw stepErr('Save map state (bland/state)', e); });
    if (conflict) {
      const err = new Error('Your adventurer moved in another window or device.');
      err.stale = true;
      throw err;
    }
    if (insufficient) {
      const err = new Error('Brew count changed in another window.');
      err.stale = true;
      throw err;
    }
    if (missing || !r.committed || !r.value) {
      const err = new Error('Player state changed remotely.');
      err.stale = true;
      throw err;
    }
    states[uid] = r.value;
    myRev = r.value.rev || 0;
    return r.value;
  };
  const p = saveMineQueue.then(run, run);
  saveMineQueue = p.catch(() => {});
  return p;
}
function isAdminOrLocal() {
  if (window.CBSNet && typeof CBSNet.allowDateOverride === 'function') return CBSNet.allowDateOverride();
  return false;
}
/* the night: run if the world's day is before today. A transaction on the lock stops two visitors running it at once. */
async function runNightIfDue(force) {
  if (force && !isAdminOrLocal()) force = false;
  if (!world) return null;
  /* local/staging previews and live share one database: previews never run the night on their own, so live students' nights
     always run on the live code (12 Dec 2026, personal progression; extended to localhost 17 Dec 2026). An admin can still force a night on purpose. */
  if (!force && typeof location !== 'undefined' && /^staging--|^deploy-preview-|^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '')) return null;
  /* Ensure server clock is calibrated before allowing a client browser to advance the shared world's day */
  if (!force && !isAdminOrLocal() && window.CBSNet && CBSNet.USE_PROXY && !CBSNet.clockCalibrated && typeof fetch === 'function') {
    try { await within(fetch('/favicon.png', { method: 'HEAD', cache: 'no-store' }), 3500); } catch (e) {}
  }
  const tNow = todayNow();
  if (!force && world.day >= tNow) return null;
  const tNum = dayNum(tNow);
  const nowRef = () => (window.CBSNet && CBSNet.now ? CBSNet.now() : Date.now());
  /* RTDB rules require dayNum * 86400000 <= now + 5400000 (+90 min UTC): wait cleanly if a UTC+2 browser crosses local midnight early */
  if (!force && !isAdminOrLocal() && tNum * 86400000 > nowRef() + 5100000) return null;
  const lock = await rtTx('bland/world/lock', cur => (cur && cur.day === tNow && nowRef() - cur.at < 120000) ? undefined : { day: tNow, dayNum: tNum, by: uid, at: { '.sv': 'timestamp' } }, 12000).catch(e => { throw stepErr('Night lock (bland/world/lock)', e); });
  if (!lock.committed) return null;
  await load();
  const tNow2 = todayNow();
  if (!force && world.day >= tNow2) return null;
  const campDay = world.day;
  if (force && world.day >= tNow2) world.day = dstr(new Date(+tNow2.slice(0, 4), +tNow2.slice(5, 7) - 1, +tNow2.slice(8, 10) - 1));   // admin: replay tonight without losing today's camps/finds
  const res = resolve(world, pubs, states, tNow2, { campDay });
  const upd = {}, c0 = world.chests || {}, c1 = res.world.chests || {};
  Object.keys(res.world).forEach(f => { if (f !== 'chests' && f !== 'finds') upd['world/' + f] = res.world[f]; });
  Object.keys(world).forEach(f => { if (!(f in res.world)) upd['world/' + f] = null; });   // e.g. the lock
  Object.keys(c0).forEach(k => { if (!c1[k]) upd['world/chests/' + k] = null; });
  Object.keys(c1).forEach(k => { if (!c0[k]) upd['world/chests/' + k] = c1[k]; });
  const NIGHT_FIELDS = ['at', 'health', 'mana', 'moves', 'bonus', 'camp', 'report', 'reportDay', 'big', 'pending', 'shield', 'aura', 'fizz', 'calm', 'titan', 'brews', 'bFought', 'bBeat', 'beat', 'chapter', 'rev'];
  Object.entries(res.states).forEach(([u, st]) => { if (!st || !st.at) return; NIGHT_FIELDS.forEach(f => { upd[`state/${u}/${f}`] = f === 'bonus' ? (st[f] || null) : (st[f] === undefined ? null : st[f]); }); });
  await rtUpdate('bland', upd, 15000).catch(e => { throw stepErr('Save overnight update (bland)', e); });
  world = res.world; states = res.states;
  if (uid && states[uid] && states[uid].at) myRev = states[uid].rev || 0;
  return res;
}
const me = () => states[uid];
/* admin: pick up another player and drop them on any valid non-water, non-sealed square, leaving a funny whisked-away popup! */
async function whiskPlayer(targetUid, toKey, meta = {}) {
  if (!targetUid || !toKey) throw new Error('Missing target player or destination.');
  const [c, r] = unkey(toKey), P = PLACES[toKey];
  if (!inMap(c, r) || isWater(c, r) || (LAND[T_AT(c, r)] || {}).sealed || (P && ['locked', 'worldboss', 'cage'].includes(P.type))) {
    throw new Error('Cannot drop a player into water, sealed rock, or a locked/special tile.');
  }
  let oldAt = null, missing = false;
  const res = await rtTx('bland/state/' + targetUid, cur => {
    if (!cur || !cur.at) { missing = true; return undefined; }
    oldAt = cur.at;
    const next = Object.assign({}, cur);
    if (cur.camp && world && cur.camp.day === world.day && (cur.camp.n || 0) > 0) {
      const n = cur.camp.n, bn = Math.min(n, cur.camp.bn || 0), norm = n - bn;
      if (bn > 0) next.bonus = (cur.bonus || 0) + bn;
      next.moves = Math.min(10, (next.moves || 0) + norm);
    }
    delete next.camp;
    next.at = toKey;
    const rawVis = toArr(cur.visited), vis = rawVis.length ? rawVis.slice() : [HOME];
    if (!vis.includes(toKey)) vis.push(toKey);
    next.visited = vis;
    if (r >= UNDER0) next.under = true;
    next.whisk = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      from: oldAt,
      to: toKey,
      style: meta.style || 'random',
      by: meta.by || 'A Suspiciously Tall Wizard',
      note: String(meta.note || '').trim().slice(0, 140),
      at: Date.now()
    };
    next.rev = (cur.rev || 0) + 1;
    return next;
  }, 12000).catch(e => { throw stepErr('Whisk player (bland/state)', e); });
  if (missing || !res.committed || !res.value) throw new Error('Could not find that player\'s map state.');
  states[targetUid] = res.value;
  if (targetUid === uid) myRev = res.value.rev || 0;
  return { ok: true, from: oldAt, to: toKey, state: res.value };
}

return { SURF_ROWS, UNDER0, MINE, LIFT, ROWS_TXT, COLS, ROWS, T_AT, WATER, LAND, WATER_NAME, PLACES, DENS, WILD, HEAL, CRUMBS, CH1, HOME, SIGHT, MOVE_BANK,
  FIRST_MOVES, DAILY_MOVES, movesOf, CHESTS, CHEST_TARGET, CHEST_UNDER, CHEST_DAYS, MIMIC, isUnder, spawnChests, claimChest, logFind, dropChests, BREWS, tuckStockToday, pickBrew, SPELL_INFO, FLOOR_COINS, dungeonSVG, bossNow, key, unkey, nb, inMap, neighbours, isWater, cube, dist, hash, keysOf, sealedIn, walkableIn, visibleOf,
  CH2, MAX_CHAPTER, beatOf, hasBeat, keysFor, chapterOf, bossView, viewOf, ROAMER, roamerAt,
  get TODAY() { return todayNow(); }, dayNum, dstr, toArr, safeReport, safeReportLine, BOSS_MAX,
  newWorld, newState, resolve, init, load, join, publish, savePlan, saveMine, takePending, claimPendingRewards, applyRevision, aid, whiskPlayer, runNightIfDue, me, BOSS_STORY, EVENTS, eventOf, RALLY,
  get world() { return world; }, get pubs() { return pubs; }, get states() { return states; }, get uid() { return uid; }, get myRev() { return myRev; } };
})();
