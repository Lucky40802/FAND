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
    t.ok(m && m.pins === 32 && m.regs === 8 && /jianghu\.jpg/.test(m.img), 'the Realms page has the map of the Jianghu: 8 regions and 32 places (' + (m && m.pins) + ')');
    const keys = await p.$$eval('#map-jianghu .mk-key .chip', x => x.map(e => e.textContent.trim()));
    t.ok(['Capital', 'Town / city', 'Village', 'Port city', 'Major mine', 'Dungeon / tower', 'Sect seat'].every(k => keys.includes(k)), 'its key follows the owner\'s: ' + keys.join(', '));
    const df = await p.evaluate(() => { const s = document.getElementById('map-dragonfall'); return s && { pins: s.querySelectorAll('.rmap-pin').length, q: s.querySelectorAll('.df-q:not(.df-mixq)').length, txt: s.innerText }; });
    t.ok(df && df.pins === 9 && df.q === 4 && /drop of a true-blooded dragon/.test(df.txt) && /Clan Ashkarr/.test(df.txt) && /Fire/.test(df.txt) && /Wind/.test(df.txt), 'Dragonfall Island: four quarters (north fire, east earth, south water, west wind), a clan in each, and where dragonborn come from');
    t.ok(/Where the bloodlines mix/.test(df.txt) && /Red and Brass dragons/.test(df.txt) && /White and Silver dragons/.test(df.txt) && /Gold and Green dragons/.test(df.txt) && await p.$$eval('#map-dragonfall .jh-mix', x => x.length) === 5, 'no rigid borders: where the quarters meet, the bloodlines mix into the dragon colours');
    const wm = await p.evaluate(() => { const s = document.getElementById('map-human'); return s && { img: s.querySelector('img').getAttribute('src'), pins: s.querySelectorAll('.rmap-pin').length, txt: s.innerText }; });
    t.ok(wm && /world\.jpg/.test(wm.img) && wm.pins >= 30 && /PANGEA/.test(wm.txt) && /THE JIANGHU/.test(wm.txt) && /Dragonfall Island/.test(wm.txt), 'the Human Realm\'s map is the world sheet: Pangea, Dragonfall and the Jianghu (' + (wm && wm.pins) + ' places)');
    t.ok(/Blossom Shire\s*a town of the new map, made the capital/.test(wm.txt) && /Dungeon of Calm/.test(wm.txt), 'the first map\'s places are on it, a town made the capital where a capital had no circle');
    t.ok(/Rumour:/.test(m.txt) && /Held by:/.test(m.txt), 'with each region\'s description, holders and rumour');
    await p.click('#map-jianghu [data-pinfind="Blackwater"]'); await p.waitForTimeout(300);
    t.ok(await p.evaluate(() => document.querySelector('#map-jianghu .rmap-pin.on').dataset.pin) === 'Blackwater', 'a city in the list lights up its pin');
  } },
];
