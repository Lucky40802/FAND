// The offline worker reuses the files the first page just downloaded (versioned, so they never change) instead of fetching
// them a second time; unversioned pages are still fetched fresh.
module.exports = [
  { name: 'first visit: the offline worker does not download the data a second time', run: async t => {
    const sw = require('fs').readFileSync(require('path').join(__dirname, '..', '..', '..', 'site', 'sw.js'), 'utf8');
    t.ok(/cache:\/\[\?&\]v=\/\.test\(f\)\?"force-cache":"reload"/.test(sw), 'versioned files use the copy already downloaded; pages are fetched fresh');
    t.ok(/"data\/core\.js\?v=/.test(sw) && /"app\.js\?v=/.test(sw), 'and the data and app are versioned');
  } },,
  { name: 'an open tab checks for a new version when it comes back into view, at most every 5 minutes', run: async t => {
    const p = await t.open('index');
    const n = await p.evaluate(async () => {
      if (typeof swCheck !== 'function') return -1;
      let calls = 0; navigator.serviceWorker.getRegistration = () => Promise.resolve({ update: () => { calls++; return Promise.resolve(); } });
      swCheck(true); await new Promise(r => setTimeout(r, 50));
      document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 50));
      return calls;
    });
    t.eq(n, 1, 'one check now, none again within 5 minutes');
    t.ok(await p.$('#upd'), 'the update banner is on the page');
  } },,
  { name: 'a data file that fails to load is fetched again, and the app never runs without it', run: async t => {
    const p = await t.ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    let n = 0; await p.route(/data\/core\.js/, r => { if (++n <= 2) r.abort(); else r.continue(); });
    await p.goto(t.base + 'bestiary.html', { waitUntil: 'load', timeout: 60000 });
    await p.waitForFunction(() => typeof renderTab === 'function' && typeof META !== 'undefined' && document.getElementById('content').children.length > 0, null, { timeout: 60000 });
    t.ok(n >= 3, 'the data file was asked for again after failing (' + n + ' requests)');
    t.eq(errs, [], 'no script errors');
  } },
];
