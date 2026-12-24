// Biology Long Answer Practice (4–6 mark questions) — Cakebread Science.
// 100% original Edexcel International GCSE Double Award (with Single Award filter) questions.
// Shared by index.html and learned.html. Do not rename question ids once students have answered them.
const TOPICS = [
  {
    "id": "organisms",
    "num": 1,
    "section": "Section 1",
    "name": "Nature & Variety of Living Organisms",
    "color": "#005e22",
    "questions": [
      {
        "id": "b1-1-comparing-plants-fungi-bacteria-and-viruses",
        "title": "Comparing plants, fungi, bacteria and viruses",
        "spec": "1.2, 1.3, 1.4",
        "marks": 6,
        "question": "<p>A microbiologist examines four unknown specimens under a microscope: a green leaf cell, a yeast cell, a rod-shaped bacterium, and a tobacco mosaic virus particle.</p><p class=\"ask\">Compare the cellular structure, cell wall composition, carbohydrate storage and mode of nutrition or reproduction across these four specimens.</p>",
        "guide": [
          "Distinguish eukaryotes (plants, fungi) from prokaryotes (bacteria) and non-living viruses.",
          "Name exact cell wall materials (cellulose vs chitin) and carbohydrate stores (starch vs glycogen).",
          "State clearly why viruses are non-living particles."
        ],
        "scheme": [
          [
            "1",
            "<b>Plant cell:</b> eukaryotic (has nucleus), <b>cellulose cell wall</b>, chloroplasts for <b>photosynthesis</b>, stores <b>starch</b>",
            1
          ],
          [
            "2",
            "<b>Fungus (yeast):</b> eukaryotic (has nucleus), <b>chitin cell wall</b>, no chloroplasts, saprotrophic nutrition, stores <b>glycogen</b>",
            1
          ],
          [
            "3",
            "<b>Bacterium:</b> <b>prokaryotic (no nucleus)</b>, circular chromosome of DNA + <b>plasmids</b>, cell wall, no mitochondria/chloroplasts",
            1
          ],
          [
            "4",
            "<b>Virus:</b> <b>non-living</b> particle with no cell structure, cytoplasm or organelles",
            1
          ],
          [
            "5",
            "Viruses consist only of a <b>protein coat</b> surrounding <b>DNA or RNA</b>",
            1
          ],
          [
            "6",
            "Viruses can only reproduce inside a <b>living host cell</b> (all viruses are pathogens)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2: <b>reject</b> “fungi photosynthesise” or “fungi have cellulose walls”.",
          "MP3: <b>reject</b> “bacteria have a nucleus”."
        ],
        "tip": "Know the exact material pairs: Plant = cellulose + starch; Fungi = chitin + glycogen; Bacteria = no nucleus + plasmids; Virus = protein coat + host cell."
      },
      {
        "id": "b1-2-characteristics-of-living-organisms-mrs-c-gren",
        "title": "Characteristics of living organisms (MRS C GREN)",
        "spec": "1.1",
        "marks": 5,
        "question": "<p>A student claims that a green houseplant is not truly alive in the same way as a mammal because it does not walk around, breathe with lungs, or eat food with a mouth.</p><p class=\"ask\">Refute this claim by explaining how a flowering plant carries out Movement, Respiration, Excretion, Sensitivity and Nutrition.</p>",
        "guide": [
          "Take each of the five named characteristics in turn and give a concrete plant example.",
          "Keep excretion (metabolic waste O₂/CO₂) distinct from egestion.",
          "Remember plants respire 24 hours a day!"
        ],
        "scheme": [
          [
            "1",
            "<b>Movement:</b> plants grow/bend towards light (phototropism) and roots grow downwards towards gravity (geotropism)",
            1
          ],
          [
            "2",
            "<b>Respiration:</b> every living plant cell carries out cellular respiration day and night to release ATP energy from glucose",
            1
          ],
          [
            "3",
            "<b>Excretion:</b> plants excrete metabolic waste gases — <b>oxygen</b> from photosynthesis and <b>carbon dioxide</b> from respiration — through stomata",
            1
          ],
          [
            "4",
            "<b>Sensitivity:</b> plants detect and respond to stimuli such as light direction, gravity and water",
            1
          ],
          [
            "5",
            "<b>Nutrition:</b> plants make their own organic food (glucose) by <b>photosynthesis</b> using CO₂, water and light",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "MP2: <b>reject</b> “plants only respire at night”.",
          "MP5: <b>reject</b> “plants absorb food from soil”."
        ],
        "tip": "Every living organism — plant, fungus, bacterium or animal — carries out ALL eight MRS C GREN processes."
      }
    ]
  },
  {
    "id": "physiology",
    "num": 2,
    "section": "Section 2",
    "name": "Structure & Functions in Living Organisms",
    "color": "#1b6e35",
    "questions": [
      {
        "id": "b2-1-effect-of-temperature-on-enzyme-activity-denatur",
        "title": "Effect of temperature on enzyme activity (denaturation)",
        "spec": "2.10, 2.11, 2.12",
        "marks": 6,
        "question": "<p>Amylase catalyses the breakdown of starch into maltose. Its rate of reaction increases steadily from 10 °C to 37 °C, then falls sharply to zero by 65 °C.</p><p class=\"ask\">Explain the shape of this rate–temperature curve from 10 °C to 65 °C in terms of kinetic energy, collisions and active-site shape.</p>",
        "guide": [
          "Split into 3 zones: rising (10–37 °C), optimum (37 °C), falling/zero (above 37 °C).",
          "Use exact terms: <b>kinetic energy</b>, <b>frequent successful collisions</b>, <b>enzyme–substrate complexes</b>.",
          "Above optimum: bonds break → <b>denatures</b> → <b>active site changes shape</b> → no longer <b>complementary</b>."
        ],
        "scheme": [
          [
            "1",
            "From 10 °C to 37 °C, raising temperature gives enzyme and substrate molecules <b>more kinetic energy</b>",
            1
          ],
          [
            "2",
            "Molecules move faster → <b>more frequent successful collisions</b> → more <b>enzyme–substrate complexes</b> form per second",
            1
          ],
          [
            "3",
            "<b>37 °C is the optimum temperature</b> where rate is maximum",
            1
          ],
          [
            "4",
            "Above 37 °C, excess thermal vibration breaks bonds holding the enzyme’s 3D protein structure",
            1
          ],
          [
            "5",
            "The enzyme <b>denatures</b>: its <b>active site changes shape</b>",
            1
          ],
          [
            "6",
            "The starch substrate is <b>no longer complementary</b> and cannot fit into the active site → no enzyme–substrate complexes → rate drops to zero",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP5: <b>REJECT</b> “enzymes are killed” — enzymes are proteins, not living cells!",
          "<b>Max 3</b> if only rising OR only falling section is explained."
        ],
        "tip": "The 4 guaranteed marks above optimum: bonds break → DENATURES → ACTIVE SITE CHANGES SHAPE → no longer COMPLEMENTARY to substrate."
      },
      {
        "id": "b2-2-corms-practical-investigating-ph-on-amylase-acti",
        "title": "CORMS practical: investigating pH on amylase activity",
        "spec": "2.12, 2.13",
        "marks": 6,
        "question": "<p>Plan a laboratory investigation to find the effect of changing pH (pH 3, 5, 7, 9, 11) on the rate at which amylase digests starch.</p><p class=\"ask\">Design a valid experimental method using the CORMS framework (Change, Organism/enzyme, Repeats, Measure, Same control variables).</p>",
        "guide": [
          "<b>C:</b> Independent variable = at least 5 pH buffer solutions.",
          "<b>O:</b> Same source/batch &amp; concentration of amylase and starch.",
          "<b>R:</b> Repeat at least 3 times at each pH and calculate a mean.",
          "<b>M:</b> Measure time until <b>iodine stays orange-brown</b> (starch gone) using spotting tile.",
          "<b>S:</b> Keep temperature constant (water bath at 35 °C) and volumes/concentrations identical."
        ],
        "scheme": [
          [
            "1",
            "<b>Change (IV):</b> test at least 5 different pH values (e.g. pH 3, 5, 7, 9, 11) using <b>buffer solutions</b>",
            1
          ],
          [
            "2",
            "<b>Organism/reagent:</b> use the same batch and concentration of amylase and starch solution",
            1
          ],
          [
            "3",
            "<b>Equilibrate</b> amylase, buffer and starch separately in a <b>water bath at 35 °C</b> before mixing",
            1
          ],
          [
            "4",
            "<b>Measure (DV):</b> remove drops every 30 s onto a spotting tile with <b>iodine solution</b>; record <b>time taken until iodine stays orange-brown</b> (no blue-black → all starch digested)",
            1
          ],
          [
            "5",
            "<b>Repeats:</b> repeat the test at least <b>3 times at each pH</b>, identify anomalies and calculate a <b>mean</b>",
            1
          ],
          [
            "6",
            "<b>Same (CVs):</b> control <b>temperature</b> (thermostatic water bath), <b>volume</b> and <b>concentration</b> of amylase and starch",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: must name <b>iodine</b> and the exact colour endpoint (stays orange-brown / stops turning blue-black).",
          "<b>Ignore</b> vague “keep everything the same” without naming at least 2 specific CVs."
        ],
        "tip": "Every Biology practical plan marks straight off CORMS: Change · Organism · Repeats · Measure (what + how + time) · Same (2+ named CVs)!"
      },
      {
        "id": "b2-3-osmosis-in-potato-cylinders-and-water-potential",
        "title": "Osmosis in potato cylinders and water potential",
        "spec": "2.15, 2.16, 2.17",
        "marks": 6,
        "question": "<p>Identical potato cylinders are blotted dry, weighed, and placed in sucrose solutions ranging from 0.0 mol/dm³ (distilled water) to 1.0 mol/dm³ for 40 minutes, then blotted and reweighed.</p><p class=\"ask\">Explain why cylinders gain mass in distilled water and lose mass in 1.0 mol/dm³ sucrose, explain why percentage change in mass is calculated, and state how to find the internal sucrose concentration of the potato.</p>",
        "guide": [
          "Define <b>osmosis</b> precisely (net movement of water, high → low water potential, partially permeable membrane).",
          "Explain mass gain (turgid) vs mass loss (flaccid).",
          "Explain % change in mass (accounts for different starting masses) and where the graph crosses 0%."
        ],
        "scheme": [
          [
            "1",
            "<b>Osmosis</b> is the net movement of <b>water molecules</b> from a region of <b>higher water potential (dilute)</b> to <b>lower water potential (concentrated)</b> across a <b>partially permeable membrane</b>",
            1
          ],
          [
            "2",
            "In distilled water, external water potential is higher than inside potato cells → water enters cells by osmosis → mass increases (cells become <b>turgid</b>)",
            1
          ],
          [
            "3",
            "In 1.0 mol/dm³ sucrose, external water potential is lower → water leaves potato cells by osmosis → mass decreases (cells become <b>flaccid</b>)",
            1
          ],
          [
            "4",
            "Blotting removes surface liquid so only internal mass change is weighed",
            1
          ],
          [
            "5",
            "<b>Percentage change in mass = ((final − initial) ÷ initial) × 100</b> allows fair comparison because cylinders have slightly different starting masses",
            1
          ],
          [
            "6",
            "Plot % mass change vs sucrose concentration: the <b>x-intercept (0% change)</b> equals the internal concentration of the potato cells (no net osmosis)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1: <b>REJECT</b> “sucrose moves across the membrane by osmosis”.",
          "MP6: must link 0% change to equal water potential inside and outside."
        ],
        "tip": "In osmosis, ONLY WATER moves — and always explain BOTH why we blot dry and why we use percentage change in mass."
      },
      {
        "id": "b2-4-leaf-adaptations-and-limiting-factors-of-photosy",
        "title": "Leaf adaptations and limiting factors of photosynthesis",
        "spec": "2.18, 2.20, 2.21",
        "marks": 6,
        "question": "<p>A graph of photosynthesis rate against light intensity rises steeply at first, then levels off into a flat plateau at high light intensity.</p><p class=\"ask\">Explain the shape of this graph in terms of limiting factors, and explain three structural adaptations of a dicotyledonous leaf that maximise photosynthesis.</p>",
        "guide": [
          "At low light: <b>light intensity</b> is the limiting factor.",
          "At the plateau: light is no longer limiting — <b>CO₂ concentration or temperature</b> limits the rate.",
          "Leaf adaptations: thin (short diffusion distance), broad (large SA), palisade chloroplasts, stomata/spongy air spaces, waxy cuticle."
        ],
        "scheme": [
          [
            "1",
            "At low light intensity, rate increases proportionally because <b>light intensity is the limiting factor</b>",
            1
          ],
          [
            "2",
            "At the plateau, increasing light further does not raise rate because light is no longer limiting",
            1
          ],
          [
            "3",
            "Another factor — <b>carbon dioxide concentration</b> or <b>temperature</b> — has become the limiting factor",
            1
          ],
          [
            "4",
            "<b>Large broad surface area</b> maximises light absorption; <b>thin lamina</b> gives a <b>short diffusion distance</b> for CO₂",
            1
          ],
          [
            "5",
            "<b>Palisade mesophyll</b> cells near the upper surface are packed with <b>chloroplasts</b> (chlorophyll) to absorb maximum light",
            1
          ],
          [
            "6",
            "<b>Stomata</b> on lower epidermis allow CO₂ to diffuse into <b>spongy mesophyll air spaces</b> (and xylem supplies water)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: must name at least one other specific limiting factor (CO₂ or temperature).",
          "<b>Max 3</b> if only graph OR only leaf structure is answered."
        ],
        "tip": "Whenever a limiting-factor graph goes flat, the factor on the x-axis has STOPPED being limiting — name the other two factors!"
      },
      {
        "id": "b2-5-human-digestion-bile-and-villi-adaptations",
        "title": "Human digestion, bile and villi adaptations",
        "spec": "2.27, 2.28, 2.29, 2.32",
        "marks": 6,
        "question": "<p>After leaving the stomach, partially digested food containing fats and proteins enters the small intestine, where bile and pancreatic enzymes act before absorption occurs across the villi.</p><p class=\"ask\">Explain the two roles of bile in fat digestion, name the enzyme and products of fat digestion, and explain three adaptations of villi for rapid absorption.</p>",
        "guide": [
          "Bile is NOT an enzyme! Give its 2 roles: neutralise stomach HCl + emulsify fat droplets.",
          "Lipase digests lipids → fatty acids + glycerol.",
          "Villi: large SA (microvilli), 1-cell-thick wall, rich capillary network + lacteal."
        ],
        "scheme": [
          [
            "1",
            "<b>Bile</b> (made in liver, stored in gall bladder) is alkaline so it <b>neutralises hydrochloric acid</b> from the stomach, providing the <b>optimum alkaline pH</b> for intestinal enzymes",
            1
          ],
          [
            "2",
            "Bile <b>emulsifies</b> large lipid droplets into tiny droplets, greatly <b>increasing surface area</b> for lipase",
            1
          ],
          [
            "3",
            "<b>Lipase</b> breaks down lipids into <b>fatty acids and glycerol</b>",
            1
          ],
          [
            "4",
            "Villi (and microvilli) give a <b>very large surface area</b> for absorption",
            1
          ],
          [
            "5",
            "Villus walls are <b>one cell thick</b>, giving a <b>short diffusion distance</b>",
            1
          ],
          [
            "6",
            "A dense <b>capillary network</b> (and lacteal for fats) constantly carries absorbed molecules away to <b>maintain a steep concentration gradient</b>",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1–2: <b>REJECT</b> “bile digests fat” or “bile is an enzyme”.",
          "MP6: must mention maintaining a concentration gradient."
        ],
        "tip": "Bile contains ZERO enzymes — it ONLY neutralises stomach acid and emulsifies fats to boost surface area for lipase."
      },
      {
        "id": "b2-6-aerobic-vs-anaerobic-respiration-and-oxygen-debt",
        "title": "Aerobic vs anaerobic respiration and oxygen debt",
        "spec": "2.34, 2.35, 2.36, 2.37, 2.38",
        "marks": 6,
        "question": "<p>A 400 m sprinter runs at maximum effort and continues breathing deeply and rapidly for several minutes after crossing the finish line.</p><p class=\"ask\">Compare aerobic and anaerobic respiration in human muscle cells (equations and energy yield), and explain why the sprinter must keep breathing heavily after the race.</p>",
        "guide": [
          "Give aerobic word/symbol equation (glucose + O₂ → CO₂ + H₂O) vs anaerobic (glucose → lactic acid).",
          "Compare ATP energy release (high vs low).",
          "Explain <b>oxygen debt</b>: lactic acid build-up causes fatigue/cramp and requires extra O₂ to be oxidised in the liver."
        ],
        "scheme": [
          [
            "1",
            "<b>Aerobic:</b> glucose + oxygen → carbon dioxide + water (<b>C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O</b>)",
            1
          ],
          [
            "2",
            "<b>Anaerobic (muscle):</b> <b>glucose → lactic acid</b> (no oxygen required)",
            1
          ],
          [
            "3",
            "Aerobic releases much <b>more energy (ATP) per glucose molecule</b> (complete breakdown) than anaerobic (incomplete breakdown)",
            1
          ],
          [
            "4",
            "During sprinting, oxygen cannot reach muscles fast enough, so muscles respire anaerobically and <b>lactic acid builds up</b> (causing muscle fatigue/cramp)",
            1
          ],
          [
            "5",
            "This creates an <b>oxygen debt</b>",
            1
          ],
          [
            "6",
            "Deep rapid breathing after the race supplies extra oxygen to <b>oxidise / break down lactic acid</b> (in the liver into CO₂ and water)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: <b>REJECT</b> “respiration makes/creates energy” — must say <b>releases</b> energy!",
          "MP2: <b>reject</b> “ethanol and CO₂” in human muscles (that is yeast!)."
        ],
        "tip": "Animals make LACTIC ACID ONLY (no CO₂!) during anaerobic respiration; yeast makes ETHANOL + CO₂."
      },
      {
        "id": "b2-7-ventilation-mechanics-alveoli-adaptations-and-sm",
        "title": "Ventilation mechanics, alveoli adaptations and smoking",
        "spec": "2.46, 2.47, 2.48, 2.49",
        "marks": 6,
        "question": "<p>Long-term cigarette smoking causes bronchitis, emphysema and coronary heart disease.</p><p class=\"ask\">Explain how the diaphragm and intercostal muscles cause air to enter the lungs during inhalation, and explain how two named chemicals/components in cigarette smoke damage gas exchange.</p>",
        "guide": [
          "Inhalation chain: external intercostals + diaphragm contract → ribs up/out, diaphragm flattens → volume ↑ → pressure ↓ below atmospheric → air flows in.",
          "Smoke components: <b>tar</b> (carcinogen/paralyses cilia → mucus/bronchitis), smoke irritants (<b>emphysema</b> breaks down alveoli → ↓ SA), <b>carbon monoxide</b> (binds haemoglobin → ↓ O₂)."
        ],
        "scheme": [
          [
            "1",
            "<b>External intercostal muscles contract</b> pulling ribcage up and out, and the <b>diaphragm contracts and flattens</b>",
            1
          ],
          [
            "2",
            "Volume of the thorax <b>increases</b>",
            1
          ],
          [
            "3",
            "Air pressure inside the lungs <b>decreases below atmospheric pressure</b>, forcing air into the lungs",
            1
          ],
          [
            "4",
            "<b>Tar</b> contains carcinogens (lung cancer) and <b>paralyses cilia</b> → mucus + bacteria accumulate → chronic bronchitis / infections",
            1
          ],
          [
            "5",
            "<b>Emphysema:</b> smoke chemicals break down elastic walls of <b>alveoli</b> → smaller surface area → slower O₂ diffusion / breathlessness",
            1
          ],
          [
            "6",
            "<b>Carbon monoxide (CO)</b> binds irreversibly to <b>haemoglobin</b>, reducing the oxygen-carrying capacity of blood",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: must explicitly link larger volume to <b>lower pressure</b>.",
          "MP4–6: any 2 well-explained smoking effects score up to 3 marks."
        ],
        "tip": "Never say “lungs expand and suck air in” — muscles contract FIRST → volume rises → pressure drops → air is pushed in."
      },
      {
        "id": "b2-8-heart-structure-blood-vessels-and-coronary-heart",
        "title": "Heart structure, blood vessels and coronary heart disease",
        "spec": "2.65, 2.66, 2.68, 2.69",
        "marks": 6,
        "question": "<p>Mammals have a double circulatory system. A diet high in saturated fat, smoking and lack of exercise increase the risk of coronary heart disease (CHD).</p><p class=\"ask\">Compare the structure of an artery, vein and capillary related to their functions, and explain how narrowing of a coronary artery leads to a heart attack.</p>",
        "guide": [
          "Artery: thick muscular/elastic wall, narrow lumen (withstands high pressure).",
          "Vein: thin wall, wide lumen, <b>valves</b> (prevent backflow at low pressure).",
          "Capillary: 1-cell-thick wall (short diffusion distance).",
          "CHD chain: fatty plaques narrow coronary artery → less blood/O₂/glucose to heart muscle → less aerobic respiration → heart muscle dies."
        ],
        "scheme": [
          [
            "1",
            "<b>Arteries</b> have <b>thick muscular and elastic walls</b> with a narrow lumen to withstand/maintain <b>high blood pressure</b>",
            1
          ],
          [
            "2",
            "<b>Veins</b> have thinner walls, wider lumen and <b>valves to prevent backflow</b> at low pressure",
            1
          ],
          [
            "3",
            "<b>Capillaries</b> have walls <b>one cell thick</b> for a short diffusion distance between blood and tissues",
            1
          ],
          [
            "4",
            "In CHD, <b>fatty deposits (plaques)</b> narrow/block a <b>coronary artery</b> (or blood clot forms)",
            1
          ],
          [
            "5",
            "Reduced blood flow delivers less <b>oxygen and glucose</b> to the <b>heart muscle cells</b>",
            1
          ],
          [
            "6",
            "Heart muscle cannot respire aerobically (builds lactic acid) and <b>cells die → heart attack</b>",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: must specify <b>coronary artery</b> (which feeds the heart muscle itself), not “heart chamber blocked”."
        ],
        "tip": "Heart muscle needs its own blood supply via the CORONARY ARTERIES — blocking them starves heart muscle of O₂ and glucose!"
      },
      {
        "id": "b2-9-reflex-arc-synapses-and-focusing-the-eye-on-near",
        "title": "Reflex arc, synapses and focusing the eye on near objects",
        "spec": "2.88, 2.90, 2.91, 2.92",
        "marks": 6,
        "question": "<p>When you touch a sharp thorn, your hand pulls back before you feel pain. Immediately afterwards, you look closely at your finger to inspect the scratch.</p><p class=\"ask\">Trace the reflex arc pathway including how an impulse crosses a synapse, and explain how the eye accommodates to focus clearly on your close finger.</p>",
        "guide": [
          "Reflex arc: receptor → sensory neurone → synapse → relay neurone (spinal cord/CNS) → synapse → motor neurone → effector (muscle).",
          "Synapse: <b>chemical neurotransmitter diffuses</b> across gap.",
          "Near focus: <b>ciliary muscles contract</b> → <b>suspensory ligaments slacken</b> → <b>lens thickens / more convex</b> → stronger refraction."
        ],
        "scheme": [
          [
            "1",
            "Pain receptor detects stimulus → electrical impulse travels along <b>sensory neurone</b> to <b>relay neurone</b> in spinal cord (CNS) → <b>motor neurone</b> → arm muscle (effector) contracts",
            1
          ],
          [
            "2",
            "At each <b>synapse</b>, electrical impulse triggers release of a <b>chemical neurotransmitter</b>",
            1
          ],
          [
            "3",
            "Neurotransmitter <b>diffuses across the synaptic gap</b> and triggers a new electrical impulse in the next neurone",
            1
          ],
          [
            "4",
            "To focus on a <b>near object</b>, the <b>ciliary muscles contract</b>",
            1
          ],
          [
            "5",
            "This makes the <b>suspensory ligaments slacken / loosen</b>",
            1
          ],
          [
            "6",
            "The elastic <b>lens becomes thicker / more convex</b>, refracting divergent light rays more strongly onto the retina",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2–3: <b>REJECT</b> “electrical spark jumps across synapse”.",
          "MP4–6: watch the direction — ciliary muscles CONTRACT and ligaments SLACKEN for near objects!"
        ],
        "tip": "Accommodation trick: Near = Ciliary Contract, Ligaments Loosen, Lens Fat (thick). Distant = reverse!"
      },
      {
        "id": "b2-10-thermoregulation-vasodilation-sweating-and-blood",
        "title": "Thermoregulation (vasodilation & sweating) and blood glucose control",
        "spec": "2.81, 2.93, 2.94",
        "marks": 6,
        "question": "<p>Homeostasis keeps internal conditions constant. During a marathon on a warm day, a runner’s skin flushes red and sweats heavily, while after eating a sugary snack their pancreas releases insulin.</p><p class=\"ask\">Explain how vasodilation and sweating prevent overheating, and explain how insulin returns high blood glucose to normal.</p>",
        "guide": [
          "Vasodilation: <b>arterioles widen</b> (never say capillaries move!) → more blood near skin → more heat radiated.",
          "Sweating: <b>evaporation</b> absorbs thermal energy from skin.",
          "Insulin: secreted by <b>pancreas</b> → liver/muscles absorb glucose and convert it to insoluble <b>glycogen</b>."
        ],
        "scheme": [
          [
            "1",
            "<b>Vasodilation:</b> smooth muscle in <b>arterioles supplying skin capillaries relaxes so arterioles widen</b>",
            1
          ],
          [
            "2",
            "More warm blood flows closer to the skin surface so more thermal energy is lost by <b>radiation</b>",
            1
          ],
          [
            "3",
            "<b>Sweating:</b> sweat glands secrete sweat onto the skin surface",
            1
          ],
          [
            "4",
            "Water in sweat <b>evaporates</b>, transferring thermal energy away from the body and cooling the skin",
            1
          ],
          [
            "5",
            "High blood glucose is detected by the <b>pancreas</b>, which secretes the hormone <b>insulin</b> into the blood",
            1
          ],
          [
            "6",
            "Insulin stimulates the <b>liver and muscle cells</b> to take up glucose and convert it into insoluble <b>glycogen</b> for storage → blood glucose falls",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1: <b>REJECT</b> “capillaries move up to the skin” or “veins dilate”.",
          "MP6: spelling matters — <b>glycogen</b> (storage carb), NOT glucagon or glycerol!"
        ],
        "tip": "Memorise: arterioles WIDEN (vasodilate), never move; and INSULIN converts glucose → GLYCOGEN in the liver."
      },
      {
        "id": "b2-11-plant-phototropism-and-the-role-of-auxin",
        "title": "Plant phototropism and the role of auxin",
        "spec": "2.83, 2.84, 2.85",
        "marks": 5,
        "question": "<p>A young oat coleoptile (shoot) is placed beside a sunlit window so light shines from one side only. Within 24 hours the shoot curves towards the window.</p><p class=\"ask\">Explain, in terms of auxin distribution and cell growth, why the shoot bends towards the light, and predict what happens if the shoot tip is removed.</p>",
        "guide": [
          "Auxin is produced in the <b>shoot tip</b>.",
          "Auxin diffuses/accumulates on the <b>shaded side</b>.",
          "Auxin stimulates <b>cell elongation</b> (not cell division!) on the shaded side → unequal growth → bends toward light.",
          "Removing tip removes the auxin source → no growth/bending."
        ],
        "scheme": [
          [
            "1",
            "<b>Auxin</b> (plant growth hormone) is produced in the <b>tip of the shoot</b>",
            1
          ],
          [
            "2",
            "With unidirectional light, auxin moves/accumulates on the <b>shaded side</b> of the shoot",
            1
          ],
          [
            "3",
            "Higher auxin concentration stimulates cells on the shaded side to <b>elongate more</b> than cells on the lit side",
            1
          ],
          [
            "4",
            "This unequal elongation makes the shaded side longer, causing the shoot to bend <b>towards the light (positive phototropism)</b>",
            1
          ],
          [
            "5",
            "Advantage: leaves absorb more light for photosynthesis",
            1
          ],
          [
            "6",
            "If the <b>tip is cut off</b>, no auxin is produced so the shoot stops growing and does not bend",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP3: <b>REJECT</b> “cells divide faster” or “auxin kills cells on the lit side” — must say <b>cell elongation</b>!"
        ],
        "tip": "Shoot phototropism = auxin moves to SHADED side → stimulates CELL ELONGATION → shaded side grows longer → bends toward light."
      }
    ]
  },
  {
    "id": "inheritance",
    "num": 3,
    "section": "Section 3",
    "name": "Reproduction & Inheritance",
    "color": "#2e7d32",
    "questions": [
      {
        "id": "b3-1-pollination-fertilisation-and-seed-germination-c",
        "title": "Pollination, fertilisation and seed germination CORMS plan",
        "spec": "3.3, 3.4, 3.5",
        "marks": 6,
        "question": "<p>Following pollination, a pollen grain lands on a compatible stigma and eventually a seed develops. A gardener wants to test whether cress seeds need water, oxygen and warmth to germinate.</p><p class=\"ask\">Describe how fertilisation occurs after pollination in a flowering plant, and outline a controlled experiment to show that water, oxygen and warmth are required for germination.</p>",
        "guide": [
          "Pollen tube grows down style → enters ovule → male nucleus fuses with female egg nucleus → zygote → seed/fruit.",
          "Set up 4 tubes of cress seeds: A (control: water + O₂ + warm 20 °C), B (dry/no water), C (boiled water + oil/no O₂), D (fridge 4 °C/cold).",
          "Keep seed species, number (e.g. 20 seeds) and duration identical; count % germinated."
        ],
        "scheme": [
          [
            "1",
            "Pollen grain germinates on stigma and grows a <b>pollen tube down the style</b> into the ovary/ovule",
            1
          ],
          [
            "2",
            "The <b>male gamete nucleus</b> travels down the tube and <b>fuses with the female egg nucleus</b> (fertilisation) → zygote (ovule becomes seed, ovary becomes fruit)",
            1
          ],
          [
            "3",
            "<b>Tube A (control):</b> damp cotton wool, air (O₂), warm room (20 °C) → seeds germinate",
            1
          ],
          [
            "4",
            "<b>Tube B (no water):</b> dry cotton wool, air, 20 °C · <b>Tube C (no O₂):</b> boiled cooled water + oil layer, 20 °C · <b>Tube D (cold):</b> damp cotton wool, air, fridge (4 °C)",
            1
          ],
          [
            "5",
            "Control <b>same species, same number of seeds (e.g. 20) and same time (5 days)</b>",
            1
          ],
          [
            "6",
            "Count number / <b>percentage of seeds germinated</b> in each tube (only Tube A germinates, proving WOW needed)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1–2: distinguish pollination (transfer) from fertilisation (nuclear fusion).",
          "<b>Reject</b> stating seeds need light to germinate."
        ],
        "tip": "Germination needs WOW (Water, Oxygen, Warmth) — NOT light! Light is only needed once green leaves emerge."
      },
      {
        "id": "b3-2-menstrual-cycle-hormones-and-the-role-of-the-pla",
        "title": "Menstrual cycle hormones and the role of the placenta",
        "spec": "3.9, 3.11, 3.12",
        "marks": 5,
        "question": "<p>Hormones coordinate the human menstrual cycle and maintain pregnancy, while the placenta supports the developing fetus inside the amniotic sac.</p><p class=\"ask\">Describe the roles of oestrogen and progesterone during the menstrual cycle, and explain how the placenta and amniotic fluid support the developing fetus.</p>",
        "guide": [
          "Oestrogen (ovaries): repairs/thickens uterus lining.",
          "Progesterone: maintains thick uterus lining (drop causes menstruation; stays high in pregnancy).",
          "Placenta: large SA/villi for diffusion of O₂/glucose/amino acids IN and CO₂/urea OUT (blood NEVER mixes!).",
          "Amniotic fluid: cushions/protects against mechanical shock."
        ],
        "scheme": [
          [
            "1",
            "<b>Oestrogen</b> (from ovaries) stimulates repair and <b>thickening of the uterus lining</b>",
            1
          ],
          [
            "2",
            "<b>Progesterone</b> <b>maintains the thick uterus lining</b> ready for implantation (if no fertilisation, progesterone falls and lining sheds)",
            1
          ],
          [
            "3",
            "<b>Placenta</b> has a large surface area / thin barrier allowing diffusion of <b>oxygen, glucose and amino acids</b> from mother’s blood to fetal blood",
            1
          ],
          [
            "4",
            "Placenta also allows waste <b>carbon dioxide and urea</b> to diffuse from fetal blood to mother’s blood",
            1
          ],
          [
            "5",
            "Mother’s and fetal blood <b>never mix directly</b> (protects against high pressure / blood group mismatch)",
            1
          ],
          [
            "6",
            "<b>Amniotic fluid</b> cushions and protects the fetus from <b>mechanical shock/bumps</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP5: <b>REJECT</b> “mother’s blood flows into the baby”."
        ],
        "tip": "Double Award does NOT require FSH/LH details (Separate-only) — focus sharply on oestrogen, progesterone, placenta diffusion and amniotic fluid!"
      },
      {
        "id": "b3-3-monohybrid-genetic-crosses-pedigrees-and-xx-xy",
        "title": "Monohybrid genetic crosses, pedigrees and XX/XY",
        "spec": "3.22, 3.23, 3.24, 3.25, 3.26",
        "marks": 6,
        "question": "<p>In a family pedigree, two unaffected parents have a daughter with a recessive genetic condition (allele <b>a</b>; normal allele <b>A</b>).</p><p class=\"ask\">Explain how this pedigree proves the condition is recessive, draw a full genetic diagram to show the probability their next child will be an unaffected boy, and explain why previous children do not alter this probability.</p>",
        "guide": [
          "Two unaffected parents having an affected child proves both parents are <b>heterozygous carriers (Aa)</b> and the condition is recessive (aa).",
          "Cross Aa × Aa → 75% (¾) unaffected, 25% (¼) affected.",
          "Sex cross XX × XY → 50% (½) boy. Combined probability (if asked) = ¾ × ½ = ⅜ (37.5%).",
          "Fertilisation is random and independent every time."
        ],
        "scheme": [
          [
            "1",
            "If the condition were dominant, at least one parent would have to show it; two unaffected parents having an affected (aa) child proves both parents are <b>heterozygous carriers (Aa)</b>",
            1
          ],
          [
            "2",
            "Parent genotypes: <b>Aa × Aa</b> · Gametes: <b>A, a</b> and <b>A, a</b>",
            1
          ],
          [
            "3",
            "Offspring genotypes: <b>AA, Aa, Aa, aa</b> → phenotype ratio <b>3 unaffected : 1 affected</b> (75% unaffected)",
            1
          ],
          [
            "4",
            "Sex determination: eggs carry <b>X</b>; sperm carry <b>X or Y</b> (50:50) → <b>50% (½) chance of a boy (XY)</b>",
            1
          ],
          [
            "5",
            "Combined probability of an unaffected boy = ¾ × ½ = <b>⅜ (37.5%)</b>",
            1
          ],
          [
            "6",
            "Each fertilisation is a <b>random, independent event</b> so earlier children have no effect on future probabilities",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2–3: must match genotypes clearly to phenotypes.",
          "Allow 75% unaffected and 50% male stated clearly if combined fraction omitted (5/6)."
        ],
        "tip": "Pedigree shortcut: two UNAFFECTED parents + AFFECTED child = ALWAYS recessive (parents are heterozygous carriers Aa × Aa)!"
      },
      {
        "id": "b3-4-comparing-mitosis-and-meiosis",
        "title": "Comparing mitosis and meiosis",
        "spec": "3.28, 3.29, 3.30, 3.31",
        "marks": 5,
        "question": "<p>A human fertilised egg (zygote) contains 46 chromosomes and develops into an adult who later produces gametes.</p><p class=\"ask\">Compare mitosis and meiosis in terms of number of daughter cells, chromosome number, genetic variation and biological roles in the human life cycle.</p>",
        "guide": [
          "Mitosis: 1 division → 2 genetically identical <b>diploid (46)</b> cells (growth, repair, asexual).",
          "Meiosis: 2 divisions → 4 genetically different <b>haploid (23)</b> gametes.",
          "Fertilisation restores diploid number (23 + 23 = 46) and adds random variation."
        ],
        "scheme": [
          [
            "1",
            "<b>Mitosis</b> produces <b>2 daughter cells</b>; <b>meiosis</b> produces <b>4 daughter cells</b>",
            1
          ],
          [
            "2",
            "Mitosis produces <b>diploid cells (46 chromosomes)</b>; meiosis halves chromosome number to <b>haploid gametes (23 chromosomes)</b>",
            1
          ],
          [
            "3",
            "Mitosis produces <b>genetically identical</b> cells; meiosis produces <b>genetically different</b> cells (variation)",
            1
          ],
          [
            "4",
            "<b>Mitosis</b> is used for <b>growth, repair of damaged tissue, and asexual reproduction</b>",
            1
          ],
          [
            "5",
            "<b>Meiosis</b> occurs in testes/ovaries to produce <b>gametes</b> (sperm and eggs)",
            1
          ],
          [
            "6",
            "At fertilisation, two haploid gametes fuse (23 + 23) to <b>restore the diploid number (46)</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP2: must name diploid/46 and haploid/23.",
          "<b>Ignore</b> prophase/metaphase names (not required at IGCSE)."
        ],
        "tip": "Remember: MI-tosis = Makes Identical (2 diploid cells); MEI-osis = Makes Eggs & sperm (4 varied haploid cells)."
      },
      {
        "id": "b3-5-darwin-s-natural-selection-and-antibiotic-resist",
        "title": "Darwin’s natural selection and antibiotic-resistant bacteria",
        "spec": "3.34, 3.38, 3.39",
        "marks": 6,
        "question": "<p>MRSA is a strain of bacterium resistant to the antibiotic methicillin, which used to kill almost all infections effectively.</p><p class=\"ask\">Explain, using Darwin’s theory of evolution by natural selection, how a population of non-resistant bacteria evolves into a resistant population, and state why finishing antibiotic courses reduces this risk.</p>",
        "guide": [
          "Use the exact 5-step chain: random <b>mutation</b> → <b>variation</b> (resistant allele) → antibiotic kills non-resistant (<b>selection pressure</b>) → resistant bacteria <b>survive &amp; reproduce</b> → pass resistant <b>allele</b> on → frequency rises.",
          "NEVER write “immune” or “mutated on purpose”!"
        ],
        "scheme": [
          [
            "1",
            "A <b>random mutation</b> occurs in bacterial DNA, producing a new allele that confers <b>antibiotic resistance</b> (genetic variation)",
            1
          ],
          [
            "2",
            "When the antibiotic is used, it acts as a <b>selection pressure</b> killing non-resistant bacteria",
            1
          ],
          [
            "3",
            "Bacteria carrying the resistant allele are more likely to <b>survive</b> (and face less competition)",
            1
          ],
          [
            "4",
            "Survivors <b>reproduce</b> rapidly (binary fission)",
            1
          ],
          [
            "5",
            "They <b>pass the resistant allele</b> to their offspring",
            1
          ],
          [
            "6",
            "Over many generations, the <b>frequency of the resistant allele increases</b> until most of the population is resistant; finishing a full course ensures all bacteria are killed before partially resistant mutants multiply",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1: <b>REJECT</b> “bacteria mutate because they need to survive” — mutations are RANDOM and occur BEFORE antibiotic use!",
          "<b>REJECT</b> “bacteria become immune” — must write <b>resistant</b>!"
        ],
        "tip": "Never say bacteria “become immune” or “try to adapt” — ALWAYS write RANDOM MUTATION → SURVIVE → REPRODUCE → PASS ON RESISTANT ALLELE."
      }
    ]
  },
  {
    "id": "ecology",
    "num": 4,
    "section": "Section 4",
    "name": "Ecology & the Environment",
    "color": "#00695c",
    "questions": [
      {
        "id": "b4-1-corms-practical-random-quadrat-sampling-of-daisi",
        "title": "CORMS practical: random quadrat sampling of daisies",
        "spec": "4.2, 4.3, 4.4",
        "marks": 6,
        "question": "<p>A student wants to compare the population size of daisies on a sunny sports field and a shaded woodland clearing.</p><p class=\"ask\">Describe a valid, unbiased sampling method using quadrats to compare the two areas and estimate the total number of daisies on the 500 m² sports field.</p>",
        "guide": [
          "Grid with two tape measures + <b>random number generator</b> for coordinates (NEVER “throw randomly”!).",
          "Same quadrat size (e.g. 0.5 m × 0.5 m = 0.25 m²).",
          "Large sample size (≥ 10 quadrats) → calculate mean per quadrat → scale to total area."
        ],
        "scheme": [
          [
            "1",
            "Lay out two long tape measures at right angles to form a <b>grid</b> across each area",
            1
          ],
          [
            "2",
            "Use a <b>random number generator</b> to select x, y coordinates so quadrat placement is <b>unbiased / random</b>",
            1
          ],
          [
            "3",
            "Place a quadrat of fixed area (e.g. <b>0.5 m × 0.5 m = 0.25 m²</b>) at each coordinate and count the number of daisies inside",
            1
          ],
          [
            "4",
            "Take a <b>large number of repeats (at least 10 quadrats)</b> in both sunny and shaded areas to obtain a representative <b>mean</b>",
            1
          ],
          [
            "5",
            "Calculate mean daisies per m² (= mean per quadrat ÷ quadrat area)",
            1
          ],
          [
            "6",
            "Estimate total population = <b>mean per m² × total area (500 m²)</b> (and keep sampling time/season/quadrat size identical between sites)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2: <b>REJECT</b> “throw the quadrat over your shoulder with eyes closed” — biased!",
          "MP6: accept (total area ÷ quadrat area) × mean per quadrat."
        ],
        "tip": "Examiners AUTOMATICALLY reject “throwing quadrats” — ALWAYS write “tape-measure grid + random number generator coordinates”!"
      },
      {
        "id": "b4-2-food-chains-pyramids-of-biomass-and-energy-loss",
        "title": "Food chains, pyramids of biomass and energy loss",
        "spec": "4.6, 4.8, 4.9",
        "marks": 6,
        "question": "<p>In a grassland ecosystem, 100 000 kJ of energy is stored in grass biomass, 9 500 kJ in rabbits, and 850 kJ in foxes. Food chains rarely have more than four or five trophic levels.</p><p class=\"ask\">Calculate the percentage energy transfer from grass to rabbits, explain why pyramids of biomass are always pyramid-shaped whereas pyramids of numbers can be inverted, and explain three ways energy is lost between trophic levels.</p>",
        "guide": [
          "% transfer = (9500 ÷ 100 000) × 100 = 9.5%.",
          "Biomass = total dry mass of living material (always drops up the chain); numbers can invert (e.g. 1 oak tree → 1000 caterpillars).",
          "3 energy losses: respiration (heat), movement, undigested faeces/urine, uneaten parts (bones/roots)."
        ],
        "scheme": [
          [
            "1",
            "% transfer = (9500 ÷ 100 000) × 100 = <b>9.5%</b>",
            1
          ],
          [
            "2",
            "A <b>pyramid of biomass</b> shows total dry mass at each trophic level and always narrows upward because ~90% of energy/biomass is lost at each step",
            1
          ],
          [
            "3",
            "A <b>pyramid of numbers</b> can be inverted when one huge producer (e.g. an oak tree) supports hundreds of tiny primary consumers",
            1
          ],
          [
            "4",
            "Energy is lost via <b>respiration as heat</b> to the surroundings",
            1
          ],
          [
            "5",
            "Energy is lost in <b>undigested waste (faeces) and excretion (urine)</b>",
            1
          ],
          [
            "6",
            "Not all parts of an organism are eaten (e.g. bones, roots, fur) or energy is used in <b>movement</b> → too little energy remains to support more than 4–5 trophic levels",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>reject</b> vague “energy is used up” — specify respiration/heat or movement.",
          "MP1: allow 9.5% with clear working."
        ],
        "tip": "Always give specific biological losses: heat from RESPIRATION, undigested FAECES, EXCRETION (urine), and UNEATEN parts."
      },
      {
        "id": "b4-3-the-carbon-cycle-and-human-disruption",
        "title": "The carbon cycle and human disruption",
        "spec": "4.10, 4.13, 4.14",
        "marks": 6,
        "question": "<p>Atmospheric carbon dioxide levels have risen from ~280 ppm to over 420 ppm since 1800, driving global warming.</p><p class=\"ask\">Describe how carbon cycles naturally between the atmosphere, plants, animals and decomposers, and explain two human activities that have increased atmospheric CO₂ and two consequences of global warming.</p>",
        "guide": [
          "Photosynthesis removes CO₂; feeding transfers carbon compounds; respiration (plants/animals/decomposers) returns CO₂.",
          "Human activities: burning fossil fuels (combustion) + deforestation (less photosynthesis).",
          "Consequences: rising sea levels, habitat loss, extreme weather, altered species distribution."
        ],
        "scheme": [
          [
            "1",
            "<b>Photosynthesis</b> by green plants/algae is the only process removing CO₂ from the air (converting it into glucose/biomass)",
            1
          ],
          [
            "2",
            "Carbon passes along food chains when animals <b>feed</b> on plants/other animals",
            1
          ],
          [
            "3",
            "Plants, animals and <b>decomposers (bacteria/fungi)</b> return CO₂ to the air via <b>respiration</b>",
            1
          ],
          [
            "4",
            "Human activity 1: <b>combustion of fossil fuels</b> (coal, oil, gas) releases stored carbon as CO₂",
            1
          ],
          [
            "5",
            "Human activity 2: <b>deforestation</b> reduces photosynthesis (less CO₂ absorbed) and burning/rotting felled trees releases CO₂",
            1
          ],
          [
            "6",
            "Enhanced greenhouse effect traps more infrared radiation → <b>melting ice caps / rising sea levels, habitat loss, droughts/extreme weather, or species migration/extinction</b> (any 2)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: must explicitly state decomposers <b>respire</b> (not just “rot”).",
          "MP6: <b>reject</b> “destroys the ozone layer”."
        ],
        "tip": "Remember: Photosynthesis = ONLY process removing CO₂; Respiration + Combustion = processes returning CO₂."
      },
      {
        "id": "b4-4-eutrophication-from-fertiliser-runoff-and-sewage",
        "title": "Eutrophication from fertiliser runoff and sewage",
        "spec": "4.16, 4.17",
        "marks": 6,
        "question": "<p>After heavy rain washes excess nitrate fertiliser from farmland into a nearby lake, the water turns bright green and weeks later hundreds of dead fish float to the surface.</p><p class=\"ask\">Explain, step by step, how fertiliser leaching leads to eutrophication and the death of aquatic animals.</p>",
        "guide": [
          "Follow the exact 6-step eutrophication sequence — do not skip a single link!",
          "Nitrates leached → algal bloom → blocks light → submerged plants die → <b>decomposer bacteria multiply &amp; respire aerobically</b> → dissolved O₂ depleted → fish suffocate."
        ],
        "scheme": [
          [
            "1",
            "Excess <b>nitrate (and phosphate) ions</b> are leached/washed into the lake",
            1
          ],
          [
            "2",
            "Rapid growth of surface algae forms an <b>algal bloom</b>",
            1
          ],
          [
            "3",
            "The algal bloom <b>blocks sunlight</b> from reaching submerged aquatic plants below",
            1
          ],
          [
            "4",
            "Underwater plants <b>cannot photosynthesise and die</b>",
            1
          ],
          [
            "5",
            "<b>Decomposer bacteria</b> feed on the dead plants/algae, multiply rapidly, and <b>respire aerobically</b>",
            1
          ],
          [
            "6",
            "Decomposers use up the <b>dissolved oxygen</b> in the water → fish and aquatic animals cannot respire aerobically and die",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP5–6: <b>REJECT</b> “algae directly use up all the oxygen” or “fertiliser poisons the fish directly” — must name <b>decomposer aerobic respiration</b>!"
        ],
        "tip": "The #1 mark-earning link in eutrophication: DECOMPOSER BACTERIA multiplying and RESPIRING AEROBICALLY to deplete dissolved oxygen!"
      },
      {
        "id": "b4-5-biological-consequences-of-deforestation",
        "title": "Biological consequences of deforestation",
        "spec": "4.17",
        "marks": 5,
        "question": "<p>Large areas of tropical rainforest are cleared each year for cattle ranching and timber.</p><p class=\"ask\">Explain four distinct biological or environmental consequences of large-scale deforestation.</p>",
        "guide": [
          "Cover the 4 Edexcel spec pillars: (1) <b>leaching</b> of minerals, (2) <b>soil erosion</b>, (3) <b>water cycle</b> disturbance, (4) <b>O₂/CO₂ atmospheric imbalance</b> (plus biodiversity loss)."
        ],
        "scheme": [
          [
            "1",
            "<b>Soil erosion:</b> without tree roots binding the soil and canopy intercepting heavy rain, topsoil is washed away",
            1
          ],
          [
            "2",
            "<b>Leaching:</b> rainwater washes soluble mineral ions (e.g. nitrates) out of the exposed soil so it becomes infertile",
            1
          ],
          [
            "3",
            "<b>Disturbance of water cycle:</b> fewer trees means less <b>transpiration</b> → less water vapour enters the air → reduced rainfall / droughts (or flooding from fast runoff)",
            1
          ],
          [
            "4",
            "<b>Disturbance of O₂ / CO₂ balance:</b> fewer trees carry out <b>photosynthesis</b> (less CO₂ removed, less O₂ released) and burning/decaying trees release extra CO₂",
            1
          ],
          [
            "5",
            "<b>Loss of biodiversity:</b> destruction of habitats threatens forest species with extinction",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "Give at least 4 distinct pillars with brief mechanism for full 5 marks."
        ],
        "tip": "Memorise the 4 exact Edexcel deforestation words: LEACHING · SOIL EROSION · WATER CYCLE (transpiration) · CO₂/O₂ BALANCE!"
      }
    ]
  },
  {
    "id": "resources",
    "num": 5,
    "section": "Section 5",
    "name": "Use of Biological Resources",
    "color": "#2e7d32",
    "questions": [
      {
        "id": "b5-1-maximising-crop-yield-in-glasshouses-and-pest-co",
        "title": "Maximising crop yield in glasshouses and pest control",
        "spec": "5.1, 5.2, 5.3, 5.4",
        "marks": 6,
        "question": "<p>Commercial pepper growers use heated glasshouses enriched with carbon dioxide, add NPK fertilisers, and release predatory mites instead of spraying chemical insecticides.</p><p class=\"ask\">Explain how controlling glasshouse conditions and fertilisers increases crop yield, and evaluate the advantages and disadvantages of biological control compared with chemical pesticides.</p>",
        "guide": [
          "Link CO₂, light and optimum temperature to faster photosynthesis &amp; enzyme activity → more glucose → faster growth.",
          "Link nitrates (amino acids/proteins) and Mg²⁺ (chlorophyll).",
          "Compare biological control (specific, no toxic residue, self-sustaining vs slower, never 100% kill, predator may become pest) with pesticides."
        ],
        "scheme": [
          [
            "1",
            "Higher <b>CO₂ concentration</b> and artificial lighting remove limiting factors so <b>photosynthesis rate increases</b>",
            1
          ],
          [
            "2",
            "Heaters keep temperature near the <b>optimum for photosynthetic enzymes</b> → more glucose for growth/fruit yield",
            1
          ],
          [
            "3",
            "<b>Fertilisers</b> supply mineral ions: <b>nitrates</b> to make amino acids/proteins and <b>magnesium</b> to make chlorophyll",
            1
          ],
          [
            "4",
            "<b>Biological control advantage:</b> specific to the pest, no toxic chemical pollution/bioaccumulation, pests do not evolve chemical resistance, self-sustaining",
            1
          ],
          [
            "5",
            "<b>Biological control disadvantage:</b> slower-acting, never eliminates 100% of pests, introduced predator could escape and harm native species",
            1
          ],
          [
            "6",
            "<b>Chemical pesticide contrast:</b> kills pests immediately/completely, but can harm beneficial insects (bees), bioaccumulate in food chains, or lead to resistant pests",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: must link mineral ion to its biological molecule (e.g. nitrate → protein).",
          "<b>Max 4</b> if no disadvantage of biological control is given."
        ],
        "tip": "Always link glasshouse conditions directly to PHOTOSYNTHESIS → MORE GLUCOSE → MORE GROWTH/BIOMASS."
      },
      {
        "id": "b5-2-industrial-fermenters-and-making-yoghurt-penicil",
        "title": "Industrial fermenters and making yoghurt/penicillin",
        "spec": "5.7, 5.8",
        "marks": 6,
        "question": "<p>Industrial fermenters are large stainless-steel vessels used to grow microorganisms such as <i>Penicillium</i> (for antibiotics) or transgenic bacteria (for human insulin).</p><p class=\"ask\">Explain the purpose of five key design features of an industrial fermenter: steam sterilisation, water-filled cooling jacket, motor-driven paddles, air sparger/filter, and pH/nutrient probes.</p>",
        "guide": [
          "Explain each of the 5 features clearly in terms of enzymes, respiration, competition and yield.",
          "Remember: the water jacket COOLS (removes heat from microbial respiration!)."
        ],
        "scheme": [
          [
            "1",
            "<b>Steam sterilisation (aseptic precautions):</b> kills unwanted contaminating microorganisms that would <b>compete for nutrients/O₂</b> or contaminate the product",
            1
          ],
          [
            "2",
            "<b>Water-filled cooling jacket:</b> removes excess thermal energy released by <b>microbial respiration</b>, keeping temperature at the <b>optimum</b> so enzymes do not <b>denature</b>",
            1
          ],
          [
            "3",
            "<b>Motor-driven paddles (stirrer):</b> mix nutrients, oxygen and microorganisms evenly and keep temperature uniform throughout",
            1
          ],
          [
            "4",
            "<b>Filtered air supply (sparger):</b> supplies sterile <b>oxygen for aerobic respiration</b> (filtered to keep out airborne microbes)",
            1
          ],
          [
            "5",
            "<b>pH probe &amp; acid/alkali inlets:</b> maintain <b>optimum pH</b> so enzymes do not denature",
            1
          ],
          [
            "6",
            "<b>Nutrient inlet:</b> supplies glucose/amino acids needed for respiration and rapid growth/reproduction",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2: <b>REJECT</b> “water jacket heats the fermenter” — microbial respiration generates heat, so the jacket COOLS it!"
        ],
        "tip": "Every fermenter feature boils down to two goals: keeping ENZYMES at optimum T &amp; pH, and stopping CONTAMINANTS competing!"
      },
      {
        "id": "b5-3-selective-breeding-vs-natural-selection-and-inbr",
        "title": "Selective breeding vs natural selection and inbreeding risks",
        "spec": "5.10, 5.11",
        "marks": 5,
        "question": "<p>Modern wheat varieties produce far larger grain heads than wild grasses thanks to thousands of years of selective breeding.</p><p class=\"ask\">Describe how farmers selectively breed wheat for high grain yield and disease resistance, and explain two genetic disadvantages of long-term selective breeding.</p>",
        "guide": [
          "4-step selective breeding recipe: choose parents with desired traits → cross-breed → select best offspring → <b>repeat over many generations</b>.",
          "Disadvantages: <b>reduced genetic variation / smaller gene pool</b> (inbreeding) → recessive genetic disorders + vulnerability to new diseases/climate change."
        ],
        "scheme": [
          [
            "1",
            "Choose parent wheat plants showing the highest <b>grain yield</b> and strongest <b>disease resistance</b>",
            1
          ],
          [
            "2",
            "<b>Cross-pollinate / breed</b> these selected parents together",
            1
          ],
          [
            "3",
            "Grow the seeds and <b>select the offspring</b> that display both desired traits most strongly",
            1
          ],
          [
            "4",
            "<b>Repeat this process over many generations</b> until all plants consistently show high yield and resistance",
            1
          ],
          [
            "5",
            "Disadvantage 1: <b>inbreeding reduces genetic variation / narrows the gene pool</b>",
            1
          ],
          [
            "6",
            "Disadvantage 2: increased risk of harmful <b>recessive disorders</b> OR whole crop wiped out if a new pathogen/environmental change arrives",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP4: “repeat over many generations” is essential for full method marks."
        ],
        "tip": "Never forget the two killer marks on selective breeding: (1) repeat over MANY GENERATIONS, and (2) reduces the GENE POOL / genetic variation."
      },
      {
        "id": "b5-4-genetic-modification-producing-human-insulin-in-",
        "title": "Genetic modification: producing human insulin in bacteria",
        "spec": "5.12, 5.13, 5.14, 5.15",
        "marks": 6,
        "question": "<p>People with Type 1 diabetes require daily injections of human insulin, which is now manufactured by genetically modified (transgenic) bacteria.</p><p class=\"ask\">Describe step by step how bacteria are genetically modified to produce human insulin, naming the two enzymes and the vector used, and state two advantages over extracting insulin from pigs.</p>",
        "guide": [
          "Name <b>restriction enzyme</b> (cuts out human insulin gene AND opens bacterial <b>plasmid</b> — SAME enzyme!).",
          "Name <b>DNA ligase</b> (joins gene into plasmid → <b>recombinant DNA</b>).",
          "Insert recombinant plasmid into bacteria → grow in <b>fermenter</b> → harvest insulin.",
          "Advantages: exact human protein (no allergic reaction), huge cheap yield, ethically acceptable to all."
        ],
        "scheme": [
          [
            "1",
            "Cut out the human insulin gene from human DNA using a <b>restriction enzyme</b>",
            1
          ],
          [
            "2",
            "Extract a bacterial <b>plasmid (vector)</b> and cut it open using the <b>same restriction enzyme</b> (leaving complementary sticky ends)",
            1
          ],
          [
            "3",
            "Insert the insulin gene into the plasmid and join/seal them with <b>DNA ligase</b> to form <b>recombinant DNA</b>",
            1
          ],
          [
            "4",
            "Transfer the recombinant plasmid back into a bacterium (creating a <b>transgenic</b> organism)",
            1
          ],
          [
            "5",
            "Culture the modified bacteria in an industrial <b>fermenter</b> so they divide rapidly and produce large quantities of human insulin",
            1
          ],
          [
            "6",
            "Advantages: identical to <b>human insulin</b> (less allergic reaction/rejection), faster/cheaper mass production, no animal slaughter (acceptable to vegetarians/religious groups) (any 2)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1–3: <b>REJECT</b> mixing up restriction (cuts) and ligase (joins), or saying plasmid is inside a bacterial nucleus!"
        ],
        "tip": "Remember: Restriction = Scissors (cuts); Ligase = Glue (joins); Plasmid = Vector (circular DNA in bacterial cytoplasm)."
      },
      {
        "id": "b5-5-evaluating-genetically-modified-gm-crops",
        "title": "Evaluating genetically modified (GM) crops",
        "spec": "5.16",
        "marks": 5,
        "question": "<p>Scientists have engineered Golden Rice (enriched with beta-carotene for Vitamin A) and Bt maize (which produces a bacterial toxin that kills caterpillar pests).</p><p class=\"ask\">Evaluate the use of genetically modified crops in agriculture by discussing both benefits and biological or ethical concerns.</p>",
        "guide": [
          "Give at least 2 clear benefits (higher yield, pest/herbicide resistance → less pesticide spraying, added nutritional value, drought/frost tolerance).",
          "Give at least 2 clear concerns (genes escaping to wild relatives → “superweeds”, harm to non-target insects/biodiversity, unknown long-term health effects, seed monopoly cost to farmers).",
          "End with a brief balanced judgement."
        ],
        "scheme": [
          [
            "1",
            "Benefit 1: <b>pest resistance</b> (e.g. Bt maize) reduces the need to spray chemical pesticides, cutting pollution and boosting crop yield",
            1
          ],
          [
            "2",
            "Benefit 2: <b>added nutritional value</b> (e.g. Vitamin A in Golden Rice) helps prevent deficiency diseases in developing regions",
            1
          ],
          [
            "3",
            "Benefit 3: herbicide, drought or frost resistance allows crops to grow in harsher climates and improves food security",
            1
          ],
          [
            "4",
            "Concern 1: engineered genes could cross-pollinate into wild plants creating <b>herbicide-resistant “superweeds”</b>",
            1
          ],
          [
            "5",
            "Concern 2: pest-killing toxins or fewer weeds may harm <b>beneficial/non-target insects</b> (e.g. bees) and reduce <b>biodiversity</b>",
            1
          ],
          [
            "6",
            "Concern 3: farmers may become financially dependent on buying patented GM seeds each year, and some consumers worry about unknown long-term effects",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "<b>Max 3</b> if the answer is one-sided (only benefits OR only concerns)."
        ],
        "tip": "Any “Evaluate” 5–6 marker REQUIRES both sides (benefits AND concerns) plus a short concluding judgement!"
      }
    ]
  }
];
