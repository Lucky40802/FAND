// Martial Cultivation: the mana path for melee classes, its rules on the Classes page, the sheet box with the technique
// builder, rests, breakthroughs, and the Central Archives on the new continent.
const fighter = (lv) => { PARTY.length = 0; PARTY.push({ id: 'f1', name: 'Kael', cls: 'Fighter', level: lv, abil: { str: 16, con: 14 }, saveB: { con: 5 }, hp: 40, hpMax: 40, gear: [], inv: [] }, { id: 'w1', name: 'Ara', cls: 'Wizard', level: 5, gear: [], inv: [] }); saveParty(); SHEET_ID = 'f1'; SHEET_TAB = 'fand'; store.set('dicelog', []); store.set('dice3d', false); renderSheet(); };
module.exports = [
  { name: 'cultivation: the rules on the Classes page, with the Central Archives', run: async t => {
    const p = await t.open('classes');
    await p.evaluate(() => { const d = document.getElementById('cultivation'); d.open = true; });
    const txt = await p.innerText('#cultivation');
    t.ok(/Martial Cultivation/.test(txt) && /Tempered Body/.test(txt) && /Transcendence/.test(txt) && /Lunge/.test(txt) && /Stun/.test(txt), 'realms, forms and effects are listed');
    t.ok(/The Central Archives/.test(txt) && /new continent in the Human Realm/.test(txt) && /Breakthrough Halls/.test(txt), 'and where the path is kept');
  } },
  { name: 'cultivation on the sheet: walk the path, design a technique, use it, rest, break through', run: async t => {
    const p = await t.open('sheet');
    await p.evaluate(fighter, 5); await p.waitForTimeout(150);
    await p.click('.cu-box button:has-text("Walk the path")'); await p.waitForTimeout(150);
    t.ok(/Mana\s*7\s*\/\s*7/.test(await p.innerText('.cu-box')), 'a level 5 Fighter with Con 14 has 7 mana');
    await p.click('.cu-box button:has-text("New technique")'); await p.waitForTimeout(150);
    await p.fill('#cub-n', 'Crimson Lotus Strike'); await p.dispatchEvent('#cub-n', 'change');
    await p.click('#cub [data-cp="power"]'); await p.waitForTimeout(80);
    t.ok(/4 mana/.test(await p.innerText('.cub-sum')) && /2d6 extra fire damage/.test(await p.innerText('.cub-sum')), 'Strike + Flame + 2 Power: 4 mana, 2d6 fire');
    await p.click('#cub [data-cp="stun"]'); await p.waitForTimeout(80);
    t.ok(/Tempered Body allows 2 effects/.test(await p.innerText('.cub-err')) && await p.isDisabled('#cub-save'), 'a third effect is too many for Tempered Body');
    await p.click('#cub [data-cx="stun"]'); await p.waitForTimeout(80);
    await p.click('#cub-save'); await p.waitForTimeout(150);
    t.ok(/Crimson Lotus Strike/.test(await p.innerText('.cu-box')), 'saved on the sheet');
    await p.click('.cu-box button:has-text("Use")'); await p.waitForTimeout(200);
    t.eq(await p.evaluate(() => [cultLeft(PARTY[0]), (store.get('dicelog')[0] || {}).e]), [3, 'Crimson Lotus Strike · 2d6'], 'using it spends 4 mana and rolls 2d6');
    await p.evaluate(() => { charRest(PARTY[0], 'short'); saveParty(); }); t.eq(await p.evaluate(() => cultLeft(PARTY[0])), 7, 'a short rest brings back half (4)');
    await p.evaluate(() => { cultSpend('f1', 7); charRest(PARTY[0], 'long'); }); t.eq(await p.evaluate(() => cultLeft(PARTY[0])), 7, 'a long rest brings back all of it');
    t.ok(/7 \/ 7\s*mana/i.test(await p.evaluate(() => { SHEET_TAB = 'core'; renderSheet(); return document.querySelector('.pk-card').innerText; })), 'mana is on the play card');
    // level 11: the breakthrough to Open Meridians
    await p.evaluate(() => { PARTY[0].level = 11; saveParty(); SHEET_TAB = 'fand'; renderSheet(); });
    t.ok(/breakthrough to Open Meridians/.test(await p.innerText('.cu-box')), 'at level 11 the breakthrough is offered');
    await p.evaluate(() => { Math.random = () => 0.99; }); await p.click('.cu-box button:has-text("Attempt the breakthrough")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [cultRealm(PARTY[0]), cultR(PARTY[0])[3], cultMax(PARTY[0])]), [2, 'd8', 15], 'a 20 succeeds: Open Meridians, d8, 11 + 2×2 = 15 mana');
    await p.evaluate(() => { SHEET_ID = 'w1'; renderSheet(); }); t.ok(!(await p.isVisible('.cu-box')), 'a Wizard has no cultivation box');
  } },
  { name: 'the Central Archives: in search, and on the Human Realm\'s places, waiting for the new map', run: async t => {
    let p = await t.open('index');
    await p.keyboard.press('Control+k'); await p.fill('#pq', 'central archives'); await p.waitForTimeout(250);
    t.ok(/Central Archives/.test(await p.innerText('#pres')), 'search finds it under Places');
    p = await t.open('realms', p); await p.waitForTimeout(300);
    const txt = await p.evaluate(() => document.getElementById('content').innerText);
    t.ok(/The Jianghu, the murim continent \(map to come\)/i.test(txt) && /The Central Archives/.test(txt), 'listed with the Human Realm\'s places, map to come');
  } },
];
