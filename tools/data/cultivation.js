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
  pills: [['Breakthrough Pill', 'Adds its bonus to a breakthrough save (one pill an attempt).'], ['Calming Pill', 'Settles qi deviation at once.'], ['Restoring Pill', 'Brings back mana equal to its bonus times your realm.']],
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
  advice: 'Building a technique: pick one form, one aspect and up to your realm\'s number of effects. Its mana cost is the form, plus the aspect, plus each effect. A technique can never cost more than twice your realm plus 2. Name it: a technique is yours, and naming it is part of the path. Retraining: you can swap one technique for a new one at the end of a long rest.'
};
