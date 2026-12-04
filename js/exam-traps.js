/* Cakebread Science — Shared Misconceptions & Exam Traps Reference (Single Source of Truth)
   Owned by MAIN; read by Lessons (Class Slides hinge checks & Revision Notes Common Mistakes),
   Exam Qs (diagnostic distractors), Flashcards, Printables, and Admin Misconception Radar.
   Breadventure Land's RPG boss dialogue lives separately in /breadventure/misconceptions.js.
   Format per sub-topic key (matching /js/spec.js): [trap, correction, specPts]
   Strictly Double Award IGCSE scope, original plain British English (never copy past-paper text). */
const EXAM_TRAPS = {
  /* ==================== BIOLOGY ==================== */
  B1a: [
    ['Plants do not move or respire', 'Plants show all eight life processes: they grow/turn towards light (movement) and respire in every living cell day and night.', 'B1.1'],
    ['Excretion means passing faeces', 'Excretion removes metabolic waste made by chemical reactions (e.g. CO2 from respiration, urea); passing undigested faeces is egestion.', 'B1.1'],
    ['Nutrition means eating food with a mouth', 'Nutrition is obtaining materials for growth and energy — plants do it by photosynthesis, fungi by saprotrophic secretion and absorption.', 'B1.1']
  ],
  B1b: [
    ['Viruses are living cells (or bacteria)', 'Viruses are non-living particles with no cell structure, cytoplasm or organelles; they can only reproduce inside a living host cell.', 'B1.4'],
    ['Fungi are plants and carry out photosynthesis', 'Fungi have no chloroplasts and cannot photosynthesise; their cell walls are made of chitin, not cellulose, and they store glycogen.', 'B1.2'],
    ['Bacteria have a nucleus', 'Bacteria are prokaryotic: they have no nucleus — instead their DNA is a circular chromosome (plus optional plasmids) in the cytoplasm.', 'B1.2']
  ],
  B2a: [
    ['An organ is just one very large cell', 'Organisation builds in order: organelles → cells → tissues (similar cells) → organs (several tissues) → organ systems.', 'B2.1'],
    ['A tissue is made of different kinds of organs', 'A tissue is a group of similar cells working together to carry out a particular function; different tissues combine to make an organ.', 'B2.1']
  ],
  B2b: [
    ['Plant cells have chloroplasts instead of mitochondria', 'Plant cells have BOTH chloroplasts (for photosynthesis) and mitochondria (for aerobic respiration, day and night).', 'B2.2, B2.3'],
    ['Cell walls control what enters and leaves the cell', 'The cell membrane controls entry and exit; the cellulose cell wall is fully permeable and provides structural support.', 'B2.2, B2.3'],
    ['All plant cells contain chloroplasts', 'Root hair cells and underground onion cells have no chloroplasts because they receive no light.', 'B2.2, B2.3']
  ],
  B2c: [
    ['High temperature "kills" enzymes', 'Enzymes are proteins, not living organisms — never write "killed". Above the optimum temperature they denature: the active site changes shape so the substrate no longer fits.', 'B2.10, B2.12'],
    ['Low temperature denatures enzymes', 'Cold temperatures only reduce kinetic energy so fewer successful collisions occur; the active site shape is unchanged and activity returns on warming.', 'B2.10, B2.12'],
    ['Benedict’s test goes purple / Biuret goes brick-red', 'Benedict’s (heated) tests for glucose: blue → brick-red precipitate; Biuret tests for protein: blue → purple/lilac; iodine tests for starch: orange-brown → blue-black.', 'B2.9']
  ],
  B2d: [
    ['In osmosis, sugar or salt moves across the membrane', 'Osmosis is strictly the net movement of WATER molecules only, across a partially permeable membrane, from a dilute solution (high water concentration) to a concentrated one.', 'B2.15'],
    ['Diffusion stops completely at equilibrium', 'Particles keep moving randomly in all directions at equilibrium; only the NET movement becomes zero.', 'B2.15'],
    ['Active transport moves substances down a concentration gradient', 'Active transport moves substances AGAINST a concentration gradient (low → high) and requires energy from respiration (ATP).', 'B2.15']
  ],
  B2e: [
    ['Plants get their food (biomass) from the soil', 'Plants make glucose by photosynthesis from CO2 and water using light energy; soil only supplies water and mineral ions.', 'B2.18'],
    ['Bile is an enzyme that digests fat', 'Bile contains NO enzymes. It neutralises stomach acid (optimum pH for lipase) and emulsifies large fat droplets into smaller ones to increase surface area.', 'B2.29'],
    ['Peristalsis only happens in the oesophagus or relies on gravity', 'Waves of muscular contraction push food along the entire gut even if you are upside down.', 'B2.27']
  ],
  B2f: [
    ['Respiration means breathing', 'Breathing (ventilation) moves air into and out of the lungs; respiration is a chemical reaction inside every living cell that releases energy (ATP) from glucose.', 'B2.34'],
    ['Respiration "makes" or "produces" energy', 'Energy cannot be created; respiration RELEASES (transfers) energy from glucose to build ATP.', 'B2.34'],
    ['Anaerobic respiration in yeast makes lactic acid', 'In animals anaerobic respiration makes lactic acid only; in yeast/plants it makes ethanol + carbon dioxide.', 'B2.37']
  ],
  B2g: [
    ['Exhaled air is pure carbon dioxide with no oxygen left', 'Exhaled air is still ~78% nitrogen and ~16% oxygen (down from 21%), with CO2 rising from ~0.04% to ~4%.', 'B2.48'],
    ['Air rushing into the lungs forces the ribs and diaphragm to expand', 'Muscle contraction comes first: intercostal muscles and diaphragm contract → thorax volume increases → pressure drops below atmospheric → air is forced in.', 'B2.47'],
    ['Tar causes emphysema / carbon monoxide causes cancer', 'Tar contains carcinogens (cancer) and paralyses cilia; smoke irritants break down alveolar walls (emphysema); carbon monoxide binds irreversibly to haemoglobin reducing O2 transport.', 'B2.49']
  ],
  B2h: [
    ['Veins carry blue blood (and arteries always carry oxygenated blood)', 'Blood is always red (brighter when oxygenated, darker when deoxygenated). Pulmonary artery carries deoxygenated blood; pulmonary vein carries oxygenated blood.', 'B2.65, B2.68'],
    ['The left side of a heart diagram is the left ventricle', 'Heart diagrams face you as if looking at someone’s chest: the left ventricle (thickest muscular wall) is drawn on the RIGHT of the page.', 'B2.65'],
    ['Antibodies kill pathogens directly by eating them', 'Phagocytes engulf and digest pathogens; lymphocytes release specific antibodies that bind to complementary antigens on the pathogen.', 'B2.62']
  ],
  B2i: [
    ['Plants do not excrete', 'Plants excrete oxygen (from photosynthesis) and carbon dioxide (from respiration) through their stomata.', 'B2.70'],
    ['Faeces is excreted by the kidneys or lungs', 'Excretory organs remove metabolic waste: lungs excrete CO2, kidneys excrete urea, excess water and salts, and skin excretes sweat.', 'B2.71']
  ],
  B2j: [
    ['Capillaries vasodilate or "move closer to the skin" when hot', 'Capillaries have no muscle and never move. Arterioles leading to skin capillaries dilate (vasodilation), increasing blood flow near the surface so more heat radiates away.', 'B2.93'],
    ['Hormones act faster than nerves', 'Nerves transmit fast electrical impulses with short-lived, localised effects; hormones travel in blood so act more slowly with longer-lasting, wider effects.', 'B2.86'],
    ['Auxin destroys cells on the lit side of a shoot', 'Auxin redistributes to the shaded side and stimulates cell ELONGATION there, causing the shoot to bend towards the light.', 'B2.85']
  ],
  B3a: [
    ['Pollination and fertilisation are the same event', 'Pollination is transfer of pollen from anther to stigma; fertilisation happens later when the pollen tube grows down the style and the male and female nuclei fuse.', 'B3.3, B3.4'],
    ['Asexual reproduction produces variation', 'Asexual reproduction involves mitosis from one parent and produces genetically identical clones (unless a mutation occurs).', 'B3.1, B3.2'],
    ['Progesterone triggers ovulation', 'Oestrogen repairs the uterus lining; progesterone maintains the lining after ovulation and falls if fertilisation does not happen.', 'B3.9']
  ],
  B3b: [
    ['Dominant alleles are always more common in a population', 'Dominant only means one copy is enough to show in the phenotype; a dominant allele can be very rare.', 'B3.22'],
    ['Mitosis halves the chromosome number / meiosis makes identical body cells', 'Mitosis makes 2 genetically identical diploid cells (growth/repair); meiosis makes 4 genetically different haploid gametes.', 'B3.28, B3.29'],
    ['Bacteria become resistant because they "try" or "get used to" an antibiotic', 'Random mutations already exist; the antibiotic acts as a selection pressure killing non-resistant bacteria so resistant ones survive and reproduce.', 'B3.38, B3.39']
  ],
  B4a: [
    ['A population is all the living things in a habitat', 'A population is all individuals of ONE species in an area; a community is all the populations of different species living there.', 'B4.1'],
    ['Place quadrats where you see lots of the plant', 'Quadrats must be placed randomly (e.g. random coordinates on a grid) to avoid sampling bias, with many repeats to give a reliable mean.', 'B4.2']
  ],
  B4b: [
    ['Food-chain arrows show "who eats whom"', 'Arrows always show the direction of ENERGY (biomass) transfer: from organism eaten → organism that eats it.', 'B4.6, B4.8'],
    ['Energy is recycled through food chains', 'Matter (carbon/water) is recycled, but energy flows ONE WAY; ~90% is lost at each trophic level via respiration (heat), movement, excretion and uneaten parts.', 'B4.9']
  ],
  B4c: [
    ['Only animals release CO2 into the atmosphere', 'Animals, plants AND decomposers (bacteria/fungi) all respire and release CO2; photosynthesis is the only biological process removing it.', 'B4.10'],
    ['Decomposers turn dead organisms straight into fossil fuels', 'Decomposers respire dead organic matter, releasing CO2 to the air; fossilisation only happens when decomposition is prevented.', 'B4.10']
  ],
  B4d: [
    ['The greenhouse effect is entirely harmful (or caused by the ozone hole)', 'The natural greenhouse effect keeps Earth warm enough for life; the problem is the ENHANCED effect from extra CO2/methane/CFCs/N2O trapping infrared radiation.', 'B4.13, B4.14'],
    ['Fertilisers poison fish directly in eutrophication', 'Excess nitrates cause algal blooms → block light → underwater plants die → decomposers respire aerobically using up dissolved O2 → fish suffocate.', 'B4.17']
  ],
  B5a: [
    ['Biological control completely wipes out the pest instantly', 'A predator reduces pest numbers without chemical pollution, but it never eradicates 100% of the pest and can become a pest itself if not specific.', 'B5.4'],
    ['Adding extra yeast or sugar keeps fermentation speeding up forever', 'Fermentation is limited by temperature (denaturing enzymes) and toxic ethanol build-up, or CO2/substrate depletion.', 'B5.5, B5.6']
  ],
  B5b: [
    ['Selective breeding uses enzymes to cut and insert genes', 'Selective breeding requires no gene editing: farmers simply choose parents with desired traits and breed the best offspring over many generations.', 'B5.10, B5.11']
  ],
  B5c: [
    ['Ligase cuts DNA and restriction enzymes stick it', 'Restriction enzymes CUT DNA at specific sites; DNA ligase JOINS (splices) the gene into the plasmid vector.', 'B5.12, B5.13'],
    ['GM bacteria cannot make human proteins because they are different species', 'The genetic code is universal, so bacteria read the inserted human insulin gene and synthesise identical human insulin.', 'B5.14']
  ],

  /* ==================== CHEMISTRY ==================== */
  C1a: [
    ['Particles themselves expand, melt, or get bigger when heated', 'Particles never change size or state; heating gives them more kinetic energy so they move/vibrate faster and spread further apart.', 'C1.1, C1.2'],
    ['Temperature rises during melting or boiling while heat is supplied', 'At the melting/boiling point temperature stays flat because heat energy is used to overcome forces between particles, not increase kinetic energy.', 'C1.1, C1.2'],
    ['Liquid particles have large gaps between them like a gas', 'Liquid particles are still touching (closely packed), just arranged irregularly and able to slide past one another.', 'C1.1']
  ],
  C1b: [
    ['Air or salt water is a compound', 'Air and salt water are mixtures: components are not chemically bonded, have no fixed ratio, and can be separated physically.', 'C1.8'],
    ['In paper chromatography, draw the start line in ink and put it below the solvent', 'Use PENCIL (insoluble in solvent) and keep the start line ABOVE the solvent surface so dyes do not dissolve straight into the solvent reservoir.', 'C1.10, C1.11'],
    ['Fractional distillation separates insoluble solids from liquids', 'Filtration separates insoluble solids; simple distillation separates a solvent from a dissolved solid; fractional distillation separates miscible liquids with different boiling points.', 'C1.10']
  ],
  C1c: [
    ['Isotopes have different numbers of protons', 'Changing protons changes the element. Isotopes are atoms of the SAME element with the same number of protons (atomic number) and different numbers of neutrons.', 'C1.16'],
    ['Mass number is the number of neutrons', 'Mass number = protons + neutrons; neutrons = mass number − atomic number.', 'C1.15']
  ],
  C1d: [
    ['Elements in the Periodic Table are ordered by atomic mass', 'The modern Periodic Table is ordered by ATOMIC NUMBER (number of protons).', 'C1.18'],
    ['Group number equals total electrons or number of shells', 'Group number = outer-shell electrons (except Group 0 = full outer shell); Period number = number of occupied electron shells.', 'C1.22, C1.24']
  ],
  C1e: [
    ['Balance equations by changing small subscript numbers', 'Never alter subscripts (that changes the chemical substance); only place big balancing coefficients in front of formulae.', 'C1.25'],
    ['Mass is "lost" when calcium carbonate decomposes or "gained" when magnesium burns', 'Total mass is always conserved; apparent loss/gain happens in an open vessel when a gas (CO2 or O2) escapes or enters from the air.', 'C1.25, C1.28'],
    ['Empirical formula is always the same as molecular formula', 'Empirical formula is the simplest whole-number ratio (e.g. CH2 for ethene C2H4 and propene C3H6).', 'C1.31, C1.32']
  ],
  C1f: [
    ['Solid ionic compounds conduct electricity because they contain ions', 'Solid ionic lattices do NOT conduct because ions are held in fixed positions; they only conduct when molten or dissolved so ions are free to move (never say "free electrons"!).', 'C1.42, C1.43'],
    ['Ionic compounds consist of separate NaCl molecules', 'Ionic compounds form giant 3D electrostatic lattices of alternating oppositely charged ions, not discrete molecules.', 'C1.41'],
    ['High melting point of NaCl is due to strong intermolecular forces', 'Ionic lattices have strong electrostatic forces of attraction between oppositely charged ions — never call them intermolecular forces.', 'C1.42']
  ],
  C1g: [
    ['Melting/boiling water or CO2 breaks the covalent bonds', 'Simple molecular substances have low melting/boiling points because only WEAK INTERMOLECULAR FORCES between molecules are overcome; the strong covalent bonds inside molecules stay intact.', 'C1.47'],
    ['Graphite conducts because its ions are free to move', 'Graphite has NO ions; each carbon forms 3 covalent bonds leaving 1 delocalised ELECTRON per atom free to carry charge along the layers.', 'C1.50'],
    ['C60 fullerene has a high melting point like diamond', 'C60 consists of discrete simple molecules with weak intermolecular forces between the balls, so it has a relatively low melting point.', 'C1.50, C1.51']
  ],
  C2a: [
    ['Group 1 metals get LESS reactive going down the group', 'Reactivity INCREASES down Group 1 (Li < Na < K): the outer electron is further from the nucleus with more shielding, so it is lost more easily.', 'C2.1, C2.3'],
    ['Sodium + water produces oxygen gas', 'Alkali metal + water → metal hydroxide (alkaline solution) + HYDROGEN gas.', 'C2.1']
  ],
  C2b: [
    ['Group 7 halogens get MORE reactive going down the group (like Group 1)', 'Reactivity DECREASES down Group 7 (Cl > Br > I): larger atoms with more shielding attract an incoming electron less strongly.', 'C2.5, C2.7'],
    ['Iodine displaces chlorine from sodium chloride', 'Only a MORE reactive halogen can displace a less reactive halide ion from aqueous solution (e.g. Cl2 displaces Br− and I−; I2 displaces neither).', 'C2.6']
  ],
  C2c: [
    ['Air is mostly oxygen (or carbon dioxide)', 'Dry air is ~78% nitrogen, ~21% oxygen, ~0.9% argon and ~0.04% carbon dioxide.', 'C2.9'],
    ['Non-metal oxides are alkaline', 'Metal oxides (e.g. MgO) are basic/alkaline; non-metal oxides (e.g. SO2, CO2) are acidic.', 'C2.11']
  ],
  C2d: [
    ['Iron rusts in water alone or dry air alone', 'Rusting requires BOTH water and oxygen; removing either (oil layer over boiled water, or desiccant in dry air) stops rusting.', 'C2.18, C2.19'],
    ['Galvanising only works as a barrier — once scratched, iron rusts', 'Zinc is more reactive than iron, so even when scratched zinc oxidises preferentially (sacrificial protection).', 'C2.19'],
    ['Oxidation only means gaining oxygen', 'In redox reactions, OIL RIG: Oxidation Is Loss of electrons, Reduction Is Gain of electrons (as well as gain/loss of oxygen).', 'C2.20']
  ],
  C2e: [
    ['Higher pH means a stronger acid', 'pH 0–3 = strong acid, pH 7 = neutral, pH 11–14 = strong alkali.', 'C2.29'],
    ['Acids contain OH− ions / alkalis contain H+ ions', 'Acids are H+ (proton) donors in aqueous solution; alkalis are soluble bases that provide OH− ions.', 'C2.30, C2.31']
  ],
  C2f: [
    ['Dry hydrated salt crystals by heating to dryness in a hot oven', 'Heating to dryness drives off water of crystallisation (turning blue CuSO4·5H2O into white anhydrous powder); evaporate to the crystallisation point, cool to crystallise, filter, and pat dry with filter paper.', 'C2.39, C2.42'],
    ['Add excess acid to a metal oxide when making a soluble salt', 'Add EXCESS insoluble base/carbonate/metal to warm acid so ALL the acid reacts, then filter off the unreacted solid to leave pure salt solution.', 'C2.39, C2.42'],
    ['"Salt" only means sodium chloride', 'A salt is any ionic compound formed when the H+ of an acid is replaced by a metal ion (or NH4+).', 'C2.37']
  ],
  C2g: [
    ['Acidify halide test solutions with hydrochloric acid (HCl)', 'NEVER use HCl before adding AgNO3 — HCl adds Cl− ions, causing a false white AgCl precipitate! Always acidify with dilute NITRIC acid (HNO3).', 'C2.48'],
    ['A glowing splint tests for hydrogen / burning splint tests for oxygen', 'Glowing splint relights = OXYGEN; burning splint gives squeaky pop = HYDROGEN; damp litmus bleached = CHLORINE; limewater milky = CO2.', 'C2.44'],
    ['Anhydrous copper(II) sulfate tests for PURE water', 'White → blue CuSO4 only proves WATER IS PRESENT; test purity by measuring boiling point (sharp 100 °C) or freezing point (0 °C).', 'C2.49, C2.50']
  ],
  C3a: [
    ['Exothermic reactions make the thermometer drop', 'Exothermic transfers heat OUT to the surroundings, so temperature RISES (ΔH negative); endothermic takes heat IN, so temperature FALLS (ΔH positive).', 'C3.1'],
    ['Use the mass of fuel or solid added as m in Q = mcΔT', 'm is the mass of the WATER or AQUEOUS SOLUTION being heated (in g, matching c = 4.2 J/g°C), NOT the mass of fuel burned or solid dissolved.', 'C3.3']
  ],
  C3b: [
    ['A catalyst increases the total amount of product or gets used up', 'A catalyst speeds up the rate by providing an alternative pathway with LOWER activation energy; it is chemically unchanged and does not change the final yield.', 'C3.12, C3.13'],
    ['Increasing temperature only makes particles collide more often', 'Always state BOTH effects: particles move faster (more frequent collisions) AND a higher proportion have energy ≥ activation energy (more SUCCESSFUL collisions per second).', 'C3.10, C3.11']
  ],
  C3c: [
    ['Heating ammonium chloride is just physical sublimation / reversible reactions only go one way', 'Heating NH4Cl(s) ⇌ NH3(g) + HCl(g) is reversible thermal decomposition (chemical), not sublimation; and reversing a reversible reaction reverses the energy change (adding water to white anhydrous CuSO4 is exothermic, turning it blue).', 'C3.17, C3.18']
  ],
  C4a: [
    ['Isomers have different molecular formulae', 'Isomers have the SAME molecular formula but DIFFERENT structural formulae (different arrangement of atoms).', 'C4.3, C4.5'],
    ['A hydrocarbon contains hydrogen, carbon and oxygen', 'Hydrocarbons contain hydrogen and carbon ONLY (alcohols and carboxylic acids are NOT hydrocarbons).', 'C4.1']
  ],
  C4b: [
    ['Short-chain hydrocarbons leave at the bottom of the fractionating column', 'The column is hottest at the bottom and coolest at the top: long-chain fractions (high boiling point, viscous) condense at the bottom; short-chain gases rise to the top.', 'C4.8, C4.10'],
    ['Carbon monoxide causes acid rain / sulfur dioxide causes suffocation', 'CO is toxic (binds haemoglobin reducing O2 transport); SO2 and NOx dissolve in rain to form ACID RAIN.', 'C4.12, C4.14, C4.15']
  ],
  C4c: [
    ['Alkanes react with bromine water in the dark', 'Alkanes are saturated and do NOT decolourise bromine water; they only undergo substitution with halogens in UV light.', 'C4.19, C4.22']
  ],
  C4d: [
    ['Alkenes turn bromine water "clear" or "discoloured"', 'Never write "clear" (orange bromine water is already transparent/clear!) or "discoloured". Write: orange-brown bromine water is DECOLOURISED (turns COLOURLESS).', 'C4.27, C4.28'],
    ['Alkenes react with bromine by substitution', 'The C=C double bond opens up to form a single product: this is an ADDITION reaction (no by-product).', 'C4.26']
  ],
  C4e: [
    ['Draw the C=C double bond inside an addition polymer repeat unit', 'The double bond opens during polymerisation: the repeat unit has a C–C SINGLE bond with extension bonds passing through the brackets and a subscript n.', 'C4.44, C4.45']
  ],

  /* ==================== PHYSICS ==================== */
  P1b: [
    ['A flat horizontal line on a velocity–time graph means stationary', 'Flat on a distance–time graph = stationary; flat (above zero) on a velocity–time graph = CONSTANT VELOCITY (zero acceleration).', 'P1.4, P1.7'],
    ['Distance on a velocity–time graph equals gradient', 'Gradient of v–t graph = acceleration; AREA UNDER v–t graph = distance travelled.', 'P1.8, P1.9']
  ],
  P1c: [
    ['An object moving at constant speed needs a forward resultant force', 'Balanced forces (zero resultant force) mean constant velocity (including moving steadily); a resultant force causes ACCELERATION (change in speed or direction).', 'P1.15'],
    ['Mass and weight are the same (weight measured in kg)', 'Mass (kg) is constant everywhere; weight (N) is the gravitational force W = m × g and changes with g.', 'P1.18'],
    ['Wet roads increase thinking distance / alcohol increases braking distance', 'Driver factors (tiredness, alcohol, drugs, distractions) affect THINKING distance; road/vehicle factors (wet/icy road, worn tyres/brakes) affect BRAKING distance; speed increases BOTH.', 'P1.20'],
    ['At terminal velocity gravity has switched off', 'Gravity (weight) stays constant; air resistance grows with speed until air resistance = weight, giving zero resultant force and constant speed.', 'P1.21']
  ],
  P2b: [
    ['A fuse stops electricity flowing through the appliance during normal use', 'A fuse melts and breaks the live circuit ONLY when current exceeds its rating (e.g. a fault), preventing overheating and fire; the earth wire provides a low-resistance path so a large surge blows the fuse.', 'P2.2, P2.3']
  ],
  P2c: [
    ['Current gets "used up" as it passes through a bulb', 'Current is the rate of flow of charge and is the SAME everywhere in a series loop; ENERGY (voltage) is transferred by the components, not current.', 'P2.8, P2.15'],
    ['Adding a resistor in parallel increases total resistance', 'Adding a parallel branch gives current an extra path, so total current rises and TOTAL RESISTANCE DECREASES.', 'P2.7, P2.17'],
    ['A filament lamp obeys Ohm’s law (straight I–V line)', 'As current increases the filament heats up, ions vibrate more, collisions increase and resistance RISES, so the I–V graph curves.', 'P2.10']
  ],
  P3b: [
    ['Waves carry matter/water forward from source to receiver', 'Waves transfer ENERGY and information without transferring matter; particles only oscillate about fixed positions.', 'P3.2'],
    ['Amplitude is the full height from trough to crest', 'Amplitude is the maximum displacement from the REST POSITION (middle line) to a crest (half of peak-to-trough).', 'P3.3'],
    ['Speeding up a wave in a new medium changes its frequency', 'Frequency is fixed by the source and stays CONSTANT across boundaries; wavelength changes in proportion to wave speed (v = fλ).', 'P3.5']
  ],
  P3c: [
    ['Gamma rays travel faster than radio waves in a vacuum', 'ALL electromagnetic waves are transverse and travel at the SAME speed in a vacuum (3 × 10^8 m/s).', 'P3.10'],
    ['Microwaves and radio waves are ionising / sound is an EM wave', 'Only UV, X-rays and gamma rays are ionising; sound is a longitudinal mechanical wave, not part of the EM spectrum.', 'P3.10, P3.13']
  ],
  P3d: [
    ['Measure angles of incidence, reflection and refraction from the mirror/block surface', 'Angles i, r and c are ALWAYS measured between the ray and the NORMAL (90° dashed line), never the surface.', 'P3.15, P3.17'],
    ['Light bends away from the normal when entering glass', 'Entering a denser medium (air → glass) slows light down so it bends TOWARDS the normal; leaving (glass → air) speeds it up so it bends AWAY from the normal.', 'P3.16, P3.17'],
    ['Total internal reflection happens when light enters glass from air', 'TIR only occurs when travelling from a MORE dense to a LESS dense medium (glass → air) AND angle of incidence > critical angle.', 'P3.21']
  ],
  P4b: [
    ['Efficiency can be over 100% or energy is "destroyed"', 'Energy is always conserved; wasted energy dissipates thermally into the surroundings, so efficiency is always ≤ 100%.', 'P4.2, P4.4'],
    ['Warm air/water rises because "heat rises"', 'Fluid heats up → expands → becomes LESS DENSE than cooler surrounding fluid → rises (convection current). Never just write "heat rises".', 'P4.6, P4.7']
  ],
  P4c: [
    ['Power is the same as energy (or force)', 'Power is the RATE of energy transfer (P = W ÷ t = E ÷ t, in watts = J/s).', 'P4.16, P4.17'],
    ['Holding a heavy box still does lots of mechanical work', 'Work done W = F × d requires movement in the direction of the force; zero distance moved = zero mechanical work.', 'P4.11']
  ],
  P5b: [
    ['Pressure in a liquid depends on the shape or width of the tank', 'Liquid pressure p = hρg depends ONLY on depth h, liquid density ρ and g (and acts equally in all directions at a given depth).', 'P5.6, P5.7'],
    ['A larger area increases pressure for the same force', 'p = F ÷ A: spreading the same force over a larger area DECREASES pressure.', 'P5.5']
  ],
  P5c: [
    ['Use °C in p1/T1 = p2/T2', 'Gas laws require ABSOLUTE temperature in KELVIN (K = °C + 273); 0 K (−273 °C) is absolute zero where particle kinetic energy is zero.', 'P5.16, P5.17, P5.21'],
    ['Heating a gas in a fixed box increases pressure because particles swell up', 'Particles move faster (higher average KE), so they hit the container walls MORE FREQUENTLY and HARDER, exerting a greater force per unit area.', 'P5.18, P5.19']
  ],
  P6b: [
    ['All metals (e.g. aluminium, copper) are magnetic', 'Only iron, steel, nickel and cobalt are magnetic; copper and aluminium are non-magnetic.', 'P6.2'],
    ['Magnetic field lines point from South to North outside a magnet', 'Field lines ALWAYS point from NORTH to SOUTH outside a magnet (closer lines = stronger field).', 'P6.4, P6.5']
  ],
  P6c: [
    ['Fleming’s Left-Hand Rule uses electron flow instead of conventional current', 'Second finger = CONVENTIONAL current (+ to −), First finger = magnetic Field (N to S), Thumb = Thrust/Motion.', 'P6.13'],
    ['A wire parallel to the magnetic field feels a force', 'Force is maximum at 90° to the field and ZERO when the current runs parallel to the magnetic field lines.', 'P6.12, P6.14']
  ],
  P6d: [
    ['A stationary magnet sitting inside a coil induces a steady voltage', 'Electromagnetic induction requires CHANGE — relative movement between magnet and coil (or a changing magnetic field) so field lines are cut.', 'P6.15, P6.16']
  ],
  P7b: [
    ['Half-life is "half the time it takes to decay completely"', 'Half-life is the time taken for HALF of the unstable nuclei (or half the activity/count rate) to decay — activity halves repeatedly and never strictly reaches zero in two half-lives.', 'P7.11, P7.12'],
    ['Forgetting to subtract background count before finding half-life', 'Always subtract constant background radiation from every reading BEFORE halving to find half-life.', 'P7.6, P7.13'],
    ['Irradiation makes an object radioactive', 'Irradiation is exposure to radiation (stops once source is removed); CONTAMINATION is getting radioactive material on/inside an object.', 'P7.15']
  ],
  P7c: [
    ['Confusing nuclear fission with nuclear fusion', 'Fission SPLITS a large unstable nucleus (e.g. U-235) after absorbing a slow neutron; fusion JOINS two light nuclei (e.g. hydrogen in stars) at extreme temperature and pressure.', 'P7.17, P7.23'],
    ['Control rods slow down neutrons / moderator absorbs them', 'Opposite! MODERATOR (graphite/water) slows fast neutrons down so U-235 can absorb them; CONTROL RODS (boron) absorb neutrons to control the chain reaction.', 'P7.20, P7.21']
  ],
  P8b: [
    ['An orbiting planet has constant velocity', 'Speed may be constant in a circular orbit, but direction changes continuously, so VELOCITY is constantly changing (centripetal acceleration towards the centre).', 'P8.4, P8.6'],
    ['There is no gravity in space / comets move fastest furthest from the Sun', 'Gravity keeps moons and planets in orbit; comets accelerate as they fall closer to the Sun (GPE → KE) and move FASTEST at closest approach.', 'P8.4, P8.5']
  ],
  P8c: [
    ['Our Sun will end its life in a supernova and become a black hole', 'Sun-like stars evolve: nebula → protostar → main sequence → red giant → white dwarf. Only MUCH MORE MASSIVE stars become red supergiants → supernova → neutron star or black hole.', 'P8.9, P8.10'],
    ['Red stars are hotter than blue stars', 'Surface temperature runs red (coolest) → orange → yellow → white → blue-white (hottest).', 'P8.8']
  ]
};
