// Dragonfall Island (website addition from the campaign owner's world map, 2026-12-01): the mountain island off the south-east
// of Pangea, the Human Realm's great continent. Its north is fire, its south water, its east earth and its west wind, and each quarter holds one
// true-blooded clan of dragons. Dragonborn come from here: a drop of a true dragon's blood merged with a mortal bloodline.
// The site reads this as DRAGONFALL (the Realms page's map of the island, the Archives).
module.exports = {
  name: 'Dragonfall Island',
  where: 'Off the south-east of Pangea, the great continent of the Human Realm, across a narrow strait: mountains from shore to shore, with a crater lake at its heart.',
  origin: 'Long before the gods came to Vestige, a true dragon fell from the sky, burning, and struck the sea south of Pangea. Where it fell the island rose, and its blood, the first true-blooded dragon blood, ran into its four quarters: fire to the north, earth to the east, water to the south, wind to the west. Each quarter raised a clan of dragons of that blood. They are the only true-blooded dragons left in the world.',
  dragonborn: 'A dragonborn line begins when a single drop of a true-blooded dragon\'s blood is merged with a mortal bloodline: drunk, poured into a wound, or given at the Fallen Heart. The child born after carries the dragon\'s element, and so does every child of that line after. Only the four clans of Dragonfall can give the drop, and each gives it for its own reasons. A dragonborn knows their line\'s clan by their breath.',
  heart: ['The Fallen Heart', 'The crater lake where the first dragon fell, at the island\'s centre. No clan holds it. The four meet here to parley and to judge, and here the drop is given. The water never freezes, even under the snows of the south.'],
  // [direction, element, the land, the clan, its elder, its seat, the land, the clan, what its blood gives a dragonborn line]
  quarters: [
    ['North', 'Fire', 'The Burning North', 'Clan Ashkarr', 'Vyrathax, the Cinder Queen', 'The Ember Throne', 'Hot springs, ash slopes and smoking peaks, and the rivers that run warm to the northern sea.', 'Proud and quick to anger. The Ashkarr give their blood as a reward for courage, and take it back in blood from cowards.', 'Resistance to fire, and a breath of fire.'],
    ['East', 'Earth', 'The Deep East', 'Clan Gravhorn', 'Durnmolk, the Mountain Who Sleeps', 'Stoneheart Hold', 'The island\'s broadest mountains, and the Black Glass Seam, where obsidian sharper than steel is cut.', 'Patient, silent and hoarding. The Gravhorn give their blood only to seal an oath, and the oath binds the whole line.', 'Tremorsense to 15 feet, advantage against being moved, and a breath of stone shards (piercing).'],
    ['South', 'Water', 'The Drowned South', 'Clan Thalassyr', 'Oceanth, the Deep Mother', 'The Mirror Tarn', 'River deltas, cold tarns and the snowfields of Cindermaw, the old volcano on the south-east cape.', 'The wisest and the oldest. The Thalassyr keep the island\'s memory, and give their blood to heal a line that is dying.', 'Breathing water, a swim speed equal to walking, and a breath of freezing water (cold).'],
    ['West', 'Wind', 'The Open West', 'Clan Aerivane', 'Aelvorin of the Hundred Winds', 'The Eyrie', 'Windswept ridges falling to the Singing Cliffs, where the island\'s two mortal towns cling above the strait.', 'Restless and free. The Aerivane give their blood on a wager, and the losers of their games pay with their own line.', 'Gliding 30 feet for every 10 feet fallen, and a breath of thunder.']
  ],
  // no hard borders: where two quarters meet, the bloodlines mixed, and the coloured dragons of the world come from there.
  // [the quarters, the elements, the colours, what grew there, x, y on the map (%)]
  mixText: 'The clans\' lands have no hard borders. Where two quarters meet, their bloods have mixed for ages, and every coloured dragon in the world descends from those borderlands. A dragonborn line whose drop came from a borderland dragon carries the mixed colour, not the pure element.',
  borders: [
    ['North and East', 'Fire and Earth', 'Red and Brass', 'Where the Burning North runs into the Deep East, Ashkarr and Gravhorn blood mixed in hot stone. Its dragons are red, who lair in volcanoes and mountains and breathe fire, and brass, who love sun-baked sand, talk more than any dragon alive, and breathe fire too.', 67.7, 33.9],
    ['East and South', 'Earth and Water', 'Black and Copper', 'Where the Deep East sinks into the Drowned South, Gravhorn and Thalassyr blood mixed in mud and rock. Its dragons are black, who haunt swamps and drowned ruins, and copper, pranksters of the rocky hills; both breathe acid.', 67.7, 74.6],
    ['South and West', 'Water and Wind', 'White and Silver', 'Where the Drowned South meets the Open West, Thalassyr and Aerivane blood mixed in snow and sea wind. Its dragons are white, the most beast-like, on icy shores, and silver, the friendliest to mortals, on cloud-wrapped peaks; both breathe cold.', 28.7, 74.6],
    ['West and North', 'Wind and Fire', 'Blue and Bronze', 'Where the Open West blows into the Burning North, Aerivane and Ashkarr blood mixed in the storms. Its dragons are blue, lords of deserts and thunder, and bronze, who love the coasts and the sea; both breathe lightning.', 28.7, 33.9]
  ],
  heartColours: ['Gold and Green', 'At the Fallen Heart all four bloods meet. Gold dragons, the rarest, carry all four in balance and breathe fire; green dragons were born where wind and earth, the two bloods that never touch anywhere else, met in the crater\'s forests, and they breathe poison.'],
  // the map, cleaned from the owner's close-up drawing (north up): data/maps/dragonfall.jpg. Positions are % of the picture.
  map: {
    img: 'img/maps/dragonfall.jpg',
    title: 'Map of Dragonfall Island',
    labels: [['The Burning North', 50, 13], ['The Deep East', 80, 44], ['The Drowned South', 47, 94], ['The Open West', 17, 40], ['Pangea', 7, 8], ['Red · Brass', 67.7, 33.9, 'mix'], ['Black · Copper', 67.7, 74.6, 'mix'], ['White · Silver', 28.7, 74.6, 'mix'], ['Blue · Bronze', 28.7, 33.9, 'mix'], ['Gold · Green', 45.5, 61.5, 'mix']],
    // [group, name, note, x, y]; groups: Clan seat, Heart, Town, Port city, Major mine, Dungeon
    places: [
      ['Clan seat', 'The Ember Throne', 'seat of Clan Ashkarr (fire)', 44, 29],
      ['Clan seat', 'Stoneheart Hold', 'seat of Clan Gravhorn (earth)', 76, 56],
      ['Clan seat', 'The Mirror Tarn', 'seat of Clan Thalassyr (water)', 62, 83],
      ['Clan seat', 'The Eyrie', 'seat of Clan Aerivane (wind)', 24, 50],
      ['Heart', 'The Fallen Heart', 'the crater lake where the first dragon fell', 45.5, 55.5],
      ['Port city', 'Saltstair', 'the island\'s port, where mortals trade with the clans', 11, 74.5],
      ['Town', 'Windrest', 'a cliff town of the Singing Cliffs', 10, 79],
      ['Major mine', 'The Black Glass Seam', 'obsidian, cut by the Gravhorn', 62, 39.5],
      ['Dungeon', 'Cindermaw', 'the old volcano on the south-east cape', 72.5, 84]
    ]
  },
  // adventure hooks on the island: [title, the hook]
  hooks: [
    ['The Trial of Embers', 'Clan Ashkarr offers a drop of its blood to whoever walks the Ember Stair to the Ember Throne without flinching. Three walked it this year; one came back, and she will not say what she saw at the top.'],
    ['An Oath at the Seam', 'A Gravhorn Stonewarden needs mortal witnesses to seal an oath at the Black Glass Seam. The oath binds every line the witnesses belong to, and the dragon will not say what is promised until the glass is cut.'],
    ['The Deep Mother Forgets', 'Oceanth, the Deep Mother, has begun to forget. Pages of the island\'s memory are missing from the Mirror Tarn, and the Thalassyr ask outsiders to find who, or what, is drinking them.'],
    ['A Wager on the Wind', 'An Aerivane Stormrider lands on the Singing Cliffs and offers the party a wager: a race to the Eyrie, its blood against one of theirs. Windrest\'s people beg them to refuse; the last ones who lost had no children after.'],
    ['Smoke over Cindermaw', 'The old volcano on the south-east cape is smoking again for the first time in four hundred years. No clan claims Cindermaw, and all four have sent someone to watch it. None of them came back.'],
    ['The Stolen Drop', 'A vial of true-blooded Ashkarr blood has been stolen from the Fallen Heart and sold in Saltstair. Whoever drinks it starts a dragonborn line the clan never chose, and the Cinder Queen wants the thief and the buyer both.'],
    ['Borderland Hatchlings', 'Eggs of mixed blood, red and brass, have been found in the hot stone between the Burning North and the Deep East. Ashkarr wants them broken, Gravhorn wants them raised, and the eggs are about to hatch.'],
    ['A Parley at the Heart', 'The four elders meet at the Fallen Heart once a generation, and it is this year. A mortal is needed to carry each clan\'s words to the others, because the dragons will not speak to each other until it is done.']
  ],
  // mortals of the island: [name, role, where, look, wants, secret]
  npcs: [
    ['Harbourmaster Ysolde Venn', 'keeper of the port', 'Saltstair', 'salt-cracked hands and a dragon-scale brooch she never explains', 'to keep the dragons and the traders from ever meeting face to face', 'she sold the stolen Ashkarr vial, and the buyer has not paid'],
    ['Old Tamsk', 'cliff-guide and wind-reader', 'Windrest', 'a rope-burned man who whistles to the Aerivane and is answered', 'a crew brave enough to climb to the Eyrie with him', 'he lost a wager to an Aerivane forty years ago, and his line ends with him'],
    ['Brother Caelan of the Ash', 'a monk who tends the Ember Stair', 'below the Ember Throne', 'eyebrows burned away, robes the colour of embers', 'to see one mortal reach the top of the stair unflinching', 'he is a dragonborn of the Ashkarr line who never told the clan'],
    ['Merra Glasscut', 'obsidian cutter for the Gravhorn', 'the Black Glass Seam', 'black glass splinters in her sleeves and a stone-grey voice', 'witnesses for an oath she is afraid to make alone', 'the oath she must seal is her own family\'s debt to Durnmolk'],
    ['Ilsabet Tarnwater', 'keeper of the Thalassyr\'s questions', 'the Mirror Tarn', 'wet hair that never dries and eyes that reflect like water', 'the answer to a question the Deep Mother asked her as a child', 'she has been taking pages of the Tarn\'s memory, one at a time, to remember her drowned brother']
  ],
  // the four elders' lairs: [elder, lair actions (initiative 20, one a round), regional effects, the hoard]
  lairs: [
    ['Vyrathax, the Cinder Queen', ['Magma erupts from a point she can see within 120 feet: a 20-foot-radius, 20-foot-high column. DC 15 Dexterity save or 10 (3d6) fire damage.', 'Ash fills a 20-foot sphere within 120 feet until the next initiative 20: heavily obscured, and anyone inside at the start of their turn takes 5 (1d10) fire damage.', 'The ground cracks in a 30-foot line: DC 15 Dexterity save or fall prone into the glowing seam.'], ['Hot springs within 6 miles boil, and water drawn from them never cools.', 'Smoke and ash hang over the Burning North; light within 1 mile is dim at noon.', 'Any fire lit within 1 mile burns twice as long and cannot be put out by mundane water.'], 'The Ember Hoard: 40,000 gp in melted-down crowns, a Star Core in a cage of black glass, the crowns of three fire-giant kings, and the Ember Throne\'s own scales, shed over five thousand years.'],
    ['Durnmolk, the Mountain Who Sleeps', ['The cave shakes: every creature on the ground within 120 feet makes a DC 15 Dexterity save or falls prone.', 'A pillar of stone rises under a creature he can see: DC 15 Dexterity save or it is lifted 20 feet and restrained until it climbs down.', 'Stone shards burst from a wall in a 30-foot cone: DC 15 Dexterity save or 10 (3d6) piercing damage.'], ['Within 6 miles, the ground hums before he wakes; burrowing creatures will not dig there.', 'Paths in the Deep East lead back to Stoneheart Hold however they turn.', 'Gems found within 1 mile glow faintly when lied over.'], 'The Stone Hoard: 25,000 gp in uncut gems, 300 slabs of Black Glass Seam obsidian, a Star Core grown into the rock of his bed, and every oath-stone sealed at the Seam since the island rose.'],
    ['Oceanth, the Deep Mother', ['The tarn surges: a 20-foot-wide wave crosses the lair; DC 15 Strength save or be pushed 30 feet and knocked prone.', 'A creature she can see hears one memory of its own read aloud from the water: DC 15 Wisdom save or it is stunned until the end of its next turn.', 'Freezing mist fills a 20-foot sphere: difficult terrain and 5 (1d10) cold damage to anyone starting a turn in it.'], ['Rivers within 6 miles run backward at the full moon.', 'Anyone who sleeps within 1 mile of the Mirror Tarn dreams a memory that is not their own.', 'Water from the delta, drunk, tells the drinker one true thing about where it came from.'], 'The Tide Hoard: 30,000 gp in drowned coin from every age, a Star Core at the bottom of the tarn, a library of memories kept in stoppered water, and the shed scales of the first Thalassyr.'],
    ['Aelvorin of the Hundred Winds', ['A gust blows in a 60-foot line, 10 feet wide: DC 15 Strength save or be pushed 20 feet; flying creatures are pushed 40.', 'Thunder cracks at a point within 120 feet: DC 15 Constitution save or 10 (3d6) thunder damage and deafened until the next initiative 20.', 'The winds lift him and his allies: until the next initiative 20, they fly 30 feet farther and cannot be grappled.'], ['Winds within 6 miles never blow the same direction twice in a day.', 'Birds within 1 mile carry rumours: speaking with one tells you what the last traveller said.', 'Anything thrown or fired at the Eyrie from below is turned aside on a 1-5 on a d6.'], 'The Wind Hoard: 20,000 gp in wager-winnings from every land, a Star Core spun in a cage of storm-glass, eleven family names won in wagers (their lines end), and feathers of every bird that has flown the strait.']
  ],
  // the island's true-blooded dragons, added to the Bestiary (Human Realm, land: Dragonfall Island) with their own level, so
  // their rank is right. Name|CR|Body plan|Level|Description|Habitat|Related (the Bestiary's own dragons of their borderland colours)
  monsters: `
Vyrathax, the Cinder Queen|25|dragon|88|The elder of Clan Ashkarr, a true-blooded fire dragon older than the gods' arrival, whose scales glow like coals when she is angry|The Ember Throne, the Burning North|Ancient Red Dragon;Ancient Brass Dragon;Ancient Blue Dragon;Ancient Bronze Dragon
Durnmolk, the Mountain Who Sleeps|25|dragon|88|The elder of Clan Gravhorn, a true-blooded earth dragon so still that forests have grown on his back between his waking|Stoneheart Hold, the Deep East|Ancient Red Dragon;Ancient Brass Dragon;Ancient Black Dragon;Ancient Copper Dragon
Oceanth, the Deep Mother|25|dragon|88|The elder of Clan Thalassyr, a true-blooded water dragon who keeps the island's memory in the still water of her tarn|The Mirror Tarn, the Drowned South|Ancient Black Dragon;Ancient Copper Dragon;Ancient White Dragon;Ancient Silver Dragon
Aelvorin of the Hundred Winds|25|dragon|88|The elder of Clan Aerivane, a true-blooded wind dragon who has never landed in daylight in living memory|The Eyrie, the Open West|Ancient White Dragon;Ancient Silver Dragon;Ancient Blue Dragon;Ancient Bronze Dragon
Ashkarr Flameguard|17|dragon|50|A true-blooded fire dragon of Clan Ashkarr, who guards the vents and the hot springs of the Burning North|The Burning North|Adult Red Dragon;Adult Brass Dragon;Adult Blue Dragon;Adult Bronze Dragon
Gravhorn Stonewarden|17|dragon|50|A true-blooded earth dragon of Clan Gravhorn, who keeps the Black Glass Seam and the oaths sealed there|The Deep East|Adult Red Dragon;Adult Brass Dragon;Adult Black Dragon;Adult Copper Dragon
Thalassyr Tidekeeper|17|dragon|50|A true-blooded water dragon of Clan Thalassyr, who swims the deltas and the cold tarns of the Drowned South|The Drowned South|Adult Black Dragon;Adult Copper Dragon;Adult White Dragon;Adult Silver Dragon
Aerivane Stormrider|17|dragon|50|A true-blooded wind dragon of Clan Aerivane, who rides the storms over the Singing Cliffs and wagers on everything|The Open West|Adult White Dragon;Adult Silver Dragon;Adult Blue Dragon;Adult Bronze Dragon
Ashkarr Wyrmling|4|dragon|8|A young fire dragon of Clan Ashkarr, hot-tempered and too proud to run|The Burning North|Red Dragon Wyrmling;Brass Dragon Wyrmling
Gravhorn Wyrmling|4|dragon|8|A young earth dragon of Clan Gravhorn that hoards pebbles until it can hoard gems|The Deep East|Black Dragon Wyrmling;Copper Dragon Wyrmling
Thalassyr Wyrmling|4|dragon|8|A young water dragon of Clan Thalassyr that asks every stranger a question and remembers the answer|The Drowned South|White Dragon Wyrmling;Silver Dragon Wyrmling
Aerivane Wyrmling|4|dragon|8|A young wind dragon of Clan Aerivane that steals hats for sport|The Open West|Blue Dragon Wyrmling;Bronze Dragon Wyrmling
`
};
