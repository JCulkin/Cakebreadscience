/* Cakebread Science — Solar System Simulation Dataset
   All astronomical constants use IAU / NASA JPL Fact Sheet values.
   Written in plain British English for Pearson Edexcel IGCSE Science (Double Award, P8)
   plus dedicated "Beyond IGCSE" extension talking points for classroom discussion. */
(function () {
  'use strict';

  var AU_KM = 149597870.7;

  window.SOLAR_DATA = {
    AU_KM: AU_KM,
    // True 1:1 linear scale: 1 scene unit = 100,000 km
    // Sun radius = 6.963 units, Earth radius = 0.0637 units at 1,496 units (1 AU),
    // Moon radius = 0.0174 units at 3.844 units from Earth, Neptune at 44,950 units.
    TRUE_SCALE_KM_PER_UNIT: 100000,

    bodies: [
      /* ═══════════════════════ THE SUN ═══════════════════════ */
      {
        id: 'sun',
        name: 'The Sun',
        category: 'star',
        typeLabel: 'G-type main-sequence star',
        parent: null,
        color: '#ffb703',
        tex: 'assets/tex/sun.webp',
        radiusKm: 696340,
        exploreRadius: 7.4,
        semiMajorKm: 0,
        exploreDist: 0,
        eccentricity: 0,
        inclinationDeg: 0,
        argPeriDeg: 0,
        ascNodeDeg: 0,
        meanAnomaly0: 0,
        periodDays: 0,
        rotationHours: 609.12,
        axialTiltDeg: 7.25,
        gravity: 274.0,
        massKg: '1.99 × 10³⁰ kg (99.86% of the Solar System)',
        meanTempC: '5,500 °C surface · 15,000,000 °C core',
        meanSpeedKmS: 0,
        distanceLabel: 'Centre of the Solar System',
        lightTime: '0 s',
        photos: [
          {
            src: 'assets/photos/sun.webp',
            caption: 'The Sun in extreme ultraviolet light showing fiery magnetic loops and a coronal mass ejection.',
            credit: 'NASA / Solar Dynamics Observatory (AIA)'
          }
        ],
        summary: 'Our nearest star: a giant ball of hot hydrogen and helium plasma. Its huge mass produces the gravitational pull that keeps every planet, dwarf planet, asteroid, and comet in orbit.',
        igcse: {
          specs: ['P8.2', 'P8.4', 'P8.7', 'P8.8', 'P8.9'],
          points: [
            'Our Solar System orbits inside the <b>Milky Way galaxy</b>, which contains billions of stars (P8.2).',
            'The Sun is a <b>yellow main-sequence star</b>: inward gravitational collapse is balanced by outward radiation pressure from <b>nuclear fusion</b> of hydrogen into helium (P8.8, P8.9).',
            'In about 5 billion years, it will expand into a <b>red giant</b>, shed its outer layers, and cool as a dense <b>white dwarf</b> (P8.9).'
          ],
          misconception: 'The Sun is not "on fire" (burning oxygen). It shines because extreme temperature and pressure in its core fuse hydrogen nuclei into helium, releasing enormous energy.'
        },
        beyond: {
          title: 'Plasma physics, differential rotation & the solar wind',
          points: [
            '<b>Differential rotation:</b> because the Sun is plasma rather than solid rock, its equator spins faster (~25 days) than its poles (~35 days). This twists magnetic field lines until they snap as sunspots and solar flares.',
            '<b>The proton–proton chain:</b> every second, the Sun converts ~600 million tonnes of hydrogen into ~596 million tonnes of helium. The "missing" 4 million tonnes turns straight into energy via E = mc².',
            '<b>Photon random walk:</b> sunlight takes just 8 minutes 19 seconds to reach Earth, yet a photon born in the core takes roughly 100,000 years of constant absorption and re-emission to escape to the photosphere.',
            '<b>The heliosphere:</b> a continuous stream of charged particles (the solar wind) blows outwards past Pluto, carving a magnetic bubble in interstellar space and pushing comet ion tails straight away from the Sun.'
          ]
        }
      },

      /* ═══════════════════════ INNER ROCKY PLANETS ═══════════════════════ */
      {
        id: 'mercury',
        name: 'Mercury',
        category: 'planet',
        typeLabel: 'Inner rocky planet',
        parent: 'sun',
        color: '#b7b3ac',
        tex: 'assets/tex/mercury.webp',
        radiusKm: 2439.7,
        exploreRadius: 0.72,
        semiMajorKm: 57909050,
        exploreDist: 14.5,
        eccentricity: 0.2056,
        inclinationDeg: 7.0,
        argPeriDeg: 29.1,
        ascNodeDeg: 48.3,
        meanAnomaly0: 0.9,
        periodDays: 87.97,
        rotationHours: 1407.6,
        axialTiltDeg: 0.03,
        gravity: 3.7,
        massKg: '3.30 × 10²³ kg',
        meanTempC: '-180 °C (night) to +430 °C (day)',
        meanSpeedKmS: 47.36,
        distanceLabel: '0.39 AU (57.9 million km)',
        lightTime: '3 min 13 s',
        photos: [
          {
            src: 'assets/photos/mercury.webp',
            caption: 'Mercury in true colour, revealing an ancient, heavily cratered silicate crust.',
            credit: 'NASA / Johns Hopkins APL / Carnegie (MESSENGER)'
          },
          {
            src: 'assets/photos/mercury2.webp',
            caption: 'Enhanced-colour view of the 1,550 km Caloris Basin, one of the largest impact craters in the Solar System.',
            credit: 'NASA / MESSENGER'
          }
        ],
        summary: 'The smallest and innermost planet. Being closest to the Sun, it feels the strongest solar gravitational pull and races around its orbit faster than any other planet.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Orbital speed (P8.6):</b> v = 2πr ÷ T = (2 × π × 5.79 × 10¹⁰ m) ÷ (88 × 86,400 s) ≈ <b>47,900 m/s</b> — the fastest planet.',
            '<b>Gravity (P8.3):</b> g = <b>3.7 N/kg</b> (about 38% of Earth’s). A 60 kg student weighs only 222 N on Mercury.',
            'Planets have nearly circular orbits compared with comets, though Mercury’s is the most elliptical of the eight planets (e = 0.21).'
          ],
          misconception: 'Mercury is closest to the Sun, yet it is NOT the hottest planet — Venus is hotter because Venus has a crushing CO₂ greenhouse atmosphere while Mercury has almost no atmosphere to trap heat.'
        },
        beyond: {
          title: '3:2 spin–orbit resonance & Einstein’s General Relativity',
          points: [
            '<b>Weird day length:</b> Mercury rotates 3 times on its axis for every 2 orbits around the Sun (a 3:2 spin–orbit resonance). One solar day (sunrise to sunrise) lasts 176 Earth days — twice as long as its year!',
            '<b>Oversized iron core:</b> Mercury’s metallic core takes up ~85% of its radius. Scientists think either a giant early impact stripped away its outer mantle, or iron-rich dust concentrated near the young Sun.',
            '<b>Proof of General Relativity:</b> Mercury’s elliptical orbit slowly precesses (rotates) by 43 arcseconds per century more than Newton’s gravity predicts. In 1915, Einstein’s curved spacetime explained that exact gap.',
            '<b>Ice on a scorching world:</b> because its axial tilt is nearly 0°, deep polar craters sit in permanent shadow where MESSENGER detected frozen water ice.'
          ]
        }
      },

      {
        id: 'venus',
        name: 'Venus',
        category: 'planet',
        typeLabel: 'Inner rocky planet',
        parent: 'sun',
        color: '#e5c07b',
        tex: 'assets/tex/venus.webp',
        atmoColor: '#f3d18d',
        atmoOpacity: 0.26,
        radiusKm: 6051.8,
        exploreRadius: 1.24,
        semiMajorKm: 108208000,
        exploreDist: 20.5,
        eccentricity: 0.0067,
        inclinationDeg: 3.39,
        argPeriDeg: 54.9,
        ascNodeDeg: 76.7,
        meanAnomaly0: 2.35,
        periodDays: 224.70,
        rotationHours: -5832.5,
        axialTiltDeg: 177.36,
        gravity: 8.87,
        massKg: '4.87 × 10²⁴ kg',
        meanTempC: '+465 °C (hottest planet)',
        meanSpeedKmS: 35.02,
        distanceLabel: '0.72 AU (108.2 million km)',
        lightTime: '6 min 01 s',
        photos: [
          {
            src: 'assets/photos/venus.webp',
            caption: 'Thick, reflective clouds of sulfuric acid completely hide Venus’s volcanic surface.',
            credit: 'NASA / JPL (Mariner 10)'
          },
          {
            src: 'assets/photos/venus2.webp',
            caption: 'Radar map through the clouds showing vast lava plains and volcanic highlands.',
            credit: 'NASA / JPL (Magellan)'
          }
        ],
        summary: 'Earth’s near-twin in size and mass, wrapped in dense sulfuric-acid clouds and a 96.5% carbon dioxide atmosphere that traps heat in a runaway greenhouse effect.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Gravity (P8.3):</b> g = <b>8.9 N/kg</b>, almost identical to Earth (9.8 N/kg) because Venus has a very similar mass and radius.',
            '<b>Almost circular orbit (P8.5):</b> with eccentricity 0.007, Venus has the closest-to-circular orbit of any planet.',
            '<b>Orbital speed (P8.6):</b> v = 2πr ÷ T ≈ <b>35,000 m/s</b> — slower than Mercury because it orbits further from the Sun.'
          ],
          misconception: 'Bright clouds reflect ~76% of sunlight (making Venus the brightest "star" in our night sky), yet the surface still reaches 465 °C because dense CO₂ absorbs outgoing infrared radiation.'
        },
        beyond: {
          title: 'Backwards spin, crushing pressure & runaway greenhouse',
          points: [
            '<b>Retrograde rotation:</b> Venus spins backwards compared with almost every other planet, and so slowly (243 Earth days) that its sidereal day is longer than its year (225 days). The Sun rises in the west!',
            '<b>92 atmospheres of pressure:</b> standing on the surface feels like diving 900 metres deep in Earth’s oceans. Soviet Venera landers survived less than 2 hours before heat and pressure crushed them.',
            '<b>Cloud-top super-rotation:</b> while the rocky planet barely turns, upper-atmosphere winds whip around the globe in just 4 Earth days.',
            '<b>Climate warning:</b> Venus shows how a planet inside the inner edge of the habitable zone can boil away any early oceans, trapping water vapour and CO₂ in an unstoppable greenhouse loop.'
          ]
        }
      },

      {
        id: 'earth',
        name: 'Earth',
        category: 'planet',
        typeLabel: 'Inner rocky planet',
        parent: 'sun',
        color: '#3b82f6',
        tex: 'assets/tex/earth.webp',
        nightTex: 'assets/tex/earth_night.webp',
        cloudsTex: 'assets/tex/earth_clouds.webp',
        atmoColor: '#4fa8ff',
        atmoOpacity: 0.36,
        radiusKm: 6371.0,
        exploreRadius: 1.32,
        semiMajorKm: AU_KM,
        exploreDist: 28.0,
        eccentricity: 0.0167,
        inclinationDeg: 0.0,
        argPeriDeg: 114.2,
        ascNodeDeg: 0.0,
        meanAnomaly0: 4.15,
        periodDays: 365.256,
        rotationHours: 23.934,
        axialTiltDeg: 23.44,
        gravity: 9.81,
        massKg: '5.97 × 10²⁴ kg',
        meanTempC: '+15 °C average (-89 °C to +57 °C)',
        meanSpeedKmS: 29.78,
        distanceLabel: '1.00 AU (149.6 million km)',
        lightTime: '8 min 19 s',
        photos: [
          {
            src: 'assets/photos/earth.webp',
            caption: '"The Blue Marble" — Earth photographed by the Apollo 17 crew on their way to the Moon in 1972.',
            credit: 'NASA (Apollo 17)'
          },
          {
            src: 'assets/photos/earth2.webp',
            caption: 'Earth rising above the cratered horizon of the Moon.',
            credit: 'NASA / GSFC / Arizona State Univ. (LRO)'
          }
        ],
        summary: 'Our home world: the densest planet in the Solar System and the only known body with liquid surface oceans, active plate tectonics, a protective magnetic field, and life.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Gravity (P8.3):</b> on Earth, g = <b>9.8 N/kg</b> (often rounded to 10 N/kg in IGCSE exams). Weight = mass × g (W = mg).',
            '<b>Orbits (P8.4):</b> Earth’s gravity holds our natural satellite (the Moon) and thousands of artificial satellites in orbit.',
            '<b>Orbital speed (P8.6):</b> v = (2 × π × 1.50 × 10¹¹ m) ÷ (365.25 × 86,400 s) ≈ <b>29,800 m/s</b> (~107,000 km/h!).'
          ],
          misconception: 'Seasons are NOT caused by Earth getting closer to the Sun — Earth is actually closest to the Sun in early January! Seasons happen because Earth’s 23.4° axial tilt changes the angle of sunlight and length of daylight.'
        },
        beyond: {
          title: 'The Goldilocks Zone, magnetosphere & geostationary orbits',
          points: [
            '<b>The Habitable Zone:</b> Earth sits where solar energy lets water remain liquid on the surface. A moderate greenhouse effect adds ~33 °C — without it, average temperature would be a frozen -18 °C.',
            '<b>Geodynamo shield:</b> swirling molten iron in Earth’s outer core generates a magnetic field that deflects charged solar-wind particles, protecting our atmosphere from stripping and creating aurorae near the poles.',
            '<b>Artificial satellite altitudes:</b> the ISS orbits in Low Earth Orbit (~400 km, 92 minutes per lap, ~7.66 km/s), while geostationary TV/weather satellites sit at 35,786 km altitude so their orbital period matches 24 hours.',
            '<b>The 1 AU yardstick:</b> astronomers define the Astronomical Unit (1 AU = 149,597,870.7 km) from Earth’s average Sun distance, and use Earth’s orbit as a baseline for measuring nearby star distances by parallax.'
          ]
        }
      },

      {
        id: 'mars',
        name: 'Mars',
        category: 'planet',
        typeLabel: 'Inner rocky planet',
        parent: 'sun',
        color: '#d96b43',
        tex: 'assets/tex/mars.webp',
        atmoColor: '#e88b5a',
        atmoOpacity: 0.16,
        radiusKm: 3389.5,
        exploreRadius: 0.92,
        semiMajorKm: 227939200,
        exploreDist: 36.5,
        eccentricity: 0.0934,
        inclinationDeg: 1.85,
        argPeriDeg: 286.5,
        ascNodeDeg: 49.6,
        meanAnomaly0: 5.7,
        periodDays: 686.98,
        rotationHours: 24.623,
        axialTiltDeg: 25.19,
        gravity: 3.72,
        massKg: '6.42 × 10²³ kg',
        meanTempC: '-63 °C average (-140 °C to +20 °C)',
        meanSpeedKmS: 24.07,
        distanceLabel: '1.52 AU (227.9 million km)',
        lightTime: '12 min 40 s',
        photos: [
          {
            src: 'assets/photos/mars.webp',
            caption: 'Mars in true colour captured by ESA’s Rosetta spacecraft during its 2007 flyby, showing rust-rich plains and polar ice.',
            credit: 'ESA & MPS for OSIRIS Team (CC BY-SA 3.0 IGO)'
          }
        ],
        summary: 'The Red Planet — coloured by iron oxide (rust) dust. It holds the tallest volcano (Olympus Mons) and longest canyon (Valles Marineris) in the Solar System, plus dried river deltas from a wetter past.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Gravity (P8.3):</b> g = <b>3.7 N/kg</b> — Mars has only ~11% of Earth’s mass, so its gravitational field is much weaker.',
            '<b>Two tiny moons (P8.4):</b> Phobos and Deimos orbit Mars due to Mars’s gravitational pull.',
            '<b>Orbital speed (P8.6):</b> further from the Sun than Earth, Mars moves slower (~<b>24,100 m/s</b>) and takes 687 Earth days per year.'
          ]
        },
        beyond: {
          title: 'Lost atmosphere, Olympus Mons & Hohmann transfer windows',
          points: [
            '<b>Why Mars dried out:</b> around 4 billion years ago Mars cooled enough to lose its global magnetic field. Without magnetic shielding, the solar wind gradually stripped away its thick early atmosphere, leaving <1% of Earth’s surface pressure.',
            '<b>No plate tectonics = giant volcanoes:</b> Olympus Mons rises 21.9 km high (nearly 2.5× Mount Everest) because crust never drifted off the volcanic hotspot beneath it.',
            '<b>Launch windows:</b> spacecraft travel from Earth to Mars along an energy-saving elliptical path called a <b>Hohmann transfer orbit</b>, which only lines up cleanly every 26 months.',
            '<b>Ancient lakebeds:</b> NASA’s Perseverance rover is drilling core samples in Jezero Crater — a 45 km dried river delta that could preserve microscopic biosignatures.'
          ]
        }
      },

      /* ═══════════════════════ MAIN ASTEROID BELT OBJECTS ═══════════════════════ */
      {
        id: 'ceres',
        name: 'Ceres',
        category: 'dwarf',
        typeLabel: 'Dwarf planet (Asteroid Belt)',
        parent: 'sun',
        color: '#9ca3af',
        tex: 'assets/tex/ceres.webp',
        radiusKm: 469.7,
        exploreRadius: 0.45,
        semiMajorKm: 413700000,
        exploreDist: 46.5,
        eccentricity: 0.0758,
        inclinationDeg: 10.59,
        argPeriDeg: 73.6,
        ascNodeDeg: 80.3,
        meanAnomaly0: 1.5,
        periodDays: 1681.6,
        rotationHours: 9.07,
        axialTiltDeg: 4.0,
        gravity: 0.28,
        massKg: '9.38 × 10²⁰ kg',
        meanTempC: '-105 °C',
        meanSpeedKmS: 17.9,
        distanceLabel: '2.77 AU (413.7 million km)',
        lightTime: '23 min 00 s',
        photos: [
          {
            src: 'assets/photos/ceres.webp',
            caption: 'Occator Crater on Ceres: bright white patches are sodium carbonate salts left behind by salty subsurface brine.',
            credit: 'NASA / JPL-Caltech / UCLA / MPS / DLR / IDA (Dawn)'
          }
        ],
        summary: 'The largest body in the Main Asteroid Belt — big enough for its own gravity to pull it into a sphere, making it the only dwarf planet in the inner Solar System.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            '<b>Tiny gravity (P8.3):</b> g = <b>0.28 N/kg</b> (~3% of Earth’s). You could jump several metres high!',
            'Ceres orbits the Sun between Mars and Jupiter inside the <b>Main Asteroid Belt</b>, taking 4.6 Earth years per orbit.'
          ]
        },
        beyond: {
          title: 'Why the Asteroid Belt never formed a planet',
          points: [
            '<b>Jupiter’s gravitational stirring:</b> early in Solar System history, massive Jupiter repeatedly tugged on rocks in this zone (orbital resonances), pumping up their speeds so collisions shattered them instead of sticking them together.',
            '<b>Mostly empty space:</b> Hollywood shows densely packed asteroid fields, yet the entire Asteroid Belt’s combined mass is only ~3% of our Moon — and Ceres alone accounts for nearly a third of it! Average spacing between large asteroids is over a million kilometres.',
            '<b>Cryovolcanism:</b> Dawn discovered bright salt domes in Occator Crater, showing salty liquid brine oozed up from a deep muddy reservoir inside Ceres in the geologically recent past.'
          ]
        }
      },

      {
        id: 'vesta',
        name: '4 Vesta',
        category: 'asteroid',
        typeLabel: 'Protoplanet / giant asteroid',
        parent: 'sun',
        color: '#a89f91',
        tex: 'assets/tex/mercury.webp',
        radiusKm: 262.7,
        exploreRadius: 0.34,
        semiMajorKm: 353268000,
        exploreDist: 44.0,
        eccentricity: 0.0887,
        inclinationDeg: 7.14,
        argPeriDeg: 151.2,
        ascNodeDeg: 103.8,
        meanAnomaly0: 3.9,
        periodDays: 1325.7,
        rotationHours: 5.34,
        axialTiltDeg: 29.0,
        gravity: 0.25,
        massKg: '2.59 × 10²⁰ kg',
        meanTempC: '-85 °C',
        meanSpeedKmS: 19.34,
        distanceLabel: '2.36 AU (353.3 million km)',
        lightTime: '19 min 38 s',
        photos: [
          {
            src: 'assets/photos/vesta.webp',
            caption: '4 Vesta photographed by NASA’s Dawn spacecraft, showing deep equatorial troughs carved by a colossal south-pole impact.',
            credit: 'NASA / JPL-Caltech / UCLA / MPS / DLR / IDA (Dawn)'
          }
        ],
        summary: 'The second-most massive body in the Asteroid Belt and the brightest asteroid visible from Earth. Unlike rubble-pile asteroids, Vesta melted early and formed a metallic iron-nickel core like a miniature planet.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Asteroids are rocky leftovers from the formation of the Solar System that orbit the Sun under gravity.',
            'Vesta’s orbital speed (~19.3 km/s) sits neatly between Mars (24.1 km/s) and Jupiter (13.1 km/s) — matching the pattern that <b>further orbits are slower</b>.'
          ]
        },
        beyond: {
          title: 'A surviving planetary embryo & meteorites on Earth',
          points: [
            '<b>Differentiated interior:</b> Vesta is a true "protoplanet" with a crust, mantle, and iron core. It stopped growing when Jupiter scattered away neighbouring building blocks.',
            '<b>Rheasilvia crater:</b> a 505 km impact basin covers Vesta’s south pole, with a central peak 22 km high — rivalling Mars’s Olympus Mons!',
            '<b>We hold pieces of Vesta in labs:</b> that ancient collision blasted fragments into space; roughly 6% of all meteorites found on Earth (HED meteorites) came straight from Vesta.'
          ]
        }
      },

      {
        id: 'bennu',
        name: '101955 Bennu',
        category: 'asteroid',
        typeLabel: 'Near-Earth rubble-pile asteroid',
        parent: 'sun',
        color: '#6b7280',
        tex: 'assets/tex/ceres.webp',
        radiusKm: 0.245,
        exploreRadius: 0.24,
        semiMajorKm: 168500000,
        exploreDist: 31.8,
        eccentricity: 0.2037,
        inclinationDeg: 6.03,
        argPeriDeg: 66.2,
        ascNodeDeg: 2.06,
        meanAnomaly0: 0.35,
        periodDays: 436.65,
        rotationHours: 4.296,
        axialTiltDeg: 177.6,
        gravity: 0.00008,
        massKg: '7.33 × 10¹⁰ kg',
        meanTempC: '-70 °C to +120 °C',
        meanSpeedKmS: 27.9,
        distanceLabel: '1.13 AU (crosses near Earth’s orbit)',
        lightTime: '9 min 22 s',
        photos: [
          {
            src: 'assets/photos/bennu.webp',
            caption: 'Carbon-rich boulder-covered surface of Bennu, only ~490 metres wide, mapped by NASA’s OSIRIS-REx.',
            credit: 'NASA / Goddard / University of Arizona (OSIRIS-REx)'
          }
        ],
        summary: 'A dark, spinning diamond-shaped rubble pile only half a kilometre wide whose orbit crosses close to Earth. In 2023, NASA’s OSIRIS-REx delivered 121 grams of pristine Bennu rock back to Earth.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5'],
          points: [
            'With a mass 100 trillion times smaller than Earth’s, Bennu’s gravitational field strength is only <b>0.00008 N/kg</b> — a sneeze would launch you into space!',
            'Its slightly elliptical orbit brings it inside Earth’s orbital path at perihelion and out beyond Mars’s side of space at aphelion.'
          ]
        },
        beyond: {
          title: 'Planetary defence, the Yarkovsky effect & building blocks of life',
          points: [
            '<b>Rubble-pile surprise:</b> when OSIRIS-REx touched Bennu in 2020, its sampler arm sank half a metre into loosely held gravel — Bennu behaves more like a ball pit than solid rock.',
            '<b>Sunlight pushes asteroids:</b> as Bennu rotates, its afternoon side radiates infrared heat slightly asymmetrically. Over centuries, this tiny photon recoil (the <b>Yarkovsky effect</b>) nudges its orbit.',
            '<b>Planetary defence:</b> Bennu has about a 1-in-2,700 chance of impacting Earth in the year 2182. NASA’s 2022 DART mission proved we can deflect a hazardous asteroid by slamming a spacecraft into it.',
            '<b>Ingredients for life:</b> samples returned from Bennu contained water-bearing clays, carbon compounds, and organic molecules formed 4.5 billion years ago.'
          ]
        }
      },

      /* ═══════════════════════ OUTER GAS & ICE GIANTS ═══════════════════════ */
      {
        id: 'jupiter',
        name: 'Jupiter',
        category: 'planet',
        typeLabel: 'Gas giant planet',
        parent: 'sun',
        color: '#d9a066',
        tex: 'assets/tex/jupiter.webp',
        atmoColor: '#e8c090',
        atmoOpacity: 0.14,
        oblateness: 0.065,
        radiusKm: 69911,
        exploreRadius: 3.35,
        semiMajorKm: 778479000,
        exploreDist: 62.0,
        eccentricity: 0.0489,
        inclinationDeg: 1.30,
        argPeriDeg: 273.9,
        ascNodeDeg: 100.5,
        meanAnomaly0: 0.55,
        periodDays: 4332.59,
        rotationHours: 9.925,
        axialTiltDeg: 3.13,
        gravity: 24.79,
        massKg: '1.90 × 10²⁷ kg (2.5× all other planets combined)',
        meanTempC: '-110 °C (cloud tops)',
        meanSpeedKmS: 13.07,
        distanceLabel: '5.20 AU (778.5 million km)',
        lightTime: '43 min 16 s',
        photos: [
          {
            src: 'assets/photos/jupiter.webp',
            caption: 'Hubble portrait of Jupiter showing banded ammonia clouds and the Great Red Spot, a storm wider than Earth.',
            credit: 'NASA / ESA / A. Simon (Hubble)'
          },
          {
            src: 'assets/photos/jupiter2.webp',
            caption: 'Turbulent swirling storms and jet streams captured up close by NASA’s Juno spacecraft.',
            credit: 'NASA / JPL-Caltech / SwRI / MSSS (Juno)'
          }
        ],
        summary: 'The king of planets: a colossal ball of hydrogen and helium with more than twice the mass of all other planets combined, spinning in under 10 hours and orbited by 95+ moons.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Strongest planetary gravity (P8.3):</b> g = <b>24.8 N/kg</b> (2.5× Earth’s) because of Jupiter’s huge mass.',
            '<b>Mini solar system (P8.4):</b> Jupiter’s gravity holds dozens of moons in nearly circular orbits, including the four large Galilean moons.',
            '<b>Orbital speed (P8.6):</b> at 5.2 AU, the Sun’s gravity is much weaker, so Jupiter orbits at just <b>13,100 m/s</b> and takes 11.9 Earth years per lap.'
          ],
          misconception: 'Gas giants have no solid ground to stand on! As you descend through the clouds, gas pressure rises smoothly until hydrogen turns into a hot supercritical fluid and then liquid metallic hydrogen.'
        },
        beyond: {
          title: 'Metallic hydrogen, the Frost Line & failed-star myth',
          points: [
            '<b>Why gas giants live far out:</b> beyond the Solar System’s <b>Frost Line</b> (~2.7 AU), temperatures were cold enough for water, ammonia, and methane to freeze into abundant ice. Solid cores grew massive fast (~10 Earth masses), allowing them to pull in huge envelopes of hydrogen and helium.',
            '<b>Liquid metallic hydrogen:</b> crushed under millions of atmospheres inside Jupiter, hydrogen atoms lose their electrons and conduct electricity like metal — driving a magnetic field 20,000× stronger than Earth’s.',
            '<b>Failed star? Not quite:</b> Jupiter would need roughly <b>80 times more mass</b> to ignite hydrogen fusion in its core (or ~13× its mass to become a deuterium-fusing brown dwarf).',
            '<b>Galileo’s revolution (1610):</b> seeing Io, Europa, Ganymede, and Callisto orbiting Jupiter proved that not everything in the sky orbited Earth.'
          ]
        }
      },

      {
        id: 'saturn',
        name: 'Saturn',
        category: 'planet',
        typeLabel: 'Ringed gas giant planet',
        parent: 'sun',
        color: '#e6cf99',
        tex: 'assets/tex/saturn.webp',
        ringTex: 'assets/tex/saturn_ring.webp',
        ringInnerScale: 1.24,
        ringOuterScale: 2.34,
        oblateness: 0.098,
        radiusKm: 58232,
        exploreRadius: 2.85,
        semiMajorKm: 1433530000,
        exploreDist: 82.0,
        eccentricity: 0.0565,
        inclinationDeg: 2.49,
        argPeriDeg: 339.4,
        ascNodeDeg: 113.7,
        meanAnomaly0: 2.85,
        periodDays: 10759.22,
        rotationHours: 10.656,
        axialTiltDeg: 26.73,
        gravity: 10.44,
        massKg: '5.68 × 10²⁶ kg',
        meanTempC: '-140 °C (cloud tops)',
        meanSpeedKmS: 9.68,
        distanceLabel: '9.58 AU (1.43 billion km)',
        lightTime: '1 h 19 min',
        photos: [
          {
            src: 'assets/photos/saturn.webp',
            caption: 'Saturn and its vast icy ring system captured by NASA’s Cassini spacecraft near equinox.',
            credit: 'NASA / JPL / Space Science Institute (Cassini)'
          },
          {
            src: 'assets/photos/saturn2.webp',
            caption: '"The Day the Earth Smiled" — backlit Saturn eclipsing the Sun. Earth is a tiny pale blue dot underneath the rings.',
            credit: 'NASA / JPL-Caltech / Space Science Institute (Cassini)'
          }
        ],
        summary: 'Famous for its dazzling ring system made of billions of chunks of pure water ice. Saturn is so low in density (687 kg/m³) that it is less dense than liquid water.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Surprising gravity (P8.3):</b> even though Saturn has 95× Earth’s mass, its huge radius spreads that gravity out, so cloud-top g is only <b>10.4 N/kg</b> — barely stronger than Earth’s!',
            '<b>Orbital speed (P8.6):</b> at nearly 10 AU, Saturn moves at <b>9,680 m/s</b> and takes 29.5 Earth years to orbit the Sun.'
          ],
          misconception: 'Saturn’s rings are NOT solid hoops — they are trillions of separate ice boulders, snowballs, and dust grains, each following its own independent Keplerian orbit around Saturn.'
        },
        beyond: {
          title: 'The Roche Limit, paper-thin rings & the hexagonal jet stream',
          points: [
            '<b>Razor thin:</b> Saturn’s main rings span ~282,000 km across (nearly three-quarters of the Earth–Moon gap), yet their average thickness is only <b>10 to 30 metres</b> — proportionately far thinner than a sheet of tissue paper!',
            '<b>The Roche Limit:</b> inside a critical radius around any planet, tidal forces tear moons apart faster than their own gravity can hold them together. Saturn’s rings sit right inside its Roche Limit and may be a shattered icy moon only 100–200 million years old.',
            '<b>Shepherd moons & the Cassini Division:</b> tiny moons sculpt crisp ring edges, while a 2:1 orbital resonance with the moon Mimas clears out the wide dark Cassini Division.',
            '<b>North-pole hexagon:</b> Cassini filmed a persistent six-sided jet stream 29,000 km wide spinning smoothly around Saturn’s north pole — a real-world fluid-dynamics standing wave.'
          ]
        }
      },

      {
        id: 'uranus',
        name: 'Uranus',
        category: 'planet',
        typeLabel: 'Ice giant planet',
        parent: 'sun',
        color: '#7dd3fc',
        tex: 'assets/tex/uranus.webp',
        atmoColor: '#9be7ff',
        atmoOpacity: 0.22,
        ringColor: '#b7dce8',
        ringInnerScale: 1.55,
        ringOuterScale: 2.02,
        radiusKm: 25362,
        exploreRadius: 1.95,
        semiMajorKm: 2872460000,
        exploreDist: 102.0,
        eccentricity: 0.0457,
        inclinationDeg: 0.77,
        argPeriDeg: 96.9,
        ascNodeDeg: 74.0,
        meanAnomaly0: 5.05,
        periodDays: 30688.5,
        rotationHours: -17.24,
        axialTiltDeg: 97.77,
        gravity: 8.69,
        massKg: '8.68 × 10²⁵ kg',
        meanTempC: '-195 °C (coldest planetary atmosphere: -224 °C)',
        meanSpeedKmS: 6.80,
        distanceLabel: '19.20 AU (2.87 billion km)',
        lightTime: '2 h 40 min',
        photos: [
          {
            src: 'assets/photos/uranus.webp',
            caption: 'Pale cyan disk of Uranus photographed by Voyager 2 during its 1986 flyby — the only spacecraft ever to visit.',
            credit: 'NASA / JPL-Caltech (Voyager 2)'
          }
        ],
        summary: 'A frigid blue-green ice giant knocked completely onto its side with a 98° axial tilt — so its rings and moons orbit vertically like a giant bullseye as it rolls around the Sun.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Gravity (P8.3):</b> g = <b>8.7 N/kg</b> — slightly weaker than Earth despite being 14.5× more massive, because of its larger radius and lower density.',
            '<b>Orbital speed (P8.6):</b> takes <b>84 Earth years</b> per orbit at <b>6,800 m/s</b>.'
          ]
        },
        beyond: {
          title: 'Ice giants vs gas giants & extreme 42-year seasons',
          points: [
            '<b>Not a "gas giant":</b> Uranus and Neptune are <b>ice giants</b>. Unlike Jupiter and Saturn (mostly hydrogen/helium), most of Uranus’s mass is a hot, super-pressurised ocean of water, ammonia, and methane "ices". Methane gas in the upper atmosphere absorbs red light, giving its cyan colour.',
            '<b>Knocked sideways:</b> its 97.8° tilt probably came from one or more Earth-sized impacts during Solar System formation. Each pole experiences <b>42 continuous years of sunlight</b> followed by 42 years of darkness!',
            '<b>Bizarre magnetic field:</b> Voyager 2 found Uranus’s magnetic axis is tilted 59° from its spin axis and offset from the planet’s centre, tumbling wildly like a corkscrew.',
            '<b>Diamond rain:</b> at the crushing pressures deep inside Uranus and Neptune, lab experiments show methane splits so carbon atoms crystallise into diamonds that sink towards the core.'
          ]
        }
      },

      {
        id: 'neptune',
        name: 'Neptune',
        category: 'planet',
        typeLabel: 'Ice giant planet',
        parent: 'sun',
        color: '#3b82f6',
        tex: 'assets/tex/neptune.webp',
        atmoColor: '#4f86ff',
        atmoOpacity: 0.28,
        ringColor: '#6f92c8',
        ringInnerScale: 1.65,
        ringOuterScale: 2.05,
        radiusKm: 24622,
        exploreRadius: 1.90,
        semiMajorKm: 4495060000,
        exploreDist: 120.0,
        eccentricity: 0.0113,
        inclinationDeg: 1.77,
        argPeriDeg: 273.2,
        ascNodeDeg: 131.8,
        meanAnomaly0: 1.25,
        periodDays: 60182,
        rotationHours: 16.11,
        axialTiltDeg: 28.32,
        gravity: 11.15,
        massKg: '1.02 × 10²⁶ kg',
        meanTempC: '-200 °C',
        meanSpeedKmS: 5.43,
        distanceLabel: '30.05 AU (4.50 billion km)',
        lightTime: '4 h 10 min',
        photos: [
          {
            src: 'assets/photos/neptune.webp',
            caption: 'Neptune captured by Voyager 2 in 1989, showing bright methane-ice clouds and the Great Dark Spot storm.',
            credit: 'NASA / JPL (Voyager 2)'
          }
        ],
        summary: 'The outermost major planet, whipped by supersonic winds over 2,100 km/h — the fastest in the Solar System. It was the first planet discovered by mathematics before anyone saw it through a telescope.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Slowest major planet (P8.6):</b> at 30 AU, sunlight is 900× fainter than at Earth, and Neptune crawls at <b>5,430 m/s</b> — taking <b>165 Earth years</b> per orbit (it completed its first full orbit since discovery in 2011!).',
            '<b>Gravity (P8.3):</b> g = <b>11.2 N/kg</b>, slightly stronger than Earth because Neptune is slightly smaller and denser than Uranus.'
          ]
        },
        beyond: {
          title: 'Discovered by Newton’s gravity & supersonic winds',
          points: [
            '<b>Found on paper (1846):</b> astronomers noticed Uranus wasn’t quite following Newton’s predicted path. Urbain Le Verrier and John Couch Adams calculated the exact position of an unseen planet tugging on Uranus — and telescope observers found Neptune within 1° on the first night!',
            '<b>Internal heat engine:</b> Neptune radiates 2.6× more heat than it receives from the distant Sun, powering 2,100 km/h jet streams even though solar energy is tiny.',
            '<b>Sculpting the Kuiper Belt:</b> Neptune’s gravity traps Pluto and hundreds of other icy objects in stable 3:2 orbital resonances (Pluto makes 2 orbits for every 3 of Neptune, so they never collide).'
          ]
        }
      },

      /* ═══════════════════════ KUIPER BELT DWARF PLANET ═══════════════════════ */
      {
        id: 'pluto',
        name: 'Pluto',
        category: 'dwarf',
        typeLabel: 'Kuiper Belt dwarf planet',
        parent: 'sun',
        color: '#d4b89c',
        tex: 'assets/tex/pluto.webp',
        radiusKm: 1188.3,
        exploreRadius: 0.62,
        semiMajorKm: 5906380000,
        exploreDist: 138.0,
        eccentricity: 0.2488,
        inclinationDeg: 17.16,
        argPeriDeg: 113.8,
        ascNodeDeg: 110.3,
        meanAnomaly0: 3.65,
        periodDays: 90560,
        rotationHours: -153.29,
        axialTiltDeg: 122.53,
        gravity: 0.62,
        massKg: '1.30 × 10²² kg',
        meanTempC: '-229 °C',
        meanSpeedKmS: 4.67,
        distanceLabel: '39.48 AU average (29.7–49.3 AU)',
        lightTime: '5 h 28 min',
        photos: [
          {
            src: 'assets/photos/pluto2.webp',
            caption: 'Pluto in true colour showing the bright heart-shaped nitrogen-ice glacier Tombaugh Regio.',
            credit: 'NASA / JHUAPL / SwRI (New Horizons)'
          },
          {
            src: 'assets/photos/pluto.webp',
            caption: 'Enhanced-colour New Horizons view highlighting reddish tholin highlands and smooth convective nitrogen ice.',
            credit: 'NASA / JHUAPL / SwRI (New Horizons)'
          }
        ],
        summary: 'The king of the icy Kuiper Belt. In 2015, NASA’s New Horizons revealed Pluto is not a dead iceball, but an active world with towering water-ice mountains and convecting nitrogen glaciers.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Weak gravity (P8.3):</b> g = <b>0.62 N/kg</b> (less than 7% of Earth’s — even weaker than our Moon!).',
            '<b>Tilted elliptical orbit (P8.5):</b> Pluto’s path is tilted 17° out of the ecliptic plane and is so stretched that for 20 years of its 248-year orbit it actually comes closer to the Sun than Neptune.'
          ]
        },
        beyond: {
          title: 'Why Pluto was reclassified & a binary dwarf-planet dance',
          points: [
            '<b>The 2006 IAU definition:</b> a planet must (1) orbit the Sun, (2) be round under its own gravity, and (3) have <b>cleared its orbital neighbourhood</b>. When astronomers discovered Eris, Haumea, and Makemake sharing the crowded Kuiper Belt, Pluto became the flagship <b>dwarf planet</b> — just as Ceres did in the 1850s!',
            '<b>Double dwarf planet:</b> Pluto’s moon Charon is half Pluto’s diameter. Their shared centre of mass (<b>barycentre</b>) lies in empty space outside Pluto, so both bodies waltz around a point between them.',
            '<b>Nitrogen-ice heart:</b> Sputnik Planitia (the left lobe of the heart) is a 1,000 km basin of slowly churning solid nitrogen ice, constantly erasing impact craters.'
          ]
        }
      },

      /* ═══════════════════════ MAJOR MOONS & ARTIFICIAL SATELLITE ═══════════════════════ */
      {
        id: 'iss',
        name: 'ISS (Satellite)',
        category: 'satellite',
        typeLabel: 'Artificial satellite of Earth (LEO)',
        parent: 'earth',
        color: '#38bdf8',
        radiusKm: 0.055,
        exploreRadius: 0.14,
        semiMajorKm: 6779, // Earth radius 6371 km + 408 km altitude
        exploreDist: 1.92,
        eccentricity: 0.0005,
        inclinationDeg: 51.6,
        argPeriDeg: 0,
        ascNodeDeg: 45,
        meanAnomaly0: 0.4,
        periodDays: 0.0644, // 92.7 minutes!
        rotationHours: 1.545,
        axialTiltDeg: 0,
        gravity: 8.66, // Gravity at 408 km altitude is STILL ~88% of surface g!
        massKg: '4.2 × 10⁵ kg (~420 tonnes)',
        meanTempC: '-120 °C (shadow) to +120 °C (sunlight)',
        meanSpeedKmS: 7.66,
        distanceLabel: '408 km above Earth (r = 6,779 km from centre)',
        lightTime: '0.001 s from Earth',
        vCalc: { r: '6.78 × 10⁶ m', T: '5,560 s (92.7 min)', v: '7,660 m/s' },
        photos: [
          {
            src: 'assets/photos/iss.webp',
            caption: 'The International Space Station photographed during a Soyuz fly-around 408 km above Earth.',
            credit: 'NASA / Roscosmos (Expedition 56)'
          }
        ],
        summary: 'A football-pitch-sized crewed laboratory racing around Earth 16 times every day in Low Earth Orbit — kept on its circular path purely by Earth’s gravitational pull.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Artificial satellites (P8.4):</b> Earth’s gravitational force pulls the ISS inward toward Earth’s centre, continually changing its direction so it stays in orbit.',
            '<b>Fast low orbit (P8.6):</b> because r is small (6,779 km from Earth’s centre), the ISS orbits at <b>7,660 m/s</b> — 7.5× faster than the Moon!',
            '<b>Circular orbit (P8.5):</b> artificial satellites like the ISS and geostationary satellites follow nearly circular orbits around Earth.'
          ],
          misconception: 'Astronauts on the ISS do NOT float because "there is no gravity in space"! Gravity at 408 km altitude is still <b>8.7 N/kg</b> (88% of Earth’s surface). They float because both the station and astronauts are continuously falling around Earth together (free-fall).'
        },
        beyond: {
          title: 'Low Earth Orbit vs Geostationary satellites & orbital decay',
          points: [
            '<b>Geostationary orbit (35,786 km altitude):</b> TV and weather satellites sit much higher where their orbital period is exactly <b>24 hours</b>, so they hover above one fixed point on the Equator (moving slower: ~3,070 m/s).',
            '<b>Polar orbits:</b> mapping and spy satellites fly low over both poles while Earth spins underneath, scanning the entire globe every day.',
            '<b>Atmospheric drag:</b> even at 408 km, whisper-thin air molecules gently slow the ISS, so it loses ~2 km of altitude per month and needs regular thruster reboosts to stay in orbit.'
          ]
        }
      },

      {
        id: 'moon',
        name: 'The Moon',
        category: 'moon',
        typeLabel: 'Natural satellite of Earth',
        parent: 'earth',
        color: '#cbd5e1',
        tex: 'assets/tex/moon.webp',
        radiusKm: 1737.4,
        exploreRadius: 0.40,
        semiMajorKm: 384400,
        exploreDist: 3.0,
        eccentricity: 0.0549,
        inclinationDeg: 5.14,
        argPeriDeg: 318.1,
        ascNodeDeg: 125.1,
        meanAnomaly0: 1.0,
        periodDays: 27.322,
        rotationHours: 655.7,
        axialTiltDeg: 6.68,
        gravity: 1.62,
        massKg: '7.35 × 10²² kg',
        meanTempC: '-173 °C (night) to +127 °C (day)',
        meanSpeedKmS: 1.02,
        distanceLabel: '384,400 km from Earth (30 Earth diameters)',
        lightTime: '1.28 s from Earth',
        photos: [
          {
            src: 'assets/photos/moon.webp',
            caption: 'The near side of the Moon showing dark basaltic lava plains (maria) and bright cratered highlands.',
            credit: 'Gregory H. Revera (CC BY-SA 3.0)'
          },
          {
            src: 'assets/photos/moon2.webp',
            caption: 'Buzz Aldrin’s bootprint in airless lunar dust during Apollo 11 (1969) — still preserved today with no wind or rain.',
            credit: 'NASA (Apollo 11)'
          }
        ],
        summary: 'Earth’s only natural satellite — unusually huge compared with its host planet. Its gravity drives Earth’s ocean tides and stabilises our axial tilt, keeping our climate steady over millions of years.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.5', 'P8.6'],
          points: [
            '<b>Lunar gravity (P8.3):</b> g = <b>1.6 N/kg</b> (roughly one-sixth of Earth’s). An astronaut’s <b>mass</b> stays the same on the Moon, while their <b>weight</b> drops to one-sixth!',
            '<b>Moon’s orbit (P8.4, P8.5):</b> Earth’s gravity holds the Moon in a nearly circular orbit taking 27.3 days.',
            '<b>Orbital speed (P8.6):</b> v = (2 × π × 3.84 × 10⁸ m) ÷ (27.3 × 86,400 s) ≈ <b>1,020 m/s</b>.'
          ],
          misconception: 'The "dark side of the Moon" is NOT permanently dark! Both halves receive 14 Earth days of sunlight and 14 days of night. We just call the hidden half the <b>far side</b> because the Moon is tidally locked.'
        },
        beyond: {
          title: 'Giant Impact origin, tidal locking & receding 3.8 cm/year',
          points: [
            '<b>Try True Scale mode!</b> Tick "Accurate sizes & distances" and focus Earth — you’ll see that all 7 other planets could literally fit side-by-side in the real gap between Earth and the Moon!',
            '<b>Theia impact:</b> 4.5 billion years ago, a Mars-sized protoplanet (Theia) smashed into infant Earth. Molten debris blasted into orbit coalesced to form the Moon — explaining why lunar rocks match Earth’s mantle chemistry.',
            '<b>Drifting away:</b> ocean tidal friction transfers angular momentum from Earth’s spin to the Moon’s orbit. Laser reflectors left by Apollo astronauts measure the Moon drifting away by <b>3.8 cm every year</b> while Earth’s day slowly lengthens.',
            '<b>Solar eclipse coincidence:</b> the Sun is ~400× wider than the Moon and also ~400× further away, so they appear almost identical in angular size in our sky.'
          ]
        }
      },

      {
        id: 'phobos',
        name: 'Phobos',
        category: 'moon',
        typeLabel: 'Inner moon of Mars',
        parent: 'mars',
        color: '#9c8b7e',
        tex: 'assets/tex/ceres.webp',
        irregular: true,
        radiusKm: 11.27,
        exploreRadius: 0.16,
        semiMajorKm: 9376,
        exploreDist: 1.75,
        eccentricity: 0.0151,
        inclinationDeg: 1.09,
        argPeriDeg: 150,
        ascNodeDeg: 40,
        meanAnomaly0: 0.6,
        periodDays: 0.3189,
        rotationHours: 7.65,
        axialTiltDeg: 0,
        gravity: 0.0057,
        massKg: '1.07 × 10¹⁶ kg',
        meanTempC: '-40 °C',
        meanSpeedKmS: 2.14,
        distanceLabel: '9,376 km from Mars’s centre',
        lightTime: '0.03 s from Mars',
        photos: [
          {
            src: 'assets/photos/phobos.webp',
            caption: 'Lumpy, potato-shaped Phobos with the huge 9 km Stickney Crater, imaged by NASA’s Mars Reconnaissance Orbiter.',
            credit: 'NASA / JPL-Caltech / University of Arizona (MRO HiRISE)'
          }
        ],
        summary: 'The larger and closer of Mars’s two tiny moons — an irregular, cratered boulder only 22 km across that skims just 6,000 km above the Martian surface.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Because Phobos orbits so close to Mars, Mars’s gravity pulls it round at <b>2,140 m/s</b> — completing an orbit in just <b>7 hours 39 minutes</b> (faster than Mars spins!).',
            'Its tiny mass means gravity is too weak to pull Phobos into a sphere (g = 0.0057 N/kg).'
          ]
        },
        beyond: {
          title: 'Doomed moon & future Martian ring',
          points: [
            '<b>Rises in the west:</b> because Phobos orbits Mars faster than Mars rotates (24.6 h), an astronaut on Mars would watch Phobos rise in the west and race across the sky to set in the east twice every Martian day!',
            '<b>Spiralling inward:</b> tidal forces from Mars are slowly robbing Phobos of orbital energy, pulling it ~1.8 cm closer every year. In ~30–50 million years it will cross Mars’s Roche Limit and shatter into a planetary ring.'
          ]
        }
      },

      {
        id: 'deimos',
        name: 'Deimos',
        category: 'moon',
        typeLabel: 'Outer moon of Mars',
        parent: 'mars',
        color: '#b0a295',
        tex: 'assets/tex/ceres.webp',
        irregular: true,
        radiusKm: 6.2,
        exploreRadius: 0.12,
        semiMajorKm: 23463,
        exploreDist: 2.55,
        eccentricity: 0.0003,
        inclinationDeg: 0.93,
        argPeriDeg: 260,
        ascNodeDeg: 20,
        meanAnomaly0: 3.4,
        periodDays: 1.263,
        rotationHours: 30.3,
        axialTiltDeg: 0,
        gravity: 0.003,
        massKg: '1.48 × 10¹⁵ kg',
        meanTempC: '-40 °C',
        meanSpeedKmS: 1.35,
        distanceLabel: '23,463 km from Mars’s centre',
        lightTime: '0.08 s from Mars',
        photos: [
          {
            src: 'assets/photos/deimos.webp',
            caption: 'Smooth, dust-blanketed Deimos — only ~12 km across — photographed by NASA’s Mars Reconnaissance Orbiter.',
            credit: 'NASA / JPL-Caltech / University of Arizona (MRO HiRISE)'
          }
        ],
        summary: 'Mars’s smaller, outer moon — a smooth dust-coated body only 12 km across. Seen from Mars, Deimos looks more like a bright star than a moon.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Further from Mars than Phobos, Deimos moves slower (<b>1,350 m/s</b>) and takes 30.3 hours per orbit — another clear illustration of how larger orbital radius means lower orbital speed.'
          ]
        },
        beyond: {
          title: 'Captured asteroid or ancient impact debris?',
          points: [
            '<b>Origin debate:</b> Phobos and Deimos look carbon-rich like outer Asteroid Belt rocks, yet their nearly circular, equatorial orbits are hard to explain by simple capture. Japan’s upcoming MMX mission aims to return samples to settle the mystery.',
            '<b>Escape velocity on a bike:</b> Deimos’s escape velocity is just <b>5.6 m/s</b> (~20 km/h) — a strong running jump or ramp on a bicycle would launch you permanently off the moon!'
          ]
        }
      },

      {
        id: 'io',
        name: 'Io',
        category: 'moon',
        typeLabel: 'Galilean moon of Jupiter',
        parent: 'jupiter',
        color: '#facc15',
        tex: 'assets/tex/io.webp',
        radiusKm: 1821.6,
        exploreRadius: 0.36,
        semiMajorKm: 421700,
        exploreDist: 4.8,
        eccentricity: 0.0041,
        inclinationDeg: 0.05,
        argPeriDeg: 84,
        ascNodeDeg: 43,
        meanAnomaly0: 0.4,
        periodDays: 1.769,
        rotationHours: 42.46,
        axialTiltDeg: 0,
        gravity: 1.80,
        massKg: '8.93 × 10²² kg',
        meanTempC: '-143 °C surface (lava up to +1,600 °C)',
        meanSpeedKmS: 17.33,
        distanceLabel: '421,700 km from Jupiter',
        lightTime: '1.4 s from Jupiter',
        photos: [
          {
            src: 'assets/photos/io.webp',
            caption: 'Sulfur-painted volcanic plains of Io photographed by NASA’s Galileo spacecraft.',
            credit: 'NASA / JPL (Galileo)'
          }
        ],
        summary: 'The most volcanically active world in the Solar System — painted yellow, orange, and red by sulfur frost from over 400 active volcanoes, with plumes shooting 300 km into space.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Io orbits at roughly the same distance from Jupiter as our Moon orbits Earth — yet because Jupiter is <b>318× more massive than Earth</b>, Io whips around at <b>17,330 m/s</b> in just 1.77 days (compared with our Moon’s 1,020 m/s in 27.3 days)!',
            'Gravity on Io is <b>1.8 N/kg</b>, slightly stronger than on our Moon.'
          ]
        },
        beyond: {
          title: 'Tidal heating & the 1:2:4 Laplace Resonance',
          points: [
            '<b>Squeezed into molten rock:</b> Io should have cooled solid billions of years ago. Instead, Io, Europa, and Ganymede are locked in a <b>1:2:4 orbital resonance</b> (for every 1 orbit of Ganymede, Europa makes 2 and Io makes 4). Regular gravitational tugs keep Io’s orbit slightly eccentric, flexing its solid rock crust up and down by <b>100 metres</b> every 42 hours and melting its interior by friction!',
            '<b>Jupiter’s plasma torus:</b> volcanic gases blasted off Io get ionised by Jupiter’s huge magnetic field, feeding a glowing electric current of millions of amps that lights up Jupiter’s polar aurorae.'
          ]
        }
      },

      {
        id: 'europa',
        name: 'Europa',
        category: 'moon',
        typeLabel: 'Galilean moon of Jupiter',
        parent: 'jupiter',
        color: '#e2d7c5',
        tex: 'assets/tex/europa.webp',
        radiusKm: 1560.8,
        exploreRadius: 0.33,
        semiMajorKm: 671034,
        exploreDist: 6.1,
        eccentricity: 0.009,
        inclinationDeg: 0.47,
        argPeriDeg: 88,
        ascNodeDeg: 219,
        meanAnomaly0: 2.1,
        periodDays: 3.551,
        rotationHours: 85.2,
        axialTiltDeg: 0.1,
        gravity: 1.31,
        massKg: '4.80 × 10²² kg',
        meanTempC: '-171 °C (ice crust)',
        meanSpeedKmS: 13.74,
        distanceLabel: '671,034 km from Jupiter',
        lightTime: '2.2 s from Jupiter',
        photos: [
          {
            src: 'assets/photos/europa.webp',
            caption: 'Reddish salt-stained fractures criss-crossing Europa’s young, smooth water-ice shell.',
            credit: 'NASA / JPL-Caltech / SETI Institute (Galileo)'
          }
        ],
        summary: 'An icy moon slightly smaller than Earth’s Moon, hiding a global salty liquid-water ocean beneath a 15–25 km ice shell — making it one of the best places to search for extraterrestrial life.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Orbits Jupiter in 3.55 days at <b>13,740 m/s</b> under Jupiter’s strong gravitational field.',
            'Gravity on Europa is <b>1.3 N/kg</b>.'
          ]
        },
        beyond: {
          title: 'Subsurface ocean & NASA’s Europa Clipper',
          points: [
            '<b>More water than Earth:</b> Europa’s hidden ocean is thought to be up to 100 km deep — holding roughly <b>twice the liquid water of all Earth’s oceans combined</b>.',
            '<b>How we know it’s there:</b> Galileo’s magnetometer detected an induced magnetic field responding to Jupiter’s field — proof of a conducting salty liquid layer beneath the ice.',
            '<b>Life without sunlight?</b> Tidal heating from Jupiter could drive hydrothermal vents on Europa’s rocky seafloor, just like deep-ocean ecosystems on Earth that thrive without photosynthesis.',
            '<b>Active exploration:</b> NASA’s Europa Clipper and ESA’s JUICE missions are en route to scan Europa’s ice shell and potential water plumes.'
          ]
        }
      },

      {
        id: 'ganymede',
        name: 'Ganymede',
        category: 'moon',
        typeLabel: 'Largest moon in the Solar System',
        parent: 'jupiter',
        color: '#a89f96',
        tex: 'assets/tex/ganymede.webp',
        radiusKm: 2634.1,
        exploreRadius: 0.48,
        semiMajorKm: 1070412,
        exploreDist: 7.7,
        eccentricity: 0.0013,
        inclinationDeg: 0.20,
        argPeriDeg: 192,
        ascNodeDeg: 63,
        meanAnomaly0: 4.3,
        periodDays: 7.155,
        rotationHours: 171.7,
        axialTiltDeg: 0.2,
        gravity: 1.43,
        massKg: '1.48 × 10²³ kg',
        meanTempC: '-163 °C',
        meanSpeedKmS: 10.88,
        distanceLabel: '1.07 million km from Jupiter',
        lightTime: '3.6 s from Jupiter',
        photos: [
          {
            src: 'assets/photos/ganymede.webp',
            caption: 'Ganymede’s patchwork of ancient dark cratered crust and younger bright grooved ice.',
            credit: 'NASA / JPL (Galileo)'
          }
        ],
        summary: 'The largest moon in the entire Solar System — bigger than the planet Mercury and three-quarters the size of Mars — and the only moon known to generate its own magnetic field.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Even though Ganymede is wider than Mercury, it is made half of water ice and half of rock, so it has less mass and weaker gravity (<b>1.43 N/kg</b> vs Mercury’s 3.7 N/kg).',
            'Orbits Jupiter in 7.15 days at <b>10,880 m/s</b>.'
          ]
        },
        beyond: {
          title: 'A moon with its own magnetosphere & aurorae',
          points: [
            '<b>Mini magnetic shield:</b> Ganymede has a liquid iron-rich core that creates an intrinsic magnetosphere embedded inside Jupiter’s giant one — producing glowing oxygen aurorae observed by Hubble.',
            '<b>Layered ice sandwich:</b> Hubble’s measurements of Ganymede’s rocking aurorae revealed a deep salty ocean trapped between layers of normal ice above and exotic high-pressure ice below.'
          ]
        }
      },

      {
        id: 'callisto',
        name: 'Callisto',
        category: 'moon',
        typeLabel: 'Galilean moon of Jupiter',
        parent: 'jupiter',
        color: '#7c756d',
        tex: 'assets/tex/callisto.webp',
        radiusKm: 2410.3,
        exploreRadius: 0.44,
        semiMajorKm: 1882709,
        exploreDist: 9.5,
        eccentricity: 0.0074,
        inclinationDeg: 0.19,
        argPeriDeg: 52,
        ascNodeDeg: 298,
        meanAnomaly0: 5.7,
        periodDays: 16.689,
        rotationHours: 400.5,
        axialTiltDeg: 0,
        gravity: 1.24,
        massKg: '1.08 × 10²³ kg',
        meanTempC: '-139 °C',
        meanSpeedKmS: 8.20,
        distanceLabel: '1.88 million km from Jupiter',
        lightTime: '6.3 s from Jupiter',
        photos: [
          {
            src: 'assets/photos/callisto.webp',
            caption: 'Callisto’s ancient, heavily battered surface dotted with bright icy impact craters.',
            credit: 'NASA / JPL / DLR (Galileo)'
          }
        ],
        summary: 'The outermost and oldest-looking of the four Galilean moons. Outside the tidal-heating resonance, its frozen crust preserves 4 billion years of impact craters untouched by volcanoes.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Notice the clean P8.6 trend across Jupiter’s four big moons: Io (17.3 km/s) → Europa (13.7 km/s) → Ganymede (10.9 km/s) → Callisto (<b>8.2 km/s</b>). Greater orbital radius always means slower orbital speed!'
          ]
        },
        beyond: {
          title: 'Future human outpost in the Jovian system',
          points: [
            '<b>Safe radiation zone:</b> Io and Europa sit deep inside Jupiter’s lethal radiation belts, which would fry unshielded electronics and astronauts. Callisto orbits outside the worst radiation, making it NASA’s top candidate for a future crewed base exploring Jupiter’s moons.'
          ]
        }
      },

      {
        id: 'enceladus',
        name: 'Enceladus',
        category: 'moon',
        typeLabel: 'Icy moon of Saturn',
        parent: 'saturn',
        color: '#f1f5f9',
        tex: 'assets/tex/enceladus.webp',
        radiusKm: 252.1,
        exploreRadius: 0.25,
        semiMajorKm: 237948,
        exploreDist: 7.4,
        eccentricity: 0.0047,
        inclinationDeg: 0.02,
        argPeriDeg: 0,
        ascNodeDeg: 0,
        meanAnomaly0: 1.4,
        periodDays: 1.370,
        rotationHours: 32.9,
        axialTiltDeg: 0,
        gravity: 0.11,
        massKg: '1.08 × 10²⁰ kg',
        meanTempC: '-198 °C (99% sunlight reflected!)',
        meanSpeedKmS: 12.63,
        distanceLabel: '237,948 km from Saturn',
        lightTime: '0.8 s from Saturn',
        photos: [
          {
            src: 'assets/photos/enceladus.webp',
            caption: 'Dramatic plumes of water vapour and ice crystals erupting from south-polar "tiger stripe" fractures on Enceladus.',
            credit: 'NASA / JPL / Space Science Institute (Cassini)'
          }
        ],
        summary: 'A tiny snow-white moon only 500 km wide that blasts tall geysers of salty water and organic molecules straight out into space, feeding Saturn’s outermost E ring.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Its tiny gravity (<b>0.11 N/kg</b>) lets water-ice geysers escape right into orbit around Saturn instead of falling back down.',
            'Completes an orbit in 33 hours at <b>12,630 m/s</b>.'
          ]
        },
        beyond: {
          title: 'Sampling an alien ocean without even landing',
          points: [
            '<b>Cassini flew right through the spray:</b> in 2015 Cassini skimmed 49 km above the south pole and tasted water vapour, salt, silica nanoparticles, complex organic molecules, and molecular hydrogen (H₂) — a chemical fingerprint of hot hydrothermal vents on a rocky ocean floor!',
            '<b>Highest albedo in the Solar System:</b> fresh falling ice snow coats Enceladus so brightly that it reflects ~99% of the sunlight hitting it.'
          ]
        }
      },

      {
        id: 'titan',
        name: 'Titan',
        category: 'moon',
        typeLabel: 'Largest moon of Saturn',
        parent: 'saturn',
        color: '#e59f43',
        tex: 'assets/tex/titan.webp',
        atmoColor: '#f5a623',
        atmoOpacity: 0.34,
        radiusKm: 2574.7,
        exploreRadius: 0.50,
        semiMajorKm: 1221870,
        exploreDist: 9.6,
        eccentricity: 0.0288,
        inclinationDeg: 0.35,
        argPeriDeg: 180,
        ascNodeDeg: 28,
        meanAnomaly0: 4.1,
        periodDays: 15.945,
        rotationHours: 382.7,
        axialTiltDeg: 0.3,
        gravity: 1.35,
        massKg: '1.35 × 10²³ kg',
        meanTempC: '-179 °C',
        meanSpeedKmS: 5.57,
        distanceLabel: '1.22 million km from Saturn',
        lightTime: '4.1 s from Saturn',
        photos: [
          {
            src: 'assets/photos/titan.webp',
            caption: 'Golden orange nitrogen-methane smog completely veiling Titan’s lakes and rivers.',
            credit: 'NASA / JPL-Caltech / Space Science Institute (Cassini)'
          }
        ],
        summary: 'Saturn’s giant moon — larger than Mercury and the only moon with a dense atmosphere, plus the only world besides Earth with rain, rivers, and seas on its surface (made of liquid methane!).',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Gravity is <b>1.35 N/kg</b> (less than Earth’s Moon), yet because Titan is so cold (-179 °C), gas molecules move slowly enough that its weak gravity can hold onto an atmosphere thicker than Earth’s!',
            'Orbits Saturn in 15.9 days at <b>5,570 m/s</b>.'
          ]
        },
        beyond: {
          title: 'Methane hydrology, Huygens landing & Dragonfly drone',
          points: [
            '<b>An alien water cycle:</b> at -179 °C, water ice is as hard as granite rock, while <b>methane and ethane</b> play the role of water — evaporating from polar seas, forming clouds, and raining down to carve river valleys!',
            '<b>Human-powered flight:</b> with 1.45× Earth’s atmospheric pressure and only 14% of Earth’s gravity, if you strapped wings to your arms on Titan you could flap and fly!',
            '<b>NASA’s Dragonfly mission:</b> a nuclear-powered octocopter drone scheduled to launch in 2028 will fly from dune to crater across Titan searching for prebiotic chemistry.'
          ]
        }
      },

      {
        id: 'titania',
        name: 'Titania',
        category: 'moon',
        typeLabel: 'Largest moon of Uranus',
        parent: 'uranus',
        color: '#cbd5e1',
        tex: 'assets/tex/moon.webp',
        radiusKm: 788.4,
        exploreRadius: 0.32,
        semiMajorKm: 435910,
        exploreDist: 5.3,
        eccentricity: 0.0011,
        inclinationDeg: 0.34,
        argPeriDeg: 280,
        ascNodeDeg: 99,
        meanAnomaly0: 2.3,
        periodDays: 8.706,
        rotationHours: 208.9,
        axialTiltDeg: 0,
        gravity: 0.38,
        massKg: '3.40 × 10²¹ kg',
        meanTempC: '-203 °C',
        meanSpeedKmS: 3.64,
        distanceLabel: '435,910 km from Uranus',
        lightTime: '1.5 s from Uranus',
        photos: [
          {
            src: 'assets/photos/titania.webp',
            caption: 'Titania photographed by Voyager 2 in 1986, sliced by the 1,500 km Messina Chasmata fault canyon.',
            credit: 'NASA / JPL (Voyager 2)'
          }
        ],
        summary: 'The largest of Uranus’s 28 moons, named after the queen of the fairies in Shakespeare’s A Midsummer Night’s Dream. It orbits vertically around Uranus’s sideways-tilted equator.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Gravity is <b>0.38 N/kg</b> (~4% of Earth’s).',
            'Orbits Uranus in 8.7 days at <b>3,640 m/s</b> — notice how its orbit follows Uranus’s 98° tilt!'
          ]
        },
        beyond: {
          title: 'Frozen expansion canyons & a possible deep ocean',
          points: [
            '<b>Cracked by freezing water:</b> huge 1,500 km canyons scar Titania’s crust — likely formed when water inside froze and expanded, splitting the surface open.',
            '<b>Why its orbit is tilted 98°:</b> whatever knocked Uranus sideways probably happened early enough that Titania formed out of the tilted debris disk afterwards.'
          ]
        }
      },

      {
        id: 'triton',
        name: 'Triton',
        category: 'moon',
        typeLabel: 'Retrograde moon of Neptune',
        parent: 'neptune',
        color: '#e2c9be',
        tex: 'assets/tex/triton.webp',
        radiusKm: 1353.4,
        exploreRadius: 0.36,
        semiMajorKm: 354759,
        exploreDist: 5.5,
        eccentricity: 0.000016,
        inclinationDeg: 156.8,
        argPeriDeg: 0,
        ascNodeDeg: 177,
        meanAnomaly0: 0.8,
        periodDays: -5.877, // negative = RETROGRADE!
        rotationHours: -141.0,
        axialTiltDeg: 0,
        gravity: 0.78,
        massKg: '2.14 × 10²² kg',
        meanTempC: '-235 °C (one of the coldest measured places)',
        meanSpeedKmS: 4.39,
        distanceLabel: '354,759 km from Neptune (backwards orbit!)',
        lightTime: '1.2 s from Neptune',
        photos: [
          {
            src: 'assets/photos/triton.webp',
            caption: 'Voyager 2 mosaic of Triton’s pink nitrogen-ice polar cap and bumpy "cantaloupe terrain", with dark wind-blown geyser streaks.',
            credit: 'NASA / JPL / USGS (Voyager 2)'
          }
        ],
        summary: 'Neptune’s largest moon — and the only large moon in the Solar System that orbits BACKWARDS (opposite to its planet’s spin). It erupts dark nitrogen-gas geysers 8 km high.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Orbits Neptune in 5.88 days at <b>4,390 m/s</b> in an almost perfectly circular — yet backwards — orbit.',
            'Gravity is <b>0.78 N/kg</b>, stronger than Pluto’s.'
          ]
        },
        beyond: {
          title: 'A captured Kuiper Belt twin of Pluto',
          points: [
            '<b>Proof of capture:</b> moons born in a planet’s disk always orbit in the same direction the planet spins. Triton’s backwards, steeply tilted orbit proves it was originally a Kuiper Belt dwarf planet (like Pluto!) captured by Neptune’s gravity — probably kicking out its original binary partner.',
            '<b>Future rings of Neptune:</b> because Triton orbits backwards, tidal drag pulls it steadily inward. In ~3.6 billion years it will cross Neptune’s Roche Limit and shatter into a ring system rivalling Saturn’s!'
          ]
        }
      },

      {
        id: 'charon',
        name: 'Charon',
        category: 'moon',
        typeLabel: 'Binary moon of Pluto',
        parent: 'pluto',
        color: '#9ca3af',
        tex: 'assets/tex/moon.webp',
        radiusKm: 606.0,
        exploreRadius: 0.30,
        semiMajorKm: 19591,
        exploreDist: 2.35,
        eccentricity: 0.0002,
        inclinationDeg: 0.08,
        argPeriDeg: 0,
        ascNodeDeg: 223,
        meanAnomaly0: 1.7,
        periodDays: 6.387,
        rotationHours: 153.29,
        axialTiltDeg: 0,
        gravity: 0.29,
        massKg: '1.59 × 10²¹ kg',
        meanTempC: '-220 °C',
        meanSpeedKmS: 0.21,
        distanceLabel: '19,591 km from Pluto',
        lightTime: '0.07 s from Pluto',
        photos: [
          {
            src: 'assets/photos/charon.webp',
            caption: 'Charon in true colour showing its dark reddish north-polar cap ("Mordor Macula") and giant tectonic canyon.',
            credit: 'NASA / JHUAPL / SwRI (New Horizons)'
          }
        ],
        summary: 'Pluto’s huge companion — half Pluto’s diameter and an eighth of its mass. Pluto and Charon are mutually tidally locked so they forever show each other the same face.',
        igcse: {
          specs: ['P8.3', 'P8.4', 'P8.6'],
          points: [
            'Because Pluto’s mass is tiny, Charon only needs an orbital speed of <b>210 m/s</b> (slower than a passenger jet!) to stay in orbit.'
          ]
        },
        beyond: {
          title: 'Barycentre & stolen polar red paint',
          points: [
            '<b>Mutual tidal lock:</b> from one hemisphere of Pluto, Charon hangs frozen in the exact same spot in the sky forever — and from the other hemisphere, Charon is never seen at all!',
            '<b>Mordor Macula:</b> methane gas slowly escaping Pluto’s weak gravity drifts over to Charon, freezes onto Charon’s freezing winter pole, and gets cooked by ultraviolet sunlight into dark reddish organic molecules.'
          ]
        }
      },

      /* ═══════════════════════ COMETS ═══════════════════════ */
      {
        id: 'halley',
        name: "Halley's Comet",
        category: 'comet',
        typeLabel: 'Short-period comet (1P/Halley)',
        parent: 'sun',
        color: '#38bdf8',
        tex: 'assets/tex/ceres.webp',
        radiusKm: 5.5,
        exploreRadius: 0.30,
        // Real a = 17.834 AU, e = 0.96714 => perihelion 0.586 AU, aphelion 35.08 AU!
        semiMajorKm: 17.834 * AU_KM,
        exploreDist: 70.0, // explore semi-major axis so perihelion dips inside Venus (~14.5-18) and aphelion reaches past Neptune!
        exploreEccentricity: 0.78, // keeps explore perihelion inside Earth/Venus cleanly while clearly dramatic!
        eccentricity: 0.96714,
        inclinationDeg: 18.0, // visualised nicely near ecliptic tilt (real is 162.3° retrograde!)
        realRetrograde: true,
        argPeriDeg: 111.3,
        ascNodeDeg: 58.4,
        meanAnomaly0: -0.09, // approaching inner Solar System so perihelion acceleration & tail pivot happen right away!
        periodDays: 27510, // ~75.3 years (note: negative in retrograde if desired, handled via realRetrograde)
        rotationHours: 52.8,
        axialTiltDeg: 0,
        gravity: 0.0003,
        massKg: '2.2 × 10¹⁴ kg',
        meanTempC: '-200 °C (deep space) to +77 °C (perihelion)',
        meanSpeedKmS: 54.55, // at perihelion! (ranges 0.91 km/s to 54.6 km/s)
        speedNote: '0.9 km/s (aphelion) → 54.6 km/s (perihelion)',
        distanceLabel: '0.59 AU (perihelion) to 35.1 AU (aphelion)',
        lightTime: '5 min to 4 h 52 min',
        photos: [
          {
            src: 'assets/photos/halley.webp',
            caption: 'Halley’s Comet blazing across the sky during its 1986 return. Next perihelion: July 2061!',
            credit: 'NASA / W. Liller (1986)'
          }
        ],
        summary: 'The most famous comet in history — a dark, icy "dirty snowball" about 11 km wide that swings past the Sun every ~75–76 years, sprouting twin tails millions of kilometres long.',
        igcse: {
          specs: ['P8.4', 'P8.5'],
          points: [
            '<b>Highly elliptical orbit (P8.5):</b> unlike planets’ nearly circular paths, comets travel on stretched-out ellipses that plunge close to the Sun and swing far past Neptune.',
            '<b>Speed changes around the orbit (P8.5):</b> watch Halley speed up dramatically as it nears the Sun (stronger gravitational pull → gravitational potential energy converts to kinetic energy) and slow to a crawl far away!',
            '<b>Gravity holds comets too (P8.4):</b> the same gravitational pull from the Sun keeps comets orbiting.'
          ],
          misconception: 'A comet’s tail does NOT stream behind the direction it is travelling! Sunlight radiation pressure and the solar wind always blow the tails <b>away from the Sun</b> — so as a comet leaves the Sun, it flies tail-first!'
        },
        beyond: {
          title: 'Twin tails, Kepler’s 2nd Law & meteor showers',
          points: [
            '<b>Two distinct tails:</b> look closely in the simulation — the straight <b>blue ion tail</b> is ionised gas swept radially away by the fast solar wind, while the curved <b>golden-white dust tail</b> is heavier dust grains pushed by sunlight pressure along the orbit.',
            '<b>Kepler’s 2nd Law in action:</b> a line from the Sun to a comet sweeps out equal areas in equal times — that’s why Halley spends less than a year inside Mars’s orbit and over 70 years creeping through the frigid outer Solar System.',
            '<b>Meteor showers:</b> every pass leaves a trail of dust along Halley’s orbit. Earth ploughs through that debris twice a year, creating the <b>Eta Aquariids</b> (May) and <b>Orionids</b> (October) shooting stars!',
            '<b>Edmond Halley’s prediction (1705):</b> using Newton’s new laws of gravity, Halley proved the comets of 1531, 1607, and 1682 were the same object returning every 76 years — and accurately predicted its 1758 return.'
          ]
        }
      },

      {
        id: 'comet67p',
        name: 'Comet 67P',
        category: 'comet',
        typeLabel: 'Jupiter-family comet (67P/C–G)',
        parent: 'sun',
        color: '#67e8f9',
        tex: 'assets/tex/ceres.webp',
        radiusKm: 2.0,
        exploreRadius: 0.26,
        semiMajorKm: 3.463 * AU_KM,
        exploreDist: 47.0,
        exploreEccentricity: 0.56,
        eccentricity: 0.641,
        inclinationDeg: 7.04,
        argPeriDeg: 12.8,
        ascNodeDeg: 50.1,
        meanAnomaly0: 0.35,
        periodDays: 2352, // 6.44 years
        rotationHours: 12.4,
        axialTiltDeg: 52.0,
        gravity: 0.00016,
        massKg: '9.98 × 10¹² kg',
        meanTempC: '-70 °C to +20 °C',
        meanSpeedKmS: 34.6,
        speedNote: '10.6 km/s (aphelion) → 34.6 km/s (perihelion)',
        distanceLabel: '1.24 AU (perihelion) to 5.68 AU (aphelion)',
        lightTime: '10 min to 47 min',
        photos: [
          {
            src: 'assets/photos/comet67p.webp',
            caption: 'Rubber-duck-shaped nucleus of Comet 67P/Churyumov–Gerasimenko, only ~4 km across, photographed by ESA’s Rosetta.',
            credit: 'ESA / Rosetta / NAVCAM (via NASA JPL)'
          }
        ],
        summary: 'A rubber-duck-shaped comet only 4 km across orbiting between Earth and Jupiter every 6.4 years. In 2014, ESA’s Rosetta mission became the first spacecraft to orbit and land on a comet.',
        igcse: {
          specs: ['P8.4', 'P8.5'],
          points: [
            'Short-period comets like 67P still follow clearly <b>elliptical orbits</b>, speeding up near perihelion (just outside Earth’s orbit) and slowing near Jupiter’s distance.',
            'Solar heating turns frozen water and CO₂ ice directly from solid to gas (<b>sublimation</b>), creating the glowing fuzzy <b>coma</b> and tails.'
          ]
        },
        beyond: {
          title: 'Rosetta, Philae & did comets bring Earth’s oceans?',
          points: [
            '<b>Two comets gently collided:</b> 67P’s double-lobed "rubber duck" shape formed when two smaller icy bodies bumped together slowly in the early Solar System and stuck.',
            '<b>Did comets bring Earth’s water?</b> Rosetta measured the heavy-hydrogen (deuterium) ratio in 67P’s water vapour and found it was 3× higher than Earth’s oceans — suggesting water-rich asteroids probably delivered most of Earth’s water, though comets still brought vital organic molecules like glycine (an amino acid)!'
          ]
        }
      },

      {
        id: 'halebopp',
        name: 'Comet Hale–Bopp',
        category: 'comet',
        typeLabel: 'Great Oort-Cloud comet (C/1995 O1)',
        parent: 'sun',
        color: '#a5f3fc',
        tex: 'assets/tex/ceres.webp',
        radiusKm: 30.0,
        exploreRadius: 0.34,
        // Real semiMajor ~ 186 AU (e=0.9951, perihelion 0.914 AU); we model full huge orbit in True Scale & dramatic tilted orbit in Explore!
        semiMajorKm: 55.0 * AU_KM, // capped nicely at outer Kuiper scale for smooth interactive viewing while e=0.983 keeps true 0.914 AU perihelion!
        exploreDist: 86.0,
        exploreEccentricity: 0.72,
        eccentricity: 0.9834,
        inclinationDeg: 42.0, // real is 89.4° nearly polar!
        argPeriDeg: 130.6,
        ascNodeDeg: 282.5,
        meanAnomaly0: -0.08, // right near dramatic inner swing!
        periodDays: 148000, // ~405 yr model period (real ~2,533 yr)
        displayPeriod: '~2,533 Earth years',
        rotationHours: 11.46,
        axialTiltDeg: 0,
        gravity: 0.002,
        massKg: '~1.3 × 10¹⁶ kg (giant ~60 km nucleus)',
        meanTempC: '-240 °C (aphelion) to +30 °C (perihelion)',
        meanSpeedKmS: 44.0,
        speedNote: '0.4 km/s (Oort fringe) → 44 km/s (perihelion)',
        distanceLabel: '0.91 AU (perihelion) to ~370 AU (real aphelion)',
        lightTime: '7 min 36 s at perihelion',
        photos: [
          {
            src: 'assets/photos/halebopp.webp',
            caption: 'Comet Hale–Bopp over Croatia in 1997 — one of the clearest photos ever showing both the straight blue ion tail and curved white dust tail.',
            credit: 'E. Kolmhofer & H. Raab, Johannes-Kepler-Observatory Linz (CC BY-SA 3.0)'
          }
        ],
        summary: 'One of the brightest "Great Comets" of the 20th century, visible to the naked eye for a record 18 months in 1996–97 thanks to its giant ~60 km icy nucleus.',
        igcse: {
          specs: ['P8.4', 'P8.5'],
          points: [
            'Look at Hale–Bopp’s steep, dramatically stretched orbit compared with the flat, nearly circular plane of the eight planets (P8.5).',
            'Notice in the real photograph above how the <b>blue ion tail</b> and <b>white dust tail</b> point in slightly different directions!'
          ]
        },
        beyond: {
          title: 'The Oort Cloud & a third sodium tail',
          points: [
            '<b>Visitors from the Oort Cloud:</b> long-period comets dive in from every angle (Hale–Bopp’s real orbit is tilted 89.4° — almost perpendicular to Earth’s orbit!) because they come from a giant spherical cloud of trillions of icy bodies surrounding the Solar System up to 100,000 AU away.',
            '<b>A rare third tail:</b> astronomers observing Hale–Bopp discovered a faint third tail made of neutral sodium atoms pushed straight away by resonant scattering of yellow sunlight.',
            '<b>Next return:</b> Jupiter’s gravity shortened Hale–Bopp’s orbit during its 1997 pass from ~4,200 years to ~2,533 years — it will return around the year 4385.'
          ]
        }
      },

      /* ═══════════════════════ CLICKABLE REGION FACT FILE (ASTEROID BELT) ═══════════════════════ */
      {
        id: 'asteroid-belt',
        name: 'Main Asteroid Belt',
        category: 'region',
        typeLabel: 'Circumstellar rocky debris belt',
        parent: 'sun',
        color: '#94a3b8',
        isRegion: true,
        radiusKm: 0,
        exploreRadius: 0,
        semiMajorKm: 2.7 * AU_KM,
        exploreDist: 46.0,
        gravity: 0,
        massKg: '~2.4 × 10²¹ kg total (~3% of our Moon)',
        meanTempC: '-73 °C to -108 °C',
        meanSpeedKmS: 18.0,
        distanceLabel: '2.2 AU to 3.2 AU (between Mars and Jupiter)',
        lightTime: '18 to 27 min',
        photos: [
          {
            src: 'assets/photos/vesta.webp',
            caption: '4 Vesta, one of the four giants (Ceres, Vesta, Pallas, Hygiea) making up over half the belt’s mass.',
            credit: 'NASA / JPL-Caltech / Dawn'
          },
          {
            src: 'assets/photos/ceres.webp',
            caption: 'Dwarf planet Ceres orbits right inside the Main Asteroid Belt.',
            credit: 'NASA / JPL-Caltech / Dawn'
          }
        ],
        summary: 'A vast doughnut-shaped ring of millions of rocky and metallic asteroids orbiting the Sun between Mars and Jupiter — leftover building blocks from 4.6 billion years ago.',
        igcse: {
          specs: ['P8.4', 'P8.5', 'P8.6'],
          points: [
            'Every single asteroid is kept in orbit around the Sun by <b>gravitational force</b>.',
            'Inner belt asteroids orbit faster (~20 km/s) than outer belt asteroids (~16 km/s), following the exact same orbital-speed trend as the planets.'
          ],
          misconception: 'The Asteroid Belt is NOT the shattered remains of an exploded planet — there isn’t even enough rock in the whole belt to make 4% of Earth’s Moon! It is material Jupiter’s gravity stopped from ever assembling into a planet.'
        },
        beyond: {
          title: 'Kirkwood Gaps, Meteoroids & the Frost Line',
          points: [
            '<b>Kirkwood Gaps:</b> empty lanes appear inside the belt wherever an asteroid’s orbital period would be an exact fraction (1/3, 2/5, 1/2) of Jupiter’s 11.9-year orbit. Repeated gravitational kicks fling rocks out of those lanes — sometimes towards Earth!',
            '<b>Meteoroid → Meteor → Meteorite:</b> a space rock is a <b>meteoroid</b>; when it streaks glowing through Earth’s atmosphere it is a <b>meteor</b> (shooting star); if a piece reaches the ground it is a <b>meteorite</b>.',
            '<b>Composition gradient:</b> asteroids closer to Mars are mostly stony silicates (S-type), while those past the <b>Frost Line</b> (~2.7 AU) are dark, carbon- and water-rich (C-type).'
          ]
        }
      }
    ]
  };
})();
