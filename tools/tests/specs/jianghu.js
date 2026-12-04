// The Jianghu: the murim continent of the Human Realm. The rank ladder on every monster, mana cores on its page and in
// the Bestiary's filters, the rules on the Classes page, absorbing cores and impurity on the sheet, a Jianghu hook, a
// master of the Jianghu in the NPC roster, the Jianghu shelf of the Archives, and the sect seats among the places.
const fighter = () => { PARTY.length = 0; PARTY.push({ id: 'f1', name: 'Kael', cls: 'Fighter', level: 5, abil: { str: 16, con: 14 }, saveB: { con: 5 }, hp: 40, hpMax: 40, gear: [], inv: [], cult: { on: true, realm: 1, used: 7, tech: [] } }); saveParty(); SHEET_ID = 'f1'; SHEET_TAB = 'fand'; renderSheet(); };
module.exports = [
  { name: 'jianghu: every monster has a rank, a beast of the Jianghu has a core, the Bestiary filters by rank and land', run: async t => {
    const p = await t.open('bestiary');
    const r = await p.evaluate(() => ({ all: MONSTERS.every(m => !!monRank(m)), jh: MONSTERS.filter(m => m.jh).length, sb: MONSTERS.filter(m => m.jh && m.sb).length,
      hell: monRank(MONSTERS.find(m => m.realm === 'Hell'))[1], tiger: monRank(MONSTERS.find(m => m.n === 'Mist-Walker Tiger'))[1], bandit: monCore(MONSTERS.find(m => m.n === 'Green Forest Bandit')).none ? 1 : 0,
      corpse: monCore(MONSTERS.find(m => m.n === 'Hopping Corpse')).tainted ? 1 : 0 }));
    t.ok(r.all, 'every monster in the Bestiary has a rank');
    t.ok(r.jh >= 25 && r.sb === r.jh, 'the Jianghu\'s monsters are in the Bestiary, with stat blocks: ' + r.jh);
    t.ok(['Transcendent', 'Profound'].includes(r.hell) && r.tiger === 'Second-rate', 'a rank follows the level: a Hell beast is ' + r.hell + ', a Mist-Walker Tiger ' + r.tiger);
    t.ok(r.bandit && r.corpse, 'humanoids leave no core, the undead a tainted one');
    await p.evaluate(() => { location.hash = '#/bestiary/mon/' + encodeURIComponent('Mist-Walker Tiger'); }); await p.waitForTimeout(400);
    const m = await p.innerText('#modal');
    t.ok(/Second-rate/.test(m) && /The Jianghu/.test(m) && /Murky Core/.test(m) && /DC 12 Wisdom/.test(m) && /2d4 mana/.test(m), 'its page shows its rank, its land and its core');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    const n = await p.evaluate(() => { const V = VIEWS.bestiary, f = id => V.filters.find(x => x.id === id); return [MONSTERS.filter(m => f('land').test(m, 'The Jianghu')).length, MONSTERS.filter(m => f('rank').test(m, '4')).length, f('rank').opts().length]; });
    t.ok(n[0] >= 25 && n[1] > 0 && n[2] === 8, 'the Bestiary filters by land and by rank (eight ranks)');
  } },
  { name: 'jianghu: the rules on the Classes page', run: async t => {
    const p = await t.open('classes');
    await p.evaluate(() => { document.getElementById('jianghu-ranks').open = true; });
    const txt = await p.innerText('#jianghu-ranks');
    t.ok(/Third-rate/.test(txt) && /Natural/.test(txt) && /Star Core/.test(txt) && /Absorbing a core/.test(txt) && /Impurity/.test(txt) && /qi deviation/.test(txt), 'the ladder of ranks and the rules of mana cores');
  } },
  { name: 'jianghu on the sheet: absorb a core, impurity, qi deviation, purging', run: async t => {
    const p = await t.open('sheet');
    await p.evaluate(fighter); await p.waitForTimeout(150);
    t.ok(/Impurity 0 \/ 2/.test(await p.innerText('.jh-box')), 'Tempered Body carries 2 impurity safely');
    await p.evaluate(() => { Math.random = () => 0.99; }); await p.selectOption('#jh-ar-f1', '3'); await p.click('.jh-box button:has-text("Absorb")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [cultLeft(PARTY[0]), jhImp(PARTY[0]), (store.get('dicelog')[0] || {}).e]), [7, 1, 'Absorb a Clear Core'], 'a Clear Core: 3d4 mana (up to the pool) and 1 impurity');
    await p.evaluate(() => { cultSpend('f1', 7); }); await p.selectOption('#jh-ar-f1', '2'); await p.check('#jh-at-f1'); await p.click('.jh-box button:has-text("Absorb")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [cultLeft(PARTY[0]), jhImp(PARTY[0])]), [7, 3], 'a tainted core leaves 2 impurity');
    t.ok(/Over: disadvantage on breakthrough saves/.test(await p.innerText('.jh-box')), 'over the safe limit, the sheet says what it costs');
    await p.evaluate(() => { PARTY[0].cult.imp = 6; saveParty(); renderSheet(); });
    t.eq(await p.evaluate(() => cultDC(PARTY[0])), 8 + 3 + 2 - 2, 'every 2 points over lowers the technique DC by 1');
    await p.evaluate(() => { cultSpend('f1', 7); Math.random = () => 0; }); await p.selectOption('#jh-ar-f1', '5'); await p.click('.jh-box button:has-text("Absorb")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [cultLeft(PARTY[0]), jhImp(PARTY[0])]), [0, 6], 'a Crimson Core is too much for Tempered Body: a failed save is qi deviation, all mana lost');
    await p.evaluate(() => { Math.random = () => 0.99; }); await p.click('.jh-box button:has-text("Purge")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => jhImp(PARTY[0])), 4, 'a night of meditation with a good save purges 2');
  } },
  { name: 'jianghu: a tale of the Jianghu among the hooks, a master in the NPC roster, the Archives shelf, the places', run: async t => {
    let p = await t.open('hooks');
    await p.selectOption('#hk-kind', 'jianghu'); await p.click('#hk-roll'); await p.waitForTimeout(300);
    t.ok(/tale of the Jianghu/i.test(await p.innerText('#hk-out')), 'Hooks has a Jianghu kind');
    p = await t.open('npcs', p); await p.evaluate(() => { HC = []; setRole('dm'); NPCS.length = 0; npcSave2(); renderNpcs(); }); await p.waitForTimeout(150);
    {
      await p.click('button:has-text("Master of the Jianghu")'); await p.waitForTimeout(150);
      const n = await p.evaluate(() => NPCS[0] && Object.assign({ known: JIANGHU.npcs.some(x => x[0] === NPCS[0].name) }, NPCS[0])); t.ok(!!n && n.known && !!n.secret, 'a named master joins the roster, secret and all: ' + (n && n.name));
    }
    p = await t.open('library', p); await p.evaluate(() => { history.replaceState(null, '', '#/library/@jianghu/jh-masters'); renderLibrary(); }); await p.waitForTimeout(200);
    const txt = await p.innerText('.lib-spread');
    t.ok(/Masters of the Jianghu/.test(txt), 'the Archives have a Jianghu shelf');
    t.ok(await p.evaluate(() => { const b = libShelves().find(s => s.k === 'jianghu').books.find(b => b.k === 'jh-masters'); return libBookEntries(b).every(e => !JIANGHU.npcs.some(x => e.s.includes(x[7]))); }), 'and the masters\' secrets stay out of it');
    p = await t.open('realms', p); await p.waitForTimeout(300);
    const r = await p.evaluate(() => document.getElementById('content').innerText);
    t.ok(/Hwaseong/.test(r) && /Blackwater/.test(r) && /Saltwell/.test(r), 'the city libraries are among the Human Realm\'s places');
    const m = await p.evaluate(() => { const s = document.getElementById('map-jianghu'); return s && { pins: s.querySelectorAll('.rmap-pin').length, regs: s.querySelectorAll('.jh-rl:not(.jh-sea)').length, img: s.querySelector('img').getAttribute('src'), txt: s.innerText }; });
    t.ok(m && m.pins === 32 && m.regs === 8 && /jianghu(-clean)?\.jpg/.test(m.img), 'the Realms page has the map of the Jianghu: 8 regions and 32 places (' + (m && m.pins) + ')');
    const keys = await p.$$eval('#map-jianghu .mk-key .chip', x => x.map(e => e.textContent.trim()));
    t.ok(['Capital', 'Town / city', 'Village', 'Port city', 'Major mine', 'Dungeon / tower', 'Sect seat'].every(k => keys.includes(k)), 'its key follows the owner\'s: ' + keys.join(', '));
    const df = await p.evaluate(() => { const s = document.getElementById('map-dragonfall'); return s && { pins: s.querySelectorAll('.rmap-pin').length, q: s.querySelectorAll('.df-q:not(.df-mixq)').length, txt: s.innerText }; });
    t.ok(df && df.pins === 9 && df.q === 4 && /drop of a true-blooded dragon/.test(df.txt) && /Clan Ashkarr/.test(df.txt) && /Fire/.test(df.txt) && /Wind/.test(df.txt), 'Dragonfall Island: four quarters (north fire, east earth, south water, west wind), a clan in each, and where dragonborn come from');
    t.ok(/Where the bloodlines mix/.test(df.txt) && /Red and Brass dragons/.test(df.txt) && /White and Silver dragons/.test(df.txt) && /Gold and Green dragons/.test(df.txt) && await p.$$eval('#map-dragonfall .jh-mix', x => x.length) === 5, 'no rigid borders: where the quarters meet, the bloodlines mix into the dragon colours');
    const wm = await p.evaluate(() => { const s = document.getElementById('map-human'); return s && { img: s.querySelector('img').getAttribute('src'), pins: s.querySelectorAll('.rmap-pin').length, txt: s.innerText }; });
    t.ok(wm && /world(-clean)?\.jpg/.test(wm.img) && wm.pins >= 30 && /PANGEA/.test(wm.txt) && /THE JIANGHU/.test(wm.txt) && /Dragonfall Island/.test(wm.txt), 'the Human Realm\'s map is the world sheet: Pangea, Dragonfall and the Jianghu (' + (wm && wm.pins) + ' places)');
    t.ok(/Blossom Shire\s*a town of the new map, made the capital/.test(wm.txt) && /Dungeon of Calm/.test(wm.txt), 'the first map\'s places are on it, a town made the capital where a capital had no circle');
    t.ok(/Rumour:/.test(m.txt) && /Held by:/.test(m.txt), 'with each region\'s description, holders and rumour');
    await p.click('#map-jianghu [data-pinfind="Blackwater"]'); await p.waitForTimeout(300);
    t.ok(await p.evaluate(() => document.querySelector('#map-jianghu .rmap-pin.on').dataset.pin) === 'Blackwater', 'a city in the list lights up its pin');
  } },
  { name: 'jianghu: the dragons of Dragonfall and the named masters are in the Bestiary at their ranks', run: async t => {
    const p = await t.open('bestiary');
    const r = await p.evaluate(() => ({ df: MONSTERS.filter(m => m.df).length, elder: monRank(MONSTERS.find(m => m.n === 'Vyrathax, the Cinder Queen'))[1], wy: monRank(MONSTERS.find(m => m.n === 'Ashkarr Wyrmling'))[1],
      masters: MONSTERS.filter(m => m.master).length, named: JIANGHU.npcs.length, secret: MONSTERS.filter(m => m.master).some(m => JIANGHU.npcs.some(x => (m.txt || '').includes(x[7]))) }));
    t.eq([r.df, r.elder, r.wy], [12, 'Natural', 'First-rate'], 'twelve true-blooded dragons: the elders Natural, the wyrmlings First-rate');
    t.ok(r.masters === r.named && !r.secret, 'a stat block for every named master (' + r.masters + '), with no secrets in it');
  } },
  { name: 'jianghu: harvest the cores of the fallen into the loot pool, sell and buy them, set one at the Forge', run: async t => {
    let p = await t.open('combat');
    await p.evaluate(() => { PARTY.length = 0; PARTY.push({ id: 'h1', name: 'Ara', cls: 'Ranger', level: 5, abil: { wis: 16 }, coins: { gp: 2000 }, gear: [], inv: [] }); saveParty();
      store.set('lootpool', {}); store.set('corequeue', []); jhQueueCores([MONSTERS.find(m => m.n === 'Mist-Walker Tiger'), MONSTERS.find(m => m.n === 'Green Forest Bandit')]); renderCombat(); });
    await p.waitForTimeout(150);
    t.eq(await p.$$eval('.jh-hvl li', x => x.length), 1, 'the tiger leaves a core to harvest; the bandit none');
    await p.evaluate(() => { Math.random = () => 0.99; }); await p.click('.jh-hvl button:has-text("Harvest")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [lootPool().items.map(x => x.n), store.get('corequeue').length, document.querySelectorAll('.jh-hv').length]), [['Mana core: Murky Core (Flawless)'], 0, 0], 'a 20 + 3 against DC 12 is a flawless core, in the loot pool');
    t.eq(await p.evaluate(() => [shopValue('Mana core: Murky Core (Flawless)'), shopValue('Mana core: tainted Spirit Core (Clear)')]), [50, 125], 'a core is worth its rank and quality to a merchant');
    p = await t.open('shop', p);
    await p.evaluate(() => { HC = []; SHOPST = null; store.set('shop', { size: 4 }); renderShop(); }); await p.waitForTimeout(150);
    t.eq(await p.$$eval('.jh-mkt tbody tr', x => x.length), 5, 'a capital\'s crystal market sells cores up to Transcendent');
    await p.click('.jh-mkt tbody tr:nth-child(4) button'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [PARTY[0].inv.find(z => /Spirit Core/.test(z[0])), PARTY[0].coins.gp]), [['Mana core: Spirit Core (Clear)', 1], 1250], 'a Spirit Core for 750 gp');
    p = await t.open('forge', p);
    await p.evaluate(() => { document.querySelector('.jh-fc').open = true; }); await p.selectOption('#fc-k', 'weapon');
    t.eq(await p.innerText('#fc-out'), '+4 damage', 'a clear Spirit Core (rank 4) adds 4 damage to a weapon');
    await p.selectOption('#fc-k', 'armour'); t.eq(await p.innerText('#fc-out'), '+2 AC', 'or 2 AC to armour');
    await p.evaluate(() => { window.prompt = () => 'Longsword'; }); await p.click('.jh-fc button:has-text("Set it")'); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => !PARTY[0].inv.some(z => /Spirit Core/.test(z[0])) && /Longsword: set with a clear Spirit Core \(\+2 AC\)/.test(PARTY[0].notes)), 'setting it uses the core and writes it in the notes');
  } },
  { name: 'jianghu: travel on the world map, click a region, a dragonborn bloodline on the sheet', run: async t => {
    let p = await t.open('realms'); await p.waitForTimeout(300);
    await p.selectOption('#trv-a', 'Blossom Shire'); await p.selectOption('#trv-b', 'Hwaseong'); await p.waitForTimeout(100);
    const tr = await p.innerText('#trv');
    t.ok(/miles/.test(tr) && /across the sea/.test(tr) && /sailing ship/.test(tr), 'from Pangea to the Jianghu is a sea crossing, in days by ship');
    await p.evaluate(() => { Math.random = () => 0.99; }); await p.click('#trv button:has-text("Roll the journey")'); await p.waitForTimeout(100);
    t.ok(/Day 1:/.test(await p.innerText('#trv-log')), 'rolling the journey gives encounters by day');
    await p.evaluate(() => document.querySelector('#map-jianghu .jh-rlb').click()); await p.waitForTimeout(200);
    t.ok(await p.evaluate(() => !!document.querySelector('#map-jianghu .rg-on')), 'clicking a region\'s name lights up its write-up');
    p = await t.open('sheet', p);
    await p.evaluate(() => { PARTY.length = 0; PARTY.push({ id: 'd1', name: 'Vex', race: 'Dragonborn', cls: 'Fighter', level: 11, abil: { con: 14 }, gear: [], inv: [] }); saveParty(); SHEET_ID = 'd1'; SHEET_TAB = 'fand'; renderSheet(); }); await p.waitForTimeout(150);
    await p.selectOption('.df-box select', 'gravhorn'); await p.waitForTimeout(150);
    const d = await p.innerText('.df-box');
    t.ok(/piercing/.test(d) && /4d6/.test(d) && /DC 14/.test(d) && /Clan Gravhorn/.test(d), 'a Gravhorn line: stone shards, 4d6 at level 11, DC 8 + 4 + 2');
  } },
  { name: 'maps: no name sits on a marker or another name, and none runs off the picture', run: async t => {
    const p = await t.open('realms'); await p.waitForTimeout(300); const ids = ['map-human', 'map-jianghu', 'map-dragonfall'];
    for (const id of ids) { await p.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id); await p.waitForFunction(id => { const i = document.querySelector('#' + id + ' img'); return i.complete && i.naturalWidth > 0; }, id); }
    await p.waitForTimeout(300);
    const bad = await p.evaluate(ids => { const out = [], ov = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      ids.forEach(id => { const s = document.getElementById(id), W = s.querySelector('img').getBoundingClientRect(), L = [...s.querySelectorAll('.jh-rl')].map(e => [e.textContent, e.getBoundingClientRect()]), P = [...s.querySelectorAll('.rmap-pin')].map(e => [e.dataset.pin, e.getBoundingClientRect()]);
        L.forEach(([n, a], i) => { L.slice(i + 1).forEach(([m, b]) => ov(a, b) && out.push(n + ' on ' + m)); P.forEach(([m, b]) => ov(a, b) && out.push(n + ' on ' + m)); if (a.left < W.left - 1 || a.right > W.right + 1) out.push(n + ' off the edge'); }); });
      return out; }, ids);
    t.ok(!bad.length, 'every name on the three maps is clear' + (bad.length ? ': ' + bad.join('; ') : ''));
  } },
];

