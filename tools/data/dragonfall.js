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
