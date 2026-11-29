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
  breakthrough: 'Reaching a new realm\'s first level does not move you up by itself. After a long rest spent meditating, make a Constitution saving throw against the new realm\'s breakthrough DC. Crushing a mana crystal of the new realm\'s grade first gives you advantage; a master of the path (an Archive Keeper at the Central Archives, a sect elder, a god of the Mana Rune) can add their help (1d6 on the save), and attempting it in the Breakthrough Halls of the Central Archives gives advantage. Succeed and you move up a realm. Fail and you gain a level of exhaustion and may try again after your next long rest.',
  // forms: [key, name, mana, what it does]
  forms: [
    ['strike', 'Strike', 1, 'The technique rides on one melee weapon attack you make (as part of your Attack action). It takes effect if the attack hits.'],
    ['lunge', 'Lunge', 2, 'As part of an attack, you dash up to 20 feet in a straight line without provoking opportunity attacks, then strike. Takes effect if the attack hits.'],
    ['sweep', 'Sweep', 3, 'As an action, mana bursts from your weapon in a 10-foot arc in front of you. Each creature there makes a Dexterity saving throw; on a failure the technique takes full effect, on a success half its damage and no other effect.'],
    ['palm', 'Palm', 2, 'As an action, you push mana out in a 30-foot blast at one creature. Make a ranged attack with Strength or Dexterity; on a hit the technique takes effect.'],
    ['guard', 'Guard', 1, 'As a reaction when you are hit or targeted, the technique wraps you. It takes effect on you or on the attacker.'],
    ['breath', 'Breath', 2, 'As a bonus action, you draw mana in. The technique\'s effects last on you for 1 minute (concentration is not needed, but you can have only one Breath at a time).']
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
    ['power', 'Power', 1, 'One power die of extra damage (your realm\'s die) of the aspect\'s type.', 9],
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
    ['echo', 'Echo', 3, 'The technique strikes again at the start of your next turn against the same target (no extra mana).', 1]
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
  // where the path is kept: on the new continent of the Human Realm (its place on the map comes with the new map)
  archives: {
    name: 'The Central Archives',
    where: 'At the heart of the new continent in the Human Realm. Its exact place goes on the map when the new continent is drawn.',
    text: 'A library-fortress of pale stone, built by the first warriors who learned to hold mana in their bodies. Every sect that ever taught the path left its scrolls here, and every breakthrough is written into its ledgers. The Archive Keepers, masters of the path sworn to no sect, guard the stacks and test anyone who asks to enter. A newcomer is given a token of plain bronze; it darkens to iron, silver and gold as they climb the realms.',
    offers: [
      ['Technique scrolls', 'Techniques written down by masters of every realm. During downtime at the Archives, a cultivator can learn one in place of a technique they know: 7 days for each realm the technique needs.'],
      ['The Breakthrough Halls', 'Quiet cells cut into the bedrock, where mana pools like water. A breakthrough attempted after a long rest in the Halls is made with advantage.'],
      ['The Keepers', 'An Archive Keeper can guide a breakthrough (add 1d6 to the save), name a technique\'s flaw, or judge a dispute between sects. Their help is earned, not bought: a task for the Archives, or a rare scroll brought back.'],
      ['The Crystal Market', 'Mana crystals of every grade, from Crystal Shaping workshops across the realm, and the only place in the Human Realm that buys the crystals of higher realms.'],
      ['The Sealed Stacks', 'Techniques the Keepers judged too dangerous to teach. Nobody admits to having read them.']
    ]
  },
  advice: 'Building a technique: pick one form, one aspect and up to your realm\'s number of effects. Its mana cost is the form, plus the aspect, plus each effect. A technique can never cost more than twice your realm plus 2. Name it: a technique is yours, and naming it is part of the path. Retraining: you can swap one technique for a new one at the end of a long rest.'
};
