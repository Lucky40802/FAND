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
  // the map, cleaned from the owner's close-up drawing (north up): data/maps/dragonfall.jpg. Positions are % of the picture.
  map: {
    img: 'img/maps/dragonfall.jpg',
    title: 'Map of Dragonfall Island',
    labels: [['The Burning North', 50, 13], ['The Deep East', 80, 44], ['The Drowned South', 47, 94], ['The Open West', 17, 40], ['Pangea', 7, 8]],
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
  }
};
