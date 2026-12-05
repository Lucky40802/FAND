// Martial Cultivation: a path any melee class can walk (Barbarian, Fighter, Monk, Paladin, Ranger, Rogue). The warrior
// gathers mana in their body and spends it on techniques they design themselves from parts: a form, an aspect, and
// effects. Realms follow the class ladder (a realm for each half of stage I, then one per class change), and moving up a
// realm takes a breakthrough. The site reads this as CULTIVATION (the Classes page and the character sheet).
module.exports = {
  classes: ['Barbarian', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue'],
  intro: 'Some warriors never touch a spellbook, yet strike with fire, cross a hall in a heartbeat, or shrug off a giant\'s club. They have learned to gather mana in their own bodies and shape it into techniques. Any melee class can walk the path: it does not replace your class, it runs alongside it. Mana is drawn from the same well as the Mana Rune\'s power, so its scholars and sects are found wherever that Rune is honoured.',
  // [name, first level, last level, power die, effect slots (parts after the form and aspect), techniques known, breakthrough DC, what it feels like]
  realms: [
    ['Tempered Body', 1, 10, 'd6', 2, 2, 0, 'Mana is a warmth under the skin. Techniques are short and simple: a burning fist, a sudden step.'],
    ['Open Meridians', 11, 20, 'd8', 3, 3, 13, 'Mana runs through the whole body. Techniques reach further and hit harder.'],
    ['Core Formation', 21, 40, 'd10', 4, 4, 16, 'A core of mana forms behind the navel. The warrior can hold a technique in reserve and release it at will.'],
    ['Flowing River', 41, 60, 'd12', 5, 5, 19, 'Mana flows out of the body and back. Techniques bend around shields and carry across a battlefield.'],
    ['Heaven\'s Gate', 61, 80, '2d8', 6, 6, 22, 'The warrior\'s mana touches the realm around them. Weather turns, stone cracks, and lesser foes falter at a glance.'],
    ['Transcendence', 81, 100, '2d10', 7, 8, 25, 'Body and mana are one. A single technique can decide a war.']
  ],
  mana: 'Your mana pool is your level plus your Constitution modifier times your realm (Tempered Body is realm 1), at least 1. A short rest brings back half of it (rounded up), a long rest all of it. A mana crystal of your realm\'s grade or better (Crystal Shaping) brings back 1d4 + your realm when you crush it as a bonus action.',
  dc: 'Technique save DC = 8 + your proficiency bonus + your Constitution modifier. Technique attacks use the attack you would make anyway (Strength or Dexterity, with your weapon\'s bonuses).',
  breakthrough: 'Reaching a new realm\'s first level does not move you up by itself. After a long rest spent meditating, make a Constitution saving throw against the new realm\'s breakthrough DC. Help: going into closed-door seclusion first (a quiet cave or a sect\'s seclusion chamber) or crushing a mana crystal of the new realm\'s grade gives advantage; a master guiding you (a sect elder, a god of the Mana Rune) adds 1d6; a cultivation pill adds its bonus. Succeed and you move up a realm. Fail by less than 5 and you gain a level of exhaustion and may try again after your next long rest. Fail by 5 or more and your qi deviates.',
  // qi deviation: a breakthrough failed by 5 or more
  deviation: 'Qi deviation: your mana turns against you. Until it settles your mana pool is halved and you have disadvantage on Constitution saving throws. It settles after one long rest, or two if you failed by 10 or more. A master can settle it at once with a day of guidance, or a Calming Pill does.',
  // cultivation pills, refined from an organ or an essence: [name, what it does]; the bonus grows with the material's realm
  // talisman supplies (2026-12-05): [name, grade, highest spell level it inscribes (0: paper, needed by every talisman), text]
  talSupplies: [
    ['Talisman Paper', 2, 0, 'Yellow paper pressed from mulberry bark and soaked in spirit water. One sheet carries one talisman; every talisman needs a sheet.'],
    ['Cinnabar Ink', 3, 3, 'Ground cinnabar in pine-soot ink. Enough for one talisman of 1st to 3rd level.'],
    ['Spirit Cinnabar Ink', 6, 6, 'Cinnabar ground with a 100-year herb and set under the moon. Enough for one talisman of up to 6th level.'],
    ['Dragon-Blood Cinnabar Ink', 9, 9, 'Cinnabar mixed with the blood of a dragon-kin beast. Enough for one talisman of any level.'],
  ],
  pills: [['Breakthrough Pill', 'Adds its bonus to a breakthrough save (one pill an attempt).'], ['Calming Pill', 'Settles qi deviation at once.'], ['Restoring Pill', 'Brings back mana equal to its bonus times your realm.'], ['Marrow Cleansing Pill', 'Purges impurity equal to half its bonus (rounded up).'], ['Vitality Pill', 'Restores hit points equal to five times its bonus.']],
  // the martial ranks of the Murim world, one for each realm
  ranks: ['Third-rate', 'Second-rate', 'First-rate', 'Peak Master', 'Transcendent', 'Divine'],
  // epithet parts for a name the world gives a cultivator
  epithet: { a: ['Thunder', 'Crimson', 'Iron', 'Jade', 'White', 'Black', 'Wandering', 'Silent', 'Nine', 'Heavenly', 'Ghost', 'Frost', 'Golden', 'Mad', 'Hidden', 'Blood'], b: ['Palm', 'Sword', 'Blade', 'Fist', 'Spear', 'Crane', 'Tiger', 'Dragon', 'Lotus', 'Wind', 'Needle', 'Shadow', 'Saint', 'Demon', 'Monk', 'Willow'], c: ['of the Western Pass', 'of Plum Peak', 'of the Nine Rivers', 'of the Southern Sea', 'Who Walks on Water', 'of the Broken Bridge', 'of the Last Inn', 'of the Red Valley', '', '', ''] },
  // body tempering, the outer half of the path: [first level, name, what it gives]
  body: [[5, 'Bronze Body', 'Your skin dulls blades: you have advantage on saves against being knocked prone or pushed.'], [21, 'Iron Body', 'Outer focus: +1 AC.'], [41, 'Jade Body', 'You are immune to poison and disease that isn\'t magical, and you heal 1 extra hit point per Hit Die on a short rest.'], [61, 'Diamond Body', 'Outer focus: +2 AC (balanced: +1).'], [81, 'Vajra Body', 'Once per long rest, when you would drop to 0 hit points, you drop to half your hit point maximum instead.']],
  // where the cultivator puts their effort: inner energy (mana), outer body (armour), or both
  focus: [['balanced', 'Balanced', 'Mana pool +10%; at Diamond Body, +1 AC.'], ['inner', 'Inner energy', 'Mana pool +25%; from Jade Body your techniques cost 1 mana less (minimum 1).'], ['outer', 'Outer body', 'Iron Body gives +1 AC, Diamond Body +2 AC; your mana pool is as written.']],
  // forms: [key, name, mana, what it does]
  forms: [
    ['strike', 'Strike', 1, 'The technique rides on one melee weapon attack you make (as part of your Attack action). It takes effect if the attack hits.'],
    ['lunge', 'Lunge', 2, 'As part of an attack, you dash up to 20 feet in a straight line without provoking opportunity attacks, then strike. Takes effect if the attack hits.'],
    ['sweep', 'Sweep', 3, 'As an action, mana bursts from your weapon in a 10-foot arc in front of you. Each creature there makes a Dexterity saving throw; on a failure the technique takes full effect, on a success half its damage and no other effect.'],
    ['palm', 'Palm', 2, 'As an action, you push mana out in a 30-foot blast at one creature. Make a ranged attack with Strength or Dexterity; on a hit the technique takes effect.'],
    ['guard', 'Guard', 1, 'As a reaction when you are hit or targeted, the technique wraps you. It takes effect on you or on the attacker.'],
    ['breath', 'Breath', 2, 'As a bonus action, you draw mana in. The technique\'s effects last on you for 1 minute (concentration is not needed, but you can have only one Breath at a time).'],
    ['step', 'Light Step', 2, 'Qinggong: move up to your speed across walls, water or treetops (you don\'t fall or sink this turn), then make one melee weapon attack at the end of it. The technique takes effect if it hits.'],
    ['needle', 'Hidden Needle', 1, 'A flick of hidden weapons at one creature within 60 feet: a ranged attack with Dexterity (proficient), 1d4 piercing. The technique takes effect if it hits.']
  ],
  // aspects: [key, name, mana, damage type, rider, the Rune it is drawn from]
  aspects: [
    ['iron', 'Iron', 0, 'the weapon\'s own', 'Your body hardens: the technique\'s damage counts as magical.', 'Metal'],
    ['flame', 'Flame', 1, 'fire', 'The target burns: 1d4 fire damage at the start of its next turn.', 'Fire'],
    ['thunder', 'Thunder', 1, 'lightning', 'The target can\'t take reactions until the start of its next turn.', 'Lightning'],
    ['frost', 'Frost', 1, 'cold', 'The target\'s speed drops by 10 feet until the end of its next turn.', 'Ice'],
    ['wind', 'Wind', 1, 'slashing', 'You may move 10 feet after the technique, without provoking opportunity attacks.', 'Air'],
    ['void', 'Void', 1, 'force', 'The damage ignores resistance.', 'Mana'],
    ['blood', 'Blood', 1, 'necrotic', 'You regain hit points equal to half the technique\'s extra damage.', 'Corruption'],
    ['radiance', 'Radiance', 1, 'radiant', 'The target sheds dim light and can\'t become invisible until the end of its next turn.', 'Halo']
  ],
  // effects: [key, name, mana, what it does, how often it can be taken in one technique]
  effects: [
    ['power', 'Power', 1, 'One power die of extra damage of the aspect\'s type: your realm\'s die, rolled once for each realm you have reached (Core Formation, realm 3: 3d10).', 9],
    ['pierce', 'Piercing', 2, 'The damage ignores Armor Class reduction up to your realm number.', 1],
    ['push', 'Push', 1, 'The target is pushed 10 feet away from you (a Large or smaller creature).', 2],
    ['prone', 'Topple', 2, 'The target makes a Strength saving throw or falls prone.', 1],
    ['disarm', 'Disarm', 2, 'The target makes a Strength saving throw or drops one item it is holding.', 1],
    ['bleed', 'Bleed', 2, 'The target bleeds for 1 power die of damage at the start of each of its turns until it or an ally uses an action to staunch it (or it is healed).', 1],
    ['stun', 'Stun', 4, 'The target makes a Constitution saving throw or is stunned until the end of your next turn.', 1],
    ['barrier', 'Barrier', 2, 'You gain temporary hit points equal to two power dice.', 2],
    ['counter', 'Counter', 2, 'Guard only: after the attack, you make one melee weapon attack against the attacker.', 1],
    ['swift', 'Swift', 1, 'Your speed rises by 10 feet until the end of your turn (stackable for Breath: +10 feet while it lasts).', 2],
    ['reach', 'Reach', 1, 'Sweep and Palm: the area or range grows by 10 feet.', 3],
    ['echo', 'Echo', 3, 'The technique strikes again at the start of your next turn against the same target (no extra mana).', 1],
    ['seal', 'Seal Point', 2, 'A strike to a pressure point: the target makes a Constitution saving throw or can\'t take reactions and has its speed halved until the end of its next turn.', 1],
    ['mute', 'Silence Point', 2, 'A strike to the throat\'s points: the target makes a Constitution saving throw or can\'t speak or cast spells with spoken words until the end of its next turn.', 1],
    ['aura', 'Sword Aura', 1, 'Strike, Lunge or Sweep: your weapon\'s qi reaches 10 feet further for this technique.', 2]
  ],
  // features of the path: [level, name, what it does]
  features: [
    [1, 'Inner Breath', 'You start walking the path. You gain a mana pool and learn two techniques of your own design (Tempered Body: up to 2 effects each). You can sense mana being gathered within 30 feet.'],
    [3, 'Meridian Strike', 'Once on each of your turns when you hit with a melee weapon attack, you can spend 1 mana to add one power die of damage.'],
    [6, 'Still Water', 'When you roll initiative with no mana left, you regain 1 mana.'],
    [11, 'Open Meridians (breakthrough)', 'Your realm can rise to Open Meridians: power die d8, 3 effects per technique, 3 techniques known.'],
    [15, 'Flowing Steps', 'You can spend 1 mana to take the Dash or Disengage action as a bonus action.'],
    [21, 'Core Formation (breakthrough)', 'Your realm can rise to Core Formation: power die d10, 4 effects, 4 techniques. You can hold one technique in your core: spend its mana now, release it later this hour as part of any attack.'],
    [31, 'Technique Fusion', 'Once per short rest, you can use two of your techniques together as one action (or one attack), paying for both.'],
    [41, 'Flowing River (breakthrough)', 'Your realm can rise to Flowing River: power die d12, 5 effects, 5 techniques. Your techniques can bend around cover (half and three-quarters cover don\'t apply).'],
    [51, 'Sword Intent', 'As a bonus action, spend 3 mana: for 1 minute, creatures of your choice within 30 feet have disadvantage on saving throws against your techniques.'],
    [61, 'Heaven\'s Gate (breakthrough)', 'Your realm can rise to Heaven\'s Gate: power die 2d8, 6 effects, 6 techniques. When you finish a long rest, choose one technique: it costs 1 less mana (minimum 1) until your next long rest.'],
    [71, 'Unbroken Body', 'When you drop to 0 hit points, you can spend 5 mana to drop to 1 hit point instead (once per long rest).'],
    [81, 'Transcendence (breakthrough)', 'Your realm can rise to Transcendence: power die 2d10, 7 effects, 8 techniques.'],
    [91, 'Mana Sea', 'Your mana pool grows by your level.'],
    [100, 'The Peak', 'Once per long rest, you can use one technique for no mana, with every effect at its strongest (the power dice deal maximum damage).']
  ],
  // the Central Archives is the site's archive of Martial Cultivation (a page of FAND, not a place in the world)
  archives: {
    name: 'The Central Archives',
    text: 'FAND\'s archive of Martial Cultivation: the realms and ranks, the manuals of every sect, the sects themselves, body tempering, breakthroughs and pills, alongside the rest of the compendium\'s books.'
  },
  // what the Murim continent offers a cultivator: [name, what it does]
  world: [
    ['Secret manuals', 'Written arts kept by sects, found in ruins and in the hands of fallen masters. A cultivator learns one in 7 days of downtime for each realm it needs.'],
    ['Seclusion', 'Closed-door seclusion in a quiet cave or a sect\'s chamber: a breakthrough attempted after it is made with advantage.'],
    ['A master\'s guidance', 'A sect elder can guide a breakthrough (add 1d6 to the save), name a technique\'s flaw, or settle qi deviation in a day. Their help is earned: a task for the sect, or a lost manual brought back.'],
    ['Crystal markets', 'Mana crystals of every grade change hands in the market towns between the sects.'],
    ['Forbidden arts', 'Arts the orthodox sects sealed away. The demonic cult teaches them gladly.']
  ],
  // the sects of the Murim world: [name, side, seat, signature art, entry trial, rival, what they are]
  sects: [
    ['Plum Peak Sect', 'Orthodox', 'Plum Peak', 'Falling Plum Sword', 'Climb the thousand steps in one breath and cut a falling petal in two.', 'Southern Summit Sect', 'Swordsmen of the plum blossom: graceful, proud and quick to take offence.'],
    ['Stone Bell Temple', 'Orthodox', 'Bell Mountain', 'Stone Bell Fist', 'Carry water up the mountain for a hundred days without complaint.', 'The Crimson Heaven Cult', 'Monks of the body and the breath, slow to anger and impossible to move.'],
    ['Soft Water Sect', 'Orthodox', 'Mount Qinglan', 'Soft Water Sword', 'Hold a bowl of water through a sparring bout without spilling it.', 'Northern Wolf Clan', 'Followers of the soft way: they turn an enemy\'s strength against them.'],
    ['Southern Summit Sect', 'Orthodox', 'The Southern Summit', 'Heaven-Piercing Sword', 'Defeat a senior disciple in front of the whole sect.', 'Plum Peak Sect', 'Rigid, rich and proud: the old rivals of Plum Peak.'],
    ['Ragged Banner Union', 'Orthodox', 'Every city\'s gutter', 'Gutter Dragon Staff', 'Live a season as a beggar and carry one secret to the elders.', 'Night River Union', 'Ragged, everywhere, and the best-informed people in the world.'],
    ['Lin Needle Clan', 'Unorthodox', 'The Misty Basin', 'Hundred Needle Rain', 'Survive a cup of the clan\'s tea.', 'Five Venoms Valley', 'Masters of hidden weapons and poisons, trusted by no one and needed by everyone.'],
    ['Night River Union', 'Unorthodox', 'The river ports', 'Night River Steps', 'Steal a token from a guarded house and return it before dawn.', 'Ragged Banner Union', 'Thieves, smugglers and assassins with a code of their own.'],
    ['Northern Wolf Clan', 'Unorthodox', 'The Northern Steppe', 'Blood Wolf Blade', 'Hunt a wolf barehanded in winter.', 'Soft Water Sect', 'Horse warriors of the steppe who live by the blade.'],
    ['Five Venoms Valley', 'Unorthodox', 'The Southern Jungles', 'Centipede Palm', 'Let the sect\'s five beasts bite you and live.', 'Lin Needle Clan', 'Breeders of venomous beasts and their poisons.'],
    ['The Crimson Heaven Cult', 'Demonic', 'The Ten Thousand Mountains', 'Crimson Heaven Devouring Art', 'Kill a rival disciple in the arena of the cult.', 'Stone Bell Temple', 'Worshippers of strength above all, ruled by the Crimson Sovereign. The orthodox sects fear them; they fear nothing.']
  ],
  // manuals: [name, rank, sect, realm needed, form, aspect, effects, a lasting gift while it is known]
  manuals: [
    ['Basic Breathing Method', 'Third-rate', '', 1, 'breath', 'iron', ['barrier'], 'Your mana pool grows by 2.'],
    ['Five Tigers Fist', 'Third-rate', '', 1, 'strike', 'iron', ['power', 'push'], '+1 to unarmed strike damage.'],
    ['Willow Sword', 'Third-rate', '', 1, 'strike', 'wind', ['power', 'swift'], 'You can\'t be disarmed while you hold your sword.'],
    ['Light Body Art', 'Second-rate', '', 2, 'step', 'wind', ['swift', 'power'], 'Your speed rises by 5 feet.'],
    ['Stone Bell Fist', 'Second-rate', 'Stone Bell Temple', 2, 'strike', 'radiance', ['power', 'power', 'prone'], 'Advantage on saves against being frightened.'],
    ['Gutter Dragon Staff', 'Second-rate', 'Ragged Banner Union', 2, 'sweep', 'iron', ['power', 'prone', 'disarm'], 'You know where to find any beggar in a city: they bring you rumours.'],
    ['Hundred Needle Rain', 'First-rate', 'Lin Needle Clan', 3, 'needle', 'void', ['power', 'power', 'bleed', 'seal'], 'You are proficient with hidden weapons and can conceal one about you even when searched.'],
    ['Falling Plum Sword', 'First-rate', 'Plum Peak Sect', 3, 'sweep', 'wind', ['power', 'power', 'power', 'aura'], 'Once per short rest, after a creature misses you, you can move 10 feet without provoking.'],
    ['Soft Water Sword', 'First-rate', 'Soft Water Sect', 3, 'guard', 'frost', ['counter', 'power', 'power', 'swift'], 'When you use a Guard technique, you add your Constitution modifier to your AC against that attack.'],
    ['Centipede Palm', 'First-rate', 'Five Venoms Valley', 3, 'palm', 'blood', ['power', 'power', 'bleed', 'mute'], 'You are immune to poison damage that isn\'t magical.'],
    ['Night River Steps', 'Peak', 'Night River Union', 4, 'step', 'void', ['power', 'power', 'power', 'swift', 'seal'], 'You can take the Hide action as a bonus action.'],
    ['Heaven-Piercing Sword', 'Peak', 'Southern Summit Sect', 4, 'lunge', 'thunder', ['power', 'power', 'power', 'pierce', 'aura'], 'Your weapon attacks score a critical hit on a 19 or 20.'],
    ['Blood Wolf Blade', 'Peak', 'Northern Wolf Clan', 4, 'strike', 'blood', ['power', 'power', 'power', 'bleed', 'swift'], 'While mounted you and your mount have +10 feet of speed.'],
    ['Diamond Body Scripture', 'Peak', 'Stone Bell Temple', 4, 'breath', 'iron', ['barrier', 'barrier', 'power', 'power', 'swift'], 'Your body tempering counts one stage higher.'],
    ['Nine Heavens Thunder Palm', 'Transcendent', '', 5, 'palm', 'thunder', ['power', 'power', 'power', 'power', 'stun', 'reach'], 'You can\'t be surprised while conscious.'],
    ['Sword of the Falling Moon', 'Transcendent', '', 5, 'sweep', 'radiance', ['power', 'power', 'power', 'power', 'aura', 'aura'], 'Once per long rest you can make a Sweep technique cost no mana.'],
    ['Crimson Heaven Devouring Art', 'Divine', 'The Crimson Heaven Cult', 6, 'palm', 'void', ['power', 'power', 'power', 'power', 'power', 'stun', 'echo'], 'Creatures that see you use it make a Wisdom save against your technique DC or are frightened of you for 1 minute. Orthodox sects treat you as their enemy.'],
    ['Formless Sword of the First Master', 'Divine', '', 6, 'lunge', 'void', ['power', 'power', 'power', 'power', 'power', 'pierce', 'aura'], 'Your techniques ignore resistance to their damage.']
  ],
  // ── added 2026-12-01 (campaign owner's request): lineages and inheritances, sect life, spirit herbs and beasts, duels and
  // face, sworn siblings and dual cultivation, heavenly tribulations, the regions and rumours of the Murim continent ──
  // lineages: a cultivator's blood or a bond with something older. One each; the DM grants it (at the start, or from an
  // inheritance). {k, n, how it is gained, what it does, and what the sheet counts: mana, brk (breakthrough saves),
  // trib (tribulation saves), aspect (techniques of that aspect cost 1 less), ac}
  lineages: [
    { k: 'storm', n: 'Storm-Born Blood', how: 'Born in a thunderstorm on a mountain peak.', text: 'Thunder techniques cost 1 mana less (minimum 1), and you have +2 on saves against a heavenly tribulation.', aspect: 'thunder', trib: 2 },
    { k: 'ember', n: 'Ember Phoenix Line', how: 'A family whose founder ate a phoenix egg.', text: 'Flame techniques cost 1 mana less (minimum 1). Once per long rest, when you drop to 0 hit points, you regain hit points equal to your level.', aspect: 'flame' },
    { k: 'frost', n: 'Winter Pine Line', how: 'Kin of the northern hermits who meditate in the snow.', text: 'Frost techniques cost 1 mana less (minimum 1), and you have resistance to cold damage.', aspect: 'frost' },
    { k: 'vessel', n: 'Ninefold Vessel', how: 'A body whose meridians were open at birth: rare, and hunted by those who would steal it.', text: 'Once your meridians open (Open Meridians and up), your mana pool grows by your realm times 2.', mana: 2 },
    { k: 'stone', n: 'Mountain Root Body', how: 'Raised on the herbs and stone-milk of a hidden valley.', text: '+1 AC, and you have advantage on saves against being knocked prone.', ac: 1 },
    { k: 'clear', n: 'Clear Heart', how: 'A mind with no knots in it: monks look for such children.', text: '+2 on breakthrough saves, and qi deviation settles one long rest sooner.', brk: 2 },
    { k: 'ghost', n: 'Ghost-Touched', how: 'You died as a child and came back.', text: 'Void and Blood techniques cost 1 mana less (minimum 1), but animals are uneasy near you.', aspect: 'void', aspect2: 'blood' },
    { k: 'heir', n: 'Heir of a Fallen Master', how: 'You carry the residual will of a master who died long ago (from an inheritance).', text: '+1 on breakthrough saves and +1 on tribulation saves; once per realm the will speaks, and the DM gives you one true answer about the martial world.', brk: 1, trib: 1 }
  ],
  // inheritances: what a fallen master left behind, for the DM to roll. [where it lies, the trial that guards it]
  inheritance: {
    places: ['a sealed cave behind a waterfall', 'the bottom of a dried lake', 'a tomb under a ruined pavilion', 'the inside of an ancient tree', 'a cliff face that only opens under a full moon', 'a frozen hall on a glacier', 'an abandoned sect\'s library, burnt but for one shelf', 'a sunken boat in a river delta'],
    trials: ['A puppet guardian that fights with the master\'s own art (a duel at your realm).', 'A test of heart: the master\'s illusions offer you what you want most; a Wisdom save, DC of your next breakthrough.', 'Nine steps of rising pressure: a Constitution save at each, DC 10 rising by 1.', 'A riddle written in the master\'s blood on the wall.', 'The master\'s last enemy, sealed with the treasure, wakes.', 'A trial of patience: sit before the sealed door for seven days.'],
    masters: ['the Sword Hermit of the Eastern Sea', 'a nameless monk who fought the Crimson Sovereign', 'the founder of a sect that no longer exists', 'a demonic master who regretted everything', 'a poison saint of the southern jungles', 'a woman who walked alone to Transcendence']
  },
  // sect life: ranks earned with contribution points (sect quests, duels won for the sect, gifts), and what each rank opens
  sectRanks: [
    ['Outer disciple', 0, 'Third-rate manuals of the sect\'s library; a bed and a bowl of rice.'],
    ['Inner disciple', 100, 'Second-rate manuals; the sect\'s pill hall.'],
    ['Core disciple', 300, 'First-rate manuals; a seclusion chamber (advantage on a breakthrough).'],
    ['True disciple', 700, 'An elder takes you as their own: a master\'s guidance once per realm. Peak manuals.'],
    ['Elder', 1500, 'A seat on the sect\'s council and disciples of your own. Transcendent manuals.'],
    ['Grand Elder', 3000, 'The sect\'s hidden manuals and the sect leader\'s ear.']
  ],
  // the sect's pavilion: what contribution buys. [what, cost, kind: manual (by rank) or pill or crystal or chamber]
  pavilion: [
    ['A Third-rate manual', 30, 'manual', 'Third-rate'], ['A Second-rate manual', 90, 'manual', 'Second-rate'], ['A First-rate manual', 220, 'manual', 'First-rate'],
    ['A Peak manual', 500, 'manual', 'Peak'], ['A Transcendent manual', 1000, 'manual', 'Transcendent'],
    ['A Breakthrough Pill', 60, 'pill', 'Breakthrough Pill'], ['A Calming Pill', 25, 'pill', 'Calming Pill'], ['A Restoring Pill', 40, 'pill', 'Restoring Pill'],
    ['A week in a seclusion chamber', 50, 'chamber', '']
  ],
  // sect quests for the DM: [title, what it asks, contribution (× realm), the catch]
  quests: [
    ['Escort the herb caravan', 'Guard the sect\'s cart of spirit herbs from the valley farms to the pill hall.', 12, 'A rival sect has paid bandits to take one particular box.'],
    ['Hunt the beast of the pass', 'A spirit beast is killing travellers on the mountain road.', 18, 'It is protecting a nest, and its young are worth a fortune.'],
    ['Recover the stolen manual', 'A disciple fled with a manual from the library.', 20, 'The disciple fled because an elder was selling manuals to the cult.'],
    ['Answer a challenge', 'A rival sect\'s disciple stands at the gate and challenges anyone.', 10, 'Lose and the sect loses face; win too cruelly and it starts a feud.'],
    ['Guard the seclusion caves', 'An elder is at the critical moment of a breakthrough. Nothing may disturb them for three days.', 14, 'Someone wants them to fail.'],
    ['Gather thousand-year herbs', 'A Frostvein Lotus is about to bloom on a cliff in the north.', 16, 'Three other sects have heard the same rumour.'],
    ['Collect a debt', 'A merchant house owes the sect a hundred crystals.', 8, 'The merchant is under the protection of the Night River Union.'],
    ['Investigate a village of the dead', 'A whole village was drained of blood in one night.', 22, 'The signs point to a forbidden art, and to someone inside the sect.'],
    ['Teach the outer disciples', 'Run the new disciples through their forms for a month.', 6, 'One of them is a spy, and one is a genius.'],
    ['Carry a letter to a rival', 'Deliver the sect leader\'s sealed letter to a rival sect\'s leader, in person.', 12, 'The letter proposes an alliance that half the sect would never accept.']
  ],
  // spirit herbs: [name, where it grows, what it is used for]; age grades set a refined pill's bonus
  herbAges: [['10-year', 2], ['100-year', 3], ['1,000-year', 5], ['10,000-year', 7]],
  herbs: [
    ['Frostvein Lotus', 'northern cliffs, under snow', 'Breakthrough Pills; frost arts.'],
    ['Crimson Sun Ginseng', 'deep forest, under old oaks', 'Restoring Pills; it can bring a dying cultivator back from 0 hit points (a 1,000-year root).'],
    ['Nine-Leaf Moon Grass', 'river islands, blooming only at the full moon', 'Calming Pills.'],
    ['Dragon Whisker Vine', 'volcanic springs', 'Breakthrough Pills; flame arts.'],
    ['Silent Bell Orchid', 'temple gardens and hidden valleys', 'Calming Pills; it clears the mind before a duel.'],
    ['Thunderstruck Pine Resin', 'lone pines struck by lightning', 'Breakthrough Pills; it eases a tribulation (+1 on its saves when taken before).'],
    ['Black Marrow Fungus', 'caves of the southern jungles', 'Restoring Pills; poisonous unless refined.'],
    ['White Jade Bamboo Heart', 'bamboo seas of the east', 'Body tempering: a 1,000-year heart counts as a Breakthrough Pill for body and mind.'],
    // more spirit herbs (2026-12-01): every one comes in four ages as a material of the vault (10-, 100-, 1,000- and 10,000-year)
    ['Seven-Star Moss', 'north faces of old stone stelae', 'Calming Pills; chewed raw, it steadies a shaking hand.'],
    ['Cinnabar Pearl Fruit', 'red cliffs above hot springs', 'Restoring Pills; talisman ink is ground from its seeds.'],
    ['Phoenix Tail Fern', 'burnt forests a year after the fire', 'Breakthrough Pills; flame arts.'],
    ['Cloud-Drinking Orchid', 'the highest ledges of sect mountains', 'Breakthrough Pills; qinggong arts (its scent makes the body light).'],
    ['Iron Bone Root', 'under battlefields, where blood soaked the ground', 'Body tempering: Bronze and Iron Body.'],
    ['Dew of the Morning Lotus', 'temple ponds at dawn', 'Calming Pills; it washes impurity out of the meridians.'],
    ['Black Tortoise Lichen', 'the shells of old river turtles', 'Restoring Pills; it slows bleeding.'],
    ['Purple Thunder Mushroom', 'lightning-struck stumps', 'Breakthrough Pills; thunder arts.'],
    ['Snow Silkworm Cocoon', 'ice caves of the north', 'Calming Pills; frost arts.'],
    ['Golden Bell Flower', 'around temple bells, rung for a hundred years', 'Calming Pills; it keeps the heart still in a duel.'],
    ['Wolfsbane of the Steppe', 'grass seas of the north', 'Poison for the hunt; refined, a Calming Pill.'],
    ['Ghost Lantern Gourd', 'graveyards on moonless nights', 'Restoring Pills; void arts. Talisman masters prize its ash.'],
    ['Heaven-Spring Water Reed', 'springs that never freeze', 'Restoring Pills; it soothes a deviated meridian.'],
    ['Mountain-Splitting Ginseng', 'cracks in granite cliffs', 'Breakthrough Pills; iron arts.'],
    ['Crimson Moon Cactus', 'the Western Waste', 'Restoring Pills; blood arts.'],
    ['Thousand-Eye Peony', 'gardens of rich sect elders', 'Calming Pills; a bribe that no elder refuses.'],
    ['Willow Spirit Bark', 'riverbanks where a willow wept for a century', 'Breakthrough Pills; wind arts.'],
    ['Nine-Turn Vine', 'jungle canopies of the south', 'Breakthrough Pills; it winds through the meridians and opens them.'],
    ['Dragon Saliva Grass', 'pools where serpents bathe', 'Restoring Pills; it heals burns.'],
    ['Star-Iron Fungus', 'meteor craters', 'Body tempering: Jade and Diamond Body.'],
    ['Hollow Heart Bamboo', 'singing bamboo groves', 'Calming Pills; flutes cut from it carry qi.'],
    ['Blood Coral Branch', 'reefs off the Pirate Isles', 'Restoring Pills; blood arts.'],
    ['Pale Sun Chrysanthemum', 'mountain shrines in autumn', 'Breakthrough Pills; radiance arts.'],
    ['Silent Night Jasmine', 'courtyards of assassins\' houses', 'Calming Pills; a sleeping draught.'],
    ['Earth Dragon Tuber', 'deep loam of the Central Plains', 'Restoring Pills; farmers sell it for a fortune.'],
    ['Veiled Mist Lily', 'the Misty Basin', 'Calming Pills; illusion talismans.'],
    ['Seasalt Pearl Kelp', 'the Dragon Strait', 'Restoring Pills; it keeps a body warm in cold water.'],
    ['Burning Heart Pepper', 'volcanic slopes', 'Breakthrough Pills; it forces a stuck meridian open (painfully).'],
    ['Old Monk\'s Beard', 'pines on Bell Mountain', 'Calming Pills; it settles qi deviation in a night.'],
    ['Five-Colour Spirit Grass', 'where five sects\' borders meet', 'Breakthrough Pills; any art.'],
    ['Abyssal Ink Lotus', 'black pools of the Ten Thousand Mountains', 'Talisman ink of the highest grade; forbidden arts.'],
    ['Heavenly Peach Blossom', 'one orchard, guarded by a sect that will not say which', 'Breakthrough Pills; the rarest herb of the continent.']
  ],
  // spirit beasts: [name, realm (1-6), where, what it does in a fight, its core]
  beasts: [
    ['Iron-Hide Boar', 1, 'hill forests', 'Charges in a straight line; its hide turns ordinary blades.', 'A boar core: restores mana equal to 2 × your realm when absorbed.'],
    ['Mist Fox', 1, 'bamboo groves', 'Casts illusions of itself and leads travellers in circles.', 'A fox core: advantage on one Insight or Deception check.'],
    ['Thunder Hawk', 2, 'mountain peaks', 'Dives with lightning on its talons.', 'A hawk core: counts as a mana crystal for a breakthrough to Open Meridians.'],
    ['Jade-Scale Python', 2, 'river marshes', 'Crushes and swallows; its gaze slows prey.', 'A python core: a Restoring Pill with a bonus of 3.'],
    ['Blood-Moon Wolf', 3, 'the northern steppe, in packs', 'Hunts in packs and howls fear into horses.', 'A wolf core: counts as a mana crystal for a breakthrough to Core Formation.'],
    ['Stone Tortoise', 3, 'river deltas', 'Barely moves; its shell holds an old manual carved by someone who sheltered on it.', 'A tortoise core: +2 AC for one fight when absorbed.'],
    ['Flame-Crest Peacock', 4, 'the southern jungles', 'Its tail opens into a fan of fire.', 'A peacock core: a Breakthrough Pill with a bonus of 5.'],
    ['Silver Ape King', 4, 'cliff monasteries it has taken over', 'Fights with a disciple\'s stolen art, copied by watching.', 'An ape core: you learn one of the art\'s effects for a technique of your own.'],
    ['Frost Qilin', 5, 'glaciers', 'Its breath freezes rivers; it judges the worthy.', 'A qilin core: counts as a mana crystal for a breakthrough to Heaven\'s Gate.'],
    ['Abyss Serpent Dragon', 6, 'the deep sea off the eastern coast', 'A storm made flesh. Sects send armies, not disciples.', 'A dragon core: survive one tribulation wave without damage.']
  ],
  // the Bestiary's beasts of the Murim continent (2026-12-01), added beside the Jianghu's own (data/jianghu.js) in the same
  // form: name|CR|body plan|what it is|where. The build makes their stat blocks, ranks, cores and harvest parts.
  bestiary: `
Iron-Hide Boar|2|beast|A boar whose hide turns ordinary blades; it charges in a straight line and never stops|Hill forests of the Central Plains
Mist Fox|1|beast|A fox that casts illusions of itself and leads travellers in circles until they drop|Bamboo groves
Thunder Hawk|5|bird|A hawk that dives with lightning on its talons|Mountain peaks of the north
Jade-Scale Python|5|reptile|A python whose gaze slows its prey before the coils close|River marshes
Blood-Moon Wolf|9|beast|A wolf that hunts in packs under the red moon and howls fear into horses|The Northern Steppe
Stone Tortoise|9|beast|A tortoise as big as a hut; an old manual is carved into its shell by someone who sheltered on it|River deltas
Flame-Crest Peacock|14|bird|A peacock whose tail opens into a fan of fire|The Southern Jungles
Silver Ape King|14|beast|An ape that copies any martial art it watches, and has taken over a cliff monastery|Cliff monasteries
Frost Qilin|19|celestial|A qilin whose breath freezes rivers; it judges the worthy and tramples the rest|Glaciers beyond Frostgate
Abyss Serpent Dragon|25|dragon|A storm made flesh off the eastern coast; sects send armies, not disciples|The deep sea off the Eastern Coast
Paper Crane Swarm|1|construct|Talisman cranes left behind by a dead master, still guarding a door no one remembers|Ruined talisman halls
Cinnabar Monkey|1|beast|A red monkey that steals herbs from gardens and pills from pockets|Temple gardens
Ink-Shadow Cat|2|beast|A black cat that walks through brush-ink paintings and out of others|Scholars' houses and libraries
Bamboo Viper|1|reptile|A green viper that hides on bamboo stalks at face height|Bamboo groves
Golden Carp Spirit|3|aquatic|A carp that has swum up a waterfall a thousand times and is halfway to becoming a dragon|Waterfall pools
Iron-Beak Rooster|1|bird|A fighting rooster bred by gamblers until its beak could split a helmet|Market towns
Rock-Eating Pangolin|3|beast|A pangolin whose scales are stone it has eaten; miners follow it to veins|Mountain mines
Sorrow Moth|2|insect|A moth whose wing-dust makes a cultivator remember every failure|Graveyards and battlefields
Lantern Firefly Cloud|2|insect|A cloud of fireflies that burn like coals and herd travellers into marshes|The Red Marsh
Twin-Headed Snake|4|reptile|A snake with a venomous head and a hypnotic one|The Southern Jungles
Mountain-Carrying Bear|6|beast|A bear that can lift a boulder and throw it down a slope at intruders|Bell Mountain's forests
Cloud-Leaping Deer|3|beast|A deer that runs on clouds; its antlers are a qinggong master's treasure|Mountain meadows
Blade-Wing Swallow Flock|4|bird|Swallows whose wings are sharpened by the wind until they cut|The Central Plains in spring
Venom-Tail Scorpion King|7|insect|A scorpion the size of a cart, worshipped by Five Venoms Valley|The Western Waste
Poison Toad Matriarch|6|beast|The mother of every fire toad in the marsh, fat and ancient|The Red Marsh
Ten-Thousand-Year Turtle|12|beast|A turtle older than the sects, carrying a garden of herbs on its back|The Long Lake
Steppe Thunderbird|10|bird|A bird whose wings bring storms to the grass sea|The Northern Steppe
Moon-Howl Hyena|5|beast|A laughing hyena that feeds on the qi of the dying|The Western Waste
River Dragon Eel|8|aquatic|An eel that hunts boats and shocks the oarsmen|The great river
Lotus Spirit|4|plant|A lotus that grew a face from drinking a cultivator's blood|Temple ponds
Walking Pine Elder|8|plant|A pine that has meditated for a thousand years and walks when sects cut its forest|Mountain forests
Crimson Spider Queen|9|insect|A spider whose web is woven from the hair of its victims|Abandoned shrines
Sand Wyrm of the Waste|13|dragon|A wingless dragon that swims through dunes|The Western Waste
Nine-Tailed Shadow Fox|16|fey|A fox of nine tails, each a stolen life; it wears the faces of the dead|Old capitals
Bone-Plate Rhino|11|beast|A rhino armoured in plates of living bone|The northern grasslands
Iron Crow Murder|3|bird|Crows with iron feathers that strip a corpse in minutes|Battlefields
Spirit Mantis|6|insect|A mantis that fights with two blades and copies sword forms|Bamboo forests
Pearl Clam Matriarch|5|aquatic|A clam as big as a boat whose pearl holds a sea's worth of qi|The Pirate Isles
Thunder Python Emperor|17|reptile|A python whose scales crackle with lightning, coiled around a mountain|The storm country
Golden-Winged Roc|20|bird|A roc whose wings blot out the sun over the Ten Thousand Mountains|The Ten Thousand Mountains
Earth Spirit Mole|2|beast|A mole that tunnels through rock and steals buried treasure|Farmland
Ghost Fire Wisp|3|undead|The flame of a dead cultivator's unfinished breakthrough|Burial hills
Jiangshi Elder|10|undead|A hopping corpse a thousand years old, still in its official's robes|Sealed tombs
Hungry Ghost|4|undead|A ghost that cannot eat and envies everyone who can|Ruined villages
Bronze Temple Guardian|9|construct|A bronze statue animated by a temple's last abbot|Ruined temples
Clay Soldier Squad|5|construct|Clay warriors from an emperor's tomb, still marching|An emperor's tomb in the Western Waste
Mountain Giant Hermit|15|giant|A giant who became a monk and wants only silence|Remote peaks
Demon-Possessed Swordsman|12|fiend|A swordsman whose blade holds a demon that has swallowed him|The Ten Thousand Mountains
Heavenly Fox Maiden|11|fey|A fox spirit who lives as a sect elder and tests disciples' hearts|Sect mountains
Mud Dragon of the Delta|18|dragon|A dragon that sleeps in silt and floods the delta when it turns over|River deltas
`,
  // face: the standing the martial world gives you. [face score, name]; duels move it
  face: [[-3, 'Despised'], [-2, 'Scorned'], [-1, 'Mocked'], [0, 'Unknown'], [1, 'Noted'], [2, 'Respected'], [3, 'Renowned'], [4, 'Famed'], [5, 'Legendary']],
  duels: 'A formal duel is declared before witnesses, with terms: to first blood, until one yields, or to the death, and sometimes with stakes (a manual, a crystal, an apology). Win against a higher rank and you gain 2 face, an equal 1, a lower rank nothing (beating someone two ranks below you costs 1: bullying). Lose to a higher rank and you lose nothing, to an equal 1, to a lower rank 2. Refusing a challenge before witnesses costs 1 face. Face adds to Persuasion and Intimidation checks with martial folk, and at 3 or more you are recognised on sight.',
  // bonds between two cultivators of the party
  bonds: [
    ['sworn', 'Sworn siblings', 'An oath under the peach trees, up to four together. Once per short rest, as a bonus action, give a sworn sibling within 30 feet up to your realm in mana. When a sworn sibling drops to 0 hit points, you have advantage on attacks until the end of your next turn.'],
    ['dual', 'Dual cultivation partner', 'One partner, whose qi circulates with yours during meditation. After a long rest together, each of you regains your realm in extra mana (above your pool, until spent). Once per realm, your partner can lend you their qi at a breakthrough: add their realm to the save.']
  ],
  // heavenly tribulations: from Flowing River on, the heavens test a breakthrough with lightning
  tribulation: 'From Flowing River on, a successful breakthrough calls down a heavenly tribulation. The clouds gather over you and lightning falls in waves: 2 waves for Flowing River, 3 for Heaven\'s Gate, 4 for Transcendence. Each wave deals lightning damage equal to a quarter of your hit point maximum; a Constitution save against the breakthrough DC halves it. Survive every wave and the realm is yours. Drop to 0 hit points and the breakthrough fails, and your qi deviates. Allies who step under the clouds take a wave each in your place, and the heavens add a wave for each of them.',
  // the regions of the Murim continent: [name, what it is like, who rules there, a rumour]
  regions: [
    ['The Central Plains', 'Rice fields, walled cities and the great river roads. The orthodox sects keep the peace here, more or less.', 'Plum Peak Sect, Soft Water Sect, Southern Summit Sect, Ragged Banner Union', 'The Orthodox Alliance is calling a conference to elect a new Alliance Leader.'],
    ['The Northern Steppe', 'Grass to the horizon, and winters that kill.', 'Northern Wolf Clan', 'The clan\'s old chief is dying, and his three sons have each sent for allies.'],
    ['The Southern Jungles', 'Heat, rain, venom and ruins older than any sect.', 'Five Venoms Valley, Lin Needle Clan', 'A temple has surfaced from the swamp after a flood, its doors still sealed.'],
    ['The River Ports', 'Smugglers\' towns where every sect buys what it pretends to despise.', 'Night River Union', 'Someone is buying every mana crystal on the river at twice the price.'],
    ['The Ten Thousand Mountains', 'Fog, cliffs and the cult\'s fortresses.', 'The Crimson Heaven Cult', 'The Crimson Sovereign has gone into seclusion, and the cult\'s heirs are circling.'],
    ['The Eastern Coast', 'Fishing villages, pirate isles and the deep sea beyond.', 'No sect holds it; island hermits and pirates', 'A sea serpent dragon has been seen off the coast for the first time in a hundred years.'],
    ['Bell Mountain', 'A holy mountain of temples, pilgrims and stone stairs.', 'Stone Bell Temple', 'The temple has closed its gates to everyone for a month, and no one knows why.'],
    ['The Western Waste', 'Desert, salt flats and caravan roads to the realms beyond.', 'Caravan masters and exiled cultivators', 'An exile is selling a manual that every sect claims was stolen from them.']
  ],
  // what is happening in the martial world: a table for the DM
  events: [
    'A secret manual is to be sold at auction in a river port; three sects send bidders, and one sends assassins.',
    'The Crimson Heaven Cult raids an orthodox sect\'s branch hall and leaves one survivor to tell the tale.',
    'A thousand-year herb is about to bloom; the place is known to too many people.',
    'A young genius has defeated a sect\'s elder in a duel, and every sect wants to recruit them, or kill them.',
    'A master is attempting the breakthrough to Transcendence; the clouds over their mountain can be seen for a hundred miles.',
    'The beggars of the Ragged Banner Union stop talking to anyone. Something has frightened them.',
    'Two sects\' disciples were found dead together, each killed with the other sect\'s art.',
    'A spirit beast tide pours out of the southern jungles.',
    'The Orthodox Alliance declares a hunt for a disciple accused of using a forbidden art.',
    'A martial tournament is announced, and the prize is a Divine manual.',
    'An inheritance cave has opened; its light was seen at night from the nearest town.',
    'A merchant house hires cultivators to guard a shipment of crystals across the Western Waste.'
  ],
  // ── the technique builder's extra options (2026-12-04, the campaign owner's request: "more options, like the Forge") ──
  // a second aspect (from Core Formation, +1 mana): both riders apply, and some pairs make a combo
  // a Murim starter adventure (2026-12-05): three acts, rolled for the party (the road in, the herb and its guardian, a
  // tournament). {sect}, {rival}, {region}, {herb}, {town} are filled in.
  adventure: {
    towns: ['Hwaseong', 'Willow Ford', 'Three Bridges', 'Jade Gate', 'Red Lantern Town', 'Pine Wind Market'],
    hooks: [
      'A wounded courier of the {sect} presses a sealed letter into the party\'s hands: it must reach the elders at {town} before the {rival} learns what it says.',
      'The {sect} pays travellers to clear the road to {town}: its disciples keep vanishing on it, and the {rival} swears it knows nothing.',
      'An old herbalist of {town} hires the party as guards for the trip through {region}. She is carrying something the {rival} wants.'
    ],
    herbs: [
      'In a gorge of {region} grows a {herb}. Every alchemist in {town} knows of it; none who went for it came back.',
      'The herbalist\'s map marks a {herb} on a ledge in {region}, and a beast\'s den beneath it.',
      'A dying hunter of {region} trades the place of a {herb} for a promise to bury him at home.'
    ],
    twists: [
      'Disciples of the {rival} are waiting at the herb, and they would rather fight than share.',
      'The beast is the herb\'s keeper: kill it and the herb withers in three days unless refined at once.',
      'The {sect}\'s own envoy wants the herb taken to the sect, not sold, and offers contribution for it.'
    ],
    finales: [
      'The {sect} holds a tournament at {town} to show its strength before the {rival}. The champion wins the prize, and a name in the Jianghu.',
      'The lord of {town} calls a martial tournament to choose a captain of the guard. The {rival} has sent its best.',
      'At the festival of {town}, a tournament is fought on the bridge. Whoever falls in the river loses.'
    ]
  },
  // clashing techniques (2026-12-05): when both sides use a technique in the same round, an aspect beats another:
  // [the stronger, the weaker, why]. The stronger technique gains a power die; the weaker one's extra damage is halved.
  clash: [
    ['frost', 'flame', 'Cold quenches fire'], ['flame', 'iron', 'Fire melts metal'], ['iron', 'wind', 'Steel splits the wind'],
    ['wind', 'frost', 'Wind scatters the frost'], ['thunder', 'iron', 'Lightning runs through steel'], ['frost', 'thunder', 'Ice grounds the lightning'],
    ['radiance', 'blood', 'Light burns away corruption'], ['blood', 'void', 'Life fills the void'], ['void', 'radiance', 'The void swallows light'],
  ],
  combos: [
    ['flame', 'wind', 'Wildfire', 'The fire spreads: one other creature within 5 feet of the target takes half the extra damage.'],
    ['flame', 'frost', 'Steam Burst', 'A burst of steam: the target makes a Constitution save or is blinded until the start of its next turn.'],
    ['frost', 'thunder', 'Shatter', 'The target has disadvantage on its next Constitution save before the end of its next turn.'],
    ['thunder', 'wind', 'Storm Front', 'The technique\'s range or area grows by 10 feet.'],
    ['frost', 'wind', 'Blizzard', 'Creatures within 5 feet of the target also lose 10 feet of speed until the end of their next turn.'],
    ['void', 'blood', 'Devouring', 'When the technique hits, you regain 1 mana.'],
    ['radiance', 'void', 'Eclipse', 'The target can\'t regain hit points until the start of your next turn.'],
    ['blood', 'flame', 'Boiling Blood', 'The burn deals 1d4 more, and you regain hit points equal to it.'],
    ['radiance', 'thunder', 'Judgement', 'Fiends and undead have disadvantage on the technique\'s saves.'],
    ['iron', 'flame', 'Molten Iron', 'The damage ignores resistance to fire.'],
    ['iron', 'frost', 'Cold Iron', 'Fey and shapechangers take the technique\'s extra damage twice.'],
    ['iron', 'thunder', 'Lightning Rod', 'A target wearing metal armour makes its saves against the technique with disadvantage.'],
    ['iron', 'void', 'Formless Edge', 'The technique\'s damage ignores 2 more points of Armor Class.'],
    ['wind', 'blood', 'Crimson Gale', 'You may move 10 feet after the technique, and you regain 2 hit points for each creature it hits.'],
    ['radiance', 'flame', 'Sunfire', 'The target sheds bright light and has disadvantage on Dexterity (Stealth) checks for a minute.'],
    ['frost', 'blood', 'Frozen Veins', 'The bleed or burn on the target also halves its speed.']
  ],
  // the shape of an area technique (Sweep and Palm): [key, name, extra mana, what it does]
  shapes: [['arc', 'Arc', 0, 'A 10-foot arc in front of you (Sweep), or one creature (Palm).'], ['line', 'Line', 0, 'A line 30 feet long and 5 feet wide.'], ['cone', 'Cone', 0, 'A 15-foot cone.'], ['burst', 'Burst', 1, 'Every creature within 10 feet of you (+1 mana).']],
  // a technique's mastery grows as it is used: [uses, name, what it adds]
  mastery: [[0, 'Novice', ''], [10, 'Practised', '+1 to its save DC'], [30, 'Mastered', '+1 power die'], [75, 'Perfected', '+1 power die more, and it costs 1 mana less (minimum 1)']],
  // the look of a technique's qi
  colours: ['Crimson', 'Azure', 'Golden', 'Jade', 'Violet', 'Silver', 'Black', 'White'],
  // templates to start from: [name, form, aspect, second aspect, effects, shape, what it is]
  templates: [
    ['Crimson Lotus Strike', 'strike', 'flame', '', ['power', 'power'], '', 'A burning blow: simple, strong, cheap.'],
    ['Thunderclap Palm', 'palm', 'thunder', '', ['power', 'stun'], '', 'A palm of lightning that locks the target in place.'],
    ['Falling Leaf Sweep', 'sweep', 'wind', '', ['power', 'push'], 'arc', 'A whirling cut that throws a crowd back.'],
    ['Frost Lotus Guard', 'guard', 'frost', '', ['counter', 'barrier'], '', 'A cold guard that answers every blow.'],
    ['Shadow Step Lunge', 'lunge', 'void', '', ['power', 'swift', 'pierce'], '', 'A dash through the enemy\'s guard.'],
    ['Thousand Needle Rain', 'needle', 'void', '', ['power', 'bleed'], '', 'Hidden needles from the sleeve.'],
    ['Iron Mountain Breath', 'breath', 'iron', '', ['barrier', 'barrier'], '', 'The body turns to iron for a minute.'],
    ['Wildfire Palm', 'palm', 'flame', 'wind', ['power', 'power', 'reach'], 'cone', 'A spreading fire (Wildfire combo). Core Formation and up.'],
    ['Steam Dragon Sweep', 'sweep', 'flame', 'frost', ['power', 'power', 'prone'], 'line', 'A line of scalding steam (Steam Burst combo). Core Formation and up.'],
    ['Pressure Point Strike', 'strike', 'iron', '', ['seal', 'mute'], '', 'No damage: it shuts down a caster.'],
    ['Light Body Step', 'step', 'wind', '', ['swift', 'swift', 'power'], '', 'Qinggong: across the rooftops and down on the enemy.'],
    ['Heaven-Splitting Storm', 'sweep', 'thunder', 'wind', ['power', 'power', 'power', 'reach'], 'burst', 'A storm all around you (Storm Front combo). Core Formation and up.']
  ],
  advice: 'Building a technique: pick one form, one aspect and up to your realm\'s number of effects. Its mana cost is the form, plus the aspect, plus each effect. A technique can never cost more than twice your realm plus 2. Name it: a technique is yours, and naming it is part of the path. Retraining: you can swap one technique for a new one at the end of a long rest.'
};
