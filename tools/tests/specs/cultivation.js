// Martial Cultivation: the mana path for melee classes, its rules on the Classes page, the sheet box with the technique
// builder, rests and breakthroughs. The Central Archives is the site's archive, not a place in the world.
const fighter = (lv) => { PARTY.length = 0; PARTY.push({ id: 'f1', name: 'Kael', cls: 'Fighter', level: lv, abil: { str: 16, con: 14 }, saveB: { con: 5 }, hp: 40, hpMax: 40, gear: [], inv: [] }, { id: 'w1', name: 'Ara', cls: 'Wizard', level: 5, gear: [], inv: [] }); saveParty(); SHEET_ID = 'f1'; SHEET_TAB = 'fand'; store.set('dicelog', []); store.set('dice3d', false); renderSheet(); };
module.exports = [
  { name: 'cultivation: the rules on the Classes page, with the Central Archives', run: async t => {
    const p = await t.open('classes');
    await p.evaluate(() => { const d = document.getElementById('cultivation'); d.open = true; });
    const txt = await p.innerText('#cultivation');
    t.ok(/Martial Cultivation/.test(txt) && /Tempered Body/.test(txt) && /Transcendence/.test(txt) && /Lunge/.test(txt) && /Stun/.test(txt), 'realms, forms and effects are listed');
    t.ok(/Central Archives/.test(txt) && !/new continent in the Human Realm/.test(txt), 'it points to the Archives\' bookcase, with no place in the world');
  } },
  { name: 'cultivation on the sheet: walk the path, design a technique, use it, rest, break through', run: async t => {
    const p = await t.open('sheet');
    await p.evaluate(fighter, 5); await p.waitForTimeout(150);
    await p.click('.cu-box button:has-text("Walk the path")'); await p.waitForTimeout(150);
    t.ok(/Mana\s*7\s*\/\s*7/.test(await p.innerText('.cu-box')), 'a level 5 Fighter with Con 14 has 7 mana');
    await p.click('.cu-box button:has-text("New technique")'); await p.waitForTimeout(150);
    await p.fill('#cub-n', 'Crimson Lotus Strike'); await p.dispatchEvent('#cub-n', 'change');
    await p.click('#cub [data-cp="power"]'); await p.waitForTimeout(80);
    t.ok(/\b4\s*mana/.test(await p.innerText('.cub-spread')) && /2d6 extra fire damage/.test(await p.innerText('.cub-sum')), 'Strike + Flame + 2 Power: 4 mana (in the stat spread), 2d6 fire');
    // the builder stops at the realm's limit (2026-12-04): a third effect can't be added, and the button says why
    t.ok(await p.isDisabled('#cub [data-cp="stun"]') && /Tempered Body holds 2 effects/.test(await p.getAttribute('#cub [data-cp="stun"]', 'title')), 'a third effect is too many for Tempered Body');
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
    await p.click('button:has-text("Meditate and break through")'); await p.waitForTimeout(150);
    t.eq(await p.evaluate(() => [cultRealm(PARTY[0]), cultR(PARTY[0])[3], cultMax(PARTY[0])]), [2, 'd8', 16], 'a 20 succeeds: Open Meridians, d8, (11 + 2×2) × 1.1 for a balanced focus = 16 mana');
    await p.evaluate(() => { SHEET_ID = 'w1'; renderSheet(); }); t.ok(!(await p.isVisible('.cu-box')), 'a Wizard has no cultivation box');
  } },
  { name: 'the Central Archives: the site\'s archive, not a place on the map', run: async t => {
    const p = await t.open('realms'); await p.waitForTimeout(300);
    const txt = await p.evaluate(() => document.getElementById('content').innerText);
    t.ok(!/On the new continent \(map to come\)/i.test(txt) && !/The Central Archives/.test(txt), 'the Human Realm\'s places do not list it');
  } },
];
