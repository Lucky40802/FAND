// The Forge: old designs upgrade once to the level-scaled numbers, and the DM forge makes gear for anyone.
module.exports = [
  { name: 'old forged items upgrade once and stay upgraded', run: async t => {
    let p = await t.open('forge');
    const info = await p.evaluate(() => { const v = MATS.find(m => m.n === 'Void Iron'); return { lp: assignParts('Longsword', [v]), ap: assignParts('Cuirass', [v]), il: v.il }; });
    const designs = [
      { n: 'Old Void Longsword', base: 'Longsword', parts: info.lp, il: info.il, dmg: '16d10 + 5 slashing', vers: '16d12 + 3', atk: 2, forged: { q: 'Fine' }, mats: ['Void Iron'], cat: 'Sword' },
      { n: 'Old Void Cuirass', base: 'Cuirass', parts: info.ap, il: info.il, ac: 7, forged: { q: 'Standard' }, mats: ['Void Iron'], cat: 'Armor' }];
    await p.evaluate(d => localStorage.setItem('fand.designs', JSON.stringify(d)), designs);
    p = await t.open('forge', p);
    const a = await p.evaluate(() => DESIGNS.map(d => [d.n, d.dmg || d.ac, d.lvV]));
    t.ok(a.every(x => x[2] === 2), 'both marked upgraded: ' + JSON.stringify(a));
    t.ok(a[0][1] !== '16d10 + 5 slashing', 'the longsword damage was rescaled');
    p = await t.open('forge', p);
    const b = await p.evaluate(() => DESIGNS.map(d => [d.n, d.dmg || d.ac, d.lvV]));
    t.eq(b, a, 'a second load changes nothing');
  } },
  { name: 'DM forge makes an item for the DM or a player', run: async t => {
    const p = await t.open('forge');
    // stand in for an unlocked DM (an empty hidden-content set; no passphrase needed)
    await p.evaluate(() => { PARTY.push({ id: 'pc1', name: 'Ara', level: 5, gear: [], inv: [] }); saveParty(); HC = []; renderForge(); });
    await p.click('.fg-dmbar button:has-text("DM forge")'); await p.waitForTimeout(300);
    t.ok(await p.evaluate(() => forgeDM()), 'DM forge switched on');
    await p.evaluate(() => { FORGE.base = 'Longsword'; FORGE.parts = {}; BASES.Longsword.slots.forEach(sl => { if (sl.optional) return; const m = MATS.find(m => slotFit(sl, m).lv === 'good'); if (m) FORGE.parts[sl.id] = m.n; }); saveForge(); renderForge(); });
    await p.selectOption('#ff-who', 'pc1'); await p.waitForTimeout(200);
    const n0 = await p.evaluate(() => DESIGNS.length);
    await p.click('button:has-text("Make it")'); await p.waitForTimeout(1500);
    t.eq(await p.evaluate(n0 => DESIGNS.length - n0, n0), 1, 'one new design');
    t.eq(await p.evaluate(() => PARTY.find(x => x.id === 'pc1').gear.length), 1, 'Ara holds it');
  } },
  { name: 'commission board: open to players, delivered from a character\'s pack or gear', run: async t => {
    const p = await t.open('forge');
    const r = await p.evaluate(() => { setRole('player'); HC = null; PARTY.length = 0; FCOMM = []; saveComm();
      const B = fcBoard(), o = Object.assign({}, B[0], { q: 'Standard', tier: 1 });
      PARTY.push({ id: 'cm1', name: 'Ara', gear: [], inv: [[o.base, 2]], coins: { gp: 0 } }, { id: 'cm2', name: 'Bo', gear: [], inv: [] }); saveParty();
      FCOMM.push(Object.assign({}, o, { took: Date.now() })); saveComm(); renderForge();
      const board = [...document.querySelectorAll('#content section.sec h3')].some(h => /Commission board/.test(h.textContent));
      const btn = [...document.querySelectorAll('button')].find(b => /Deliver from Ara/.test(b.textContent));
      return { board, btn: !!btn, id: o.id, base: o.base, take: [...document.querySelectorAll('button')].some(b => b.textContent === 'Take') };
    });
    t.ok(r.board && r.take, 'a player sees the board and can take an order');
    t.ok(r.btn, 'a carried item can be delivered from the pack');
    await p.click('button:has-text("Deliver from Ara")'); await p.waitForTimeout(200);
    const a = await p.evaluate(id => { const c = PARTY.find(x => x.id === 'cm1'); return { q: (c.inv[0] || [])[1], gp: c.coins.gp, done: !!FCOMM.find(x => x.id === id).done }; }, r.id);
    t.ok(a.q === 1 && a.gp > 0 && a.done, 'one leaves the pack, the reward is paid, the order is delivered: ' + JSON.stringify(a));
    t.ok(await p.evaluate(b => fcCarried({ base: b, q: 'Masterwork', tier: 3 }).length, r.base) === 0, 'a plain item does not satisfy a finer or deeper order');
  } },
  { name: 'commission board: fifteen orders, restocked on demand, carried over as the calendar moves', run: async t => {
    const p = await t.open('forge');
    const r = await p.evaluate(() => { HC = null; setRole('player'); PARTY.length = 0; saveParty(); FCOMM = []; saveComm(); store.set('fcboard', null); store.set('clock', { day: 10, min: 480, lights: [] });
      const a = fcBoard().map(o => o.id), first = a.length;
      fcTake(a[0]); fcRestock(); const b = fcBoard();
      const restocked = b.length === 16 && b.some(o => o.id === a[0]) && !b.some(o => o.id === a[1]);
      const keep = b.find(o => o.id !== a[0]); keep.until = 40; const gone = b.find(o => o.id !== a[0] && o !== keep); gone.until = 12;
      store.set('fcboard', { day: 10, list: b }); store.set('clock', { day: 24, min: 480, lights: [] });
      const c = fcBoard();
      return { first, restocked, carried: c.some(o => o.id === keep.id), expired: !c.some(o => o.id === gone.id), taken: c.some(o => o.id === a[0]), max: c.filter(o => !fcTaken(o)).length <= 15, day: store.get('fcboard').day };
    });
    t.eq(r.first, 15, 'fifteen orders on a new board');
    t.ok(r.restocked, 'restock puts up fifteen new orders and keeps the taken one');
    t.ok(r.carried && r.expired && r.taken && r.max, 'two weeks on: an open order carries over, an old one runs out, a taken one stays: ' + JSON.stringify(r));
    t.eq(r.day, 24, 'the board moves on by whole weeks');
    await p.evaluate(() => renderForge()); await p.click('button:has-text("Restock the board")'); await p.waitForTimeout(200);
    t.ok(await p.evaluate(() => /Open until/i.test($('content').innerText) && /day \d+/.test($('content').innerText)), 'each order shows how long it stays up');
  } },
  { name: 'commission board: shared through the characters, so every screen sees the same orders', run: async t => {
    const p = await t.open('forge');
    const r = await p.evaluate(() => { HC = null; setRole('player'); PARTY.length = 0; PARTY.push({ id: 'sh1', name: 'Ara', gear: [], inv: [] }, { id: 'sh2', name: 'Bo', gear: [], inv: [] }); saveParty();
      FCOMM = []; store.set('commissions', []); store.set('fcboard', null); store.set('clock', { day: 30, min: 480, lights: [] });
      const L = fcBoard(), id = L[2].id; fcTake(id);
      const onChars = PARTY.every(c => c.fcShared && c.fcShared.list.length === 15 && c.fcShared.comm.some(x => x.id === id));
      // another screen restocks: a newer copy on the characters, then this browser's own copy is stale
      const other = { t: Date.now() + 5000, day: 30, list: fcGen(15, 30).concat([L[2]]), comm: [Object.assign({}, L[2], { took: 1 })] };
      PARTY.forEach(c => { c.fcShared = other; }); store.set('fcboard', { day: 30, list: [] });
      const seen = fcBoard();
      return { onChars, pulled: seen.length === 16 && seen.some(o => o.id === other.list[0].id), taken: fcTaken(L[2]), local: store.get('commissions', []).length };
    });
    t.ok(r.onChars, 'the board and the taken order are on every character');
    t.ok(r.pulled && r.taken && r.local === 1, 'a newer board from another screen replaces this one: ' + JSON.stringify(r));
    await p.evaluate(() => { fcDrop(FCOMM[0].id); }); t.ok(await p.evaluate(() => PARTY.every(c => c.fcShared.comm.length === 0)), 'dropping an order reaches everyone');
  } },
];
