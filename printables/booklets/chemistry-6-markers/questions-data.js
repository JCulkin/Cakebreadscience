// Chemistry Long Answer Practice (4–6 mark questions) — Cakebread Science.
// 100% original Edexcel International GCSE Double Award (with Single Award filter) questions.
// Shared by index.html and learned.html. Do not rename question ids once students have answered them.
const TOPICS = [
  {
    "id": "principles",
    "num": 1,
    "section": "Section 1",
    "name": "Principles of Chemistry",
    "color": "#a50019",
    "questions": [
      {
        "id": "c1-1-particle-model-diffusion-and-ammonia-hcl-ring",
        "title": "Particle model, diffusion and ammonia–HCl ring",
        "spec": "1.1, 1.3",
        "marks": 6,
        "question": "<p>Cotton wool soaked in concentrated ammonia solution (NH₃, M<sub>r</sub> = 17) is placed at one end of a long horizontal glass tube, and cotton wool soaked in concentrated hydrochloric acid (HCl, M<sub>r</sub> = 36.5) is placed at the other end. After two minutes a white ring of solid ammonium chloride forms closer to the HCl end.</p><p class=\"ask\">Explain, in terms of particles, how the white ring forms and why it forms nearer the hydrochloric acid end.</p>",
        "guide": [
          "Define <b>diffusion</b> (random movement from high to low concentration).",
          "Compare the relative molecular masses (M<sub>r</sub>) of NH₃ and HCl.",
          "Link lower mass to higher average particle speed.",
          "Name the reaction product forming the white solid ring."
        ],
        "scheme": [
          [
            "1",
            "Gas particles move <b>randomly</b> in all directions",
            1
          ],
          [
            "2",
            "NH₃ and HCl molecules <b>diffuse</b> along the tube from high to low concentration",
            1
          ],
          [
            "3",
            "When NH₃ and HCl particles collide they react to form solid white <b>ammonium chloride (NH₄Cl)</b>",
            1
          ],
          [
            "4",
            "NH₃ has a <b>smaller relative molecular mass (M<sub>r</sub> = 17)</b> than HCl (36.5)",
            1
          ],
          [
            "5",
            "Therefore NH₃ molecules move/diffuse <b>faster</b> on average than HCl molecules",
            1
          ],
          [
            "6",
            "So NH₃ travels a <b>greater distance</b> in the same time, meeting HCl nearer the HCl end",
            1
          ],
          [
            "7",
            "State equation: NH₃(g) + HCl(g) → NH₄Cl(s)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 7",
        "notes": [
          "MP2: <b>reject</b> particles “want” to spread out.",
          "MP4–5: must compare mass/M<sub>r</sub> AND speed for both marks.",
          "<b>Max 4</b> if no explanation of why the ring is off-centre."
        ],
        "tip": "Always compare M<sub>r</sub> explicitly (17 vs 36.5) — “lighter molecules diffuse faster” earns the comparison mark."
      },
      {
        "id": "c1-2-paper-chromatography-and-rf-values",
        "title": "Paper chromatography and Rf values",
        "spec": "1.10, 1.11, 1.12",
        "marks": 6,
        "question": "<p>A student wants to check whether an unknown green food dye X contains banned blue dye B or safe yellow dye Y using paper chromatography.</p><p class=\"ask\">Describe how to carry out the chromatography safely and accurately, and explain how the chromatogram and R<sub>f</sub> values identify the dyes in X.</p>",
        "guide": [
          "Explain why the start line is drawn in <b>pencil</b>, not ink.",
          "State where the solvent level must sit relative to the pencil line.",
          "Give the R<sub>f</sub> formula and explain how pure vs mixture spots look.",
          "Compare spot heights / R<sub>f</sub> values of X against reference dyes B and Y."
        ],
        "scheme": [
          [
            "1",
            "Draw a horizontal baseline near the bottom of chromatography paper in <b>pencil</b> (graphite is insoluble so will not run)",
            1
          ],
          [
            "2",
            "Spot X alongside reference spots B and Y on the baseline",
            1
          ],
          [
            "3",
            "Place paper in a beaker with <b>solvent level BELOW the pencil line</b> so spots do not dissolve directly into the solvent",
            1
          ],
          [
            "4",
            "Remove paper before solvent reaches the top and mark the <b>solvent front</b>",
            1
          ],
          [
            "5",
            "Calculate <b>R<sub>f</sub> = distance moved by spot ÷ distance moved by solvent front</b>",
            1
          ],
          [
            "6",
            "If X separates into <b>two or more spots</b> it is a mixture (one spot = pure)",
            1
          ],
          [
            "7",
            "A spot in X matching the exact height / <b>same R<sub>f</sub> value</b> as B or Y identifies that dye",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 7",
        "notes": [
          "MP1: <b>reject</b> “pencil doesn’t smudge” — must say <b>insoluble</b>.",
          "MP5: <b>reject</b> inverted formula.",
          "<b>Ignore</b> using a lid unless linked to volatile solvents."
        ],
        "tip": "Never forget the two classic chromatography trap marks: pencil is INSOLUBLE, and solvent must stay BELOW the pencil line."
      },
      {
        "id": "c1-3-atomic-structure-isotopes-and-relative-atomic-ma",
        "title": "Atomic structure, isotopes and relative atomic mass",
        "spec": "1.14, 1.16, 1.17",
        "marks": 5,
        "question": "<p>Naturally occurring chlorine consists of 75% chlorine-35 (³⁵₁₇Cl) and 25% chlorine-37 (³⁷₁₇Cl).</p><p class=\"ask\">Compare the atomic structures of these two isotopes, explain why they have identical chemical properties, and calculate the relative atomic mass (A<sub>r</sub>) of chlorine.</p>",
        "guide": [
          "State protons, neutrons and electrons for both ³⁵Cl and ³⁷Cl.",
          "Link chemical properties to the <b>number of outer-shell electrons</b>.",
          "Show the weighted average formula: (75×35 + 25×37) ÷ 100."
        ],
        "scheme": [
          [
            "1",
            "Both isotopes have <b>17 protons</b> and <b>17 electrons</b>",
            1
          ],
          [
            "2",
            "³⁵Cl has <b>18 neutrons</b> whereas ³⁷Cl has <b>20 neutrons</b>",
            1
          ],
          [
            "3",
            "Isotopes are atoms of the same element with the same proton number but different neutron numbers",
            1
          ],
          [
            "4",
            "Both have the <b>same electronic configuration (2,8,7) / same number of outer electrons</b>, so they react identically",
            1
          ],
          [
            "5",
            "A<sub>r</sub> = ((75 × 35) + (25 × 37)) ÷ 100",
            1
          ],
          [
            "6",
            "A<sub>r</sub> = (2625 + 925) ÷ 100 = <b>35.5</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP4: <b>reject</b> “same atomic mass”.",
          "MP6: <b>reject</b> 35.5 g (A<sub>r</sub> has no units).",
          "Correct final answer 35.5 with working scores MP5–6."
        ],
        "tip": "A<sub>r</sub> has NO units, and isotopes react identically because they have the exact same outer-shell electron arrangement."
      },
      {
        "id": "c1-4-electronic-configurations-and-the-periodic-table",
        "title": "Electronic configurations and the Periodic Table",
        "spec": "1.18, 1.19, 1.24",
        "marks": 5,
        "question": "<p>Element X has atomic number 11, element Y has atomic number 17, and element Z has atomic number 18.</p><p class=\"ask\">Give the electronic configuration of X, Y and Z, identify which are metals or non-metals, and explain why Z is chemically unreactive.</p>",
        "guide": [
          "Fill shells 2, 8, 8… up to element 20.",
          "Match Group number to outer electrons and Period to number of shells.",
          "Explain noble gas inertness in terms of a <b>full outer shell of electrons</b>."
        ],
        "scheme": [
          [
            "1",
            "X = <b>2, 8, 1</b> (Group 1, Period 3 — <b>metal</b>)",
            1
          ],
          [
            "2",
            "Y = <b>2, 8, 7</b> (Group 7, Period 3 — <b>non-metal</b>)",
            1
          ],
          [
            "3",
            "Z = <b>2, 8, 8</b> (Group 0, Period 3 — <b>non-metal / noble gas</b>)",
            1
          ],
          [
            "4",
            "Z already has a <b>full outer shell of 8 electrons</b> (stable electronic configuration)",
            1
          ],
          [
            "5",
            "So Z does <b>not easily lose, gain or share electrons</b>",
            1
          ],
          [
            "6",
            "Therefore Z does not form chemical bonds / is inert",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP4: <b>allow</b> “complete outer energy level”.",
          "MP5: <b>reject</b> “Z is happy” — use “stable” or “full outer shell”."
        ],
        "tip": "Never say atoms “want” or are “happy” — say they have a full outer shell so do not readily lose, gain or share electrons."
      },
      {
        "id": "c1-5-empirical-formula-of-magnesium-oxide-crucible-pr",
        "title": "Empirical formula of magnesium oxide (crucible practical)",
        "spec": "1.31, 1.32, 1.36",
        "marks": 6,
        "question": "<p>A student burns 0.48 g of clean magnesium ribbon in a lidded crucible to form 0.80 g of white magnesium oxide (A<sub>r</sub>: Mg = 24, O = 16).</p><p class=\"ask\">Explain two practical steps needed to make the result accurate, and calculate the empirical formula of magnesium oxide from these masses.</p>",
        "guide": [
          "Explain why the lid is lifted briefly during heating (let O₂ in) yet kept mostly on (stop white MgO smoke escaping).",
          "Mention heating to <b>constant mass</b> to ensure complete reaction.",
          "Find mass of O combined (= 0.80 − 0.48 g), then divide each mass by A<sub>r</sub>."
        ],
        "scheme": [
          [
            "1",
            "<b>Lift the lid briefly</b> with tongs to allow air / <b>oxygen</b> to enter and react",
            1
          ],
          [
            "2",
            "Replace lid quickly to prevent white <b>MgO smoke / product escaping</b>",
            1
          ],
          [
            "3",
            "Reheat and reweigh until <b>constant mass</b> to ensure all Mg has reacted",
            1
          ],
          [
            "4",
            "Mass of oxygen combined = 0.80 − 0.48 = <b>0.32 g</b>",
            1
          ],
          [
            "5",
            "Moles Mg = 0.48 ÷ 24 = <b>0.020 mol</b>; Moles O = 0.32 ÷ 16 = <b>0.020 mol</b>",
            1
          ],
          [
            "6",
            "Simplest whole-number ratio = 1 : 1 → empirical formula = <b>MgO</b>",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4–6: allow ECF from arithmetic slip in mass of O.",
          "<b>Max 4</b> if no practical accuracy steps are given."
        ],
        "tip": "Always subtract starting Mg mass from final crucible mass to get the mass of OXYGEN that combined!"
      },
      {
        "id": "c1-6-reacting-masses-and-percentage-yield",
        "title": "Reacting masses and percentage yield",
        "spec": "1.28, 1.29, 1.30",
        "marks": 6,
        "question": "<p>Calcium carbonate decomposes on strong heating: CaCO₃(s) → CaO(s) + CO₂(g). A factory heats 250 g of CaCO₃ and collects 112 g of CaO (A<sub>r</sub>: Ca = 40, C = 12, O = 16).</p><p class=\"ask\">Calculate the theoretical maximum mass of CaO, calculate the percentage yield, and suggest two reasons why the actual yield is less than 100%.</p>",
        "guide": [
          "Step 1: Find M<sub>r</sub>(CaCO₃) and M<sub>r</sub>(CaO).",
          "Step 2: Moles CaCO₃ = mass ÷ M<sub>r</sub> → 1:1 mole ratio → theoretical mass CaO.",
          "Step 3: % yield = (actual ÷ theoretical) × 100.",
          "Give two practical reasons (incomplete reaction, loss during transfer, side reactions)."
        ],
        "scheme": [
          [
            "1",
            "M<sub>r</sub>(CaCO₃) = 40 + 12 + 48 = <b>100</b>; M<sub>r</sub>(CaO) = 40 + 16 = <b>56</b>",
            1
          ],
          [
            "2",
            "Moles CaCO₃ = 250 ÷ 100 = <b>2.5 mol</b>",
            1
          ],
          [
            "3",
            "1:1 ratio → theoretical mass CaO = 2.5 × 56 = <b>140 g</b>",
            1
          ],
          [
            "4",
            "% yield = (112 ÷ 140) × 100 = <b>80%</b>",
            1
          ],
          [
            "5",
            "Reason 1: reaction may be <b>incomplete</b> / impure limestone / reversible",
            1
          ],
          [
            "6",
            "Reason 2: some product <b>lost during transfer</b> or side reactions occurred",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "Allow ECF from M<sub>r</sub> or moles.",
          "<b>Reject</b> % yield &gt; 100%.",
          "<b>Max 4</b> if no reasons for &lt;100% yield are stated."
        ],
        "tip": "Structure every reacting-mass answer as: M<sub>r</sub> → Moles → Ratio → Mass → % Yield."
      },
      {
        "id": "c1-7-ionic-bonding-in-magnesium-chloride-mgcl",
        "title": "Ionic bonding in magnesium chloride (MgCl₂)",
        "spec": "1.37, 1.39, 1.40",
        "marks": 6,
        "question": "<p>Magnesium (Group 2, 2,8,2) reacts with chlorine (Group 7, 2,8,7) to form solid magnesium chloride, MgCl₂.</p><p class=\"ask\">Describe in terms of electrons how magnesium and chlorine atoms form MgCl₂, and explain why ionic bonding holds the compound together strongly.</p>",
        "guide": [
          "State how many electrons each magnesium atom loses and what ion forms.",
          "State why TWO chlorine atoms are needed and what ions form.",
          "Define ionic bonding as <b>strong electrostatic attraction between oppositely charged ions</b>."
        ],
        "scheme": [
          [
            "1",
            "Each magnesium atom <b>loses 2 outer electrons</b>",
            1
          ],
          [
            "2",
            "forming a <b>Mg²⁺ ion</b> (2,8, full outer shell)",
            1
          ],
          [
            "3",
            "<b>Two</b> chlorine atoms each <b>gain 1 electron</b>",
            1
          ],
          [
            "4",
            "forming two <b>Cl⁻ ions</b> (2,8,8, full outer shells)",
            1
          ],
          [
            "5",
            "Ionic bonding is the <b>strong electrostatic attraction</b> between oppositely charged ions (Mg²⁺ and Cl⁻)",
            1
          ],
          [
            "6",
            "The ions pack into a regular <b>giant ionic lattice</b> in 3D",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1–4: <b>reject</b> any mention of “sharing electrons” or “molecules”.",
          "MP5: must say <b>oppositely charged ions</b> (not “atoms”)."
        ],
        "tip": "NEVER write “molecules” or “sharing” for an ionic compound — always say electron TRANSFER and oppositely charged IONS."
      },
      {
        "id": "c1-8-melting-points-and-electrical-conductivity-of-io",
        "title": "Melting points and electrical conductivity of ionic compounds",
        "spec": "1.42, 1.43",
        "marks": 6,
        "question": "<p>Sodium chloride (NaCl) has a melting point of 801 °C. Solid NaCl does not conduct electricity, but molten NaCl and aqueous NaCl(aq) conduct well.</p><p class=\"ask\">Explain the high melting point and the difference in electrical conductivity between solid and molten/aqueous sodium chloride.</p>",
        "guide": [
          "Name the structure: <b>giant ionic lattice</b>.",
          "Explain melting point using strong electrostatic forces between oppositely charged ions + lots of energy.",
          "For conductivity, focus on whether <b>ions are free to move</b> (NOT electrons!)."
        ],
        "scheme": [
          [
            "1",
            "NaCl has a <b>giant ionic lattice</b> structure",
            1
          ],
          [
            "2",
            "There are <b>strong electrostatic forces of attraction</b> between oppositely charged Na⁺ and Cl⁻ ions",
            1
          ],
          [
            "3",
            "A <b>large amount of thermal energy</b> is needed to overcome these strong attractions → high melting point",
            1
          ],
          [
            "4",
            "In <b>solid</b> NaCl, ions are held in <b>fixed positions</b> and cannot move → does not conduct",
            1
          ],
          [
            "5",
            "When <b>molten or dissolved in water</b>, the lattice breaks down so <b>ions are free to move</b>",
            1
          ],
          [
            "6",
            "Mobile charged ions can carry electrical charge / flow as an electric current",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP5–6: <b>REJECT</b> “free/delocalised electrons move in molten NaCl” — this loses conductivity marks!",
          "<b>Max 4</b> if only melting point or only conductivity is explained."
        ],
        "tip": "The #1 chemistry exam trap: ionic liquids conduct via FREE-MOVING IONS, never delocalised electrons!"
      },
      {
        "id": "c1-9-simple-molecular-covalent-boiling-points-halogen",
        "title": "Simple molecular covalent boiling points (halogens / water)",
        "spec": "1.44, 1.47, 1.48",
        "marks": 5,
        "question": "<p>Methane (CH₄, M<sub>r</sub> = 16) boils at −162 °C, whereas octane (C₈H₁₈, M<sub>r</sub> = 114) boils at +126 °C. Neither conducts electricity as a liquid.</p><p class=\"ask\">Explain why methane has a very low boiling point, why octane has a higher boiling point than methane, and why neither conducts electricity.</p>",
        "guide": [
          "Name the structure: <b>simple molecular</b>.",
          "Distinguish strong covalent bonds INSIDE molecules from <b>weak intermolecular forces</b> BETWEEN molecules.",
          "Link larger M<sub>r</sub> to stronger intermolecular forces.",
          "Explain non-conductivity (neutral molecules, no free ions or delocalised electrons)."
        ],
        "scheme": [
          [
            "1",
            "Both have <b>simple molecular</b> structures",
            1
          ],
          [
            "2",
            "Boiling overcomes <b>weak intermolecular forces</b> between molecules (covalent bonds inside molecules do NOT break)",
            1
          ],
          [
            "3",
            "Methane has a small M<sub>r</sub> so intermolecular forces are very weak → little energy needed → low boiling point",
            1
          ],
          [
            "4",
            "Octane has a <b>larger relative molecular mass (M<sub>r</sub>)</b> so <b>stronger intermolecular forces</b> between molecules",
            1
          ],
          [
            "5",
            "More energy is needed to overcome them → higher boiling point",
            1
          ],
          [
            "6",
            "Neither conducts because molecules are electrically neutral / have <b>no free ions or delocalised electrons</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP2: <b>REJECT</b> “covalent bonds break when methane boils” — kills MP2–3!"
        ],
        "tip": "Boiling a simple molecular substance NEVER breaks covalent bonds — ONLY weak intermolecular forces!"
      },
      {
        "id": "c1-10-comparing-diamond-graphite-and-c60-fullerene",
        "title": "Comparing diamond, graphite and C60 fullerene",
        "spec": "1.49, 1.50, 1.51",
        "marks": 6,
        "question": "<p>Diamond, graphite and C₆₀ fullerene are all allotropes of carbon, yet diamond is very hard and insulating, graphite is soft and conducts electricity, and C₆₀ has a much lower melting point.</p><p class=\"ask\">Explain these differences in properties in terms of their structures and bonding.</p>",
        "guide": [
          "Diamond: giant covalent, each C forms <b>4 covalent bonds</b>, rigid 3D lattice, no delocalised electrons.",
          "Graphite: giant covalent, each C forms <b>3 covalent bonds</b> in hexagonal layers, weak forces between layers slide, 1 <b>delocalised electron</b> per C.",
          "C₆₀ fullerene: <b>simple molecular</b> (hollow 60-C spheres), weak intermolecular forces between molecules."
        ],
        "scheme": [
          [
            "1",
            "<b>Diamond:</b> giant covalent structure where each carbon forms <b>4 strong covalent bonds</b> in a rigid 3D lattice → very hard &amp; high melting point",
            1
          ],
          [
            "2",
            "Diamond has <b>no delocalised electrons</b> → does not conduct electricity",
            1
          ],
          [
            "3",
            "<b>Graphite:</b> each carbon forms <b>3 covalent bonds</b> in flat hexagonal layers",
            1
          ],
          [
            "4",
            "<b>Weak intermolecular forces between layers</b> allow layers to <b>slide</b> over each other → soft/lubricant",
            1
          ],
          [
            "5",
            "Each carbon in graphite has <b>1 delocalised electron</b> free to move along layers → conducts electricity",
            1
          ],
          [
            "6",
            "<b>C₆₀ fullerene:</b> <b>simple molecular</b> structure with weak intermolecular forces between C₆₀ molecules → much lower melting point",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>reject</b> “weak covalent bonds between layers”.",
          "MP6: must identify C₆₀ as <b>simple molecular</b> (NOT giant covalent!)."
        ],
        "tip": "C₆₀ fullerene is SIMPLE MOLECULAR (not giant covalent!) — that is why its melting point is far lower than diamond or graphite."
      }
    ]
  },
  {
    "id": "inorganic",
    "num": 2,
    "section": "Section 2",
    "name": "Inorganic Chemistry",
    "color": "#c8001e",
    "questions": [
      {
        "id": "c2-1-group-1-alkali-metals-reactivity-trend-down-the-",
        "title": "Group 1 alkali metals: reactivity trend down the group",
        "spec": "2.1, 2.2, 2.3",
        "marks": 6,
        "question": "<p>Lithium, sodium and potassium all react with cold water to form an alkaline solution and hydrogen gas, becoming much more vigorous down Group 1.</p><p class=\"ask\">Describe how the observations change from lithium to potassium, write a balanced symbol equation for potassium with water, and explain the trend in reactivity in terms of atomic structure.</p>",
        "guide": [
          "Give clear observations for Li, Na and K (floating, fizzing, melting, lilac flame).",
          "Write 2K + 2H₂O → 2KOH + H₂.",
          "Explain trend: more shells → larger atomic radius → outer electron further from nucleus → weaker attraction → lost more easily."
        ],
        "scheme": [
          [
            "1",
            "Li fizzes steadily; Na melts into a ball and fizzes rapidly; K fizzes violently and burns with a <b>lilac flame</b>",
            1
          ],
          [
            "2",
            "All produce alkaline metal hydroxide (universal indicator turns purple/blue) and hydrogen gas",
            1
          ],
          [
            "3",
            "Balanced equation: <b>2K + 2H₂O → 2KOH + H₂</b>",
            1
          ],
          [
            "4",
            "Going down Group 1, atoms have <b>more electron shells / larger atomic radius</b>",
            1
          ],
          [
            "5",
            "The single outer electron is <b>further from the positive nucleus</b> (and more shielded)",
            1
          ],
          [
            "6",
            "Electrostatic attraction between nucleus and outer electron is <b>weaker</b>, so the outer electron is <b>lost more easily</b>",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3: 1 mark for formulae, 1 for balancing.",
          "MP6: must refer to losing the <b>outer electron</b> (not “reacting easier”)."
        ],
        "tip": "Never skip the 4-link atomic-structure chain: more shells → greater distance → weaker nuclear attraction → outer electron lost more easily."
      },
      {
        "id": "c2-2-group-7-halogens-physical-reactivity-trends-and-",
        "title": "Group 7 halogens: physical & reactivity trends and displacement",
        "spec": "2.5, 2.6, 2.7",
        "marks": 6,
        "question": "<p>Chlorine, bromine and iodine are Group 7 halogens. When chlorine water is added to colourless potassium bromide solution, the solution turns orange.</p><p class=\"ask\">State how colour and state at room temperature change down Group 7, write a balanced symbol equation for the displacement reaction, and explain why reactivity decreases down Group 7.</p>",
        "guide": [
          "Cl₂ pale green gas → Br₂ red-brown liquid → I₂ dark grey solid.",
          "Write Cl₂ + 2KBr → 2KCl + Br₂ (chlorine displaces bromine).",
          "Explain trend: halogens GAIN 1 electron → larger atoms further down attract an incoming electron less strongly."
        ],
        "scheme": [
          [
            "1",
            "Cl₂ is a pale green gas, Br₂ is a red-brown liquid, I₂ is a dark grey solid (darker &amp; higher MP/BP down group)",
            1
          ],
          [
            "2",
            "Balanced equation: <b>Cl₂ + 2KBr → 2KCl + Br₂</b>",
            1
          ],
          [
            "3",
            "Chlorine is more reactive than bromine so <b>displaces</b> bromine (forming orange Br₂)",
            1
          ],
          [
            "4",
            "Going down Group 7, atoms have <b>more shells / larger radius</b>",
            1
          ],
          [
            "5",
            "The outer shell is <b>further from the positive nucleus</b> (more shielding)",
            1
          ],
          [
            "6",
            "Weaker attraction from the nucleus makes it <b>harder to gain an electron</b> to form a 1− ion",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP6: <b>reject</b> “harder to lose an electron” — halogens GAIN electrons!",
          "Allow ionic equation Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂ for MP2."
        ],
        "tip": "Group 1 metals LOSE an electron (reactivity ↑ down); Group 7 halogens GAIN an electron (reactivity ↓ down). Opposite trends, same radius reason!"
      },
      {
        "id": "c2-3-measuring-the-percentage-of-oxygen-in-air",
        "title": "Measuring the percentage of oxygen in air",
        "spec": "2.10, 2.14",
        "marks": 5,
        "question": "<p>A student passes 100 cm³ of dry air backwards and forwards over heated excess copper turnings in a silica tube connected between two gas syringes.</p><p class=\"ask\">Describe the observation inside the tube, explain why excess copper and cooling are essential, and calculate the percentage of oxygen if the final cool gas volume is 79 cm³.</p>",
        "guide": [
          "Copper reacts with O₂ to form black CuO.",
          "Explain why excess copper is used (all O₂ reacts).",
          "Explain why apparatus must cool to room temperature before reading final volume.",
          "Calculate (100 − 79) ÷ 100 × 100%."
        ],
        "scheme": [
          [
            "1",
            "Pink-brown / orange-brown copper turns <b>black</b> (forming copper(II) oxide, 2Cu + O₂ → 2CuO)",
            1
          ],
          [
            "2",
            "<b>Excess copper</b> ensures that <b>all the oxygen</b> in the air reacts",
            1
          ],
          [
            "3",
            "Pass air repeatedly until the volume stops decreasing (complete reaction)",
            1
          ],
          [
            "4",
            "<b>Cool back to room temperature</b> because hot gases expand and would give a falsely large final reading (too low % O₂)",
            1
          ],
          [
            "5",
            "Volume of O₂ used = 100 − 79 = 21 cm³",
            1
          ],
          [
            "6",
            "% oxygen = (21 ÷ 100) × 100 = <b>21%</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP4: must link heating to gas <b>expansion</b>.",
          "Allow iron/phosphorus method variants if scientifically accurate."
        ],
        "tip": "Always mention BOTH accuracy safeguards: excess reactant (uses all O₂) AND cooling before measuring (gases expand when hot)."
      },
      {
        "id": "c2-4-reactivity-series-displacement-and-redox-oil-rig",
        "title": "Reactivity series, displacement and redox (OIL RIG)",
        "spec": "2.15, 2.16, 2.20",
        "marks": 6,
        "question": "<p>Zinc powder is added to blue copper(II) sulfate solution: Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s).</p><p class=\"ask\">State two observations, write the ionic equation, and explain in terms of electron transfer (OIL RIG) why this is a redox reaction.</p>",
        "guide": [
          "Observations: blue solution fades to colourless, pink-brown copper solid forms, temperature rises.",
          "Remove spectator ion SO₄²⁻ to get ionic equation.",
          "Identify which species loses electrons (oxidised) and which gains electrons (reduced)."
        ],
        "scheme": [
          [
            "1",
            "Blue solution <b>fades to colourless</b>",
            1
          ],
          [
            "2",
            "<b>Pink-brown / red-brown solid (copper)</b> forms (and temperature rises — exothermic)",
            1
          ],
          [
            "3",
            "Ionic equation: <b>Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)</b>",
            1
          ],
          [
            "4",
            "Zinc atoms <b>lose 2 electrons</b> (Zn → Zn²⁺ + 2e⁻) so zinc is <b>oxidised</b>",
            1
          ],
          [
            "5",
            "Copper(II) ions <b>gain 2 electrons</b> (Cu²⁺ + 2e⁻ → Cu) so Cu²⁺ is <b>reduced</b>",
            1
          ],
          [
            "6",
            "Because oxidation and reduction happen simultaneously, it is a <b>redox</b> reaction (Cu²⁺ is the oxidising agent; Zn is the reducing agent)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4–5: <b>reject</b> “copper is oxidised” or confusing atoms with ions.",
          "Allow “OIL RIG: Oxidation Is Loss, Reduction Is Gain of electrons”."
        ],
        "tip": "Be precise about atoms vs ions: Zn ATOMS are oxidised to Zn²⁺; Cu²⁺ IONS are reduced to Cu atoms."
      },
      {
        "id": "c2-5-rusting-of-iron-and-sacrificial-protection",
        "title": "Rusting of iron and sacrificial protection",
        "spec": "2.18, 2.19",
        "marks": 5,
        "question": "<p>Steel ship hulls are bolted with blocks of zinc metal below the waterline, and painted steel garden gates stop rusting until the paint is deeply scratched.</p><p class=\"ask\">State the conditions needed for iron to rust, explain how painting prevents rusting, and explain why zinc blocks protect steel even where bare steel is exposed to seawater.</p>",
        "guide": [
          "Name both conditions: oxygen (air) AND water.",
          "Painting = barrier method.",
          "Zinc = sacrificial protection (more reactive than iron → oxidises preferentially)."
        ],
        "scheme": [
          [
            "1",
            "Rusting of iron requires both <b>oxygen (air)</b> and <b>water</b>",
            1
          ],
          [
            "2",
            "Paint acts as a <b>physical barrier</b> preventing oxygen and water reaching the iron surface",
            1
          ],
          [
            "3",
            "If paint is scratched, exposed iron contacts air and water and rusts",
            1
          ],
          [
            "4",
            "Zinc is <b>more reactive than iron</b> in the reactivity series",
            1
          ],
          [
            "5",
            "Zinc loses electrons / <b>oxidises (corrodes) preferentially</b> in place of iron (<b>sacrificial protection</b>)",
            1
          ],
          [
            "6",
            "So the steel hull stays protected even when scratched until the zinc block is used up",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP1: <b>reject</b> “air” alone without water (or water alone without oxygen).",
          "MP5: must link to zinc’s higher reactivity."
        ],
        "tip": "Barrier methods fail when scratched; sacrificial protection (galvanising / zinc blocks) STILL works when scratched because zinc is more reactive than iron."
      },
      {
        "id": "c2-6-preparing-pure-dry-crystals-of-copper-ii-sulfate",
        "title": "Preparing pure, dry crystals of copper(II) sulfate",
        "spec": "2.39, 2.42",
        "marks": 6,
        "question": "<p>Copper does not react with dilute sulfuric acid, so copper(II) sulfate crystals are prepared using insoluble black copper(II) oxide powder and dilute sulfuric acid.</p><p class=\"ask\">Describe step by step how to prepare a pure, dry sample of hydrated copper(II) sulfate crystals, explaining the reason for each key step.</p>",
        "guide": [
          "Warm acid to speed reaction, add <b>excess</b> CuO so all acid reacts.",
          "<b>Filter</b> to remove unreacted excess CuO (keeps filtrate).",
          "Evaporate partway to <b>crystallisation point</b>, cool to crystallise, filter &amp; pat dry."
        ],
        "scheme": [
          [
            "1",
            "Warm dilute sulfuric acid gently (increases rate of reaction)",
            1
          ],
          [
            "2",
            "Add <b>excess copper(II) oxide</b> while stirring until black solid remains undissolved (ensures <b>all acid is neutralised</b>)",
            1
          ],
          [
            "3",
            "<b>Filter</b> the mixture to remove unreacted excess solid CuO, keeping the blue CuSO₄ filtrate",
            1
          ],
          [
            "4",
            "Heat the filtrate gently in an evaporating basin to evaporate some water until a <b>saturated solution / point of crystallisation</b> forms",
            1
          ],
          [
            "5",
            "Leave to <b>cool slowly</b> so blue copper(II) sulfate crystals form",
            1
          ],
          [
            "6",
            "Filter off the crystals and <b>pat dry between filter papers</b> (or leave in a warm dry place)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>REJECT</b> “boil to dryness” — driving off all water produces white anhydrous powder instead of hydrated crystals!",
          "Equation CuO + H₂SO₄ → CuSO₄ + H₂O earns credit as extra point."
        ],
        "tip": "Never say “heat until all the water evaporates” for hydrated crystals — evaporate partway to crystallisation point, then cool!"
      },
      {
        "id": "c2-7-preparing-an-insoluble-salt-by-precipitation",
        "title": "Preparing an insoluble salt by precipitation",
        "spec": "2.34, 2.42",
        "marks": 5,
        "question": "<p>Lead(II) sulfate (PbSO₄) is an insoluble white salt. You are given aqueous lead(II) nitrate and aqueous sodium sulfate.</p><p class=\"ask\">Describe how to prepare a pure, dry sample of lead(II) sulfate from these two solutions, and write the balanced equation with state symbols.</p>",
        "guide": [
          "Mix two soluble salt solutions → precipitation.",
          "Filter to collect the insoluble <b>residue</b> (not filtrate!).",
          "Wash with distilled water to remove soluble impurities, then dry."
        ],
        "scheme": [
          [
            "1",
            "Mix the two aqueous solutions in a beaker — a white <b>precipitate</b> of PbSO₄ forms immediately",
            1
          ],
          [
            "2",
            "<b>Filter</b> the mixture using filter paper and funnel to collect the solid PbSO₄ <b>residue</b>",
            1
          ],
          [
            "3",
            "<b>Wash</b> the residue on the filter paper with <b>distilled water</b> to remove soluble sodium nitrate impurities",
            1
          ],
          [
            "4",
            "<b>Dry</b> the solid in a warm oven / desiccator / between filter papers",
            1
          ],
          [
            "5",
            "Equation: <b>Pb(NO₃)₂(aq) + Na₂SO₄(aq) → PbSO₄(s) + 2NaNO₃(aq)</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "MP3: washing with distilled water is a classic missed mark point!",
          "MP5: state symbols (aq), (aq) → (s) + (aq) required for full equation credit."
        ],
        "tip": "For precipitation, remember the 4-word sequence: MIX → FILTER → WASH (distilled water) → DRY!"
      },
      {
        "id": "c2-8-identifying-an-unknown-ionic-compound-using-chem",
        "title": "Identifying an unknown ionic compound using chemical tests",
        "spec": "2.46, 2.47, 2.48",
        "marks": 6,
        "question": "<p>A student is given a pale green solid salt X that dissolves in water. She wants to test whether X is iron(II) chloride, iron(III) chloride, or iron(II) sulfate.</p><p class=\"ask\">Describe the chemical tests she should perform on aqueous solutions of X and state the exact positive results that would identify X as iron(II) sulfate.</p>",
        "guide": [
          "Cation test: add aqueous <b>sodium hydroxide (NaOH)</b> → compare Fe²⁺ vs Fe³⁺ precipitate colours.",
          "Chloride test: acidify with dilute <b>nitric acid</b> then add <b>silver nitrate</b>.",
          "Sulfate test: acidify with dilute <b>hydrochloric acid</b> then add <b>barium chloride</b>."
        ],
        "scheme": [
          [
            "1",
            "Add <b>aqueous sodium hydroxide (NaOH)</b> to a sample of X(aq)",
            1
          ],
          [
            "2",
            "<b>Green precipitate</b> confirms <b>Fe²⁺</b> ions (Fe³⁺ would give a brown/orange-brown precipitate)",
            1
          ],
          [
            "3",
            "To a fresh sample add <b>dilute hydrochloric acid</b> (removes carbonate ions) then <b>barium chloride solution (BaCl₂)</b>",
            1
          ],
          [
            "4",
            "<b>White precipitate</b> confirms <b>sulfate (SO₄²⁻)</b> ions",
            1
          ],
          [
            "5",
            "To check for Cl⁻, acidify a fresh sample with <b>dilute nitric acid</b> (NOT HCl) then add <b>silver nitrate (AgNO₃)</b>",
            1
          ],
          [
            "6",
            "<b>No precipitate</b> rules out chloride (Cl⁻ would give a white precipitate)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3 &amp; MP5: <b>reject</b> using HCl before AgNO₃ or H₂SO₄ before BaCl₂.",
          "MP2: must state exact colour (green, not blue/brown)."
        ],
        "tip": "Always name the acidifying acid AND use a fresh sample for each anion test — never put HCl into a silver nitrate test!"
      },
      {
        "id": "c2-9-testing-for-water-and-proving-water-is-pure",
        "title": "Testing for water and proving water is pure",
        "spec": "2.49, 2.50",
        "marks": 4,
        "question": "<p>A colourless liquid is condensed from the exhaust gases of a hydrogen-powered bus. A chemist needs to prove (a) that it contains water and (b) that it is pure water.</p><p class=\"ask\">Describe one chemical test for the presence of water and one physical test to prove the sample is pure, giving the exact positive results.</p>",
        "guide": [
          "Chemical test: white anhydrous copper(II) sulfate → blue.",
          "Physical purity test: sharp boiling point 100 °C or freezing point 0 °C.",
          "Explain why the chemical test alone cannot prove purity."
        ],
        "scheme": [
          [
            "1",
            "Add a few drops to white <b>anhydrous copper(II) sulfate</b>",
            1
          ],
          [
            "2",
            "It turns from <b>white to blue</b>, confirming water is present",
            1
          ],
          [
            "3",
            "Measure the <b>boiling point</b> (or freezing/melting point) with a thermometer",
            1
          ],
          [
            "4",
            "Pure water boils sharply at exactly <b>100 °C</b> (or freezes at exactly <b>0 °C</b>)",
            1
          ],
          [
            "5",
            "Note: anhydrous CuSO₄ only detects presence of water — dissolved impurities would raise the boiling point above 100 °C",
            1
          ]
        ],
        "max": 4,
        "maxText": "Any 4 from 5",
        "notes": [
          "MP2: must state BOTH starting colour (white) and final colour (blue).",
          "MP4: <b>reject</b> “boils at about 100 °C” — must be sharp/exact 100 °C."
        ],
        "tip": "Chemical test (anhydrous CuSO₄ white → blue) = PRESENCE; physical test (bp = 100 °C / mp = 0 °C) = PURITY."
      },
      {
        "id": "c2-10-neutralisation-ph-and-choosing-titration-indicat",
        "title": "Neutralisation, pH and choosing titration indicators",
        "spec": "2.28, 2.29, 2.31, 2.32",
        "marks": 5,
        "question": "<p>A student titrates 25.0 cm³ of sodium hydroxide solution with dilute hydrochloric acid.</p><p class=\"ask\">Explain in terms of ions what happens during neutralisation, state why phenolphthalein is chosen over universal indicator, and state the colour change at the end-point.</p>",
        "guide": [
          "Name the ions in acids (H⁺) and alkalis (OH⁻) and write the ionic equation.",
          "Contrast sharp single-indicator end-point vs gradual colour spectrum of universal indicator.",
          "State phenolphthalein’s exact colour change (pink → colourless — NOT clear!)."
        ],
        "scheme": [
          [
            "1",
            "Hydrochloric acid supplies <b>H⁺(aq)</b> ions and sodium hydroxide supplies <b>OH⁻(aq)</b> ions",
            1
          ],
          [
            "2",
            "Neutralisation ionic equation: <b>H⁺(aq) + OH⁻(aq) → H₂O(l)</b> (pH moves towards 7)",
            1
          ],
          [
            "3",
            "Phenolphthalein gives a <b>sharp, sudden colour change</b> at the exact end-point",
            1
          ],
          [
            "4",
            "Universal indicator changes gradually through many shades so the exact end-point cannot be judged accurately",
            1
          ],
          [
            "5",
            "Adding acid to alkali turns phenolphthalein from <b>pink to colourless</b>",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "MP5: <b>REJECT</b> “pink to clear” — must say <b>colourless</b>!"
        ],
        "tip": "In chemistry, “clear” means transparent (not cloudy) — ALWAYS write “colourless” for phenolphthalein in acid!"
      }
    ]
  },
  {
    "id": "physical",
    "num": 3,
    "section": "Section 3",
    "name": "Physical Chemistry",
    "color": "#8c0013",
    "questions": [
      {
        "id": "c3-1-calorimetry-calculation-q-mc-t-and-experimental-",
        "title": "Calorimetry calculation (Q = mcΔT) and experimental errors",
        "spec": "3.2, 3.3, 3.4",
        "marks": 6,
        "question": "<p>A student burns 0.020 mol of propanol in a spirit burner beneath a copper can containing 100 g of water. The water temperature rises from 19.0 °C to 44.0 °C (c = 4.18 J/g°C).</p><p class=\"ask\">Calculate the heat energy Q transferred to the water, calculate the molar enthalpy change ΔH in kJ/mol (with sign), and explain two reasons why the value is less exothermic than the data-book value.</p>",
        "guide": [
          "Find ΔT = 44.0 − 19.0 = 25.0 °C.",
          "Use Q = m × c × ΔT (m = 100 g of water!).",
          "Convert J → kJ (÷ 1000), divide by moles (0.020), and add a minus sign (−) for exothermic.",
          "Give 2 distinct experimental error sources (heat loss, incomplete combustion/soot, fuel evaporation)."
        ],
        "scheme": [
          [
            "1",
            "ΔT = 44.0 − 19.0 = <b>25.0 °C</b>",
            1
          ],
          [
            "2",
            "Q = 100 × 4.18 × 25.0 = <b>10 450 J = 10.45 kJ</b>",
            1
          ],
          [
            "3",
            "ΔH = −(10.45 ÷ 0.020) = <b>−522.5 kJ/mol</b> (accept −523 kJ/mol)",
            1
          ],
          [
            "4",
            "Correct <b>negative (−) sign</b> because combustion is exothermic",
            1
          ],
          [
            "5",
            "Error 1: <b>thermal energy lost to surroundings</b> / heating the copper can instead of water",
            1
          ],
          [
            "6",
            "Error 2: <b>incomplete combustion</b> (black soot on can base) or evaporation of propanol from wick",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP3–4: missing minus sign loses MP4.",
          "<b>Reject</b> using mass of fuel instead of mass of water (100 g) in Q = mcΔT."
        ],
        "tip": "In Q = mcΔT, m is ALWAYS the mass of WATER/SOLUTION being heated, and exothermic ΔH MUST carry a minus sign."
      },
      {
        "id": "c3-2-exothermic-and-endothermic-reaction-energy-profi",
        "title": "Exothermic and endothermic reaction energy profiles",
        "spec": "3.1, 3.8",
        "marks": 5,
        "question": "<p>Combustion of methane is strongly exothermic, whereas thermal decomposition of calcium carbonate is endothermic.</p><p class=\"ask\">Compare the energy level diagrams (reaction profiles) for exothermic and endothermic reactions, and explain what activation energy is and how a catalyst affects the profile.</p>",
        "guide": [
          "Compare product energy vs reactant energy for both types.",
          "State the sign of ΔH for each.",
          "Define activation energy (E<sub>a</sub>) and show how a catalyst lowers the peak without moving reactants/products."
        ],
        "scheme": [
          [
            "1",
            "<b>Exothermic:</b> products are at a <b>lower energy level</b> than reactants (thermal energy released to surroundings; <b>ΔH negative</b>)",
            1
          ],
          [
            "2",
            "<b>Endothermic:</b> products are at a <b>higher energy level</b> than reactants (thermal energy absorbed from surroundings; <b>ΔH positive</b>)",
            1
          ],
          [
            "3",
            "<b>Activation energy (E<sub>a</sub>)</b> is the minimum energy colliding particles must possess in order to react (vertical arrow from reactants to peak)",
            1
          ],
          [
            "4",
            "A <b>catalyst</b> provides an <b>alternative reaction pathway with a lower activation energy</b>",
            1
          ],
          [
            "5",
            "On the profile, the catalysed curve has a <b>lower peak</b> while starting and ending at the <b>same reactant and product levels</b> (ΔH unchanged)",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "MP3: <b>reject</b> arrow drawn from products to peak (must be from reactants to peak).",
          "MP5: must note ΔH stays unchanged."
        ],
        "tip": "Activation energy is ALWAYS measured vertically from the REACTANTS line up to the peak of the curve."
      },
      {
        "id": "c3-3-surface-area-and-rate-of-reaction-marble-chips-h",
        "title": "Surface area and rate of reaction (marble chips + HCl)",
        "spec": "3.9, 3.10, 3.12, 3.15",
        "marks": 6,
        "question": "<p>A student reacts 2.0 g of large marble chips (CaCO₃) with excess dilute hydrochloric acid in a conical flask connected to a gas syringe, then repeats with 2.0 g of powdered marble.</p><p class=\"ask\">Explain how the two gas-volume vs time curves compare in initial gradient and final volume, using collision theory to justify both features.</p>",
        "guide": [
          "Compare initial gradient (powder steeper = faster rate).",
          "Use collision theory: powder has larger <b>surface area</b> → more exposed CaCO₃ particles → <b>more frequent successful collisions</b>.",
          "Compare final volume (identical — same mass of CaCO₃ with excess acid).",
          "Mention why curves flatten out at the end."
        ],
        "scheme": [
          [
            "1",
            "Both curves start at (0, 0) and are steepest initially when acid concentration is highest",
            1
          ],
          [
            "2",
            "The <b>powdered marble curve has a steeper initial gradient</b> (faster rate) and finishes sooner",
            1
          ],
          [
            "3",
            "Powder has a much <b>larger surface area</b> (more CaCO₃ particles exposed to acid)",
            1
          ],
          [
            "4",
            "This causes <b>more frequent successful collisions</b> between acid and CaCO₃ particles",
            1
          ],
          [
            "5",
            "Both curves level off at the <b>same final volume of CO₂</b>",
            1
          ],
          [
            "6",
            "Because the <b>same mass (2.0 g) of CaCO₃</b> was used (and HCl was in excess), so the same total moles of CO₂ are produced",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>REJECT</b> “more collisions” without “frequent / per second”.",
          "MP6: must link equal final volume to equal mass/moles of limiting CaCO₃."
        ],
        "tip": "Two-part check for every rate graph: (1) steeper gradient = faster rate; (2) same mass of limiting reactant = SAME final height!"
      },
      {
        "id": "c3-4-effect-of-temperature-on-reaction-rate-collision",
        "title": "Effect of temperature on reaction rate (collision theory)",
        "spec": "3.11, 3.12",
        "marks": 5,
        "question": "<p>Sodium thiosulfate solution reacts with dilute hydrochloric acid to form a cloudy yellow precipitate of sulfur. Raising the temperature from 20 °C to 40 °C cuts the time for a cross beneath the flask to disappear from 48 s to 12 s.</p><p class=\"ask\">Explain fully, in terms of particles and energy, why increasing the temperature increases the rate of reaction so sharply.</p>",
        "guide": [
          "Give BOTH collision-theory mechanisms for temperature (not just moving faster!).",
          "1. More kinetic energy → faster movement → <b>more frequent collisions</b>.",
          "2. Higher <b>proportion of collisions have energy ≥ activation energy</b> (more collisions are successful).",
          "Note how rate is calculated from time (rate ∝ 1/t)."
        ],
        "scheme": [
          [
            "1",
            "Higher temperature gives reactant particles <b>more kinetic energy</b> so they move <b>faster</b>",
            1
          ],
          [
            "2",
            "Particles collide <b>more frequently</b> (more collisions per second)",
            1
          ],
          [
            "3",
            "More importantly, a much <b>higher proportion of collisions have energy ≥ activation energy (E<sub>a</sub>)</b>",
            1
          ],
          [
            "4",
            "Therefore a greater fraction of collisions are <b>successful</b>",
            1
          ],
          [
            "5",
            "Overall, the <b>frequency of successful collisions increases</b> sharply (rate ∝ 1/t quadruples from 48 s to 12 s)",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 5",
        "notes": [
          "<b>Max 3</b> if the answer omits activation energy / proportion of successful collisions!",
          "MP2: <b>reject</b> “more collisions” without frequency/time."
        ],
        "tip": "Temperature ALWAYS has TWO collision-theory marks: (1) particles move faster → more frequent collisions, AND (2) a greater proportion exceed activation energy!"
      },
      {
        "id": "c3-5-concentration-gas-pressure-and-catalysts",
        "title": "Concentration, gas pressure and catalysts",
        "spec": "3.11, 3.12, 3.13, 3.16",
        "marks": 6,
        "question": "<p>In industry, gases are often reacted at high pressure in the presence of a solid catalyst.</p><p class=\"ask\">Explain, using collision theory, how increasing gas pressure and adding a catalyst each increase the rate of reaction, and state one key property of a catalyst at the end of a reaction.</p>",
        "guide": [
          "High pressure = <b>more gas particles per unit volume</b> (closer together) → more frequent successful collisions.",
          "Catalyst = <b>alternative reaction pathway with lower activation energy</b> → higher proportion of particles have E ≥ E<sub>a</sub>.",
          "Catalyst is <b>chemically unchanged / not used up</b> (can be reused)."
        ],
        "scheme": [
          [
            "1",
            "Higher gas pressure forces gas particles closer together so there are <b>more particles per unit volume</b>",
            1
          ],
          [
            "2",
            "This increases the <b>frequency of successful collisions</b>",
            1
          ],
          [
            "3",
            "A catalyst provides an <b>alternative reaction pathway</b>",
            1
          ],
          [
            "4",
            "with a <b>lower activation energy (E<sub>a</sub>)</b>",
            1
          ],
          [
            "5",
            "So a <b>higher proportion of colliding particles have energy ≥ E<sub>a</sub></b> → more frequent successful collisions",
            1
          ],
          [
            "6",
            "The catalyst is <b>chemically unchanged / not used up</b> at the end (same mass remains)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1: <b>reject</b> “particles move faster at higher pressure” (speed depends on T, not P!).",
          "MP3–4: <b>reject</b> “catalyst gives particles more kinetic energy”."
        ],
        "tip": "Pressure packs MORE PARTICLES PER UNIT VOLUME (same speed); catalysts LOWER ACTIVATION ENERGY (never increase kinetic energy)!"
      },
      {
        "id": "c3-6-reversible-reactions-hydrated-copper-ii-sulfate-",
        "title": "Reversible reactions: hydrated copper(II) sulfate and ammonium chloride",
        "spec": "3.17, 3.18",
        "marks": 6,
        "question": "<p>Hydrated copper(II) sulfate (CuSO₄·5H₂O) and solid ammonium chloride (NH₄Cl) both undergo reversible reactions when heated in a boiling tube.</p><p class=\"ask\">Write balanced equations (using ⇌) for both reactions, describe what is observed on heating and cooling/adding water, and explain the energy changes in the forward and reverse directions.</p>",
        "guide": [
          "Use the reversible arrow ⇌ in both equations.",
          "CuSO₄·5H₂O (blue) ⇌ CuSO₄ (white) + 5H₂O (heating = endothermic; adding water = exothermic).",
          "NH₄Cl (white solid) ⇌ NH₃(g) + HCl(g) (gases recombine at cool top of tube)."
        ],
        "scheme": [
          [
            "1",
            "<b>CuSO₄·5H₂O(s) ⇌ CuSO₄(s) + 5H₂O(l/g)</b>",
            1
          ],
          [
            "2",
            "Heating blue crystals drives off water leaving <b>white anhydrous CuSO₄</b>; adding water turns it back <b>blue</b> and gets warm",
            1
          ],
          [
            "3",
            "<b>NH₄Cl(s) ⇌ NH₃(g) + HCl(g)</b>",
            1
          ],
          [
            "4",
            "Heating white NH₄Cl decomposes it into colourless gases NH₃ and HCl, which rise and <b>recombine at the cool top</b> forming white solid NH₄Cl",
            1
          ],
          [
            "5",
            "In both reactions, the forward heating direction is <b>endothermic</b> (absorbs thermal energy)",
            1
          ],
          [
            "6",
            "Therefore the reverse direction is <b>exothermic</b> (releases the exact same amount of thermal energy)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP1 &amp; MP3: must use <b>⇌</b> (not single arrow →) for full credit.",
          "MP4: <b>reject</b> calling NH₄Cl heating “sublimation” — new chemical gases form!"
        ],
        "tip": "If forward = endothermic, reverse = exothermic by the EXACT same energy magnitude."
      }
    ]
  },
  {
    "id": "organic",
    "num": 4,
    "section": "Section 4",
    "name": "Organic Chemistry",
    "color": "#6e0010",
    "questions": [
      {
        "id": "c4-1-fractional-distillation-of-crude-oil",
        "title": "Fractional distillation of crude oil",
        "spec": "4.7, 4.8, 4.9, 4.10",
        "marks": 6,
        "question": "<p>Crude oil is a dark, viscous mixture of hydrocarbons that must be separated in a fractionating column before it can be used as fuels.</p><p class=\"ask\">Explain how fractional distillation separates crude oil into fractions, and describe how chain length, boiling point and viscosity change from the bottom to the top of the column.</p>",
        "guide": [
          "Describe heating/vaporising crude oil before entering the column.",
          "Mention the <b>temperature gradient</b> (hot bottom, cool top).",
          "Link condensation height to <b>boiling point</b> (and intermolecular forces).",
          "State clear trends in chain length, boiling point, colour and viscosity."
        ],
        "scheme": [
          [
            "1",
            "Crude oil is heated strongly until most of it <b>evaporates / vaporises</b> and enters the hot bottom of the column",
            1
          ],
          [
            "2",
            "The column has a <b>temperature gradient</b> — hottest at the bottom, coolest at the top",
            1
          ],
          [
            "3",
            "Vapours rise up the column and cool down",
            1
          ],
          [
            "4",
            "Each fraction <b>condenses</b> into a liquid when it reaches a tray cooler than its <b>boiling point</b>",
            1
          ],
          [
            "5",
            "Going <b>up</b> the column: hydrocarbon chains get <b>shorter</b>, <b>intermolecular forces weaker</b>, and <b>boiling points lower</b>",
            1
          ],
          [
            "6",
            "Going <b>up</b> the column: fractions are <b>less viscous (runnier)</b>, lighter in colour and easier to ignite (bitumen stays liquid at bottom; refinery gases leave top)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP5: <b>REJECT</b> “covalent bonds break during distillation” — only intermolecular forces are overcome!",
          "<b>Max 4</b> if no trends from bottom to top are stated."
        ],
        "tip": "Four golden words for fractional distillation: VAPORISE → TEMPERATURE GRADIENT → COOL → CONDENSE at boiling point."
      },
      {
        "id": "c4-2-complete-vs-incomplete-combustion-and-atmospheri",
        "title": "Complete vs incomplete combustion and atmospheric pollutants",
        "spec": "4.11, 4.12, 4.13, 4.15, 4.16",
        "marks": 6,
        "question": "<p>Petrol engines burn alkanes such as octane. Poorly serviced engines produce carbon monoxide (CO), while hot engines and sulfur-containing fuels produce nitrogen oxides (NOₓ) and sulfur dioxide (SO₂).</p><p class=\"ask\">Explain why carbon monoxide is toxic, explain how both SO₂ and NOₓ are formed during fuel combustion, and describe the environmental impact of acid rain.</p>",
        "guide": [
          "CO = incomplete combustion → binds irreversibly to <b>haemoglobin</b> → less O₂ transport.",
          "SO₂ = sulfur impurities in fuel oxidising; NOₓ = <b>N₂ and O₂ from air</b> reacting at high engine temperatures.",
          "Acid rain = SO₂/NOₓ dissolving in rainwater → kills aquatic life, damages trees &amp; limestone."
        ],
        "scheme": [
          [
            "1",
            "Incomplete combustion (limited oxygen) produces <b>carbon monoxide (CO)</b>",
            1
          ],
          [
            "2",
            "CO binds strongly/irreversibly to <b>haemoglobin</b> in red blood cells, reducing the blood’s capacity to carry <b>oxygen</b> (can be fatal)",
            1
          ],
          [
            "3",
            "<b>Sulfur dioxide (SO₂)</b> forms when <b>sulfur impurities</b> in fossil fuels burn in oxygen",
            1
          ],
          [
            "4",
            "<b>Nitrogen oxides (NOₓ)</b> form when <b>nitrogen and oxygen from the air</b> react at the very high temperatures/sparks inside car engines",
            1
          ],
          [
            "5",
            "SO₂ and NOₓ dissolve in rainwater to form <b>acid rain</b>",
            1
          ],
          [
            "6",
            "Acid rain lowers lake/river pH killing fish/aquatic life, damages trees/soil, and erodes limestone buildings",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>reject</b> “nitrogen inside petrol burns” — nitrogen comes from the AIR!",
          "MP2: must name <b>haemoglobin</b> or blood oxygen transport."
        ],
        "tip": "Remember the distinction: SO₂ comes from sulfur IN THE FUEL; NOₓ comes from N₂ + O₂ IN THE AIR reacting in hot engines!"
      },
      {
        "id": "c4-3-catalytic-cracking-conditions-equations-and-econ",
        "title": "Catalytic cracking: conditions, equations and economic need",
        "spec": "4.17, 4.18",
        "marks": 6,
        "question": "<p>Crude oil contains a higher proportion of long-chain hydrocarbons than customers need, while demand for petrol and alkenes is very high.</p><p class=\"ask\">Explain what catalytic cracking is, state the exact industrial conditions required, write a balanced equation for cracking dodecane (C₁₂H₂₆) into octane and ethene, and explain two reasons why cracking is economically essential.</p>",
        "guide": [
          "Define cracking: thermal decomposition breaking long-chain alkanes into shorter alkanes + alkenes.",
          "State BOTH conditions: <b>600–700 °C</b> AND <b>silica or alumina catalyst</b>.",
          "Balance C₁₂H₂₆ → C₈H₁₈ + 2C₂H₄.",
          "Give BOTH economic reasons (high demand for short fuels + alkenes needed for polymers)."
        ],
        "scheme": [
          [
            "1",
            "Cracking is the <b>thermal decomposition</b> of long-chain alkanes into shorter-chain <b>alkanes and alkenes</b>",
            1
          ],
          [
            "2",
            "Condition 1: high temperature of <b>600–700 °C</b>",
            1
          ],
          [
            "3",
            "Condition 2: <b>silica (SiO₂) or alumina (Al₂O₃) catalyst</b>",
            1
          ],
          [
            "4",
            "Balanced equation: <b>C₁₂H₂₆ → C₈H₁₈ + 2C₂H₄</b> (allow C₈H₁₈ + C₄H₈)",
            1
          ],
          [
            "5",
            "Economic reason 1: supply of long fractions exceeds demand, while demand for <b>shorter fuels (like petrol/gasoline)</b> is much higher",
            1
          ],
          [
            "6",
            "Economic reason 2: cracking produces <b>alkenes (e.g. ethene)</b> which are the raw material for making <b>polymers / plastics</b>",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2–3: must give a temperature in the 600–700 °C range and name silica/alumina.",
          "MP4: check C and H atoms balance exactly on both sides!"
        ],
        "tip": "Cracking ALWAYS produces at least one ALKENE (so it can turn orange bromine water colourless!)."
      },
      {
        "id": "c4-4-alkanes-vs-alkenes-structure-bromine-test-and-uv",
        "title": "Alkanes vs alkenes: structure, bromine test and UV substitution",
        "spec": "4.19, 4.22, 4.23, 4.27, 4.28",
        "marks": 6,
        "question": "<p>Propane (C₃H₈) and propene (C₃H₆) are both colourless gases at room temperature.</p><p class=\"ask\">Compare their structures using the terms saturated and unsaturated, describe a chemical test to distinguish them, and explain how each reacts with bromine (including conditions and reaction type).</p>",
        "guide": [
          "Propane = alkane, <b>saturated</b> (C–C single bonds only). Propene = alkene, <b>unsaturated</b> (C=C double bond).",
          "Test: orange <b>bromine water</b> → propene turns it <b>colourless</b> (NOT clear!), propane stays orange.",
          "Propene + Br₂ = rapid <b>addition</b> at room temp; Propane + Br₂ = <b>substitution</b> needing <b>UV light</b> (makes HBr too)."
        ],
        "scheme": [
          [
            "1",
            "Propane is a <b>saturated</b> hydrocarbon (contains single C–C bonds only)",
            1
          ],
          [
            "2",
            "Propene is an <b>unsaturated</b> hydrocarbon (contains a <b>C=C double bond</b>)",
            1
          ],
          [
            "3",
            "Shake each gas with <b>orange bromine water</b>",
            1
          ],
          [
            "4",
            "Propene <b>decolourises bromine water (orange → colourless)</b>; propane leaves it orange",
            1
          ],
          [
            "5",
            "Propene undergoes an <b>addition reaction</b> at room temperature (Br₂ adds across C=C → C₃H₆Br₂ only)",
            1
          ],
          [
            "6",
            "Propane only reacts with bromine in <b>ultraviolet (UV) radiation</b> via a <b>substitution reaction</b> (C₃H₈ + Br₂ → C₃H₇Br + HBr)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP4: <b>REJECT</b> “turns clear” — must say <b>colourless</b>!",
          "MP6: must state UV radiation AND substitution."
        ],
        "tip": "Addition (alkenes, 1 product, room temp) vs Substitution (alkanes, 2 products including HBr, requires UV light)."
      },
      {
        "id": "c4-5-addition-polymerisation-and-plastic-waste-dispos",
        "title": "Addition polymerisation and plastic waste disposal",
        "spec": "4.44, 4.45, 4.46, 4.47",
        "marks": 6,
        "question": "<p>Millions of tonnes of poly(ethene) and poly(chloroethene) (PVC) are manufactured every year from alkene monomers.</p><p class=\"ask\">Explain how ethene monomers form poly(ethene), describe how to deduce a monomer from a polymer repeat unit, and evaluate two problems associated with disposing of addition polymers.</p>",
        "guide": [
          "Define addition polymerisation (many small alkene monomers join; C=C opens to C–C; no other product).",
          "Explain deducing monomer: remove trailing bonds/brackets and restore C=C double bond.",
          "Give disposal issues: inert / <b>non-biodegradable</b> (landfill persists) and incineration releases <b>toxic gases (e.g. HCl from PVC) &amp; CO₂</b>."
        ],
        "scheme": [
          [
            "1",
            "In <b>addition polymerisation</b>, many small unsaturated <b>alkene monomers</b> join together to form one very long-chain polymer",
            1
          ],
          [
            "2",
            "Each <b>C=C double bond opens</b> to form single C–C bonds linking the backbone (no other product formed)",
            1
          ],
          [
            "3",
            "To deduce the monomer from a repeat unit: remove brackets &amp; trailing bonds and <b>change the C–C single bond back to C=C</b>",
            1
          ],
          [
            "4",
            "Addition polymers are chemically <b>inert</b> (strong C–C bonds) so microbes cannot break them down (<b>non-biodegradable</b>)",
            1
          ],
          [
            "5",
            "Landfill sites fill up and plastic persists in the environment / oceans harming wildlife",
            1
          ],
          [
            "6",
            "<b>Incineration (burning)</b> releases greenhouse gas <b>CO₂</b> and <b>toxic gases</b> (such as HCl from PVC or CO)",
            1
          ]
        ],
        "max": 6,
        "maxText": "Any 6 from 6",
        "notes": [
          "MP2: <b>reject</b> double bonds remaining inside the polymer backbone.",
          "MP4–6: must mention non-biodegradable AND burning hazard for full 6 marks."
        ],
        "tip": "Never say “plastic can’t be destroyed” — say strong C–C bonds make addition polymers INERT and NON-BIODEGRADABLE."
      },
      {
        "id": "c4-6-homologous-series-and-structural-isomers-of-c4h1",
        "title": "Homologous series and structural isomers of C4H10 and C4H8",
        "spec": "4.1, 4.3, 4.4, 4.5",
        "marks": 5,
        "question": "<p>Alkanes form a homologous series, and butane (C₄H₁₀) has a structural isomer called methylpropane.</p><p class=\"ask\">State three characteristics of a homologous series, define structural isomers, and explain how the displayed structures of butane and methylpropane differ while sharing the same molecular formula.</p>",
        "guide": [
          "Give 3 homologous series rules (general formula, functional group, differ by CH₂, trend in physical properties, similar chemical properties).",
          "Define isomers: same molecular formula, different structural/displayed formula.",
          "Describe straight 4-C chain vs branched 3-C chain with –CH₃ on C-2."
        ],
        "scheme": [
          [
            "1",
            "Members of a homologous series share the <b>same general formula</b> (e.g. C<sub>n</sub>H<sub>2n+2</sub>)",
            1
          ],
          [
            "2",
            "They have the <b>same functional group</b> and <b>similar chemical properties</b>",
            1
          ],
          [
            "3",
            "Successive members differ by a <b>–CH₂– unit</b> and show a gradual <b>trend in physical properties</b> (e.g. boiling point)",
            1
          ],
          [
            "4",
            "<b>Structural isomers</b> have the <b>same molecular formula</b> but <b>different structural / displayed formulae</b>",
            1
          ],
          [
            "5",
            "Butane has an unbranched <b>straight chain of 4 carbons</b> (CH₃CH₂CH₂CH₃)",
            1
          ],
          [
            "6",
            "Methylpropane has a <b>branched chain</b> (3-carbon backbone with a –CH₃ branch on the middle carbon); both have 4 C and 10 H",
            1
          ]
        ],
        "max": 5,
        "maxText": "Any 5 from 6",
        "notes": [
          "MP1–3: any 3 distinct homologous series features earn 3 marks.",
          "MP6: every carbon must still form 4 covalent bonds."
        ],
        "tip": "Isomers are NOT just bent drawings of the same chain — a true branch must sit on an INNER carbon, never the end carbon!"
      }
    ]
  }
];
