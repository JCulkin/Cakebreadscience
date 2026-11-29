/* Cakebread Science — Run a Cell (8-Cycle IGCSE Cell Manager)
   Strictly aligned to Pearson Edexcel International GCSE Science (Double Award, 4SD0 / 4SS0):
   B1.2, B1.3, B2.2–2.4, B2.15–2.16, B2.18–2.22, B2.34–2.38.
   Zero Separate Science or off-spec organelles. Plain British English. */
(function () {
  'use strict';

  window.CELL_DATA = {
    KINGDOMS: {
      animal: {
        id: 'animal',
        name: 'Animal cell',
        short: 'Animal',
        group: 'Eukaryote',
        color: '#c0392b',
        tint: '#fdecea',
        wall: 'None',
        wallDesc: 'No cell wall — flexible membrane, but vulnerable to bursting in dilute water.',
        storeName: 'Glycogen',
        hasNucleus: true,
        hasMito: true,
        hasChloro: false,
        hasVacuole: false,
        hasHyphae: false,
        hasPlasmids: false,
        summary: 'Has a nucleus, mitochondria and ribosomes, but no cell wall, no chloroplasts and no permanent vacuole. Absorbs glucose from surroundings and stores it as glycogen.',
        start: {
          glucose: 16, atp: 16, nitrates: 10, magnesium: 0, store: 6, protein: 12,
          ribosomes: 2, mito: 2, chloro: 0, vacuole: 0, pumps: 1, hyphae: 0, plasmids: 0
        }
      },
      plant: {
        id: 'plant',
        name: 'Plant cell',
        short: 'Plant',
        group: 'Eukaryote',
        color: '#2e7d32',
        tint: '#e8f5e9',
        wall: 'Cellulose cell wall',
        wallDesc: 'Rigid cellulose cell wall + permanent vacuole keep the cell turgid in dilute water.',
        storeName: 'Starch',
        hasNucleus: true,
        hasMito: true,
        hasChloro: true,
        hasVacuole: true,
        hasHyphae: false,
        hasPlasmids: false,
        summary: 'Makes its own glucose by photosynthesis in chloroplasts (needs light and magnesium ions). Has a cellulose cell wall, permanent vacuole and stores carbohydrate as starch.',
        start: {
          glucose: 14, atp: 15, nitrates: 10, magnesium: 6, store: 8, protein: 12,
          ribosomes: 2, mito: 1, chloro: 2, vacuole: 1, pumps: 1, hyphae: 0, plasmids: 0
        }
      },
      fungus: {
        id: 'fungus',
        name: 'Fungus (hypha)',
        short: 'Fungus',
        group: 'Eukaryote',
        color: '#8d5524',
        tint: '#f8efe6',
        wall: 'Chitin cell wall',
        wallDesc: 'Tough chitin cell wall; multinucleate hypha resists osmotic bursting.',
        storeName: 'Glycogen',
        hasNucleus: true,
        hasMito: true,
        hasChloro: false,
        hasVacuole: false,
        hasHyphae: true,
        hasPlasmids: false,
        summary: 'No chloroplasts. Organised into thread-like hyphae with many nuclei and chitin cell walls. Feeds by saprotrophic nutrition: secretes digestive enzymes onto food and absorbs glucose.',
        start: {
          glucose: 15, atp: 15, nitrates: 10, magnesium: 0, store: 6, protein: 12,
          ribosomes: 2, mito: 2, chloro: 0, vacuole: 0, pumps: 1, hyphae: 1, plasmids: 0
        }
      },
      bacteria: {
        id: 'bacteria',
        name: 'Bacterium',
        short: 'Bacterium',
        group: 'Prokaryote',
        color: '#6a1b9a',
        tint: '#f3e5f5',
        wall: 'Cell wall',
        wallDesc: 'Protective cell wall; microscopic single cell with high surface-area-to-volume ratio.',
        storeName: 'Glucose reserve',
        hasNucleus: false,
        hasMito: false,
        hasChloro: false,
        hasVacuole: false,
        hasHyphae: false,
        hasPlasmids: true,
        summary: 'Prokaryote: no nucleus, no mitochondria and no chloroplasts. Has a circular chromosome of DNA, plasmids, cell wall, membrane, cytoplasm and ribosomes. Absorbs dissolved glucose quickly.',
        start: {
          glucose: 16, atp: 14, nitrates: 10, magnesium: 0, store: 4, protein: 12,
          ribosomes: 2, mito: 0, chloro: 0, vacuole: 0, pumps: 1, hyphae: 0, plasmids: 1
        }
      }
    },

    // Strictly Edexcel Double Award organelles & structures
    UPGRADES: [
      {
        id: 'ribosome',
        key: 'ribosomes',
        name: 'Add Ribosomes',
        spec: 'B2.3',
        desc: 'Site of protein synthesis. Turns glucose + nitrate ions + ATP into more Protein (growth) each cycle.',
        costAtp: 6,
        costProtein: 5,
        costMg: 0,
        max: 6,
        allowed: ['animal', 'plant', 'fungus', 'bacteria']
      },
      {
        id: 'mito',
        key: 'mito',
        name: 'Add Mitochondria',
        spec: 'B2.3 · B2.34',
        desc: 'Site of aerobic respiration. Releases far more ATP per glucose whenever oxygen is present.',
        lockedReason: 'Prokaryotes (bacteria) have no mitochondria — they respire in the cytoplasm.',
        costAtp: 6,
        costProtein: 6,
        costMg: 0,
        max: 5,
        allowed: ['animal', 'plant', 'fungus']
      },
      {
        id: 'chloro',
        key: 'chloro',
        name: 'Add Chloroplasts',
        spec: 'B2.18 · B2.22',
        desc: 'Site of photosynthesis. Makes extra glucose in bright light. Requires magnesium ions to make chlorophyll.',
        lockedReason: 'Only plant cells contain chloroplasts for photosynthesis.',
        costAtp: 6,
        costProtein: 5,
        costMg: 3,
        max: 5,
        allowed: ['plant']
      },
      {
        id: 'vacuole',
        key: 'vacuole',
        name: 'Expand Permanent Vacuole',
        spec: 'B2.3 · B2.15',
        desc: 'Stores cell sap and water, keeping the plant cell turgid and cushioning water loss in salty solutions.',
        lockedReason: 'Only plant cells have a permanent vacuole filled with cell sap.',
        costAtp: 5,
        costProtein: 5,
        costMg: 0,
        max: 3,
        allowed: ['plant']
      },
      {
        id: 'hyphae',
        key: 'hyphae',
        name: 'Extend Hyphae (Enzymes)',
        spec: 'B1.2',
        desc: 'Saprotrophic nutrition: secretes more extracellular digestive enzymes onto dead organic matter to absorb extra glucose.',
        lockedReason: 'Only fungi grow a mycelium of hyphae for saprotrophic nutrition.',
        costAtp: 6,
        costProtein: 5,
        costMg: 0,
        max: 4,
        allowed: ['fungus']
      },
      {
        id: 'plasmids',
        key: 'plasmids',
        name: 'Copy Plasmids',
        spec: 'B1.3',
        desc: 'Extra small rings of DNA in bacteria — boosts cytoplasm respiration and rapid nutrient uptake.',
        lockedReason: 'Plasmids are small rings of DNA found in bacteria.',
        costAtp: 5,
        costProtein: 5,
        costMg: 0,
        max: 4,
        allowed: ['bacteria']
      },
      {
        id: 'pumps',
        key: 'pumps',
        name: 'Upgrade Membrane Pumps',
        spec: 'B2.15',
        desc: 'Improves active transport across the cell membrane so you pull in extra nitrate ions & glucose when outside levels are low.',
        costAtp: 5,
        costProtein: 5,
        costMg: 0,
        max: 4,
        allowed: ['animal', 'plant', 'fungus', 'bacteria']
      }
    ],

    // 8 Fixed Environmental Cycles (~3–4 minutes total, clear cause & effect)
    CYCLES: [
      {
        n: 1,
        title: 'Warm & Bright',
        badge: 'High light · High O₂',
        spec: 'B2.18 · B2.34',
        desc: 'Bright sunlight, plenty of oxygen, glucose and mineral ions outside the cell. Build up your organelles early.',
        light: 1.0,
        oxygen: 1.0,
        extGlucose: 1.0,
        extNitrates: 1.0,
        extOrganic: 0.8,
        waterMode: 'balanced' // balanced | dilute | concentrated
      },
      {
        n: 2,
        title: 'Low Nitrate Ions Outside',
        badge: 'Active transport test',
        spec: 'B2.15 · B2.22',
        desc: 'Nitrate concentration outside is now LOWER than inside your cell. Diffusion stops — switch on Active Transport (costs ATP) to pull in nitrates for making protein!',
        light: 0.9,
        oxygen: 1.0,
        extGlucose: 0.9,
        extNitrates: 0.15,
        extOrganic: 0.8,
        waterMode: 'balanced'
      },
      {
        n: 3,
        title: 'Nightfall (Darkness)',
        badge: 'Zero light',
        spec: 'B2.18 · B1.2',
        desc: 'Light intensity drops to zero. Photosynthesis stops completely — plants must respire using glucose or release stored starch!',
        light: 0.0,
        oxygen: 1.0,
        extGlucose: 0.85,
        extNitrates: 0.8,
        extOrganic: 1.0,
        waterMode: 'balanced'
      },
      {
        n: 4,
        title: 'Dilute Water Outside',
        badge: 'Osmosis into cell',
        spec: 'B2.15 · B2.4',
        desc: 'Pure water floods the dish. Water moves INTO cells by osmosis (high → low water potential). Walled cells become firm and turgid; wall-less animal cells take osmotic stress!',
        light: 0.8,
        oxygen: 1.0,
        extGlucose: 0.75,
        extNitrates: 0.75,
        extOrganic: 0.7,
        waterMode: 'dilute'
      },
      {
        n: 5,
        title: 'Low Oxygen',
        badge: 'Anaerobic respiration',
        spec: 'B2.36 · B2.38',
        desc: 'Oxygen drops sharply. Aerobic respiration stalls — cells switch to anaerobic respiration, releasing far less ATP per glucose and building up toxic waste!',
        light: 0.7,
        oxygen: 0.15,
        extGlucose: 0.85,
        extNitrates: 0.8,
        extOrganic: 0.9,
        waterMode: 'balanced'
      },
      {
        n: 6,
        title: 'Dead Organic Matter Bloom',
        badge: 'Saprotrophic boost',
        spec: 'B1.2',
        desc: 'Rich dead organic matter washes in, while dissolved free glucose is low. Fungi thrive by secreting extracellular digestive enzymes and absorbing dissolved products.',
        light: 0.75,
        oxygen: 1.0,
        extGlucose: 0.35,
        extNitrates: 0.9,
        extOrganic: 1.8,
        waterMode: 'balanced'
      },
      {
        n: 7,
        title: 'Concentrated Salt Solution',
        badge: 'Osmosis out of cell',
        spec: 'B2.15',
        desc: 'Water potential outside is now LOWER than inside. Water leaves cells by osmosis — cells lose turgor and slow growth. A large permanent vacuole cushions plant cells.',
        light: 0.85,
        oxygen: 0.9,
        extGlucose: 0.7,
        extNitrates: 0.3,
        extOrganic: 0.7,
        waterMode: 'concentrated'
      },
      {
        n: 8,
        title: 'Final Growth Surge',
        badge: 'Bright · High O₂',
        spec: 'B2.3 · B2.34',
        desc: 'Final cycle! Sunlight, oxygen and nitrates return. Release any leftover food store and convert glucose + nitrates + ATP into maximum Protein!',
        light: 1.0,
        oxygen: 1.0,
        extGlucose: 1.0,
        extNitrates: 1.0,
        extOrganic: 1.0,
        waterMode: 'balanced'
      }
    ],

    // 3 Embedded Diagnostic IGCSE Checkpoints (Cycles 3, 5, 7)
    CHECKPOINTS: {
      3: {
        spec: 'B2.18 · B2.34',
        q: 'In Cycle 3 (Darkness), why does a plant cell STILL need glucose even though photosynthesis has stopped?',
        opts: [
          'It must keep respiring continuously to release ATP for cell processes.',
          'Photosynthesis runs in reverse at night to release oxygen.',
          'Chloroplasts need glucose to absorb darkness.',
          'Plant cells only respire at night and stop respiring in daylight.'
        ],
        answer: 0,
        explain: 'All living cells respire 24 hours a day to release ATP. In the dark, plants cannot photosynthesise, so they break down stored starch into glucose for respiration.'
      },
      5: {
        spec: 'B2.36 · B2.38',
        q: 'Oxygen dropped sharply in Cycle 5, forcing anaerobic respiration. How does anaerobic respiration compare with aerobic respiration?',
        opts: [
          'It releases far less ATP per glucose molecule because glucose is only partially broken down.',
          'It releases more ATP because it does not waste time using oxygen.',
          'It happens faster inside mitochondria and produces carbon dioxide and water.',
          'Only bacteria can carry out anaerobic respiration.'
        ],
        answer: 0,
        explain: 'Anaerobic respiration breaks down glucose incompletely, releasing much less ATP (and producing lactic acid in animals, or ethanol + CO₂ in plants and yeast).'
      },
      7: {
        spec: 'B2.15',
        q: 'In Cycle 7 (Concentrated salt solution), which way did water move by osmosis, and why?',
        opts: [
          'Out of the cell — from a higher water potential inside to a lower water potential outside.',
          'Into the cell — salt pulls water inside through active transport.',
          'Out of the cell — salt ions push water out using ATP.',
          'No net movement — cell walls completely stop water moving.'
        ],
        answer: 0,
        explain: 'Osmosis is the net movement of water molecules from a region of higher water potential (more dilute) to a region of lower water potential (more concentrated) across a partially permeable membrane. It is passive and needs no ATP.'
      }
    }
  };
})();
