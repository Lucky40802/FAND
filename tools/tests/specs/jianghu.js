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
    const m = await p.evaluate(() => { const s = document.getElementById('map-jianghu'); const x = s && s.querySelector('.mapx'); return s && { pins: x.querySelectorAll('.rmap-pin').length, regs: x.querySelectorAll('.jh-rl:not(.jh-sea)').length, img: s.querySelector('img').getAttribute('src'), txt: s.innerText }; });
    t.ok(m && m.pins === 32 && m.regs === 8 && /jianghu(-clean)?\.jpg/.test(m.img), 'the Realms page has the map of the Jianghu: 8 regions and 32 places (' + (m && m.pins) + ')');
    const keys = await p.$$eval('#map-jianghu .mk-key .chip', x => x.map(e => e.textContent.trim()));
    t.ok(['Capital', 'Town / city', 'Village', 'Port city', 'Major mine', 'Dungeon / tower', 'Sect seat'].every(k => keys.includes(k)), 'its key follows the owner\'s: ' + keys.join(', '));
    const df = await p.evaluate(() => { const s = document.getElementById('map-dragonfall'); return s && { pins: s.querySelector('.mapx').querySelectorAll('.rmap-pin').length, q: s.querySelectorAll('.df-q:not(.df-mixq)').length, txt: s.innerText }; });
    t.ok(df && df.pins === 9 && df.q === 4 && /drop of a true-blooded dragon/.test(df.txt) && /Clan Ashkarr/.test(df.txt) && /Fire/.test(df.txt) && /Wind/.test(df.txt), 'Dragonfall Island: four quarters (north fire, east earth, south water, west wind), a clan in each, and where dragonborn come from');
    t.ok(/Where the bloodlines mix/.test(df.txt) && /Red and Brass dragons/.test(df.txt) && /White and Silver dragons/.test(df.txt) && /Gold and Green dragons/.test(df.txt) && await p.$$eval('#map-dragonfall > .mapx .jh-mix', x => x.length) === 5, 'no rigid borders: where the quarters meet, the bloodlines mix into the dragon colours');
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
      ids.forEach(id => { const s = document.getElementById(id), W = s.querySelector('img').getBoundingClientRect(), x = s.querySelector('.mapx'), L = [...x.querySelectorAll('.jh-rl')].map(e => [e.textContent, e.getBoundingClientRect()]), P = [...x.querySelectorAll('.rmap-pin')].map(e => [e.dataset.pin, e.getBoundingClientRect()]);
        L.forEach(([n, a], i) => { L.slice(i + 1).forEach(([m, b]) => ov(a, b) && out.push(n + ' on ' + m)); P.forEach(([m, b]) => ov(a, b) && out.push(n + ' on ' + m)); if (a.left < W.left - 1 || a.right > W.right + 1) out.push(n + ' off the edge'); }); });
      return out; }, ids);
    t.ok(!bad.length, 'every name on the three maps is clear' + (bad.length ? ': ' + bad.join('; ') : ''));
  } },
  { name: 'maps: full screen with zoom; the DM marks the party, hides and reveals places; a journey saved to the journal and the map', run: async t => {
    let p = await t.open('realms'); await p.waitForTimeout(300);
    await p.evaluate(() => { PARTY.length = 0; PARTY.push({ id: 'm1', name: 'Ara', gear: [], inv: [] }, { id: 'm2', name: 'Bo', gear: [], inv: [] }); saveParty(); store.set('mapsecrets', []); store.set('journal', []); HC = []; setRole('dm'); renderRealms(); });
    await p.waitForTimeout(300);
    await p.click('[data-mapfs="map-human"]'); await p.waitForSelector('.mapfs'); await p.waitForFunction(() => /scale/.test(document.querySelector('.mapfs-in').style.transform));
    const k0 = await p.evaluate(() => document.querySelector('.mapfs-in').style.transform); await p.click('.mapfs [data-z="1"]');
    const k1 = await p.evaluate(() => document.querySelector('.mapfs-in').style.transform);
    t.ok(/scale\(1\)/.test(k0) && /scale\(1\.5\)/.test(k1) && await p.$$eval('.mapfs .rmap-pin', x => x.length) >= 30, 'full screen: the whole map with its markers, and it zooms');
    await p.keyboard.press('Escape'); t.eq(await p.$$eval('.mapfs', x => x.length), 0, 'Escape closes it');
    await p.evaluate(() => { document.getElementById('map-human').scrollIntoView({ behavior: 'instant' }); mapMode('map-human', 'party'); }); await p.waitForTimeout(100);
    const box = await p.evaluate(() => { const r = document.querySelector('#map-human .mapx').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    await p.mouse.click(box[0] + box[2] * .2, box[1] + box[3] * .9); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => PARTY.every(c => c.mapAt && c.mapAt.map === 'map-human') && !!document.querySelector('#map-human .map-party')), 'the party\'s place goes on every character and shows on the map');
    await p.evaluate(() => { window.prompt = q => /Name/.test(q) ? 'The Hollow Barrow' : 'a lich sleeps here'; mapMode('map-human', 'secret'); });
    await p.mouse.click(box[0] + box[2] * .15, box[1] + box[3] * .85); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => store.get('mapsecrets').length === 1 && !!document.querySelector('#map-human .map-hid') && !PARTY.some(c => (c.mapSeen || []).length)), 'a hidden place shows faded to the DM, and no character knows it');
    await p.click('#map-human .map-secl button:has-text("Reveal")'); await p.waitForTimeout(100);
    await p.evaluate(() => { setRole('player'); renderRealms(); }); await p.waitForTimeout(300);
    t.ok(await p.evaluate(() => { const b = document.querySelector('#map-human .map-sec'); return !!b && !b.classList.contains('map-hid') && !document.querySelector('#map-human .map-secl'); }), 'revealed, the players see it on their map (and not the DM\'s tools)');
    await p.evaluate(() => { HC = []; setRole('dm'); renderRealms(); }); await p.waitForTimeout(300);
    await p.selectOption('#trv-a', 'Blossom Shire'); await p.selectOption('#trv-b', 'Hwaseong'); await p.click('#trv button:has-text("Roll the journey")'); await p.click('#trv button:has-text("Save the journey")'); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => /Journey: Blossom Shire to Hwaseong/.test(store.get('journal')[0].t) && !!document.querySelector('#map-human .map-trail line') && PARTY[0].mapAt.at === 'Hwaseong'), 'a saved journey goes in the journal, its line on the map, and the party to its end');
    t.ok(await p.evaluate(() => /On the road/.test(jhTravelEvent(() => 0.1))), 'the Jianghu\'s road has people as well as beasts');
  } },
  { name: 'dragonfall: tales among the hooks, the island\'s people, lairs and hoards; cores in quests and the Archives', run: async t => {
    let p = await t.open('realms'); await p.waitForTimeout(300);
    t.ok(await p.evaluate(() => HOOK_KINDS.some(k => k[0] === 'dragonfall') && /Someone who could be involved/.test(makeHook('dragonfall', rng32(3), 5, 'Human').text)), 'a tale of Dragonfall among the hooks');
    const st = await p.evaluate(() => { const d = document.querySelector('#map-dragonfall .df-st'); d.open = true; return d.innerText; });
    t.ok(/The Trial of Embers/.test(st) && /Harbourmaster Ysolde Venn/.test(st), 'adventures and people under the island\'s map');
    p = await t.open('bestiary', p); await p.evaluate(() => { HC = []; setRole('dm'); store.set('lootpool', {}); location.hash = '#/bestiary/mon/' + encodeURIComponent('Vyrathax, the Cinder Queen'); }); await p.waitForFunction(() => /Regional effects/.test((document.getElementById('modal') || {}).innerText || ''), null, { timeout: 8000 });
    const m = await p.innerText('#modal');
    t.ok(/lair/i.test(m) && /Magma erupts/.test(m) && /Regional effects/.test(m) && /The Ember Hoard/.test(m), 'an elder\'s page has its lair actions, regional effects and hoard');
    await p.click('#modal button:has-text("Send the hoard")'); await p.waitForTimeout(100);
    t.eq(await p.evaluate(() => [lootPool().gp, lootPool().items.map(x => x.n)]), [40000, ['Mana core: Star Core (Flawless)', 'Shed scales of Vyrathax']], 'the hoard goes to the loot pool');
    await p.keyboard.press('Escape');
    t.eq(await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<input data-arfld="ritems" value="200 gp">' + jhCorePick()); const s = document.querySelector('.jh-qcore select'); s.value = 'Mana core: Spirit Core (Clear)'; jhCoreToQuest(s); return [s.options.length, document.querySelector('[data-arfld="ritems"]').value]; }), [25, '200 gp, Mana core: Spirit Core (Clear)'], 'a quest\'s reward can carry any core');
    t.eq(await p.evaluate(() => libShelves().find(s => s.k === 'jianghu').books.find(b => b.k === 'jh-cores').pages().length), 8, 'the Archives have the price of every core');
  } },
  { name: 'world: close-ups, fog of war, the season on the road, a dragon\'s drop, standing, tournaments; players see no secrets', run: async t => {
    let p = await t.open('realms'); await p.waitForTimeout(300);
    await p.evaluate(() => { HC = []; PARTY.length = 0; PARTY.push({ id: 'w1', name: 'Ara', race: 'Human', level: 3, gear: [], inv: [] }, { id: 'w2', name: 'Bo', gear: [], inv: [] }); saveParty(); store.set('clock', { day: 280, min: 480, lights: [] }); store.set('journal', []); setRole('dm'); renderRealms(); });
    await p.waitForTimeout(300);
    const cl = await p.evaluate(() => ['map-close-pangea', 'map-close-plains', 'map-close-heart'].map(id => { const s = document.getElementById(id); return s ? s.querySelectorAll('.rmap-pin').length : -1; }));
    t.ok(cl.every(n => n >= 2), 'a close-up under each map, with the places inside it: ' + cl);
    t.ok(await p.evaluate(() => { const b = [...document.querySelectorAll('#map-close-plains .rmap-pin')].find(x => x.dataset.pin === 'Hwaseong'); return !!b && Math.abs(parseFloat(b.style.left) - (66.7 - 40) / 40 * 100) < 1; }), 'a place sits at its own spot on the close-up');
    await p.evaluate(() => { document.querySelector('.map-close').open = true; document.getElementById('map-human').scrollIntoView({ behavior: 'instant' }); mapFogSet('map-human', [...Array(100).keys()]); mapMode('map-human', 'fog'); }); await p.waitForTimeout(150);
    const box = await p.evaluate(() => { const r = document.querySelector('#map-human .mapx').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    await p.mouse.click(box[0] + box[2] * .05, box[1] + box[3] * .05); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => PARTY.every(c => c.mapFog && c.mapFog.m['map-human'].length === 99) && document.querySelectorAll('#map-human .map-fog.dm i').length === 99), 'fog of war: the DM covers the map and clears a square, for every character');
    await p.evaluate(() => { mapMode('map-human', 'fog'); });
    t.eq(await p.evaluate(() => [calSeason(1)[0], calSeason(91)[0], calSeason(200)[0], calSeason(280)[0], calSeason(361)[0]]), ['Spring', 'Summer', 'Autumn', 'Winter', 'Spring'], 'a 360-day year of four seasons');
    await p.selectOption('#trv-a', 'Blossom Shire'); await p.selectOption('#trv-b', 'Hwaseong');
    t.ok(/winter/.test(await p.innerText('#trv')), 'the travel planner says the season');
    await p.click('#trv button:has-text("Roll the journey")'); await p.waitForTimeout(100);
    const days = await p.evaluate(() => TRV.last.days), base = await p.evaluate(() => { const R = trvCalc(); return R.sea ? Math.round(R.ship * 1.25) : Math.round(R.foot.normal * 1.5); });
    t.ok(/Winter/.test(await p.innerText('#trv-log')) && days >= base, 'winter slows the road: ' + days + ' days, at least ' + base);
    await p.click('#trv button:has-text("Save the journey")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => clockGet().day), 280 + days, 'a saved journey moves the calendar on');
    t.ok(await p.evaluate(() => { const s = standAll(); return s.length >= 8 && s.some(x => x[1] === 'Clan Ashkarr'); }), 'standing with every Jianghu faction and Dragonfall clan');
    await p.evaluate(() => { document.getElementById('stand').open = true; }); await p.click('#stand button[aria-label="Raise standing with House Baek"]'); await p.click('#stand button[aria-label="Raise standing with House Baek"]'); await p.waitForTimeout(100);
    t.ok(await p.evaluate(() => standGet('House Baek') === 2 && PARTY.every(c => c.jhStand.s['House Baek'] === 2) && /Honoured/.test(document.getElementById('stand').innerText)), 'the DM raises it, on every character');
    t.ok(await p.evaluate(() => /wave it through/.test(standReact('House Baek'))), 'a patrol knows a friend');
    await p.evaluate(() => { mapToAll('jhStand', c => { c.jhStand = { t: Date.now(), s: Object.assign({}, c.jhStand.s, { 'Mount Hollow Sect': -2 }) }; }); standDraw(); document.getElementById('stand').open = true; });
    t.ok(await p.evaluate(() => /Sects[\s\S]*Mount Hollow Sect[\s\S]*Hostile/.test(document.getElementById('stand').innerText)), 'a sect\'s standing from Martial Cultivation shows too');
    await p.evaluate(() => { const it = { title: 'The White Sword', data: { ritems: 'Standing -1: house baek, 2 Potion of healing' } }; window.arQueue = () => {}; store.set('lootpool', {}); questPay(it); });
    t.ok(await p.evaluate(() => standGet('House Baek') === 1 && !lootPool().items.some(x => /Standing/.test(x.n)) && lootPool().items.length === 1), 'a quest\'s reward moves standing, and the rest goes to the pool');
    await p.click('#jh-tour button:has-text("Roll a tournament")'); await p.waitForTimeout(100);
    t.ok(await p.evaluate(() => JHT && JHT.names.length === 8 && document.querySelectorAll('#jh-tour .jh-br li').length === 4), 'a tournament: a host, a stage, a prize and eight fighters');
    if (await p.evaluate(() => typeof murimAdvance === 'function')) { await p.click('#jh-tour button:has-text("Send the bracket")'); t.ok(await p.evaluate(() => store.get('murim').tour.rounds[0].length === 4), 'the bracket goes to the Murim tracker'); }
    p = await t.open('sheet', p); await p.evaluate(() => { HC = []; setRole('dm'); SHEET_ID = 'w1'; SHEET_TAB = 'fand'; renderSheet(); }); await p.waitForTimeout(200);
    await p.selectOption('.df-drop select', 'thalassyr'); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => PARTY[0].dfDrop === 'thalassyr' && /resistance to cold damage/.test(document.querySelector('.df-drop').innerText) && /dragonborn of Clan Thalassyr/.test(document.querySelector('.df-drop').innerText)), 'a dragon\'s drop for one who is not dragonborn: a gift, and the line it starts');
    p = await t.open('realms', p);
    await p.evaluate(() => { store.set('mapsecrets', [{ id: 's1', map: 'map-human', n: 'Secret Barrow', note: 'lich', x: 50, y: 50 }]); HC = null; setRole('player'); renderRealms(); }); await p.waitForTimeout(300);
    const pv = await p.evaluate(() => { document.querySelectorAll('details').forEach(d => d.open = true); return document.body.innerText + (/Raise standing/.test(document.body.innerHTML) ? ' RAISE' : ''); });
    t.ok(!/Secret Barrow/.test(pv) && !/Secret:/.test(pv) && !/For the DM/.test(pv) && !/DM map tools/.test(pv) && !/ RAISE$/.test(pv), 'a player sees no hidden place, secret, twist or DM tool');
    t.ok(await p.evaluate(() => (n => n > 60 && n < 99)(document.querySelectorAll('#map-human .map-fog i').length) && !document.querySelector('#map-human .map-fog.dm') && document.querySelectorAll('#map-human .map-fogged').length > 5), 'players see the fog as solid (less the squares the journey crossed), and the places under it are hidden');
  } },
  { name: 'world 2: names on six close-ups, the fog brush, past journeys, the calendar\'s weather and festivals, standing at the shop and on the road, what the party knows', run: async t => {
    let p = await t.open('realms'); await p.waitForTimeout(300);
    await p.evaluate(() => { HC = []; PARTY.length = 0; PARTY.push({ id: 'k1', name: 'Ara', gear: [], inv: [] }, { id: 'k2', name: 'Bo', gear: [], inv: [] }); saveParty(); store.set('clock', { day: 20, min: 480, lights: [] }); store.set('journal', []); setRole('dm'); renderRealms(); });
    await p.waitForTimeout(300);
    const cl = await p.evaluate(() => [...document.querySelectorAll('.map-close section')].map(s => [s.id, s.querySelectorAll('.rmap-pin').length, s.querySelectorAll('.jh-pl').length]));
    t.ok(cl.length === 6 && cl.every(([, a, b]) => a >= 2 && a === b), 'six close-ups, each place named: ' + JSON.stringify(cl));
    await p.evaluate(() => { const s = document.getElementById('map-close-mountains'); s.closest('details').open = true; s.scrollIntoView({ behavior: 'instant' }); }); await p.waitForTimeout(600);
    t.ok(await p.evaluate(() => { const box = document.querySelector('#map-close-mountains .mapx'), ov = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const L = [...box.querySelectorAll('.jh-pl')].map(e => e.getBoundingClientRect()), P = [...box.querySelectorAll('.rmap-pin')].map(e => e.getBoundingClientRect()); return L.every(a => !P.some(b => ov(a, b))); }), 'a close-up\'s names sit clear of its markers');
    await p.evaluate(() => { document.getElementById('map-human').scrollIntoView({ behavior: 'instant' }); mapFogSet('map-human', [...Array(100).keys()]); mapMode('map-human', 'fog'); }); await p.waitForTimeout(150);
    const box = await p.evaluate(() => { const r = document.querySelector('#map-human .mapx').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    await p.mouse.move(box[0] + box[2] * .05, box[1] + box[3] * .05); await p.mouse.down(); await p.mouse.move(box[0] + box[2] * .35, box[1] + box[3] * .05, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => PARTY[0].mapFog.m['map-human'].length), 96, 'one stroke of the fog brush clears a row of four squares');
    await p.evaluate(() => mapMode('map-human', 'fog'));
    await p.selectOption('#trv-a', 'Blossom Shire'); await p.selectOption('#trv-b', 'Ironblood'); await p.click('#trv button:has-text("Roll the journey")'); await p.click('#trv button:has-text("Save the journey")'); await p.waitForTimeout(150);
    await p.selectOption('#trv-a', 'Ironblood'); await p.selectOption('#trv-b', 'Riverend'); await p.click('#trv button:has-text("Roll the journey")'); await p.click('#trv button:has-text("Save the journey")'); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => PARTY.every(c => c.mapTrails.length === 2) && document.querySelectorAll('#map-human .map-past').length === 1 && PARTY[0].mapFog.m['map-human'].length < 90), 'journeys stay on the map as a faint trail, and clear the fog they cross');
    t.ok(await p.evaluate(() => /Blossom Shire to Ironblood/.test(document.querySelector('#map-human .map-past title').textContent)), 'a past leg says where it went');
    t.ok(await p.evaluate(() => { const f = calFests(20); return f.some(e => /Blossom Fair/.test(e.t) && e.day === 30) && /Pangea|Jianghu|Dragonfall/.test(calWxHTML(20)) && calWx(20).text === calWx(20).text; }), 'the calendar has each land\'s festivals and the day\'s weather');
    p = await t.open('tools', p); await p.evaluate(() => { HC = []; setRole('dm'); calOpen(); }); await p.waitForTimeout(200);
    t.ok(await p.evaluate(() => /Weather today/.test($('cal').innerText) && /Blossom Fair/.test($('cal').innerText)), 'the calendar shows the weather and the coming festival');
    p = await t.open('shop', p); await p.evaluate(() => { HC = []; setRole('dm'); SHOPST = null; store.set('shop', { size: 2 }); mapToAll('jhStand', { t: Date.now(), s: { 'House Baek': 2, 'House Hwarin': -2 } }); renderShop(); }); await p.waitForTimeout(200);
    await p.selectOption('select[onchange^="standShop"]', 'House Baek'); await p.waitForTimeout(100);
    t.eq(await p.evaluate(() => [SHOPST.fac, SHOPST.adj]), ['House Baek', -10], 'a friendly faction\'s town sells cheaper');
    await p.selectOption('select[onchange^="standShop"]', 'House Hwarin'); await p.waitForTimeout(100);
    t.eq(await p.evaluate(() => SHOPST.adj), 25, 'a hostile one dearer');
    t.ok(await p.evaluate(() => { let hit = 0, hunt = 0; for (let i = 0; i < 60; i++) { const R = rng32(i); const h = jhHook(R); if (h && /friend of House Baek/.test(h.text)) hit++; const e = jhTravelEvent(rng32(i + 99)); if (/Hunters of <b>House Hwarin/.test(e)) hunt++; } return hit > 0 && hunt > 0; }), 'friends send work, and enemies send hunters');
    p = await t.open('realms', p); await p.evaluate(() => { setRole('player'); renderRealms(); }); await p.waitForTimeout(300);
    const k = await p.evaluate(() => { const d = document.getElementById('know'); return d && d.open && d.innerText; });
    t.ok(k && /Day \d+/.test(k) && /Riverend/.test(k) && /House Baek/.test(k) && /Honoured/.test(k) && /Blossom Shire to Ironblood/.test(k), 'a player sees what the party knows: the day, where it is, who knows it, its journeys');
  } },
  { name: 'world 3: laws on the map and in the travel planner, bounties and hunters, trade runs, the rumour board, weather in combat, the filtering key, print', run: async t => {
    let p = await t.open('realms');
    await p.evaluate(() => { HC = []; PARTY.length = 0; PARTY.push({ id: 'b1', name: 'Ara', gear: [], inv: [['Ironblood ore', 3]] }, { id: 'b2', name: 'Bo', gear: [], inv: [] }); saveParty(); store.set('clock', { day: 280, min: 480, lights: [] }); store.set('journal', []); store.set('lootpool', {}); setRole('dm'); TRV.a = 'Blossom Shire'; TRV.b = 'Ironblood'; renderRealms(); });
    await p.waitForTimeout(300);
    t.ok(/Law: Governance, sworn as the Oath of the Vein/.test(await p.getAttribute('#map-human > .mapx .rmap-pin[data-pin="Ironblood"]', 'title')), 'a capital\'s pin shows its law');
    t.ok(await p.evaluate(() => /The Laws of Pangea/.test($("laws").textContent) && /Continental Assembly/.test($("laws").textContent)), 'the laws panel, with the Compact');
    t.ok(/Ara carries Ironblood ore, and Ironblood forbids carrying the Vein/.test(await p.innerText('#trv')), 'the planner warns about outlawed cargo');
    await p.evaluate(() => { bountyAdd('Ironblood', 300, 'smuggled ore'); TRV.a = 'Blossom Shire'; TRV.b = 'Ironblood'; trvDraw(); });
    t.ok(/Wanted: Ironblood has 300 gp/.test(await p.innerText('#trv')) && /Ironblood/.test(await p.innerText('#bounty')), 'a bounty shows in the planner and its panel');
    t.ok(await p.evaluate(() => { let h = 0; for (let i = 0; i < 12; i++) { trvRoll(); if (/Bounty hunters sent by/.test($('trv-log').innerText)) h++; } return h > 0; }), 'hunters come on the road to a land that wants the party');
    await p.evaluate(() => { TRD8.g = 'Grain'; TRD8.q = 20; trvDraw(); trvRoll(); });
    const tr = await p.innerText('#trv-log'); t.ok(/The cargo: 20 loads of Grain/.test(tr) && /(profit|loss) of/.test(tr), 'a trade run rolls its profit');
    t.ok(await p.evaluate(() => { const G = GOODS.find(g => g[0] === 'Grain'), P = trvPlaces(); return tradePrice(G, P.find(x => x[1] === 'Blossom Shire'), 100) < tradePrice(G, P.find(x => x[1] === 'Ironblood'), 100); }), 'grain is cheap in the Shire and dear in Ironblood');
    await p.evaluate(() => { TRV.last.net = 50; TRV.last.looted = 0; tradeLoot(); }); t.eq(await p.evaluate(() => lootPool().gp), 50, 'profit goes to the loot pool');
    await p.evaluate(() => { trvSave(); }); t.ok(await p.evaluate(() => /Trade: 20 loads of Grain/.test(store.get('journal', []).slice(-1)[0].body)), 'the trade goes in the journal');
    await p.evaluate(() => bountyEnd(bountyAll()[0].id, 1)); t.eq(await p.evaluate(() => bountyAll().length), 0, 'a bounty is paid off');
    await p.evaluate(() => { standAdd('House Hwarin', -3); }); t.ok(await p.evaluate(() => bountyAll().some(b => b.on === 'House Hwarin')), 'blood enemies post a bounty themselves');
    await p.evaluate(() => { bountyAdd('Ironblood', 100, ''); rumourRoll('Ironblood'); });
    const rm = await p.innerText('#rumour'); t.ok(/True/.test(rm) && /Half-true/.test(rm) && /False/.test(rm) && /wanted notice from Ironblood/.test(rm), 'three rumours, labelled, with the wanted notice');
    await p.click('#map-human [data-mkf="Dungeon"]');
    t.ok(await p.evaluate(() => [...document.querySelectorAll('#map-human > .mapx .rmap-pin[data-g="Dungeon"]')].every(x => getComputedStyle(x).display === 'none')), 'the key hides dungeons');
    await p.fill('#map-human [data-mapq]', 'riverend');
    t.ok(await p.evaluate(() => document.querySelector('#map-human > .mapx .rmap-pin[data-pin="Riverend"]').classList.contains('mk-hit') && document.querySelector('#map-human > .mapx').classList.contains('mk-q')), 'the search lights up a place');
    t.eq(await p.$$eval('#map-human > .sec-h [data-mapprint]', x => x.length), 2, 'print buttons, and a players\' copy for the DM');
    await p.evaluate(() => { window.print = () => { window.__pr = [document.body.classList.contains('map-print'), document.body.classList.contains('map-pl'), $('map-human').classList.contains('map-print-on')]; }; });
    await p.click('#map-human > .sec-h [data-mapprint][data-pl]'); t.eq(await p.evaluate(() => window.__pr), [true, true, true], 'printing marks the page and the map');
    p = await t.open('combat', p); await p.evaluate(() => { HC = []; store.set('clock', { day: 280, min: 480, lights: [] }); store.set('cbwx', true); renderCombat(); }); await p.waitForTimeout(150);
    t.ok(await p.evaluate(() => /Weather/.test(document.querySelector('.cb-wx').innerText) && /Winter/.test(document.querySelector('.cb-wx').innerText)), 'the calendar\'s weather is in the combat tracker');
    t.ok(await p.evaluate(() => { const o = CB_WX.find(x => x[0].test('A blizzard: the party digs in')); return o && /Difficult terrain/.test(o[1]); }), 'a blizzard has its effect');
    await p.click('.cb-wx button'); t.ok(await p.evaluate(() => document.querySelector('.cb-wx.off') && store.get('cbwx') === false), 'the DM turns it off');
  } },
  { name: 'phone: the travel planner, map tools, crystal market, Forge core and harvest list fit the screen', phone: true, run: async t => {
    const fits = p => p.evaluate(() => { const W = innerWidth, bad = [...document.querySelectorAll('.trv,.map-dm,.jh-mkt,.jh-fc,.jh-hv,.mapx,.laws,.bounty,.rumour,.trade,.mk-key')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > W + 1); }).map(e => e.className); return { over: document.scrollingElement.scrollWidth - W, bad }; });
    let p = await t.open('realms'); await p.evaluate(() => { HC = []; setRole('dm'); PARTY.length = 0; PARTY.push({ id: 'h1', name: 'Ara', cls: 'Ranger', level: 5, abil: { wis: 14 }, coins: { gp: 900 }, gear: [], inv: [['Mana core: Murky Core (Clear)', 1]] }); saveParty(); TRV.a = 'Blossom Shire'; TRV.b = 'Hwaseong'; renderRealms(); }); await p.waitForTimeout(300);
    let r = await fits(p); t.ok(r.over <= 1 && !r.bad.length, 'Realms: ' + JSON.stringify(r));
    p = await t.open('shop', p); await p.evaluate(() => { HC = []; SHOPST = null; store.set('shop', { size: 4 }); renderShop(); }); await p.waitForTimeout(200);
    r = await fits(p); t.ok(r.over <= 1 && !r.bad.length, 'Shop: ' + JSON.stringify(r));
    p = await t.open('forge', p); await p.evaluate(() => { document.querySelector('.jh-fc').open = true; }); r = await fits(p); t.ok(r.over <= 1 && !r.bad.length, 'Forge: ' + JSON.stringify(r));
    p = await t.open('combat', p); await p.evaluate(() => { store.set('corequeue', []); jhQueueCores([MONSTERS.find(m => m.n === 'Mist-Walker Tiger')]); renderCombat(); }); await p.waitForTimeout(150);
    r = await fits(p); t.ok(r.over <= 1 && !r.bad.length && await p.$$eval('.jh-hvl li', x => x.length) === 1, 'Combat: ' + JSON.stringify(r));
  } },
];

