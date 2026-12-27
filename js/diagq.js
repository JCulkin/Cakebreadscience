/* Diagram questions in the bank (18 Nov 2026; user: "make them repeatable with codes as you say, add them to the bank").
   Each id is one drawing type from diagrams.js (DG) + one kind of question on one spec point. The ids are permanent, like every
   question id: progress is saved against them — never renumber, reuse or delete; add new ones with the next free number.
   A drawing comes from a seed (a whole number): the same id + seed always redraws exactly the same picture, numbers and options,
   in any browser. The seed travels with the question (q.seed) into reports (specQuizReports/…/seed) and set-work answers.
   Load after gens.js on every page that loads the bank, so question counts match everywhere. Pages that SHOW questions also load
   /js/cells.js and /js/diagrams.js (DQ.ok() is true there); everywhere else diagram questions are left out of
   anything that gets built. Row = [id, maker, ★ harder (1) or not (0), regular expression the question text must match]. */
var DQ = (function () {
  const LIST = [
    /* ---------- physics ---------- */
    ['P1.3-d1', 'dt', 0, '^For how long is the object stationary'], ['P1.3-d2', 'dt', 0, '^What is the speed during the first'],
    ['P1.8-d1', 'vt', 0, '^What is the acceleration during'], ['P1.8-d2', 'vt', 1, '^What is the deceleration between'],
    ['P1.9-d1', 'vt', 0, '^How far does the object travel'], ['P1.9-d2', 'vt', 1, '^What is the total distance travelled'],
    ['P1.15-d1', 'forces', 0, '^What is the resultant force'], ['P1.15-d2', 'forces', 0, 'Use the scale bar'],
    ['P1.16-d1', 'forces', 0, 'What happens to its speed'],
    ['P1.19-d1', 'stopping', 0, '^What is the total stopping distance'],
    ['P1.20-d1', 'stopping', 0, '^How does braking distance change'], ['P1.20-d2', 'stopping', 0, '^Which part of the stopping distance gets longer'],
    ['P1.21-d1', 'termvel', 0, 'steady terminal velocity at Stage C'], ['P1.21-d2', 'termvel', 1, 'just after the parachute opens'],
    ['P1.22-d1', 'scales', 0, '^How long is the bar'], ['P1.22-d2', 'scales', 0, 'newton meter'],
    ['P1.23-d1', 'fe', 0, '^What happens to the spring after point'], ['P1.23-d2', 'fe', 0, '^What is the extension when'],
    ['P2.7-d1', 'circuit', 0, '^What is the voltage across the'], ['P2.7-d2', 'circuit', 1, 'breaks\\. What happens to'],
    ['P2.9-d1', 'circuit', 0, '^What is component'], ['P2.9-d2', 'circuit', 1, '^What is component'],
    ['P2.10-d1', 'iv', 0, 'current–voltage graph'],
    ['P2.11-d1', 'circuit', 0, 'resistance goes down when more light'],
    ['P2.13-d1', 'scales', 0, '^What does the (ammeter|voltmeter) read'],
    ['P2.17-d1', 'circuit', 0, '^Ammeter \\S+ reads'], ['P2.17-d2', 'circuit', 1, '^Ammeter \\S+ reads'],
    ['P2.17-d3', 'circuit', 0, 'in the main wire read'], ['P2.17-d4', 'circuit', 1, 'in the main wire read'],
    ['P2.19-d1', 'circuit', 0, 'switch is closed\\. What does the ammeter read'], ['P2.19-d2', 'circuit', 1, 'switch is closed\\. What does the ammeter read'],
    ['P2.19-d3', 'circuit', 0, 'switch is closed\\. What does the voltmeter read'], ['P2.19-d4', 'circuit', 1, 'switch is closed\\. What does the voltmeter read'],
    ['P2.19-d5', 'circuit', 0, 'total resistance of the circuit'], ['P2.19-d6', 'circuit', 1, 'total resistance of the circuit'],
    ['P2.19-d7', 'circuit', 1, '^V\\d reads'],
    ['P3.2-d1', 'wave', 0, 'regions labelled'], ['P3.2-d2', 'longwave', 0, 'particle oscillations in Wave P'],
    ['P3.3-d1', 'wave', 0, 'amplitude'], ['P3.3-d2', 'wave', 0, 'wavelength of this wave'], ['P3.3-d3', 'wave', 0, 'time period'],
    ['P3.5-d1', 'wave', 0, 'What is the frequency of this wave'], ['P3.5-d2', 'wave', 1, 'What is the wave speed'],
    ['P3.8-d1', 'doppler', 0, 'ahead of the moving source'], ['P3.8-d2', 'doppler', 1, 'behind the moving source'],
    ['P3.10-d1', 'emhazard', 0, 'How do their speeds compare'],
    ['P3.11-d1', 'emspec', 0, '^Which part of the spectrum'], ['P3.12-d1', 'emspec', 0, 'used for\\?$'],
    ['P3.13-d1', 'emhazard', 1, 'internal heating'],
    ['P3.15-d1', 'reflect', 0, 'between the ray and the mirror'], ['P3.15-d2', 'reflect', 0, 'between the incoming ray and the reflected ray'],
    ['P3.16-d1', 'reflect', 0, 'Which angle is the angle of reflection'],
    ['P3.16-d2', 'ray', 0, '^Which angle is the angle of refraction\\?$'], ['P3.16-d3', 'ray', 0, 'how does it bend'],
    ['P3.17-d1', 'ray', 0, 'comes out of the bottom of the block'], ['P3.17-d2', 'ray', 0, 'angle of refraction where the ray enters'],
    ['P3.18-d1', 'ray', 0, 'What is the refractive index of'], ['P3.18-d2', 'ray', 1, '^The refractive index of .* What is angle'],
    ['P3.20-d1', 'fibreprism', 0, 'trapped inside the glass core'], ['P3.20-d2', 'fibreprism', 1, 'turn through 90°'],
    ['P3.21-d1', 'tir', 0, '^What is happening to the ray at'], ['P3.21-d2', 'tir', 0, '^The critical angle for .* What happens to the ray'],
    ['P3.21-d3', 'tir', 0, 'dashed ray is weak'], ['P3.21-d4', 'tir', 0, 'along the surface of the .* called'],
    ['P3.21-d5', 'tir', 0, 'must be true for this to happen'],
    ['P3.22-d1', 'tir', 1, 'What is the critical angle\\?$'],
    ['P3.23-d1', 'longwave', 1, 'CANNOT travel through the vacuum'],
    ['P4.3-d1', 'sankey', 0, 'usefully transferred as'], ['P4.3-d2', 'sankey', 0, 'wasted altogether'], ['P4.3-d3', 'sankey', 1, 'wasted altogether'],
    ['P4.3-d4', 'sankey', 0, '^How much energy is wasted as'], ['P4.3-d5', 'sankey', 0, 'sound arrow so much thinner'],
    ['P4.4-d1', 'sankey', 0, '^What is the efficiency of'], ['P4.4-d2', 'sankey', 1, '^What is the efficiency of'],
    ['P4.7-d1', 'convect', 0, 'warmed air above the heater rise'], ['P4.7-d2', 'convect', 1, 'CANNOT occur inside a solid brick wall'],
    ['P4.8-d1', 'thermal', 0, 'faster temperature rise'],
    ['P4.9-d1', 'thermal', 0, 'exact same distance'], ['P4.9-d2', 'thermal', 1, 'release the drawing pin first'],
    ['P5.3-d1', 'density', 0, '^What is the density of'],
    ['P5.4-d1', 'density', 0, '^What is the volume of'], ['P5.4-d2', 'scales', 0, 'measuring cylinder'],
    ['P5.7-d1', 'pressure', 0, 'pressure due to the liquid greatest'], ['P5.7-d2', 'pressure', 0, '^The density of .* pressure due to the liquid'],
    ['P5.7-d3', 'pressure', 0, 'squirt furthest'],
    ['P5.16-d1', 'gaslaw', 0, 'goes through 0 K'], ['P5.17-d1', 'gaslaw', 0, ' K\\. What is that in °C'],
    ['P5.20-d1', 'gaslaw', 0, 'Why does the pressure go up when the volume'], ['P5.21-d1', 'gaslaw', 0, 'at constant volume'],
    ['P5.22-d1', 'gaslaw', 0, 'squashed to'],
    ['P6.4-d1', 'magnet', 0, 'Which end of the bar magnet is the north'], ['P6.4-d2', 'magnet', 0, 'stronger, at'],
    ['P6.4-d3', 'magnet', 0, 'attract or repel'], ['P6.4-d4', 'magnet', 0, 'halfway between the magnets'],
    ['P6.4-d5', 'magnet', 0, 'in the middle of the gap'], ['P6.4-d6', 'magnet', 0, 'Which pole is on the left'],
    ['P6.5-d1', 'indmag', 0, 'poles are induced at X and Y'], ['P6.5-d2', 'indmag', 1, 'chosen for an electromagnet core'],
    ['P6.8-d1', 'wirefield', 0, 'magnetic field at point P compare'], ['P6.8-d2', 'wirefield', 1, 'current in the wire is doubled'],
    ['P6.13-d1', 'motor', 0, 'Which way is the force on the wire'], ['P6.14-d1', 'motor', 0, 'make the force on the wire bigger'],
    ['P6.15-d1', 'generator', 0, 'completely stationary inside the coil'], ['P6.15-d2', 'generator', 1, 'larger deflection to the left'],
    ['P6.15-d3', 'dynamo', 0, 'induces ZERO voltage'],
    ['P6.16-d1', 'generator', 0, 'reverse direction every half turn'], ['P6.16-d2', 'dynamo', 1, 'produced dashed curve B'],
    ['P7.2-d1', 'nucleus', 0, 'Which symbol describes this atom'],
    ['P7.5-d1', 'penetration', 0, '^Which radiation is'], ['P7.5-d2', 'penetration', 0, '^What is radiation'],
    ['P7.13-d1', 'half', 0, 'half-life'], ['P7.13-d2', 'half', 1, 'half-life'],
    ['P7.18-d1', 'fission', 0, 'initiates the fission'], ['P7.21-d1', 'fission', 1, 'control rods are lowered'],
    ['P7.24-d1', 'fusion', 0, 'How does nuclear fusion release energy'], ['P7.25-d1', 'fusion', 1, 'occur naturally inside stars'],
    ['P8.5-d1', 'orbit', 0, 'comet travel fastest'], ['P8.5-d2', 'orbit', 0, "comet's orbit differ"],
    ['P8.6-d1', 'orbit', 1, 'orbital radius r'],
    ['P8.8-d1', 'starlife', 1, 'highest surface temperature'],
    ['P8.9-d1', 'starlife', 0, "star's life cycle belongs"], ['P8.10-d1', 'starlife', 0, "star's life cycle belongs"],
    /* ---------- chemistry ---------- */
    ['C1.1-d1', 'particles', 0, '^Which box shows a (solid|liquid|gas)'], ['C1.1-d2', 'particles', 0, 'lines behind the particles'],
    ['C1.1-d3', 'cool', 0, 'mixture of liquid and solid'], ['C1.1-d4', 'cool', 0, 'melting point'],
    ['C1.2-d1', 'particles', 0, 'change from box'],
    ['C1.3-d1', 'diffusion', 0, 'white ring form closer'], ['C1.3-d2', 'diffusion', 1, 'Beaker 3 still faintly'],
    ['C1.8-d1', 'particles', 0, 'Which box shows an element'], ['C1.8-d2', 'particles', 0, 'Which box shows a compound'],
    ['C1.8-d3', 'particles', 0, 'Which box shows a mixture'],
    ['C1.10-d1', 'separation', 0, 'Which separation technique'], ['C1.10-d2', 'separation', 0, '^What is part'],
    ['C1.10-d3', 'separation', 0, '^Which letter labels'], ['C1.10-d4', 'separation', 0, '^What does part'],
    ['C1.10-d5', 'separation', 0, 'cold water go into the condenser'],
    ['C1.12-d1', 'chrom', 0, '^Which dyes are in mixture'], ['C1.12-d2', 'chrom', 1, '^Which dyes are in mixture'],
    ['C1.12-d3', 'chrom', 0, 'At least how many different substances'], ['C1.12-d4', 'chrom', 1, 'At least how many different substances'],
    ['C1.12-d5', 'chrom', 0, 'could be pure substances'], ['C1.12-d6', 'chrom', 0, 'Rf value'], ['C1.12-d7', 'chrom', 1, 'Rf value'],
    ['C1.12-d8', 'chrom', 1, 'stayed on the start line'],
    ['C1.15-d1', 'nucleus', 0, 'overall charge'],
    ['C1.16-d1', 'nucleus', 0, 'mass number of this atom'], ['C1.16-d2', 'nucleus', 0, '^Which element is this'],
    ['C1.16-d3', 'nucleus', 0, '^Another atom of .* How many neutrons'],
    ['C1.16-d4', 'isotopes', 0, 'isotopes of the same element'], ['C1.16-d5', 'isotopes', 1, 'IDENTICAL chemical reactions'],
    ['C1.22-d1', 'atom', 0, 'What is the electronic configuration shown'], ['C1.22-d2', 'atom', 1, 'What is the electronic configuration shown'],
    ['C1.22-d3', 'atom', 0, 'Which element has this electronic configuration'], ['C1.22-d4', 'atom', 1, 'Which element has this electronic configuration'],
    ['C1.23-d1', 'grptrend', 0, 'react in a similar way with water'], ['C1.23-d2', 'grptrend', 1, 'Group 0 elements .* chemically unreactive'],
    ['C1.24-d1', 'atom', 0, 'group and period'],
    ['C1.33-d1', 'crucible', 1, 'mass of oxygen combined'],
    ['C1.36-d1', 'ionic', 0, '^Which group of the Periodic Table is'],
    ['C1.36-d2', 'crucible', 0, 'crucible lid lifted briefly'],
    ['C1.38-d1', 'ionic', 0, '^What is the charge on the'], ['C1.38-d2', 'ionic', 1, '^What is the charge on the'],
    ['C1.40-d1', 'ionic', 0, 'Which compound does this diagram show'], ['C1.40-d2', 'ionic', 1, 'Which compound does this diagram show'],
    ['C1.40-d3', 'ionic', 0, 'How many electrons does each'], ['C1.40-d4', 'ionic', 1, 'How many electrons does each'],
    ['C1.42-d1', 'bondtype', 0, 'high melting point \\(801 °C\\)'],
    ['C1.46-d1', 'covalent', 0, 'Which molecule does this diagram show'], ['C1.46-d2', 'covalent', 1, 'Which molecule does this diagram show'],
    ['C1.46-d3', 'covalent', 0, 'How many pairs of electrons are shared'], ['C1.46-d4', 'covalent', 1, 'How many pairs of electrons are shared'],
    ['C1.46-d5', 'covalent', 0, 'lone pairs'], ['C1.46-d6', 'covalent', 1, 'lone pairs'],
    ['C1.46-d7', 'covalent', 0, 'outer shell of'], ['C1.46-d8', 'covalent', 1, 'outer shell of'],
    ['C1.46-d9', 'covalent', 1, 'What kind of bonding'],
    ['C1.48-d1', 'bondtype', 1, 'very low boiling point \\(−34 °C\\)'],
    ['C1.50-d1', 'allotropes', 0, 'conducts electricity well'], ['C1.50-d2', 'allotropes', 0, 'represents diamond'], ['C1.50-d3', 'allotropes', 0, 'fullerene'],
    ['C2.1-d1', 'alkali', 0, 'Which gas causes the fizzing'], ['C2.2-d1', 'alkali', 1, 'contains potassium'],
    ['C2.5-d1', 'halogens', 0, 'contains bromine'], ['C2.7-d1', 'halogens', 1, 'Well X'],
    ['C2.12-d1', 'carbonate', 0, 'Black Solid X and Gas Y'], ['C2.12-d2', 'carbonate', 1, 'mass of solid inside the heated tube DECREASE'],
    ['C2.14-d1', 'airO2', 0, 'percentage of the air was oxygen'], ['C2.14-d2', 'airO2', 0, 'What volume of oxygen reacted'],
    ['C2.16-d1', 'displace', 0, 'order of reactivity'], ['C2.16-d2', 'displace', 1, 'order of reactivity'],
    ['C2.16-d3', 'displace', 0, '^Which metal is the (least|most) reactive'], ['C2.16-d4', 'displace', 0, 'more reactive than'],
    ['C2.16-d5', 'displace', 0, '^Why did nothing happen'], ['C2.16-d6', 'displace', 0, '^Will .* react with a solution of'],
    ['C2.18-d1', 'rusting', 0, 'rust form ONLY in Tube'], ['C2.19-d1', 'rusting', 1, 'does NOT rust'],
    ['C2.28-d1', 'indicators', 1, 'accurate colours for'],
    ['C2.29-d1', 'ph', 0, 'Which one is'], ['C2.30-d1', 'ph', 0, 'approximate pH'],
    ['C2.32-d1', 'indicators', 0, 'What happens at point Y'],
    ['C2.32-d2', 'titration', 0, 'placed on a white tile'], ['C2.32-d3', 'titration', 1, 'titre \\(volume of acid added\\)'],
    ['C2.34-d1', 'solubility', 0, 'white insoluble precipitate form'],
    ['C2.37-d1', 'solubility', 1, 'dilute sulfuric acid\\?$'],
    ['C2.39-d1', 'saltprep', 0, 'excess copper\\(II\\) oxide'], ['C2.39-d2', 'saltprep', 0, 'remains in the filter paper'],
    ['C2.42-d1', 'saltprep', 1, 'water bath to the crystallisation point'],
    ['C2.44-d1', 'iontest', 0, 'positive test for'], ['C2.47-d1', 'iontest', 0, '^Which tube contains'], ['C2.48-d1', 'iontest', 1, 'dilute nitric acid added'],
    ['C3.1-d1', 'calorim', 0, 'exothermic or endothermic'],
    ['C3.2-d1', 'calorim', 0, 'What was the temperature change'], ['C3.2-d2', 'scales', 0, 'thermometer show'],
    ['C3.3-d1', 'calorim', 0, 'heat energy was transferred'],
    ['C3.1-d2', 'profile', 0, 'Is this reaction exothermic or endothermic'], ['C3.1-d3', 'profile', 0, 'overall energy change'],
    ['C3.1-d4', 'bonden', 0, 'Is Reaction P exothermic or endothermic'], ['C3.1-d5', 'bonden', 1, 'Is Reaction Q exothermic or endothermic'],
    ['C3.13-d1', 'profile', 0, 'activation energy'],
    ['C3.10-d1', 'rate', 0, 'more concentrated acid'], ['C3.10-d2', 'rate', 0, 'total volume of gas'], ['C3.10-d3', 'rate', 0, 'total mass of carbon dioxide'],
    ['C3.11-d1', 'collisions', 0, 'more concentrated acid in Beaker B'], ['C3.11-d2', 'collisions', 1, 'crushed marble powder in Flask B'],
    ['C3.15-d1', 'table', 0, 'leaving out the anomalous'],
    ['C3.17-d1', 'reversible', 0, 'anhydrous copper\\(II\\) sulfate'],
    ['C3.18-d1', 'reversible', 1, 'cooler top of the boiling tube'],
    ['C4.3-d1', 'isomers', 0, 'empirical formula of both Molecule P'],
    ['C4.5-d1', 'isomers', 1, 'classified as isomers'],
    ['C4.8-d1', 'fraccol', 0, 'highest boiling point'], ['C4.8-d2', 'fraccol', 0, 'leave the column at different heights'],
    ['C4.9-d1', 'fraccol', 0, 'Which fraction is collected at'], ['C4.9-d2', 'fraccol', 0, 'used for\\?$'],
    ['C4.17-d1', 'cracking', 0, 'conditions are used in industrial catalytic cracking'], ['C4.17-d2', 'cracking', 1, 'lifted out of the water BEFORE'],
    ['C4.21-d1', 'displayed', 0, '^Name this molecule'], ['C4.21-d2', 'displayed', 0, 'molecular formula'],
    ['C4.22-d1', 'alkaneuv', 0, 'condition is required for methane'], ['C4.22-d2', 'alkaneuv', 1, 'SUBSTITUTION reaction rather than an addition'],
    ['C4.26-d1', 'displayed', 0, '^Name this molecule'], ['C4.26-d2', 'displayed', 0, 'molecular formula'],
    ['C4.46-d1', 'polymer', 0, 'shows the correct repeat unit'], ['C4.46-d2', 'polymer', 1, 'incorrect repeat unit'],
    /* ---------- biology ---------- */
    ['B1.1-d1', 'mrsgren', 0, 'belongs in box X'],
    ['B1.1-d2', 'mrsgren', 1, 'true MRS C GREN characteristics'],
    ['B1.2-d1', 'kingdoms', 0, 'prokaryotic bacterium'],
    ['B1.4-d1', 'kingdoms', 1, 'not classified as living organisms'],
    ['B2.1-d1', 'orglevel', 0, 'level of organisation is shown'],
    ['B2.1-d2', 'orglevel', 1, 'correctly defines this level'],
    ['B2.1-d3', 'speccell', 0, 'ciliated epithelial cell'], ['B2.3-d1', 'speccell', 1, 'contain NO chloroplasts despite'],
    ['B2.2-d1', 'cell', 0, '^What is part'], ['B2.2-d2', 'cell', 0, 'job of part'], ['B2.2-d3', 'cell', 0, 'What kind of organism'],
    ['B2.9-d1', 'foodtest', 0, 'positive result for (protein|glucose|starch)'],
    ['B2.10-d1', 'enzyme', 0, 'optimum temperature'],
    ['B2.13-d1', 'enzymeph', 0, 'acidic conditions of the stomach'], ['B2.13-d2', 'enzymeph', 1, 'fall to zero at pH 2 and pH 11'],
    ['B2.15-d1', 'osmosis', 0, 'pure water\\) gain mass'],
    ['B2.16-d1', 'visking', 1, 'surface area to volume ratio'],
    ['B2.17-d1', 'osmosis', 0, 'neither gain nor lose'], ['B2.17-d2', 'osmosis', 0, 'percentage change in mass at'], ['B2.17-d3', 'visking', 0, 'liquid level in the capillary'],
    ['B2.20-d1', 'photo', 0, 'limiting the rate'],
    ['B2.21-d1', 'leaf', 0, '^What is part'], ['B2.21-d2', 'leaf', 0, '^Which letter labels'], ['B2.21-d3', 'leaf', 0, '^What does part'],
    ['B2.23-d1', 'starchleaf', 0, 'turns blue-black'], ['B2.23-d2', 'starchleaf', 0, 'ethanol inside a hot water bath'], ['B2.23-d3', 'starchleaf', 1, 'chlorophyll is needed'],
    ['B2.27-d1', 'gut', 0, '^What is part'], ['B2.27-d2', 'gut', 0, '^Which letter labels'], ['B2.27-d3', 'gut', 0, '^What does part'],
    ['B2.27-d4', 'gut', 0, 'small intestine so long'],
    ['B2.32-d1', 'villus', 0, 'only one cell thick with folded microvilli'], ['B2.32-d2', 'villus', 1, 'blood capillary network'],
    ['B2.36-d1', 'respiration', 1, 'blood lactic acid'], ['B2.39-d1', 'respiration', 0, 'washed in disinfectant'],
    ['B2.46-d1', 'thorax', 0, '^What is part'], ['B2.46-d2', 'thorax', 0, '^Which letter labels'], ['B2.46-d3', 'thorax', 0, '^What does part'],
    ['B2.47-d1', 'thorax', 0, 'diaphragm do when you breathe'],
    ['B2.48-d1', 'alveolus', 0, 'Gas X and Gas Y'], ['B2.48-d2', 'alveolus', 1, 'alveolar walls become thickened'],
    ['B2.53-d1', 'xylem', 1, 'vessel is phloem'], ['B2.54-d1', 'xylem', 0, 'vessel is xylem'],
    ['B2.61-d1', 'bloodcells', 0, 'biconcave shape and lack of a nucleus'], ['B2.62-d1', 'bloodcells', 1, 'phagocytes and lymphocytes'],
    ['B2.65-d1', 'heart', 0, '^What is part'], ['B2.65-d2', 'heart', 0, '^Which letter labels'], ['B2.65-d3', 'heart', 0, '^What does part'],
    ['B2.65-d4', 'heart', 0, 'carries oxygenated blood'], ['B2.65-d5', 'heart', 0, 'thicker wall'],
    ['B2.68-d1', 'vessels', 0, 'thick muscular and elastic walls'], ['B2.68-d2', 'vessels', 1, 'vein contain valves'],
    ['B2.70-d1', 'excrete', 0, 'metabolic waste gases are excreted'],
    ['B2.71-d1', 'excrete', 1, 'passing faeces from the rectum'],
    ['B2.84-d1', 'tropism', 1, 'respond to gravity \\(geotropism\\)'], ['B2.85-d1', 'tropism', 0, 'bend towards the light source'],
    ['B2.86-d1', 'hormone', 0, 'hormonal response \\(System B\\) take longer'],
    ['B2.89-d1', 'synapse', 0, 'What is Chemical X, and how does it pass'], ['B2.89-d2', 'synapse', 1, 'ONLY ONE direction across a synapse'],
    ['B2.90-d1', 'reflex', 0, '^What is part'], ['B2.90-d2', 'reflex', 0, '^Which letter labels'], ['B2.90-d3', 'reflex', 0, '^What does part'],
    ['B2.90-d4', 'reflex', 0, 'In what order does the impulse'],
    ['B2.91-d1', 'eye', 0, '^What is part'], ['B2.91-d2', 'eye', 0, '^Which letter labels'], ['B2.91-d3', 'eye', 0, '^What does part'],
    ['B2.92-d1', 'eye', 0, 'What happens to the pupil'],
    ['B2.94-d1', 'hormone', 1, 'What is Hormone Y'],
    ['B3.3-d1', 'flower', 0, '^What is part'], ['B3.3-d2', 'flower', 0, '^Which letter labels'], ['B3.3-d3', 'flower', 0, '^What does part'],
    ['B3.3-d4', 'flower', 0, 'insects or by the wind'],
    ['B3.5-d1', 'germinate', 0, 'seeds germinate\\?$'], ['B3.5-d2', 'germinate', 0, 'layer of oil'], ['B3.5-d3', 'germinate', 1, 'warm temperature is required'],
    ['B3.9-d1', 'menstrual', 0, 'Which line shows progesterone'], ['B3.9-d2', 'menstrual', 0, 'ovulation happen'],
    ['B3.9-d3', 'menstrual', 0, 'progesterone level falls'], ['B3.9-d4', 'menstrual', 0, 'uterus lining between'],
    ['B3.14-d1', 'dnagene', 0, 'Box 3 \\(a gene\\) directly code for'], ['B3.14-d2', 'dnagene', 1, 'difference between an organism’s genome'],
    ['B3.23-d1', 'punnett', 0, 'probability that a child'],
    ['B3.24-d1', 'pedigree', 0, 'genotypes of parents'], ['B3.24-d2', 'pedigree', 0, "chance that the parents' next child"],
    ['B3.28-d1', 'celldiv', 0, 'Which process is mitosis'], ['B3.30-d1', 'celldiv', 1, 'Which process is meiosis'],
    ['B3.38-d1', 'natsel', 0, 'frequency of the resistant allele increase'], ['B3.38-d2', 'natsel', 1, 'INCORRECT to say "the bacteria became immune'],
    ['B4.2-d1', 'quadrat', 0, 'mean number of'], ['B4.2-d2', 'quadrat', 0, '^Estimate the number of'],
    ['B4.5-d1', 'abiotic', 0, 'percentage cover of daisies increase'], ['B4.5-d2', 'abiotic', 1, 'Which of these is a BIOTIC factor'],
    ['B4.6-d1', 'foodweb', 0, '^Which of these is a'], ['B4.6-d2', 'foodweb', 1, '^Which of these is a'],
    ['B4.6-d3', 'foodweb', 0, 'trophic levels'], ['B4.6-d4', 'foodweb', 1, 'trophic levels'],
    ['B4.7-d1', 'foodweb', 0, '^Which of these does the'], ['B4.7-d2', 'foodweb', 1, '^Which of these does the'],
    ['B4.8-d1', 'foodweb', 0, 'What do the arrows'],
    ['B4.9-d1', 'pyramid', 0, '^What percentage of the'], ['B4.9-d2', 'pyramid', 0, '^Why is there less'],
    ['B4.10-d1', 'carbon', 0, '^Which process is shown by arrow'], ['B4.10-d2', 'carbon', 0, '^Which arrow shows'],
    ['B4.10-d3', 'cflux', 0, 'return carbon to the atmosphere'], ['B4.10-d4', 'cflux', 1, 'NET annual change in atmospheric carbon'],
    ['B4.14-d1', 'eutroph', 1, 'increase global warming'],
    ['B4.17-d1', 'eutroph', 0, 'dissolved oxygen concentration'],
    ['B5.8-d1', 'fermenter', 0, 'motor-driven stirring paddles'],
    ['B5.8-d2', 'fermenter', 1, 'cooling water jacket'],
    ['B5.10-d1', 'selbreed', 0, 'repeating selection across many generations'],
    ['B5.11-d1', 'selbreed', 1, 'risk of inherited disease'],
    ['B5.12-d1', 'gmod', 0, 'Enzyme P.*Enzyme Q'],
    ['B5.13-d1', 'gmod', 1, 'role of the bacterial plasmid'],
    ['P2.2-d1', 'mainsplug', 0, 'connected to the fuse'],
    ['P2.3-d1', 'mainsplug', 1, 'prevent electric shock'],
    ['P2.6-d1', 'acdc', 0, 'Supply P \\(a\\.c\\. mains\\) differ'], ['P2.6-d2', 'acdc', 1, 'What does 50 Hz mean'],
    ['P4.12-d1', 'gpeke', 0, 'work done by the'],
    ['P4.14-d1', 'gpeke', 1, 'kinetic energy of the'],
    ['P4.15-d1', 'pendulum', 0, 'kinetic energy halfway down'], ['P4.15-d2', 'pendulum', 1, 'slightly LOWER height at C']
  ];
  const strip = s => String(s).replace(/<[^>]+>/g, '');
  const BY = {}; LIST.forEach(([id, maker, hard, re]) => { BY[id] = { id, spec: id.split('-')[0], maker, hard: !!hard, rx: new RegExp(re) }; });
  const ok = () => typeof DG !== 'undefined';
  const SEED_MAX = 2147483646, seedAt = (s0, k) => ((s0 - 1 + k * 7919) % SEED_MAX) + 1;
  /* make(id) → a new drawing for that id; make(id, seed) → that exact drawing again. Returns {q, o, x, svg, seed, title, kind} or null. */
  function make(id, seed) {
    const e = BY[id]; if (!e || !ok()) return null;
    const av = window.CBSCourse && CBSCourse.dqAvoid; /* Single Award students: skip drawings that go beyond their course */
    const fits = d => d && d.spec === e.spec && e.rx.test(strip(d.q)) && !(av && av.test(strip(d.q) + ' ' + d.o.map(strip).join(' ')));
    if (seed) {
      const d0 = DG.make(e.maker, e.hard, seed);
      if (fits(d0)) return { q: d0.q, o: d0.o, x: d0.x, svg: d0.svg, seed, title: d0.title, kind: d0.kind };
      for (let k = 1; k < 800; k++) { const s = seedAt(seed, k), d = DG.make(e.maker, e.hard, s); if (fits(d)) return { q: d.q, o: d.o, x: d.x, svg: d.svg, seed: s, title: d.title, kind: d.kind }; }
      return { q: d0.q, o: d0.o, x: d0.x, svg: d0.svg, seed, title: d0.title, kind: d0.kind };
    }
    const s0 = DG.newSeed();
    for (let k = 0; k < 800; k++) { const s = seedAt(s0, k), d = DG.make(e.maker, e.hard, s); if (fits(d)) return { q: d.q, o: d.o, x: d.x, svg: d.svg, seed: s, title: d.title, kind: d.kind }; }
    return null;
  }
  /* register in the bank: gen() is called by inst() wherever a question is built */
  if (typeof QUESTIONS !== 'undefined') LIST.forEach(([id, maker, hard]) => { const q = { id, s: id.split('-')[0], hard: !!hard, dg: maker,
    gen: () => make(id) || { q: '(Diagram question: open it in Practice or a mission to see the drawing.)', o: ['–', '–', '–', '–'], x: '' } };
    if (typeof CALC_IDS !== 'undefined' && CALC_IDS.has(id)) q.calc = true;
    QUESTIONS.push(typeof setLevel === 'function' ? setLevel(q) : q); });   // level 2, or 3 if hard (questions.js)
  /* ---------- showing them (missions, Practice, quick quiz, map, set work, admin, reports) ---------- */
  const isLetters = o => o.length > 1 && o.every(t => /^[A-Z][0-9]?$/.test(strip(t).trim()));
  function figure(q, cls = '') { return q && q.svg ? `<div class="dqfig ${cls}" role="img" aria-label="${(q.title || 'Diagram').replace(/"/g, '')}" title="Tap to enlarge">${q.svg}</div>` : ''; }
  let styled = false;
  function style() {
    if (styled || typeof document === 'undefined') return; styled = true;
    const s = document.createElement('style');
    s.textContent = '.dqfig{background:#fff;border:1px solid #e5e1d5;border-radius:10px;padding:6px;margin:4px 0 12px;cursor:zoom-in;color:#111}.dqfig svg{display:block;width:100%;height:auto;max-height:56vh}'
      + '.dqbig{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:10px;cursor:zoom-out}'
      + '.dqbig>div{background:#fff;border-radius:10px;padding:8px;width:100%;max-width:1100px;max-height:96vh;overflow:auto}.dqbig svg{display:block;width:100%;height:auto;max-height:92vh}';
    document.head.appendChild(s);
    document.addEventListener('click', e => {
      const f = e.target.closest && e.target.closest('.dqfig'); if (!f || f.closest('.dqbig')) return;
      const b = document.createElement('div'); b.className = 'dqbig'; b.innerHTML = `<div>${f.innerHTML}</div>`; b.addEventListener('click', () => b.remove()); document.body.appendChild(b);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.dqbig').forEach(b => b.remove()); });
  }
  /* HTML for the drawing above a question (empty for ordinary questions) */
  function fig(q, cls) { if (!q || !q.svg) return ''; style(); return figure(q, cls); }
  /* options that are just letters (\"Which letter labels…\") read best in order, with numbered keys so key A doesn't mean option \"C\" */
  function order(opts, textOf = x => x) { const L = opts.length && isLetters(opts.map(textOf)); return L ? { opts: opts.slice().sort((a, b) => strip(textOf(a)).localeCompare(strip(textOf(b)))), keys: '1234', letters: true } : { opts, keys: 'ABCD', letters: false }; }
  return { LIST, BY, ok, make, fig, order, isLetters, count: LIST.length };
})();
