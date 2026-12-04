// The Jianghu: the murim continent of the Human Realm (website addition, original; owner's request, 2026-12-01). The "rivers
// and lakes" beyond the kingdoms' law: the Murim continent of Martial Cultivation (its regions, sects and spirit beasts live
// in tools/data/cultivation.js). This file adds the factions beyond the sects, the masters, the hooks, the city libraries,
// one rank ladder for fighters and monsters alike, and mana cores. Its map comes later (the owner will supply it).
// The site reads this as JIANGHU: the rank ladder (for martial artists and for every monster in the Bestiary), mana cores,
// the factions, named masters, hooks, and the continent's monsters (added to the Bestiary as Human Realm monsters).
module.exports = {
  name: 'The Jianghu',
  intro: 'East of Pangea, the great continent of the Human Realm, lies the Murim continent, a land the crowns never tamed. Its people call it the Jianghu, the rivers and lakes: a land of mountain sects, martial families, bandit fortresses and river smugglers, where a sword settles what a magistrate cannot. Mana runs thick in its soil. Its beasts grow cores, its warriors learn to breathe the mana in, and every sect guards its manuals as a dragon guards gold. No library in the Jianghu holds all of its knowledge: each great city keeps a part, and guards it.',
  where: 'Two continents of the Human Realm, east of Pangea: the Central Plains, the Northern Steppe, the Southern Jungles, the River Ports, the Ten Thousand Mountains, the Eastern Coast, Bell Mountain and the Western Waste. Its map is on the Realms page.',
  // the city libraries: [city, region, the library, what it holds, what it does not]. None holds everything: the complete
  // record is the Central Archives, this site's own Archives (a page of FAND, not a place in the world).
  libraries: [
    ['Hwaseong', 'the Central Plains', 'The Records of the Hall of Accord', 'The Orthodox Alliance\'s wanted rolls, the sects\' genealogies, three centuries of duel records and every treaty the sects have signed.', 'Not one manual: the sects keep their arts at home.'],
    ['Bell Mountain', 'Bell Mountain', 'The Sutra Tower of Stone Bell Temple', 'The oldest manuals of body and breath in the Jianghu, and the temple\'s notes on qi deviation and its cures.', 'Nothing of poison, hidden weapons or the demonic arts.'],
    ['Blackwater', 'the River Ports', 'The Drowned Library', 'A smugglers\' library in a sunken warehouse: stolen pages, torn manuals, and half of nearly every forbidden art, sold by the page.', 'The other halves.'],
    ['Frostgate', 'the North', 'The Beast Ledgers of House Seol', 'Three hundred years of beasts that came down the northern pass: their ranks, their habits and where their cores sit.', 'Anything south of the pass.'],
    ['The Red Gate', 'the Ten Thousand Mountains', 'The Scripture Vault of the Crimson Heaven Cult', 'The demonic arts, the cult\'s histories and the Crimson Sovereign\'s own commentaries.', 'Mercy. And it is open only to the cult.'],
    ['Saltwell', 'the Western Waste', 'The Caravan Archive', 'Maps, trade ledgers and the roads to the realms beyond the Waste.', 'Martial arts of any kind.']
  ],
  // the map, drawn by the site from the owner's hand-drawn coastlines (two continents, north up): data/maps/jianghu.jpg.
  // Positions are % of the picture. regions: [name (as in cultivation.js regions), x, y]; places: [group, name, note, x, y]
  map: {
    img: 'img/maps/jianghu-clean.jpg',
    title: 'Map of the Jianghu',
    regions: [
      ['The Northern Steppe', 59.1, 8.5],
      ['Bell Mountain', 43.6, 17.6],
      ['The Central Plains', 59.4, 35.2],
      ['The River Ports', 83.0, 31.1],
      ['The Eastern Coast', 76.2, 59.5],
      ['The Western Waste', 43.0, 64.5],
      ['The Ten Thousand Mountains', 33.6, 82.0],
      ['The Southern Jungles', 59.6, 79.5]
    ],
    labels: [['The Dragon Strait', 68.3, 48.3], ['The Long Lake', 77.0, 22.5]],
    // [group, name, note, x, y]; groups follow the owner's key: Capital, Town, Village, Port city, Major mine, Dungeon (dungeon
    // or tower), and Sect seat
    places: [
      ['Capital', 'Hwaseong', 'the Central Plains: the Hall of Accord and its Records', 66.7, 27.8],
      ['Capital', 'Frostgate', 'the northern pass: House Seol and its Beast Ledgers', 53.2, 15.7],
      ['Capital', 'The Red Gate', 'the Ten Thousand Mountains: the Scripture Vault of the Crimson Heaven Cult', 37.3, 83.5],
      ['Town', 'Bell Mountain', 'the Sutra Tower of Stone Bell Temple', 42.7, 23.1],
      ['Town', 'Saltwell', 'the Western Waste: the Caravan Archive', 36.5, 70.4],
      ['Town', 'Lotus Crossing', 'a market town where the river meets the plains road', 60.3, 33.3],
      ['Town', 'Vinehold', 'a trading post on the jungle\'s edge', 68.3, 77.8],
      ['Village', 'Millstone', 'grain and gossip, a day from Hwaseong', 54.8, 27.8],
      ['Village', 'Reedwater', 'fishers on the Long Lake', 74.6, 30.6],
      ['Village', 'Pinehollow', 'woodcutters under the north-east woods', 80.2, 18.1],
      ['Village', 'Willow Ferry', 'the last village before the strait', 61.9, 43.5],
      ['Village', 'Dunewell', 'a well and a caravan rest in the Waste', 30.2, 75.9],
      ['Village', 'Tide\'s End', 'pearl divers on the Eastern Coast', 90.6, 65.8],
      ['Village', 'Stonewater', 'herders in the steppe\'s one valley', 60.3, 8.8],
      ['Port city', 'Blackwater', 'the River Ports: the Drowned Library', 81.7, 40.6],
      ['Port city', 'Seagate', 'the Eastern Coast\'s harbour', 88.9, 55.6],
      ['Port city', 'Ferry Point', 'the ferry over the Dragon Strait', 47.6, 44.1],
      ['Port city', 'Jade Harbour', 'the jungle\'s port on the southern sea', 59.0, 92.6],
      ['Major mine', 'The Spirit Crystal Mines', 'mana crystals, under Bell Mountain', 45.2, 19.0],
      ['Major mine', 'The Red Ore Pits', 'the Cult\'s iron, in the Ten Thousand Mountains', 44.4, 80.6],
      ['Major mine', 'The Jade Seam', 'jade and spirit stone, in the Eastern Coast\'s spine', 74.3, 64.1],
      ['Major mine', 'The Iron Teeth', 'iron of the north-east hills', 74.6, 8.9],
      ['Dungeon', 'The Waterfall Cave', 'a sealed cave behind a waterfall: an inheritance waits', 42.4, 31.2],
      ['Dungeon', 'The Dried Lake Tomb', 'a tomb at the bottom of a dried lake', 41.6, 61.2],
      ['Dungeon', 'The Moonlit Cliff', 'a cliff face that only opens under a full moon', 80.2, 14.8],
      ['Dungeon', 'The Ancient Tree', 'a fallen master\'s legacy inside an ancient tree', 63.5, 88.9],
      ['Sect seat', 'Plum Peak', 'Plum Peak Sect', 47.6, 38.9],
      ['Sect seat', 'Mount Qinglan', 'Soft Water Sect', 69.8, 18.5],
      ['Sect seat', 'The Southern Summit', 'Southern Summit Sect', 52.4, 42.4],
      ['Sect seat', 'The Misty Basin', 'Lin Needle Clan', 57.1, 74.1],
      ['Sect seat', 'Five Venoms Valley', 'Five Venoms Valley', 65.9, 87.0],
      ['Sect seat', 'The Wolf Banner camps', 'Northern Wolf Clan', 47.6, 6.5]
    ]
  },
  librariesText: 'No library in the Jianghu holds everything. Each great city keeps the part of the martial world\'s knowledge it cares about, and guards it. The complete record, every rank, core, sect, manual and master, is the Central Archives: the Archives of this site.',
  // the rank ladder: martial artists and monsters alike. [rank, name, first level, last level, core, core colour, core price in gp, cultivation realm it matches (1-6), what it means]
  ranks: [
    [1, 'Third-rate', 1, 3, 'Mana Pearl', '#9aa0a6', 5, 1, 'Trained, but raw. Bandits, village champions, wolves that have tasted mana. One beast in four carries a mana pearl instead of a true core.'],
    [2, 'Second-rate', 4, 6, 'Murky Core', '#8a6a3c', 25, 1, 'A warrior who has learned to breathe mana in; a beast that has eaten enough of it to change. Sect guards, bandit captains, river serpents.'],
    [3, 'First-rate', 7, 10, 'Clear Core', '#4fae86', 100, 1, 'The backbone of every sect, and the beasts sect disciples are sent to hunt. A first-rate fighter is worth ten second-rate ones.'],
    [4, 'Peak', 11, 20, 'Spirit Core', '#3f86d1', 500, 2, 'A master whose name travels from province to province; a spirit beast that rules a mountain. Sect elders and the heads of the martial families stand here.'],
    [5, 'Transcendent', 21, 40, 'Crimson Core', '#c0392b', 2500, 3, 'Mana answers the will without a breath. Sect leaders, the Black Road\'s kings, the beasts of the deep wilds.'],
    [6, 'Profound', 41, 60, 'Golden Core', '#d4a62a', 10000, 4, 'A handful in each generation. Their sword intent cuts before the blade moves.'],
    [7, 'Life-and-Death', 61, 80, 'Violet Core', '#8e44ad', 50000, 5, 'Legends. A master of this rank is spoken of in the past tense even while alive.'],
    [8, 'Natural', 81, 100, 'Star Core', '#e8eef7', 250000, 6, 'One with the world. Nobody living in the Jianghu admits to having seen one.']
  ],
  rankText: 'Every fighter and every beast of the Jianghu is measured on one ladder of ranks, from Third-rate to Natural. A rank is set by level (a monster\'s level is its realm\'s band and its grade), so the ladder runs past the Jianghu: a Hell Realm beast is Transcendent at least. In the martial world, rank is face. A Second-rate fighter who insults a First-rate master is asking to be taught a lesson, and the sects expect a challenger to match a rank before they climb it.',
  // mana cores: how they are taken, what they are worth, and what they do
  cores: [
    ['What a core is', 'A beast that lives on mana grows a core where its heart and stomach meet: a stone of hardened mana, coloured by its rank. Beasts of the Second-rate and above always carry one; a Third-rate beast carries a mana pearl one time in four (roll a 4 on a d4). Humanoids keep their mana in their dantian and leave no core behind, and constructs run on a crafted heart, not a core. The undead carry tainted cores, black at the centre. The named spirit beasts of the continent (see Spirit Herbs and Beasts) carry cores with gifts of their own besides.'],
    ['Taking a core', 'Cutting a core out takes 10 minutes and a Wisdom (Survival) or Wisdom (Medicine) check against DC 8 + 2 × the beast\'s rank, within an hour of the kill (after that, the core dissolves back into the world). Fail by 5 or more and the core cracks and is lost. Meet the DC and the core is Clouded; beat it by 5 and it is Clear; beat it by 10 and it is Flawless.'],
    ['What a core is worth', 'A Clear core sells for its rank\'s price (Mana Pearl 5 gp, Murky 25, Clear 100, Spirit 500, Crimson 2,500, Golden 10,000, Violet 50,000, Star 250,000 gp). A Clouded core is worth half, a Flawless one double, a tainted one a quarter. Merchants pay half, as for any loot; the crystal markets of the River Ports and the sect towns pay full price; only the great markets of the Central Plains buy Violet and Star cores.'],
    ['Absorbing a core', 'A cultivator (Martial Cultivation) can absorb a core during a short rest: they regain 1d4 mana for each rank of the core (a mana pearl: 1 mana), up to their pool, and gain 1 impurity (2 for a tainted core). A core of a higher rank than their realm can hold is dangerous: make a Constitution saving throw, DC 10 + 3 for each rank above. On a failure the mana runs backwards (qi deviation): they lose all their mana, gain a level of exhaustion, and the core is wasted. Ranks a realm can hold: Tempered Body up to First-rate, Open Meridians Peak, Core Formation Transcendent, Flowing River Profound, Heaven\'s Gate Life-and-Death, Transcendence Natural.'],
    ['Impurity', 'Every absorbed core leaves a little of the beast behind. A cultivator can carry impurity up to twice their realm without harm. Past that, they have disadvantage on breakthrough saves and their technique save DC drops by 1 for every 2 points over. A long rest spent meditating purges 1 impurity (2 with a DC 12 Constitution save). A sect master, or the monks of Stone Bell Temple, can purge all of it in a day: 100 gp a point, or a task for the sect.'],
    ['Breakthroughs', 'Absorbing a Clear or Flawless core of the new realm\'s rank, safely, right before a breakthrough counts as crushing a mana crystal of that grade: the breakthrough save is made with advantage.'],
    ['Spellcasters and cores', 'A spellcaster can crush a Clear or Flawless core as a bonus action to regain one expended spell slot of a level no higher than the core\'s rank, once per long rest. The core is used up.'],
    ['Cored gear', 'A smith can set one Clear or Flawless core into a weapon or armour piece (a day\'s work and 10% of the core\'s price). A cored weapon deals +1 damage for each rank of the core, of the beast\'s own kind; a cored armour piece gives +1 AC for every 2 ranks. Taking a core back out cracks it.']
  ],
  // the factions beyond the sects of Martial Cultivation (cultivation.js: Plum Peak, Stone Bell, Soft Water, Southern Summit,
  // Ragged Banner, Lin Needle, Night River, Northern Wolf, Five Venoms, the Crimson Heaven Cult):
  // [name, side (orthodox | family | unorthodox | neutral), seat, what they teach, what they are]
  factions: [
    ['The Orthodox Alliance', 'orthodox', 'The Hall of Accord, in the river city of Hwaseong on the Central Plains', 'Nothing of its own: it binds the orthodox sects and the martial families', 'The pact of Plum Peak, Stone Bell, Soft Water, Southern Summit and the Ragged Banner Union with the great martial families, sworn after the last war with the Crimson Heaven Cult. It settles feuds between its members, keeps a roll of wanted criminals, and calls every sect to arms when the Cult rises. Its Alliance Leader is chosen every ten years, and the election is a war fought with banquets.'],
    ['House Hwarin', 'family', 'The red-roofed manor of Hwarin, in the river delta', 'The Burning Palm, passed from parent to child', 'The richest martial family, and the most fiery. Its patriarch wants the Alliance Leader\'s seat, and his children want anything but.'],
    ['House Baek', 'family', 'White Crane Manor, on the Alliance\'s road', 'The White Sword of the Baek', 'An old sword family fallen on hard times. Its last heir is a sickly girl who, rumour says, cannot hold a sword. The rumour is wrong.'],
    ['House Seol', 'family', 'Frostgate, the snow fortress of the northern pass', 'The Frost-Sealing Palm', 'Wardens of the northern pass, who have held it against beasts and the Cult for three hundred years. They answer the Alliance\'s call late, and always.'],
    ['The Black Road', 'unorthodox', 'No seat: its kings meet once a year on a barge with no name', 'Whatever works', 'The unorthodox world as a whole: the Lin Needle Clan, the Night River Union, the Northern Wolf Clan, Five Venoms Valley, the Green Forest\'s bandit kings and the Hall of Silent Knives. They keep their own laws and hate the Alliance\'s hypocrisy more than the Cult\'s madness, and they will fight beside either when the price is right.'],
    ['The Green Forest Fortresses', 'unorthodox', 'Eighteen bandit fortresses in the mountain forests of the Central Plains', 'The broadsword and the ambush', 'Eighteen bandit kings who tax every road through the mountains. They do not rob the poor, they say. They are mostly telling the truth.'],
    ['The Hall of Silent Knives', 'unorthodox', 'A teahouse in every city; the Hall itself, nowhere', 'The knife, the garrotte and the hidden step', 'The Jianghu\'s assassins. A name written on a lantern in one of its teahouses, with the right weight of silver beneath it, is a death sentence. The Hall has never failed a contract and never killed a child.'],
    ['The Keepers of the City Libraries', 'neutral', 'Hwaseong, Bell Mountain, Blackwater, Frostgate and Saltwell', 'Reading, and the arts of guarding what is read', 'Librarians sworn to no sect, who keep the city libraries of the Jianghu and test anyone who asks to read. Each library holds a part of the martial world\'s knowledge; no Keeper has seen it all.']
  ],
  // named masters: [name, title, faction, rank, role, looks, wants, secret]
  npcs: [
    ['Namsu Hyeon', 'the Sword of Ten Thousand Steps', 'Plum Peak Sect', 5, 'Sect leader', 'A thin old man in a patched blue robe, who walks as if the ground were a little too low for him', 'A worthy heir for the Falling Plum Sword, before his eyes fail', 'His eyes are already failing; he fights by sound, and fears the day someone notices'],
    ['Ryeo Ahn', 'the Smiling Blade', 'Plum Peak Sect', 3, 'Disciple', 'A young swordsman with a cheap sword and an expensive smile', 'To be seen; to win a duel against a Peak master before he is twenty', 'He is the sect leader\'s grandson by a Cult mother, and does not know it'],
    ['Abbot Wonhae', 'the Bell That Does Not Ring', 'Stone Bell Temple', 6, 'Abbot', 'A huge, soft-spoken monk whose hands are scarred from palm training', 'Peace between the Alliance and the Black Road, which everyone calls madness', 'He was once the Cult\'s greatest assassin, and the Crimson Sovereign\'s friend'],
    ['Elder Cheong', 'the Drunken Crane', 'Soft Water Sect', 4, 'Elder', 'A dishevelled hermit with a gourd of wine and perfect footwork', 'To be left alone with his wine and his poems', 'He keeps a page torn from the Drowned Library inside his gourd'],
    ['Old Mother Gu', 'Head of the Beggars', 'Ragged Banner Union', 5, 'Sect leader', 'A tiny, filthy old woman who smells of incense and eats with her fingers', 'Information, all of it, and the price for it', 'She has been selling the Alliance\'s secrets to the Black Road for twenty years, to keep the two at balance'],
    ['Madam Lin Yeonhwa', 'the White Needle', 'Lin Needle Clan', 5, 'Clan matron', 'A tall woman in white, never without her silver needle case', 'A cure for the Crimson Heaven Cult\'s blood curse, which is spreading in the south', 'The curse began with a tea her own clan sold'],
    ['Gang Cheol', 'the Blood Wolf', 'Northern Wolf Clan', 4, 'Clan chief\'s son', 'A roaring bear of a man with a blade as long as a door', 'His dying father\'s seat, and a grand duel to win it', 'He is deeply in debt to the Night River Union'],
    ['Physician Mok', 'the Gentle Poisoner', 'Five Venoms Valley', 4, 'Valley master', 'A pale, polite man who smells faintly of almonds', 'Rare herbs and spirit-beast cores for his elixirs', 'He tests his elixirs on prisoners the Orthodox Alliance hands him'],
    ['Hwarin Taejo', 'Patriarch of the Burning Palm', 'House Hwarin', 4, 'Family head', 'A broad man in red silk, with gold rings on every finger', 'The Alliance Leader\'s seat', 'He has made a secret deal with the Cult for a forbidden manual'],
    ['Baek Soyeon', 'the Last White Sword', 'House Baek', 3, 'Heir', 'A pale young woman in mourning white who coughs into her sleeve', 'To restore her house, and to find who poisoned her father', 'Her "illness" is a cover for training at night; she is close to Peak'],
    ['Seol Mugyeong', 'Warden of Frostgate', 'House Seol', 4, 'Family head', 'A grey-bearded warrior in white furs, breath like frost', 'Help holding the northern pass against what is coming through it', 'Beasts of Transcendent rank have begun coming down from the north, and he knows why'],
    ['Jo Daebang', 'King of the Seventh Fortress', 'The Green Forest Fortresses', 4, 'Bandit king', 'A one-eyed giant with a broadsword and a farmer\'s hands', 'A pardon for his men, who were farmers before the magistrates came', 'He is the Alliance Leader\'s younger brother'],
    ['Madam Ryu', 'Mistress of the Night River', 'Night River Union', 4, 'Union head', 'An elegant woman on a red barge, who never raises her voice', 'Control of the river trade, and the Northern Wolf Clan\'s debts', 'Her barge carries Cult cargo once a month'],
    ['No Name', 'the Lantern', 'The Hall of Silent Knives', 5, 'Master assassin', 'Nobody agrees: a teahouse girl, an old porter, a monk', 'To complete the one contract the Hall has never finished', 'The contract is on the Crimson Sovereign, and No Name is the Sovereign\'s child'],
    ['The Crimson Sovereign', 'Lord of the Crimson Heaven Cult', 'The Crimson Heaven Cult', 7, 'Cult leader', 'A young-looking man with white hair and red eyes, who smiles like a friend', 'The lost half of the Crimson Heaven Devouring Art', 'His "seclusion" is a seal his own heirs placed on him, and it is breaking'],
    ['Blood-Saint Hyang', 'the Left Hand of the Cult', 'The Crimson Heaven Cult', 5, 'Cult elder', 'A beautiful woman whose sleeves are always wet with red', 'To free the Sovereign, and to be first at his side when he wakes', 'She plans to take his power for herself at the moment of his waking'],
    ['Keeper Ilseon', 'the Gate Examiner', 'The Keepers of the City Libraries', 5, 'Keeper of the Records of the Hall of Accord', 'A quiet, middle-aged woman with ink-stained fingers and a sword she never draws', 'Worthy readers; she tests everyone who asks to enter', 'She knows the lost half of the Sovereign\'s art is split between the Drowned Library and the Sutra Tower, and that it is the only thing that can kill him']
  ],
  // hooks: [title, the hook]
  hooks: [
    ['The disciple tournament', 'Every five years the Orthodox Alliance holds a tournament for young disciples under the age of twenty-five. A sect that has lost its last champion asks the party to fight under its banner, or to find out who has been poisoning the favourites before their bouts.'],
    ['A manual for sale', 'A torn page of a sect\'s secret manual is being sold in the Drowned Library of Blackwater. Three factions want it, the sect wants it burned, and the seller wants to live.'],
    ['The spirit-beast hunt', 'A Peak-rank spirit beast has come down from the mountains and is eating a village\'s livestock. Its Spirit Core would make a cultivator\'s fortune. Two sects have sent disciples to hunt it, and they are hunting each other too.'],
    ['Face', 'A young master of a martial family has been humiliated in a teahouse by someone in the party, or so he says. His family wants an apology, a duel, or blood, in that order.'],
    ['The Green Forest toll', 'The party\'s road runs through the territory of a Green Forest Fortress. The bandit king will let them pass for a toll, a duel with his champion, or one small favour.'],
    ['Qi deviation', 'A respected elder has gone mad from qi deviation and is killing anyone who comes near his mountain hermitage. His sect wants him brought back alive and the matter kept quiet.'],
    ['The blood curse', 'Villagers in the south are falling ill with red veins and a hunger for raw meat. The Lin Needle Clan suspects a Crimson Heaven Cult curse and needs someone to trace it to its source.'],
    ['Escort to Hwaseong', 'A scholar must reach the Records of the Hall of Accord with a ledger that every faction would kill for. The Night River Union controls the river, the Green Forest controls the roads, and the Hall of Silent Knives has a lantern with the scholar\'s name on it.'],
    ['The bronze men', 'A young monk asks the party to help him train to pass the bronze men of Stone Bell Temple, or to help him break through them, if he has decided to leave the temple for good.'],
    ['The river toll war', 'The Night River Union has doubled its river tolls, and the Southern Summit Sect has sworn to break the blockade. A merchant guild needs its cargo through before the fighting starts.'],
    ['The library thief', 'Someone has stolen a sealed scroll from the Sutra Tower of Stone Bell Temple, the first theft in three hundred years. The Keepers need outsiders, unknown to any faction, to find the thief before word gets out.'],
    ['A core worth a war', 'A Crimson Core has been cut from a beast killed on the border of two sects\' lands. Both claim it. The beast\'s mate, a Transcendent tiger, is coming for it.'],
    ['The wedding', 'The Alliance Leader\'s daughter is to marry the heir of House Hwarin. Half the Jianghu is invited. At least three guests intend to kill someone at the banquet.'],
    ['The hopping dead', 'Corpses are rising from a mountain graveyard and hopping west towards the Ten Thousand Mountains. A Taoist exorcist needs help with talismans, and the dead seem to be answering a call.'],
    ['The Sovereign stirs', 'A red mist creeps down from the Ten Thousand Mountains, and the Cult\'s zealots walk openly in the market towns again. The Orthodox Alliance is calling its sects to council, and it needs proof of what is coming.']
  ],
  // the continent's monsters, added to the Bestiary as Human Realm monsters: Name|CR|Body plan|Description|Habitat
  monsters: `
Mist-Walker Tiger|8|beast|A white tiger that walks on mountain mist and hunts sect disciples who stray from the paths|Misty peaks around Plum Peak
Ginseng Spirit|1|plant|A thousand-year ginseng root that grew legs and learned to run; whoever eats it gains a year of mana|Deep mountain valleys
Blood-Feather Crane|5|bird|A red-crowned crane whose feathers cut like knives and whose cry stops the breath|Crane Lake and the marshes
Thunderhorn Ox|7|beast|An ox the size of a house whose horns crackle with lightning before a storm|The storm country of the north
Six-Eyed Weaver|4|insect|A spider the size of a dog that spins mana-thread strong enough to hold a sword|Abandoned shrines and caves
Red Marsh Fire Toad|3|beast|A toad that spits burning poison and is prized by Five Venoms Valley|The Red Marsh of the south
Frost-Fang Leopard|10|beast|A snow leopard with fangs of living ice that has learned to hunt cultivators for their mana|The northern pass beyond Frostgate
Bone Centipede|6|insect|A centipede as long as a barge, armoured in plates that look like human ribs|Caves under old battlefields
Mist Viper|9|reptile|A serpent that breathes a poison mist; a martial artist who breathes it cannot gather mana for a day|The Southern Jungles near Five Venoms Valley
Unascended River Serpent|16|dragon|A great serpent waiting a thousand years to become a dragon; it drowns anyone who interrupts its meditation|The deepest pool of the great river
Green Forest Bandit|1/2|humanoid|A bandit of the eighteen fortresses, more farmer than fighter|Mountain roads and forest passes
Black Road Enforcer|3|humanoid|A Black Road thug who collects debts with an iron club and a Second-rate technique|Market towns and gambling halls
Night River Pirate|2|humanoid|A river pirate of the Night River Union who fights with a trident and swims in armour|The River Ports and the great river
Silent Knife Assassin|8|humanoid|An assassin of the Hall of Silent Knives who kills without a sound and leaves a paper lantern behind|Teahouses, rooftops, wherever the target sleeps
Black Road Apothecary|5|humanoid|An outcast poisoner of the Black Road who sells curses by night and throws needles by day|The night markets of the River Ports
Crimson Cult Zealot|4|humanoid|A cultist of the Crimson Heaven who fights without fear of pain and laughs as he bleeds|Cult shrines and the western roads
Crimson Cult Blood-Saint|11|humanoid|An elder of the Crimson Heaven Cult whose technique feeds on the blood of everyone near her|The Ten Thousand Mountains and their outposts
Wandering Sword Exile|9|humanoid|A master cast out of an orthodox sect, who sells his sword to anyone and drinks to forget why he was cast out|Inns and crossroads across the Jianghu
Sect Disciple|1|humanoid|A young disciple of an orthodox sect, proud of a technique learned last month|Sect mountains and the Orthodox Alliance's roads
Qi-Deviated Madman|7|humanoid|A martial artist whose mana runs backwards; strong, fast, and beyond reason|Ruined hermitages and lonely peaks
Hopping Corpse|4|undead|A stiff corpse that hops after the breath of the living; a paper talisman on its brow stops it cold|Mountain graveyards on the road west
Cult Puppet Corpse|6|undead|A corpse strung with blood-threads and danced by a Cult puppeteer from out of sight|Cult battlefields and the Blood River
Bronze Training Man|5|construct|One of the eighteen bronze men of Stone Bell Temple, which test every monk who would leave by the back gate|The back gate of Stone Bell Temple
Pine Goblin|2|fey|A mischievous mountain spirit that challenges travellers to wrestling and pays out in gold leaves that turn to pine needles by morning|Pine forests on the sect mountains
Ghost Bride|6|undead|The spirit of a bride killed on her way to a sect wedding, who still waits on the road for her groom|Mountain roads by night
`
};
