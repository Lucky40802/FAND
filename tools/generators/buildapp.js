// Rebuilds app/FAND.html: takes the data arrays from the current FAND.html, cleans and enriches them,
// and wraps them in the UI from tools/app/template.html. Safe to rerun (every step is idempotent).
// Usage (from the tools folder):  node generators/buildapp.js        dry run, prints a report
//                                 node generators/buildapp.js go     writes app/FAND.html
//                                 node generators/buildapp.js go <in.html> <out.html>
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..', '..');
var MODE = process.argv[2] || 'dry';
var IN = process.argv[3] || path.join(ROOT, 'app', 'FAND.html');
var OUT = process.argv[4] || IN;
var TEMPLATE = path.join(__dirname, '..', 'app', 'template.html');
var R = require(path.join(__dirname, '..', 'data', 'realms.js'));
var all = require(path.join(__dirname, '..', 'data', 'all.json'));
var t = fs.readFileSync(IN, 'utf8');
var log = [];

// ---- read a `const NAME=` literal out of the page (same scan as checks/htmlscan2.js)
function span(name) {
  var m = new RegExp('(const|let|var)\\s+' + name + '\\s*=').exec(t); if (!m) return null;
  var s = t.indexOf('=', m.index) + 1; while (/\s/.test(t[s])) s++;
  // a packed list (see packMats): the unpacking function, then its two arguments as JSON
  if (t.startsWith('(function(T,R)', s)) {
    var k = t.indexOf('return R})(', s) + 'return R})('.length, fn = t.slice(s + 1, k - 2);
    var a1 = jsonAt(k), a2 = jsonAt(a1.end + 2);
    return new Function('return ' + fn)()(a1.v, a2.v);
  }
  return jsonAt(s).v;
}
function jsonAt(s) {
  var depth = 0, j = s;
  for (; j < t.length; j++) {
    var ch = t[j];
    if (ch === '"' || ch === "'") { var q = ch; j++; while (t[j] !== q) { if (t[j] === '\\') j++; j++; } continue; }
    if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') { depth--; if (depth === 0) break; }
  }
  return { v: JSON.parse(t.slice(s, j + 1)), end: j };
}
var D = {};
var ATLAS0 = require(path.join(__dirname, '..', 'data', 'realm-atlas.js'));
var PR0 = require(path.join(__dirname, '..', 'data', 'properties.js'));
['BPS', 'SPELLS', 'MATS', 'MONSTERS', 'SUBS', 'GODS', 'DEMONS', 'PATRONS', 'MAT_FX'].forEach(function (k) {
  D[k] = span(k); if (!D[k]) throw new Error('missing ' + k + ' in ' + IN);
});

// ---- realms
var CODE = {}; R.order.forEach(function (c) { CODE[R.name(c)] = c; });
var BASE = { Hu: 5, My: 50, He: 500, Hv: 500, Ch: 2500, Ab: 10000, In: 50000, Ou: 100000 };
function rarity(c, g) {
  var x = R.tier(c);
  if (x === 1) return g <= 5 ? 'Common' : 'Uncommon';
  if (x === 2) return g <= 5 ? 'Uncommon' : 'Rare';
  if (x === 3) return g <= 5 ? 'Rare' : 'Very Rare';
  if (x === 4) return 'Very Rare';
  if (x === 5) return g <= 5 ? 'Very Rare' : 'Legendary';
  if (x <= 7) return 'Legendary';
  return 'Artifact';
}
function price(c, g, ty) { var b = BASE[c]; if (!b) return 0; var v = b * g * (g >= 9 ? 2 : 1); return ty === 'U' ? Math.max(1, Math.round(v / 5)) : v; }
function parseGrade(s) { var m = /^(.+) (\d+)$/.exec(String(s || '').trim()); return m && CODE[m[1]] ? { c: CODE[m[1]], g: +m[2] } : null; }
var REALMS = R.order.map(function (c) {
  return { c: c, n: R.name(c), tier: R.tier(c), page: R.page(c), base: BASE[c] || 0 };
});

// ---- blueprints
var before = D.BPS.length;
D.BPS = D.BPS.filter(function (b) { return !/^-+$/.test(b.n); });
log.push('blueprints: removed ' + (before - D.BPS.length) + ' separator rows');
var fixed = 0;
D.BPS.forEach(function (b) {
  // A past sync stored the material list in the description ("['Oak', 'Steel',…") and spread the
  // first characters of the description across `mats`. Recover the material names; the text is lost.
  if (/^\[/.test(b.ds) && b.mats.every(function (m) { return m.length <= 1; })) {
    var names = [], re = /'([^']+)'/g, m;
    while ((m = re.exec(b.ds))) names.push(m[1]);
    b.mats = names; b.ds = ''; b.lost = 1; fixed++;
  }
  b.mats = b.mats.filter(function (m) { return m && m.length > 1; });
  if (b.lv == null) b.lv = 0;
});
log.push('blueprints: recovered materials on ' + fixed + ' rows whose description was lost');

// ---- strip vault markup that leaked into descriptions ([[links]], **bold**, trailing ---)
function plain(s) {
  return String(s || '').replace(/\[\[[^\]|]*\\?\|([^\]]*)\]\]/g, '$1').replace(/\[\[([^\]]*)\]\]/g, function (m, x) { return x.split('/').pop(); })
    .replace(/\*\*/g, '').replace(/\s+-{3,}\s*$/, '').trim();
}
var cleaned = 0;
D.BPS.concat(D.MATS).forEach(function (x) { var c = plain(x.ds); if (c !== x.ds) { x.ds = c; cleaned++; } });
log.push('descriptions: cleaned markup in ' + cleaned);

// ---- materials
var byName = {}; all.forEach(function (m) { byName[m.n.toLowerCase()] = m; });
var joined = 0;
D.MATS.forEach(function (m) {
  m.src = String(m.src || '').replace(/\s*\|\s*$/, '');
  m.bonus = String(m.bonus || '').replace(/\s*\|\s*$/, '');
  var g = parseGrade(m.gr), a = byName[m.n.toLowerCase()], ty = a ? a.t : '';
  if (g) {
    m.tier = R.tier(g.c); m.g = g.g; m.rank = R.rank(g.c, g.g); m.il = R.level(g.c, g.g);
    m.rar = rarity(g.c, g.g); m.price = price(g.c, g.g, ty);
  }
  var pm = /\(Potency (\d+)\)/.exec(m.prop || ''); if (pm) m.pot = +pm[1];
  if (m.prop) m.pn = m.prop.split(' (Potency')[0];
  if (pm && g) {
    var pk = PR0.keyOf(m.pn);
    if (pk) { m.pot = PR0.potency(g.c, g.g); m.prop = m.pn + ' (Potency ' + m.pot + '): ' + PR0.fillAt(pk, m.pot); }
    else if (!m.p50) { m.p50 = 1; m.pot = Math.min(50, m.pot * 5);  // once only: the build reads its own last output
      m.prop = PR0.potText(m.prop.replace(/\(Potency \d+\)/, '(Potency ' + m.pot + ')')); }
  }
  if (a) {
    joined++;
    m.ty = R.TYPES[ty] || m.cat;
    var x = a.x || {};
    if (x.from) m.from = [x.from].concat(x.also || []).filter(function (v, i, arr) { return v && arr.indexOf(v) === i; });
    if (x.where) m.where = x.where;
    if (x.by) m.by = x.by;
    if (x.used) m.used = x.used;
    if (x.use) m.use = x.use;
    if (ty === 'U') m.supply = 1;
    m.tc = ty;
  }
});
log.push('materials: ' + D.MATS.length + ', ' + joined + ' joined to data/all.json');

// ---- monsters: split the one-line description into fields
var MRE = /^(.+?) (\d+) · (?:CR ([\d\/]+) · )?(.+?)\. (.*?)\s*Drops: (.*)\.$/;
var mp = 0;
D.MONSTERS.forEach(function (m) {
  var x = MRE.exec(m.ds || ''); if (!x) return;
  mp++;
  m.realm = x[1]; m.g = +x[2]; m.tier = CODE[x[1]] ? R.tier(CODE[x[1]]) : 0;
  if (x[3]) { m.cr = x[3]; m.book = x[4]; } else { m.hab = x[4]; m.hb = 1; }
  m.txt = x[5];
  var drops = [], dre = /([^,]+?) \(([A-Za-z ]+?) (\d+)\)/g, d;
  while ((d = dre.exec(x[6]))) drops.push([d[1].trim(), d[2] + ' ' + d[3]]);
  m.drops = drops;
});
log.push('monsters: parsed ' + mp + ' of ' + D.MONSTERS.length);

// ---- mythological creatures (data/myth.js), rebuilt on every run
D.MONSTERS = D.MONSTERS.filter(function (m) { return !m.myth && !m.deep; });
var haveMon = {}; D.MONSTERS.forEach(function (m) { haveMon[m.n.toLowerCase()] = 1; });
function crBand(cr) { var b = [[0.5, 1], [2, 2], [4, 3], [6, 4], [8, 5], [11, 6], [14, 7], [17, 8], [21, 9]]; for (var i = 0; i < b.length; i++) if (cr <= b[i][0]) return b[i][1]; return 10; }
var mythAdded = 0;
require(path.join(__dirname, '..', 'data', 'myth.js')).trim().split('\n').forEach(function (l) {
  if (!l || l.charAt(0) === '/') return;
  var p = l.split('|'); if (p.length < 6 || haveMon[p[0].toLowerCase()]) return;
  var c = p[2], cr = p[1], crn = cr.indexOf('/') > 0 ? +cr.split('/')[0] / +cr.split('/')[1] : +cr;
  var mo = { n: p[0], grp: R.name(c) + ' Bestiary', realm: R.name(c), g: crBand(crn), tier: R.tier(c), cr: cr, book: 'Myth', myth: p[3], txt: p[4] + '.', hab: p[5], drops: [] };
  if (p[6]) mo.rel = p[6].split(';').map(function (x) { return x.trim(); }).filter(Boolean);
  if (crn >= 26) mo.gb = 1; // a god-beast
  D.MONSTERS.push(mo);
  haveMon[p[0].toLowerCase()] = 1; mythAdded++;
});
// ---- monsters of the deep realms and their dimensions (data/bestiary-deep.js), rebuilt on every run
var deepAdded = 0, DIMN = {}; ATLAS0.DIMS.forEach(function (d) { DIMN[d.n] = d.realm; });
require(path.join(__dirname, '..', 'data', 'bestiary-deep.js')).trim().split('\n').forEach(function (l) {
  l = l.trim(); if (!l || l.charAt(0) === '/') return;
  var p = l.split('|'); if (p.length < 7 || haveMon[p[0].toLowerCase()]) return;
  var c = p[2], cr = p[1], crn = +cr; if (!R.T[c]) throw new Error('bestiary-deep: bad realm ' + c + ' in ' + p[0]);
  if (p[4] && DIMN[p[4]] !== R.name(c)) throw new Error('bestiary-deep: ' + p[0] + ' names dimension ' + p[4] + ' outside its realm');
  var mo = { n: p[0], grp: R.name(c) + ' Bestiary', realm: R.name(c), g: crBand(crn), tier: R.tier(c), cr: cr, book: 'FAND', hb: 1, deep: 1, plan: p[3], txt: p[5] + '.', hab: p[6], drops: [] };
  if (p[4]) mo.dim = p[4];
  if (crn >= 26) mo.gb = 1;
  D.MONSTERS.push(mo); haveMon[p[0].toLowerCase()] = 1; deepAdded++;
});
log.push('deep-realm monsters: +' + deepAdded);
// ---- monsters of the Jianghu, the murim continent of the Human Realm (data/jianghu.js), rebuilt on every run. Marked deep
// too, so their new corpse parts stay out of the older generators like the deep realms' do.
var jhAdded = 0;
// (with the Murim continent's beasts from data/cultivation.js, in the same form)
require(path.join(__dirname, '..', 'data', 'jianghu.js')).monsters.trim().split('\n').concat((require(path.join(__dirname, '..', 'data', 'cultivation.js')).bestiary || '').trim().split('\n')).forEach(function (l) {
  l = l.trim(); if (!l || l.charAt(0) === '/') return;
  var p = l.split('|'); if (p.length < 5 || haveMon[p[0].toLowerCase()]) return;
  var c = CODE.Human, cr = p[1], crn = cr.indexOf('/') > 0 ? +cr.split('/')[0] / +cr.split('/')[1] : +cr;
  D.MONSTERS.push({ n: p[0], grp: 'Human Bestiary', realm: 'Human', g: crBand(crn), tier: R.tier(c), cr: cr, book: 'FAND', hb: 1, deep: 1, jh: 1, land: 'The Jianghu', plan: p[2], txt: p[3] + '.', hab: p[4], drops: [] });
  haveMon[p[0].toLowerCase()] = 1; jhAdded++;
});
log.push('Jianghu monsters: +' + jhAdded);
// ---- Dragonfall's true-blooded dragons (data/dragonfall.js) and the Jianghu's named masters (data/jianghu.js npcs): they carry
// their own level (lvl), so their rank on the one ladder is right; the masters' secrets stay out of the Bestiary
var dfAdded = 0;
(require(path.join(__dirname, '..', 'data', 'dragonfall.js')).monsters || '').trim().split('\n').forEach(function (l) {
  l = l.trim(); if (!l || l.charAt(0) === '/') return;
  var p = l.split('|'); if (p.length < 6 || haveMon[p[0].toLowerCase()]) return;
  var c = CODE.Human, crn = +p[1];
  var mo = { n: p[0], grp: 'Human Bestiary', realm: 'Human', g: crBand(crn), tier: R.tier(c), cr: p[1], book: 'FAND', hb: 1, deep: 1, df: 1, land: 'Dragonfall Island', lvl: +p[3], plan: p[2], txt: p[4] + '.', hab: p[5], drops: [] };
  if (p[6]) mo.rel = p[6].split(';');
  D.MONSTERS.push(mo); haveMon[p[0].toLowerCase()] = 1; dfAdded++;
});
var MLV = { 3: 9, 4: 16, 5: 30, 6: 50, 7: 70 }, MCR = { 3: '8', 4: '13', 5: '18', 6: '22', 7: '25' };
require(path.join(__dirname, '..', 'data', 'jianghu.js')).npcs.forEach(function (x) {
  if (haveMon[x[0].toLowerCase()]) return;
  D.MONSTERS.push({ n: x[0], grp: 'Human Bestiary', realm: 'Human', g: crBand(+MCR[x[3]]), tier: R.tier(CODE.Human), cr: MCR[x[3]], book: 'FAND', hb: 1, deep: 1, jh: 1, master: 1, land: 'The Jianghu', lvl: MLV[x[3]], plan: 'humanoid', txt: x[1].charAt(0).toUpperCase() + x[1].slice(1) + ': ' + x[4].toLowerCase() + ' of ' + x[2] + '. ' + x[5] + '.', hab: x[2], drops: [] });
  haveMon[x[0].toLowerCase()] = 1; dfAdded++;
});
log.push('Dragonfall dragons and named masters: +' + dfAdded);
D.MONSTERS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
log.push('mythological creatures: +' + mythAdded + ' (Bestiary now ' + D.MONSTERS.length + ')');

// ---- harvest parts: every monster yields every part of its body plan (data/harvest.js). Generated parts are marked gen:1;
// they exist only in this app, not in the vault. Rebuilt from scratch on every run.
var GOD_MAT_OV, matByNameLc;
var HV = require(path.join(__dirname, '..', 'data', 'harvest.js')), PR = require(path.join(__dirname, '..', 'data', 'properties.js'));
D.MATS = D.MATS.filter(function (m) { return !m.gen; });
var matIdx = {}; D.MATS.forEach(function (m) { matIdx[m.n.toLowerCase()] = m; });
var genAdded = 0, kinds = {};
D.MONSTERS.forEach(function (mon) {
  var c = CODE[mon.realm]; if (!c) return;
  var have = (mon.drops || []).slice(), hp = HV.parts(mon);
  mon.body = hp.kind; kinds[hp.kind] = (kinds[hp.kind] || 0) + 1;
  hp.parts.forEach(function (p) {
    var word = p[0].toLowerCase().split(' ').pop();
    if (have.some(function (d) { return d[0].toLowerCase().split(' ').pop() === word; })) return;
    var name = mon.n + ' ' + p[0], g = Math.max(1, Math.min(10, mon.g + p[2]));
    var ex = matIdx[name.toLowerCase()];
    if (!ex) {
      var pr = PR.prop(name, p[1], c, g);
      ex = { n: name, realm: mon.realm, gr: mon.realm + ' ' + g,
        prop: pr.k === 'supply' ? '' : pr.name + ' (Potency ' + pr.P + '): ' + pr.text, gen: 1, tc: p[1], use: p[3], from: [mon.n],
        tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, p[1]), ty: R.TYPES[p[1]] };
      if (pr.k !== 'supply') { ex.pot = pr.P; ex.pn = pr.name; }
      D.MATS.push(ex); matIdx[name.toLowerCase()] = ex; genAdded++;
    }
    have.push([ex.n, ex.gr, 1]);
  });
  mon.drops = have;
});
D.MATS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
var dropCounts = D.MONSTERS.map(function (m) { return (m.drops || []).length; });
log.push('harvest parts: +' + genAdded + ' materials (now ' + D.MATS.length + '); drops per monster ' + Math.min.apply(null, dropCounts) + '-' + Math.max.apply(null, dropCounts) + '; body plans ' + JSON.stringify(kinds));

// parts that only the deep-realm monsters (data/bestiary-deep.js) give stay out of the older generators too (the Blueprints
// past level 20 and the gods' stock pick materials by realm, so new parts would otherwise rename Blueprints people own)
(function () { var deep = {}; D.MONSTERS.forEach(function (m) { if (m.deep) deep[m.n] = 1; }); var n = 0;
  D.MATS.forEach(function (m) { if (m.from && m.from.length && m.from.every(function (x) { return deep[x]; })) { m.instr = 1; n++; } });
  log.push('deep-realm monster parts kept out of the older generators: ' + n); })();
// ---- gathered materials (data/gathered.js): ores, herbs and flora, and small fauna in every realm, with alchemy effects.
(function () {
  var G; try { G = require(path.join(__dirname, '..', 'data', 'gathered.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return; }
  // the realm atlas's dimension materials (data/realm-atlas.js) come in the same way, found only in their dimension
  G = G.concat(ATLAS0.DIMS.reduce(function (a, d) { return a.concat((d.mats || []).map(function (x) { return [x[0], d.realm, x[1], x[2], x[3], d.n + ', a dimension of the ' + d.realm, null, d.n]; })); }, []));
  var have = {}; D.MATS.forEach(function (m) { have[m.n.toLowerCase()] = 1; });
  var CODEK = { ore: 'O', herb: 'W', fauna: 'L', hide: 'F' }, BY = { ore: 'Harvesting (Mining)', herb: 'Harvesting (Foraging)', fauna: 'Scavenging', hide: 'Scavenging' }, added = 0;
  G.forEach(function (r) {
    var name = r[0], realm = r[1], g = Math.max(1, Math.min(10, +r[2] || 1)), kind = r[3], c = CODE[realm];
    if (!c || have[name.toLowerCase()]) return;
    var tc = CODEK[kind] || 'W', pr = PR.prop(name, tc, c, g);
    var ex = { n: name, realm: realm, gr: realm + ' ' + g, prop: pr.k === 'supply' ? '' : pr.name + ' (Potency ' + pr.P + '): ' + pr.text, tc: tc,
      tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, tc), ty: R.TYPES[tc],
      ds: r[4] || '', where: r[5] || '', by: BY[kind] || '', gath: kind, site: 1 };
    if (r[6]) ex.alch = r[6];
    if (r[7]) { ex.dim = r[7]; ex.instr = 1; } // a dimension's materials stay in its own gear, out of the older generated Blueprints
    if (pr.k !== 'supply') { ex.pot = pr.P; ex.pn = pr.name; }
    // instrument materials for bards stay out of the generated blueprints and the gods' stock (only their instruments use them)
    if (/^(virtuoso|devout|wildbound|bloodspark|pactbound|arcanist)$/.test(pr.k)) ex.instr = 1;
    D.MATS.push(ex); have[name.toLowerCase()] = 1; added++;
  });
  D.MATS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
  log.push('gathered materials (ores, herbs, fauna): +' + added);
})();

// ---- spirit herbs of the Murim continent (data/cultivation.js herbs, 2026-12-01): each herb in four ages, as a material of
// the Human Realm found only on the continent. "Frostvein Lotus (1,000-year)": grade by age, and it refines a cultivation
// pill whose bonus is the age's (the sheet reads it). Kept out of the older generated Blueprints like a dimension's materials.
(function () {
  var C = require(path.join(__dirname, '..', 'data', 'cultivation.js')), c = CODE.Human; if (!C.herbs || !c) return;
  var have = {}; D.MATS.forEach(function (m) { have[m.n.toLowerCase()] = 1; });
  var GR = { '10-year': 2, '100-year': 4, '1,000-year': 7, '10,000-year': 10 }, added = 0;
  C.herbs.forEach(function (h) {
    C.herbAges.forEach(function (a) {
      var name = h[0] + ' (' + a[0] + ')', g = GR[a[0]] || 2; if (have[name.toLowerCase()]) return;
      var pr = PR.prop(name, 'W', c, g);
      var ex = { n: name, realm: 'Human', gr: 'Human ' + g, prop: pr.k === 'supply' ? '' : pr.name + ' (Potency ' + pr.P + '): ' + pr.text, tc: 'W',
        tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, 'W'), ty: R.TYPES.W,
        ds: 'A ' + a[0] + ' spirit herb of the Murim continent. ' + h[2] + ' Refined, it makes a +' + a[1] + ' cultivation pill.',
        where: 'The Murim continent: ' + h[1], by: 'Harvesting (Foraging)', gath: 'herb', site: 1, dim: 'The Jianghu', land: 'The Jianghu', herb: { n: h[0], age: a[0], b: a[1] } };
      if (pr.k !== 'supply') { ex.pot = pr.P; ex.pn = pr.name; }
      D.MATS.push(ex); have[name.toLowerCase()] = 1; added++;
    });
  });
  // talisman paper and cinnabar inks (2026-12-05): supplies the Talisman school uses up when it inscribes
  (C.talSupplies || []).forEach(function (t) {
    if (have[t[0].toLowerCase()]) return; var g = t[1];
    D.MATS.push({ n: t[0], realm: 'Human', gr: 'Human ' + g, prop: '', tc: 'U', tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, 'U'), ty: R.TYPES.U,
      ds: t[3] + ' Made on the Murim continent for the Talisman school.', where: 'The Murim continent: talisman shops of Hwaseong and the river towns, and the Vermilion Ink Hall', by: 'Bought, or made by a talisman master', site: 1, dim: 'The Jianghu', land: 'The Jianghu', tal: { lv: t[2] } });
    have[t[0].toLowerCase()] = 1; added++;
  });
  D.MATS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
  log.push('spirit herbs and talisman supplies of the Murim continent: +' + added);
})();

// ---- alloys, the base ores they need, and more herbs (data/alloys.js): an alloy keeps its recipe for the Smelter
(function () {
  var A; try { A = require(path.join(__dirname, '..', 'data', 'alloys.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return; }
  var have = {}; D.MATS.forEach(function (m) { have[m.n.toLowerCase()] = m; });
  var add = function (name, realm, g, tc, extra) {
    var c = CODE[realm], old = have[name.toLowerCase()]; g = Math.max(1, Math.min(10, +g || 1));
    // the build reads its own last output: an alloy, ore, or herb made here before keeps its place but takes today's
    // property rules (a rule added later, like Emberglass's own property, reaches it)
    if (c && old && old.site && (old.alloy || old.recipe || old.gath || /Smelted|Harvesting|Gathering/.test(old.where + ' ' + old.by))) {
      var pr0 = PR.prop(name, tc, c, g); if (pr0.k !== 'supply' && old.pn !== pr0.name) { old.pn = pr0.name; old.pot = pr0.P; old.prop = pr0.name + ' (Potency ' + pr0.P + '): ' + pr0.text; } return 0; }
    if (!c || old) return 0;
    var pr = PR.prop(name, tc, c, g);
    var ex = Object.assign({ n: name, realm: realm, gr: realm + ' ' + g, prop: pr.k === 'supply' ? '' : pr.name + ' (Potency ' + pr.P + '): ' + pr.text, tc: tc,
      tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, tc), ty: R.TYPES[tc], site: 1 }, extra);
    if (pr.k !== 'supply') { ex.pot = pr.P; ex.pn = pr.name; }
    D.MATS.push(ex); have[name.toLowerCase()] = 1; return 1;
  };
  var n = 0;
  A.ores.forEach(function (r) { n += add(r[0], r[1], r[2], 'O', { ds: r[3], where: r[4], by: 'Harvesting (Mining)', gath: 'ore' }); });
  A.alloys.forEach(function (r) { n += add(r[0], r[1], r[2], 'O', { ds: r[4] + ' ' + r[5], where: 'Smelted from ' + r[3].join(', '), by: 'Blacksmithing (Smelting)', recipe: r[3].slice(), alloy: 1 }); });
  A.herbs.forEach(function (r) { n += add(r[0], r[1], r[2], 'W', { ds: r[3], where: r[4], by: 'Harvesting (Foraging)', gath: 'herb', alch: r[5] }); });
  // the Abyss's cursed twins: each keeps a link to the common material it twins, and the common one links back
  D.MATS.forEach(function (m) { if (m.cursed && !(A.cursed || []).some(function (r) { return r[0] === m.n; })) { delete m.cursed; delete m.twin; } delete m.dark; });
  (A.cursed || []).forEach(function (r) { n += add(r[0], r[1], r[2], r[3], { ds: r[5], where: r[6], by: 'Found in the Abyss (Scavenging or Harvesting)', cursed: 1, twin: r[4] }); });
  (A.cursed || []).forEach(function (r) { var c = D.MATS.find(function (m) { return m.n === r[0]; }), b = D.MATS.find(function (m) { return m.n === r[4]; });
    if (c) { c.cursed = 1; c.twin = r[4]; } if (b) b.dark = r[0]; });
  D.MATS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
  log.push('alloys, base ores, and herbs: +' + n);
})();

// ---- filling gaps. Every generated value is marked (dsg, mi) so the site can say it was written by the site,
// and it is only ever written where the vault left the field empty.
var gap = { mon: 0, part: 0, bpMats: 0, bpDs: 0 };
D.MONSTERS.forEach(function (m) { if (!m.ds && m.txt) { m.ds = m.txt; gap.mon++; } });
function article(w) { return /^[aeiou]/i.test(w) ? 'an' : 'a'; }
D.MATS.forEach(function (m) {
  if (!m.gen || m.ds) return;
  var mon = m.from && m.from[0], part = mon ? m.n.slice(mon.length).trim().toLowerCase() : m.n.toLowerCase();
  m.ds = 'The ' + part + ' of ' + article(mon || '') + ' ' + (mon || 'creature') + ', harvested at grade ' + m.g + ' in the ' + m.realm + ' Realm.'
    + (m.use ? ' Crafters use it for ' + m.use.charAt(0).toLowerCase() + m.use.slice(1) + '.' : '');
  m.dsg = 1; gap.part++;
});
// Blueprints with no materials: first, materials the description already names; otherwise a recipe by item
// type, picking vault materials whose Item Level fits the Blueprint's level.
var vaultMats = D.MATS.filter(function (m) { return !m.gen; });
var nameRe = vaultMats.filter(function (m) { return m.n.length >= 4 && /^[A-Z][A-Za-z' -]+$/.test(m.n) && m.n.split(' ').length <= 4; }).sort(function (a, b) { return b.n.length - a.n.length; });
var RECIPE = {
  Sword: ['Ore / Metal', 'Wood / Plant', 'Hide / Cloth / Fiber'], Dagger: ['Ore / Metal', 'Bone / Fang / Horn / Scale'], Axe: ['Ore / Metal', 'Wood / Plant'],
  Hammer: ['Ore / Metal', 'Wood / Plant'], Spear: ['Ore / Metal', 'Wood / Plant'], Bow: ['Wood / Plant', 'Hide / Cloth / Fiber'],
  Staff: ['Wood / Plant', 'Crystal / Gem'], Armor: ['Ore / Metal', 'Hide / Cloth / Fiber'], Shield: ['Ore / Metal', 'Wood / Plant'],
  Potion: ['Blood / Organ', 'Wood / Plant', 'Essence / Soul / Core'], Artifact: ['Crystal / Gem', 'Ore / Metal', 'Essence / Soul / Core'],
  Tool: ['Ore / Metal', 'Wood / Plant'], Food: ['Wood / Plant', 'Supply'], Structure: ['Stone', 'Wood / Plant'], Fortification: ['Stone', 'Ore / Metal']
};
function h32(t) { var x = 2166136261; for (var i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
var CREATURE_OK = { 'Blood / Organ': 1, 'Essence / Soul / Core': 1, 'Bone / Fang / Horn / Scale': 1 };
function pickMat(ty, lv, seed) {
  var want = Math.max(1, lv), pool = [];
  for (var d = 1; d <= 50 && !pool.length; d += 1) pool = vaultMats.filter(function (m) { return (m.ty || m.cat) === ty && Math.abs((m.il || 1) - want) <= d && (CREATURE_OK[ty] || !(m.from && m.from.length) && m.org !== 'Creature'); });
  return pool.length ? pool[h32(seed) % pool.length].n : null;
}
D.BPS.forEach(function (b) {
  if (b.mats.length) return;
  var found = [], text = (b.ds || '') + ' ' + b.n;
  for (var i = 0; i < nameRe.length && found.length < 3; i++) {
    var n = nameRe[i].n, re = new RegExp('(^|[^A-Za-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])');
    if (re.test(text) && !found.some(function (f) { return f.indexOf(n) >= 0; })) found.push(n);
  }
  var rec = RECIPE[b.cat] || RECIPE.Artifact;
  if (b.cat === 'Armor' || b.cat === 'Shield') rec = { Tailoring: ['Hide / Cloth / Fiber'], Leatherworking: ['Hide / Cloth / Fiber'], Harvesting: ['Bone / Fang / Horn / Scale', 'Hide / Cloth / Fiber'], Carving: ['Bone / Fang / Horn / Scale', 'Wood / Plant'], Enchanting: ['Hide / Cloth / Fiber', 'Crystal / Gem'] }[b.pr] || rec;
  if (/\b(cloth|clothes|canvas|robe|jerkin|tunic|padded|silk|wool|linen|leather|hide)\b/i.test(b.n + ' ' + (b.ds || ''))) rec = ['Hide / Cloth / Fiber'];
  if (!found.length) rec.forEach(function (ty, k) { var m = pickMat(ty, b.lv || 1, b.n + k); if (m && found.indexOf(m) < 0) found.push(m); });
  if (found.length) { b.mats = found; b.mi = 1; gap.bpMats++; }
});
D.BPS.forEach(function (b) {
  if (b.ds) return;
  var what = (b.r ? b.r.toLowerCase() + ' ' : '') + b.cat.toLowerCase();
  b.ds = b.n + ': ' + article(what) + ' ' + what + ' made through ' + b.pr + (b.sp ? ' (' + b.sp + ')' : '') + ' at level ' + b.lv + '.'
    + (b.mats.length ? ' It is built from ' + b.mats.slice(0, -1).join(', ') + (b.mats.length > 1 ? ' and ' : '') + b.mats[b.mats.length - 1] + '.' : '')
    + (b.prop ? ' Property: ' + b.prop.replace(/\.?$/, '.') : '');
  b.dsg = 1; gap.bpDs++;
});
// Demons and patrons with no description: data/entity-lore.js (website lore, original writing).
try {
  var EL = require(path.join(__dirname, '..', 'data', 'entity-lore.js'));
  [['DEMONS', 'demons'], ['PATRONS', 'patrons']].forEach(function (k) {
    var n = 0; D[k[0]].forEach(function (e) { if (EL.rewrite && EL.rewrite[e.n] && !e.dsr) { e.ds = EL.rewrite[e.n]; e.dsr = 1; } if (!e.ds && EL[k[1]][e.n]) { e.ds = EL[k[1]][e.n]; e.dsg = 1; n++; } }); gap[k[1]] = n;
  });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
log.push('gaps filled: ' + JSON.stringify(gap));

// ---- Armor Class rescale to the flat system (data/armor.js): a full set of iron gear gives 10.
// The vault's original value is kept as ac0. generators/vaultac.js applies the same formula to the vault notes.
var ARM = require(path.join(__dirname, '..', 'data', 'armor.js'));
var matByN = {}; D.MATS.forEach(function (m) { matByN[m.n.toLowerCase()] = m; });
var acDone = 0;
D.BPS.forEach(function (b) {
  if (b.ac0 === undefined && !b.ac) return;
  if (b.ac0 === undefined) b.ac0 = b.ac;
  var ms = b.mats.map(function (n) { return matByN[n.toLowerCase()]; }).filter(Boolean);
  var r = ARM.armorAC(b.n, b.cat, ms);
  b.slot = r.slot; b.ac = String(r.ac); acDone++;
});
log.push('armor AC rescaled on ' + acDone + ' Blueprints');

// ---- material origins and unique traits (data/traits.js)
var TR = require(path.join(__dirname, '..', 'data', 'traits.js'));
var monByName = {}; D.MONSTERS.forEach(function (m) { monByName[m.n.toLowerCase()] = m; });
var monNames = D.MONSTERS.map(function (m) { return m.n; }).sort(function (a, b) { return b.length - a.length; });
var orgCount = {};
D.MATS.forEach(function (m) {
  var a = byName[m.n.toLowerCase()], ty = a ? a.t : (m.tc || '');
  var c = null;
  if (m.from && m.from.length) c = monByName[m.from[0].toLowerCase()] || { n: m.from[0], txt: '' };
  if (!c) { var ln = m.n.toLowerCase(); for (var i = 0; i < monNames.length; i++) { var mn = monNames[i].toLowerCase(); if (ln.indexOf(mn + ' ') === 0 || ln === mn) { c = monByName[mn]; break; } } }
  var t = TR.trait(m, c ? { n: c.n, txt: c.txt || c.ds || '' } : null, ty);
  m.org = t.org; if (t.origin) m.origin = t.origin;
  if (t.name) m.tr = { n: t.name, t: t.text, a: t.from || '' }; else { delete m.tr; m.basic = t.text; }
  orgCount[t.org] = (orgCount[t.org] || 0) + 1;
});
log.push('material origins: ' + JSON.stringify(orgCount) + ', unique traits on ' + D.MATS.filter(function (m) { return m.tr; }).length);

// ---- Rune stones (data/rune-stones.json, campaign owner's request): every Rune has an ore where its power pools in the
// ground (Bloodstone, Firestone, ...), found in the Rune's own realm and mined like any ore. Set into gear it gives the
// Rune's effect, kept as the material's trait (marked with the Rune). Where a material of that name already exists, it
// becomes the Rune's stone and gains the effect (as its trait, or beside a trait it already has).
(function () {
  var F = path.join(__dirname, '..', 'data', 'rune-stones.json'); if (!fs.existsSync(F)) return;
  var RS = JSON.parse(fs.readFileSync(F, 'utf8')), have = {}, added = 0, joined = 0;
  D.MATS.forEach(function (m) { have[m.n.toLowerCase()] = m; });
  RS.forEach(function (r) {
    var c = CODE[r.realm]; if (!c) return;
    var fx = { n: 'Rune of ' + r.rune, t: r.effect, a: 'the ' + r.rune + ' Rune', rune: r.rune }, old = have[r.stone.toLowerCase()];
    if (old) { if (old.tr && !old.tr.rune) old.rfx = fx; else old.tr = fx; old.rune = r.rune; delete old.basic; joined++; return; }
    var g = 7, pr = PR.prop(r.stone, 'G', c, g);
    var ex = { n: r.stone, realm: r.realm, gr: r.realm + ' ' + g, prop: pr.k === 'supply' ? '' : pr.name + ' (Potency ' + pr.P + '): ' + pr.text, tc: 'G',
      tier: R.tier(c), g: g, rank: R.rank(c, g), il: R.level(c, g), rar: rarity(c, g), price: price(c, g, 'G'), ty: R.TYPES.G, cat: 'Rune Ore',
      ds: r.ds, where: 'veins where the ' + r.rune + ' Rune\'s power pools, in the ' + r.realm + ' Realm', by: 'Harvesting (Mining)', gath: 'ore', site: 1,
      org: 'Mineral', tr: fx, rune: r.rune };
    if (pr.k !== 'supply') { ex.pot = pr.P; ex.pn = pr.name; }
    D.MATS.push(ex); have[r.stone.toLowerCase()] = ex; added++;
  });
  D.MATS.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
  log.push('rune stones: +' + added + ' new ores, ' + joined + ' existing materials became Rune stones');
})();

// where each trait works (data/traits.js scope): 'w' a weapon, 'a' armor or a shield, none: anything equipped
(function () { var n = { w: 0, a: 0 }; D.MATS.forEach(function (m) { [m.tr, m.rfx].forEach(function (t) { if (!t) return; var k = TR.scope(t.t); if (k) { t.s = k; n[k]++; } else delete t.s; }); });
  log.push('trait scopes: ' + n.w + ' weapon-only, ' + n.a + ' armor-only'); })();

// ---- habitats (data/habitat.json): where each gathered material forms or grows, how to collect it, and whether a
// mine shaft can reach it. Written for every ore, gem, stone, plant, and essence that is not taken from a corpse.
(function () {
  var f = path.join(__dirname, '..', 'data', 'habitat.json'); if (!fs.existsSync(f)) return;
  var H = JSON.parse(fs.readFileSync(f, 'utf8')), n = 0, sh = 0;
  D.MATS.forEach(function (m) { var h = H[m.n]; if (!h) return; m.hab = h.hab; m.how = h.how; if (h.shaft) { m.shaft = 1; sh++; } n++; });
  log.push('habitats: ' + n + ' materials (' + sh + ' found in mine shafts)');
})();

// ---- blueprints past level 20 (data/high-bp.js): professions run to level 100, so every profession gets blueprints made from
// the materials of the realms each stage opens. Deterministic and idempotent: a blueprint that already exists is left alone.
(function () {
  var f = path.join(__dirname, '..', 'data', 'high-bp.js'); if (!fs.existsSync(f)) return;
  var H = require(f), TY = { O: 'Ore / Metal', W: 'Wood / Plant', G: 'Crystal / Gem', S: 'Stone', F: 'Hide / Cloth / Fiber', B: 'Bone / Fang / Horn / Scale', L: 'Blood / Organ', E: 'Essence / Soul / Core', K: 'Mechanism' };
  D.BPS = D.BPS.filter(function (b) { return !b.hi; }); // regenerated on every build, so fixes to the generator always apply
  var have = {}; D.BPS.forEach(function (b) { have[b.n.toLowerCase()] = 1; });
  var byRT = {}; D.MATS.forEach(function (m) { if (!m.ty || m.supply || m.instr) return; var k = m.realm + '|' + m.ty; (byRT[k] = byRT[k] || []).push(m); });
  Object.keys(byRT).forEach(function (k) { byRT[k].sort(function (a, b) { return a.n < b.n ? -1 : 1; }); });
  function pick(realm, t, g, salt) { var L = byRT[realm + '|' + TY[t]]; if (!L || !L.length) return null; var best = Math.min.apply(null, L.map(function (m) { return Math.abs(m.g - g); })); var c = L.filter(function (m) { return Math.abs(m.g - g) === best; }); return c[salt % c.length]; }
  var R = ['I', 'II', 'III', 'IV', 'V'], added = 0, AC = { Body: function (L) { return 4 + Math.floor((L - 20) / 10); }, Shield: function (L) { return 2 + Math.floor((L - 20) / 15); } };
  function make(P, k, L, salt, master) {
    var s = Math.ceil(L / 20), realms = H.STAGE_REALMS[s], realm = realms[(L + salt) % realms.length], g = Math.min(10, 1 + Math.floor(((L - 1) % 20) / 2));
    var m1 = pick(realm, k[2], g, L + salt), m2 = pick(realm, k[3], Math.max(1, g - 1), L + salt + 1);
    if (!m1) { realm = realms[(L + salt + 1) % realms.length]; m1 = pick(realm, k[2], g, L + salt); m2 = pick(realm, k[3], Math.max(1, g - 1), L + salt + 1); }
    if (!m1) return;
    var mats = [m1.n]; if (m2 && m2.n !== m1.n) mats.push(m2.n);
    if (master) { var m3 = pick(H.STAGE_REALMS[s][(L + salt + 1) % realms.length], 'E', 10, L) || pick(realm, 'G', 10, L); if (m3 && mats.indexOf(m3.n) < 0) mats.push(m3.n); }
    var base = m1.n.replace(/^The /, '').replace(/ (Ore|Ingot|Hide|Pelt|Leaf|Root)$/, ''), last = base.split(' ').pop(); if (k[0].split(' ').indexOf(last) >= 0 && base.indexOf(' ') > 0) base = base.slice(0, base.lastIndexOf(' '));
    var n = (master ? 'Masterwork ' : '') + base + ' ' + k[0];
    if (have[n.toLowerCase()]) return; have[n.toLowerCase()] = 1;
    var Pd = H.PROF[P], r = master || s >= 3 ? 'Artifact' : 'Legendary', b = { n: n, cat: k[1], lv: L, pr: P, sp: Pd.sp[realm] || Pd.sp0, dc: '', dm: '', r: r, mg: 0, conns: [], mats: mats, gr: m1.gr, hi: 1 };
    if (k[4]) { b.dc = Math.ceil(L * 0.65) + k[4]; b.dm = k[5]; }
    if (k[6]) { b.slot = k[6]; b.ac = String(k[6] === 'Body' ? AC.Body(L) : k[6] === 'Shield' ? AC.Shield(L) : 1 + Math.floor((L - 20) / 20)); }
    if (m1.pn) b.prop = m1.pn + ' (Potency ' + m1.pot + ')';
    b.ds = (r === 'Artifact' ? 'An ' : 'A ') + r.toLowerCase() + ' ' + k[0].toLowerCase() + ' ' + Pd.verb + ' from ' + mats.join(', ') + ', for a stage ' + R[s - 1] + ' ' + P + ' crafter (profession level ' + L + '+), from the ' + realm + ' Realm.' +
      (b.dc ? ' It deals ' + b.dc + ' ' + b.dm.toLowerCase() + ' damage.' : '') + (b.ac ? ' It gives ' + b.ac + ' AC.' : '') + (master ? ' The finest work of its stage: its maker\'s mark is known across the realms.' : '') + (m1.pn ? ' Property: ' + b.prop + '.' : '');
    D.BPS.push(b); added++;
  }
  Object.keys(H.PROF).forEach(function (P) {
    var K = H.PROF[P].kinds;
    for (var L = 21; L <= 99; L += 2) make(P, K[((L - 21) / 2) % K.length], L, 0, false);
    [40, 60, 80, 100].forEach(function (L, i) { make(P, K[i % K.length], L, 3, true); });
  });
  log.push('blueprints past level 20: +' + added + ' (now ' + D.BPS.length + ')');
})();

// ---- harvesting tools, storage, the Bag of Holding, and rune fragments (data/gear-bp.js). Regenerated on every build.
(function () {
  var f = path.join(__dirname, '..', 'data', 'gear-bp.js'); if (!fs.existsSync(f)) return;
  delete require.cache[require.resolve(f)];
  var G = require(f), TY = { O: 'Ore / Metal', W: 'Wood / Plant', G: 'Crystal / Gem', S: 'Stone', F: 'Hide / Cloth / Fiber', B: 'Bone / Fang / Horn / Scale', L: 'Blood / Organ', E: 'Essence / Soul / Core' };
  D.BPS = D.BPS.filter(function (b) { return !b.gear; });
  D.MATS = D.MATS.filter(function (m) { return !m.frag; });
  G.FRAGMENTS.forEach(function (x) {
    D.MATS.push({ n: x.n, cat: 'Rune Fragment', realm: 'Mysterious', gr: 'Mysterious 10', tier: 2, g: 10, rank: 100, il: 50, rar: 'Artifact', price: 0, ty: 'Essence / Soul / Core', tc: 'E', org: 'Rune', src: x.src, ds: x.ds, rune: x.rune, frag: 1, site: 1, bonus: '', prop: '' });
  });
  var byRT = {}; D.MATS.forEach(function (m) { if (!m.ty || m.supply || m.instr || m.frag || m.gen || (m.from && m.from.length) || m.org === 'Creature' && !/Hide|Cloth|Fiber|Bone/.test(m.ty) || m.rune) return; var k = m.realm + '|' + m.ty; (byRT[k] = byRT[k] || []).push(m); });
  Object.keys(byRT).forEach(function (k) { byRT[k].sort(function (a, b) { return (b.used || 0) - (a.used || 0) || (a.n < b.n ? -1 : 1); }); });
  function pick(realm, t, g) { var L = byRT[realm + '|' + TY[t]] || byRT['Human|' + TY[t]]; if (!L || !L.length) return null; var best = Math.min.apply(null, L.map(function (m) { return Math.abs(m.g - g); })); return L.filter(function (m) { return Math.abs(m.g - g) === best; })[0]; }
  var have = {}; D.BPS.forEach(function (b) { have[b.n.toLowerCase()] = b; });
  var added = 0, tagged = 0;
  G.NEW.forEach(function (x) {
    if (x.starter && have[x.n.toLowerCase()] && !have[x.n.toLowerCase()].starter) x = Object.assign({}, x, { n: 'Plain ' + x.n });
    if (have[x.n.toLowerCase()]) return;
    var mats = (x.mats || []).slice(), first = null;
    (x.m || []).forEach(function (q) { var m = pick(q[0], q[1], q[2]); if (m && mats.indexOf(m.n) < 0) { mats.push(m.n); if (!first) first = m; } });
    var b = { n: x.n, cat: x.cat, lv: x.lv, pr: x.pr, sp: x.sp, dc: x.dc || '', dm: x.dm || '', r: x.r, mg: 0, conns: [], mats: mats, gr: first ? first.gr : '', ds: x.ds, gear: 1 };
    ['kit', 'kb', 'mine', 'cap', 'carry', 'grow', 'voidbag', 'devotion', 'needs', 'starter', 'slot', 'ac', 'gp', 'covers', 'dim', 'cpouch', 'q', 'ammo'].forEach(function (k) { if (x[k] != null) b[k] = x[k]; });
    // dimension gear carries its dimension material's property, like the Blueprints past level 20
    if (x.dim || x.pp) { var m0 = D.MATS.find(function (m) { return m.n === mats[0]; }); if (m0 && m0.pn) { b.prop = m0.pn + ' (Potency ' + m0.pot + ')'; b.ds += ' Property: ' + b.prop + '.'; } if (m0) b.gr = m0.gr; }
    D.BPS.push(b); have[b.n.toLowerCase()] = b; added++;
  });
  Object.keys(G.TOOLS).forEach(function (n) { var b = have[n.toLowerCase()]; if (!b) return; var t = G.TOOLS[n]; ['kit', 'kb', 'kg', 'kr', 'mine'].forEach(function (k) { if (t[k] != null) b[k] = t[k]; }); tagged++; });
  Object.keys(G.STORE).forEach(function (n) { var b = have[n.toLowerCase()]; if (!b) return; b.cap = G.STORE[n][0]; b.carry = G.STORE[n][1]; if (!/Holds \d+ items/.test(b.ds || '')) b.ds = (b.ds || '') + ' Holds ' + b.cap + ' items' + (b.carry ? ' on top of the 20 a character can carry.' : '.'); tagged++; });
  // siege engines whose power belongs much deeper than their vault level (owner-approved rebalance, 2026-11-04)
  var LVFIX = { 'The Reality Breaker': 90, 'The Godkiller Siege Array': 90, 'The Continent Crusher': 80, 'Fortress Breaker': 70 }, fixed = 0;
  D.BPS.forEach(function (b) { var to = LVFIX[b.n]; if (!to || b.lv >= to) return; b.ds = (b.ds || '') + ' (Rebalanced: level ' + to + ' on this site, not ' + b.lv + ', for the power of its blast.)'; b.lv = to; fixed++; });
  log.push('tools and storage: +' + added + ' blueprints, ' + tagged + ' existing tagged, ' + G.FRAGMENTS.length + ' rune fragments');
})();


// ---- stat blocks (data/statblock.js): generated in the Monster Manual layout, not copied from any book
var SB = require(path.join(__dirname, '..', 'data', 'statblock.js'));
var matByName = {}; D.MATS.forEach(function (m) { matByName[m.n.toLowerCase()] = m; });
D.MONSTERS.forEach(function (mon) {
  var best = null;
  // the signature comes from the best drop whose trait is something a creature can do (not a crafting use like potions)
  (mon.drops || []).forEach(function (d) { var x = matByName[d[0].toLowerCase()]; if (x && x.tr && !TR.craftOnly(x.tr.t) && (!best || (x.rank || 0) > (best.rank || 0))) best = x; });
  mon.sb = SB.statblock(mon, mon.body, best);
});
log.push('stat blocks: ' + D.MONSTERS.filter(function (m) { return m.sb; }).length);
// how many of each part one corpse gives (data/harvest.js YIELD, scaled by the stat block's size)
D.MONSTERS.forEach(function (mon) { var sz = mon.sb && mon.sb.sz || 'Medium'; (mon.drops || []).forEach(function (d) { d[2] = HV.qty(d[0], mon.n, sz); }); });
log.push('corpse yields: ' + D.MONSTERS.reduce(function (a, m) { return a + (m.drops || []).length; }, 0) + ' parts across ' + D.MONSTERS.length + ' monsters');


// ---- gods: split the roster details into fields; drop vault index pages that slipped into the lists
function dropConnections(arr, label) {
  var n = arr.length, out = arr.filter(function (e) { return e.grp !== 'Connections'; });
  log.push(label + ': removed ' + (n - out.length) + ' index-page entries');
  return out;
}
D.GODS = dropConnections(D.GODS, 'gods');
D.PATRONS = dropConnections(D.PATRONS, 'patrons');
// ---- completing the pantheons (data/gods-extra/*.json): every major god of each mythology the campaign uses.
// Written in the vault's own roster format so the parser below reads them the same way.
(function () {
  var dir = path.join(__dirname, '..', 'data', 'gods-extra'); if (!fs.existsSync(dir)) return;
  var have = {}; D.GODS.forEach(function (g) { have[g.n.split(' - ')[0].trim().toLowerCase()] = 1; });
  var ord = ['1st', '2nd', '3rd', '4th', '5th'], added = 0;
  fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f); }).sort().forEach(function (f) {
    JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).forEach(function (g) {
      var key = String(g.n || '').split(' - ')[0].trim().toLowerCase(); if (!key || have[key]) return;
      var hand = (g.hand || []).slice(0, 5), seated = Math.min(5, g.seated != null ? g.seated : hand.length);
      g.ds = g.myth + ' \u2014 In FAND: Runes: ' + (g.runes || []).join(', ') + '. Home realm: ' + g.home + '. Wants: ' + g.wants + '. Signature materials: ' + (g.sig || []).join(', ') + '. Finger relic: ' + g.relic + '. Hand: ' + seated + ' of 5 seated' + (seated ? ' (' + hand.slice(0, seated).map(function (n, i) { return ord[i] + ' Finger: ' + n; }).join('; ') + ')' : '') + '.';
      D.GODS.push({ n: g.n, grp: g.grp, ds: g.ds, site: 1, pop: g.pop ? 1 : undefined }); have[key] = 1; added++;
    });
  });
  log.push('gods added to complete the pantheons: +' + added);
})();
var LABELS = ['Runes', 'Home realm', 'Wants', 'Signature materials', 'Finger relic', 'Hand'];
D.GODS.forEach(function (g) {
  var ds = g.ds || '', k = ds.indexOf(' — In FAND: '); if (k < 0) return;
  g.myth = ds.slice(0, k); var rest = ds.slice(k + 12), f = {};
  var re = new RegExp('(' + LABELS.join('|') + '): ', 'g'), hits = [], m;
  while ((m = re.exec(rest))) hits.push({ k: m[1], at: m.index, v: m.index + m[0].length });
  hits.forEach(function (h, i) { f[h.k] = rest.slice(h.v, i + 1 < hits.length ? hits[i + 1].at : rest.length).replace(/\.\s*$/, '').trim(); });
  if (f.Runes) g.runes = f.Runes.split(/\s*,\s*/);
  if (f['Home realm']) g.home = f['Home realm'];
  if (f.Wants) g.wants = f.Wants;
  if (f['Signature materials']) g.sig = f['Signature materials'].split(/\s*,\s*/);
  if (f['Finger relic']) g.relic = f['Finger relic'];
  if (f.Hand) {
    var hm = /^(\d) of 5 seated(?: \((.*)\))?/.exec(f.Hand);
    if (hm) { g.seated = +hm[1]; g.hand = hm[2] ? hm[2].split(/;\s*/).map(function (s) { return s.replace(/^\d\w\w Finger:\s*/, ''); }) : []; }
  }
});

// ---- contract spells (data/god-spells.json): one spell of each level 0-9 per god, chosen from the site's spells to fit
// the god's Runes; a contract's rank decides how many of them its holder gets.
(function () {
  var f = path.join(__dirname, '..', 'data', 'god-spells.json'); if (!fs.existsSync(f)) return;
  var G = JSON.parse(fs.readFileSync(f, 'utf8')), n = 0; D.GODS.forEach(function (g) { if (G[g.n]) { g.csp = G[g.n]; n++; } });
  log.push('contract spells: ' + n + ' of ' + D.GODS.length + ' gods');
})();

// ---- More materials for every god (website addition). The vault gives each god three signature materials (Normal, Senior,
// Apostle). The site adds one for each other rank that names a material (Minor, Major, and a Finger material above the
// Apostle one, for the Fingers' relics) and a temple stock of six more the god's temples sell. Each is picked from the
// materials list by theme (the god's Runes, title, wants, and existing materials) and by Material Rank around the rank's step.
(function () {
  var STOP = { the: 1, of: 1, and: 1, god: 1, goddess: 1, a: 1, an: 1, to: 1, in: 1, for: 1, with: 1, its: 1, their: 1, from: 1, all: 1, every: 1, be: 1, kept: 1, no: 1, never: 1, who: 1, are: 1, is: 1, on: 1, or: 1, that: 1, those: 1, each: 1, by: 1, at: 1 };
  var words = function (t) { return String(t || '').toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length > 2 && !STOP[w]; }); };
  var pool = D.MATS.filter(function (m) { return !m.gen && m.rank && !m.instr; });
  var idx = {}; D.MATS.forEach(function (m) { idx[m.n.toLowerCase()] = m; });
  var used = {}, hay = pool.map(function (m) { return ' ' + words(m.n + ' ' + (m.pn || '') + ' ' + (m.tr ? m.tr.n + ' ' + m.tr.t : '') + ' ' + String(m.ds || '').slice(0, 240)).join(' ') + ' '; });
  var added = 0;
  D.GODS.forEach(function (g) {
    var sig = (g.sig || []).map(function (n) { return idx[n.toLowerCase()]; });
    if (sig.length < 3 || sig.some(function (x) { return !x; })) return;
    var title = (g.n.split(' - ')[1] || '');
    var kw = {}; words((g.runes || []).join(' ') + ' ' + (g.runes || []).join(' ') + ' ' + title + ' ' + title + ' ' + (g.wants || '') + ' ' + sig.map(function (m) { return m.n; }).join(' ')).forEach(function (w) { kw[w] = (kw[w] || 0) + 1; });
    var kws = Object.keys(kw), mine = {}; sig.forEach(function (m) { mine[m.n] = 1; });
    var homeTier = (D.MATS.find(function (m) { return m.realm === g.home; }) || {}).tier || 3;
    var pick = function (lo, hi, want, noCreature) {
      var best = null, bs = -1e9;
      pool.forEach(function (m, i) {
        if (mine[m.n] || m.rank < lo || m.rank > hi || (noCreature && m.org === 'Creature')) return;
        var sc = 0; kws.forEach(function (w) { if (hay[i].indexOf(' ' + w) >= 0) sc += 3 * kw[w]; });
        if (m.realm === g.home) sc += 2; if (sig.some(function (x) { return x.realm === m.realm; })) sc += 1;
        sc -= Math.abs(m.rank - want) / 4 + (used[m.n] || 0) * 2 + (m.org === 'Creature' ? 3 : 0);
        if (sc > bs) { bs = sc; best = m; }
      });
      if (best) { mine[best.n] = 1; used[best.n] = (used[best.n] || 0) + 1; }
      return best;
    };
    if (typeof GOD_MAT_OV === 'undefined') { GOD_MAT_OV = (function () { var f = path.join(__dirname, '..', 'data', 'god-materials.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; })(); matByNameLc = {}; D.MATS.forEach(function (m) { matByNameLc[m.n.toLowerCase()] = 1; }); }
    var r0 = sig[0].rank, r1 = sig[1].rank, r2 = sig[2].rank;
    var minor = pick(1, Math.max(12, r0), Math.max(1, Math.min(r0 - 3, 8)), true);  // the Minor material is also the passage offering: something a pilgrim can gather
    var major = pick(Math.min(r0, r1), Math.max(r0, r1), Math.round((r0 + r1) / 2));
    var finger = pick(Math.min(100, Math.max(r2 + 1, 20)), 100, Math.min(100, Math.max(r2 + 8, homeTier * 10)));
    g.rk = {};
    if (minor) g.rk.Minor = minor.n; g.rk.Normal = sig[0].n; if (major) g.rk.Major = major.n; g.rk.Senior = sig[1].n; g.rk.Apostle = sig[2].n; if (finger) g.rk.Finger = finger.n;
    // hand-picked materials (data/god-materials.json) win over the automatic choice
    var ov = GOD_MAT_OV[g.n.split(' - ')[0]]; if (ov) Object.keys(ov).forEach(function (rk) { if (matByNameLc[ov[rk].toLowerCase()]) g.rk[rk] = ov[rk]; else log.push('WARNING god-materials.json: no material named ' + ov[rk]); });
    var lo = Math.max(1, Math.min(r0, r1) - 10), hi = Math.max(r1, Math.min(100, homeTier * 10));
    g.stock = [];
    for (var k = 0; k < 6; k++) { var m = pick(lo, hi, lo + Math.round((hi - lo) * k / 5)); if (m) g.stock.push(m.n); }
    added += Object.keys(g.rk).length - 3 + g.stock.length;
  });
  log.push('god materials: +' + added + ' (rank materials for Minor, Major, and Finger, and a six-material temple stock per god)');
})();

// ---- Audit fix: a few vault Blueprints (siege weapons, glyphs) put their damage type in the dice field and the dice only
// in the description. Move the type to its own field and take the dice from the description when it names them.
(function () {
  var TYPES = /^(Acid|Bludgeoning|Cold|Fire|Force|Lightning|Necrotic|Piercing|Poison|Psychic|Radiant|Slashing|Thunder|Variable)$/i, n = 0;
  D.BPS.forEach(function (b) {
    if (!b.dc || /^\d+d\d+/.test(b.dc) || !TYPES.test(b.dc)) return;
    var type = b.dc, m = /(\d+d\d+)/.exec(b.ds || '');
    b.dm = b.dm || (type === 'Variable' ? '' : type); b.dc = m ? m[1] : ''; n++;
  });
  log.push('blueprints with the damage type in the dice field fixed: ' + n);
})();
// ---- Categories (owner's request, 2026-11-23: "categorise everything properly"): the vault filed thousands of
// Blueprints under Artifact (rings, engines, traps, glyphs, saddles, maps, food) and some ammunition under Bow. Each
// Blueprint is filed by what it is: its specialty first for the crafts that only make one kind of thing, then its noun.
// The old category stays as cat0, so the rules that read categories (which general Blueprint an item is) don't change.
(function () {
  var moved = {}, set = function (b, c) { if (b.cat === c) return; if (b.cat0 == null) b.cat0 = b.cat; b.cat = c; moved[c] = (moved[c] || 0) + 1; };
  var noun = function (n) { return String(n).replace(/\s*(?:x\s?\d+|\(\d+\)|,\s*\d+)\s*$/i, '').replace(/\s+-\s+.*$/, ''); };
  var AMMO = /\b(arrows?|arrowheads?|arrow ?tips?|bolts?|quarrels?|sling (?:bullets?|stones?)|bullets?|(?:chain|grape|lead|iron|stone) ?shot|cannon ?balls?|blowgun needles?|bolt magazine)\b/i;
  var NOT_AMMO = /proof|slit|loop|shutter|volley|carrier|frame|glyph|quiver|trap|launcher|thrower|carriage|roof|shield|barrage|rack/i;
  var BOW = /\b(short|long|cross|great|composite|recurve|horse|hand)?bow\b(?!\s*(bolts?|quarrels?))/i;
  var SP = { 'Clockwork Engineering': 'Mechanism', Golemancy: 'Mechanism', 'Siege Engineering': 'Siege Engine', 'Glyph Inscription': 'Glyph', Sigilcraft: 'Glyph', 'Beast Taming': 'Beast Gear' };
  var WEAPON = [['Spear', /\b(javelin|spear|lance|pike|halberd|glaive|trident|harpoon|naginata|partisan|pilum)\b/i], ['Sword', /\b(sword|blade|sabre|saber|scimitar|katana|rapier|shotel|falchion|cutlass|khopesh|gladius)\b/i],
    ['Axe', /\b(axe|hatchet|tomahawk)\b/i], ['Hammer', /\b(hammer|mace|maul|flail|morningstar|club)\b/i], ['Dagger', /\b(dagger|knife|kris|stiletto|dirk)\b/i],
    ['Bow', /\b(bow|crossbow|sling|blowgun|musket|pistol|arquebus)\b/i], ['Staff', /\bstaff\b/i]];
  var SLOT = function (n) { return /helm|helmet|hood|crown/i.test(n) ? 'Head' : /gauntlet|vambrace|bracer|glove/i.test(n) ? 'Hands' : /greave|boot|sabaton/i.test(n) ? 'Feet' : /pauldron/i.test(n) ? 'Shoulders' : 'Body'; };
  var RULES = [ // category, noun test (checked in order; only Blueprints filed under Artifact unless the rule says otherwise)
    ['Vehicle', /\b(ship'?s? helm|pilot helm|ship navigation|ship sails?|planar ship)\b/i],
    ['Armor', /\b(helm|helmet|gauntlets?|greaves|cuirass|breastplate|pauldrons?|vambraces|bracers|hauberk|chain ?mail|plate armou?r)\b/i],
    ['Beast Gear', /\b(saddle|harness|bridle|barding|collar|reins|stirrups?|horseshoes?|yoke|muzzle|leash)\b/i],
    ['Mechanism', /\b(automaton|engine|mechanism|machine|clockwork|gauge|calculator|analy[sz]er|stabili[sz]er|contraption|golem|construct|apparatus)\b/i],
    ['Jewelry', /\b(ring|amulet|pendant|necklace|circlet|crown|tiara|brooch|bracelet|bangle|earrings?|locket|torc|diadem|signet|anklet|current-ring)\b/i],
    ['Talisman', /\b(talisman|charm|fetish|totem|idol|token|effigy)\b/i],
    ['Siege Engine', /\b(ballista|catapult|trebuchet|cannon|bombard|battering ram|siege|mangonel|onager|scorpion|ram)\b/i],
    ['Trap', /\b(trap|snare|caltrops?|tripwire)\b/i],
    ['Explosive', /\b(bomb|grenade|explosive|charge|powder keg|blasting|firebomb)\b/i, ['Artifact', 'Potion']],
    ['Glyph', /\b(glyph|sigil|runes?|inscription|ward|seal|array|tablet|runestone|tattoo)\b/i],
    ['Clothing', /\b(cloak|cape|mantle|hood|mask|veil|robes?|wrap|scarf|gloves|sash|belt|hat|shawl|coat|tunic|boots|shoes|sandals|gown|vestments?)\b/i],
    ['Map', /\b(map|chart|atlas)\b/i],
    ['Book', /\b(book|tome|grimoire|codex|journal|log ?book|navigator's log|navigation log|manual|scrolls?|treatise|almanac|ledger)\b/i],
    ['Food', /\b(feast|meal|supper|dish|broth|stew|soup|bread|pie|rations?|banquet|cake|jerky)\b/i, ['Artifact', 'Potion']],
    ['Potion', /\b(potion|elixir|draught|tonic|philter|vial|flask|oil|salve|balm|tincture|poison|venom|antidote|powder)\b/i],
    ['Storage', /\b(bag|pouch|pack|chest|box|case|satchel|quiver|bandolier|crate|barrel|coffer|cask|sack|strongbox|trunk)\b/i, ['Artifact', 'Bow']],
    ['Instrument', /\b(drum|flute|lute|harp|lyre|bagpipes|viol|fiddle|chimes|war horn)\b/i],
    ['Vehicle', /\b(cart|wagon|carriage|boat|ship|skiff|sled|sledge|raft|barge|chariot|airship|canoe|gondola)\b/i],
    ['Fortification', /\b(arrow slit|arrow loop|murder hole|battlements?|palisade|rampart|portcullis|fortress|walls?|gate|bastion|barricade|shutter|bunker)\b/i],
    ['Structure', /\b(bridge|tower|platform|throne|table|chamber|door|altar|shrine|statue|forge|anvil|workshop|furnace|kiln|roof|hut|house|well|beacon|network)\b/i],
    ['Tool', /\b(kit|compass|lens|sextant|spyglass|telescope|lantern|lamp|tools?|brush|pick|shovel|hook|rope|chains?|net|lock|key|whistle|scales?|tongs|chisel|needles?|mortar|pestle|crucible|mirror|reader|tracker|detector|finder|lure|marker|quill|ink|set)\b/i],
    ['Focus', /\b(orb|wand|rod|scepter|sceptre|focus|crystal ball|prism)\b/i],
    ['Structure', /\bframe\b/i]];
  // names that say more than the specialty does: a ward-stone charm is a charm, a reinforced gate is a fortification
  // weapon names that can only be a weapon, even when the vault gave no damage
  var SURE = /\b(shotel|scimitar|katana|rapier|falchion|cutlass|khopesh|gladius|halberd|glaive|naginata|tomahawk|morningstar|stiletto)\b/i;
  // the vault's own ammunition: what it fits, how many, and extra damage by level (as the realm sets do), so the sheet can use it
  var ammoOf = function (b) { if (b.ammo) return; var n = b.n, q = +((/(?:x\s?|\(|,\s*)(\d+)\)?\s*$/i.exec(n) || [])[1]) || (/ballista/i.test(n) ? 5 : 20);
    var fits = /ballista|siege|chain shot|cannon/i.test(n) ? 'siege' : /arrowheads?|arrow ?tips?/i.test(n) ? 'parts' : /arrow/i.test(n) ? 'bow' : /bolt|quarrel/i.test(n) ? 'crossbow' : /sling|bullet|stone/i.test(n) ? 'sling' : /needle|dart/i.test(n) ? 'blowgun' : /shot/i.test(n) ? 'firearm' : 'bow';
    b.ammo = { fits: fits, qty: q, dmg: Math.floor((+b.lv || 1) / 5), pierce: 0 }; };
  var OVER = ['Vehicle', 'Jewelry', 'Talisman', 'Trap', 'Fortification'], SIEGE = /\b(battery|siege)\b/i;
  // the build reads its last output back in: start every Blueprint from the category it came with
  // " x1" on a name says nothing (one item is one item) and only clutters the A–Z order; real bundles (x20) keep theirs
  var x1 = 0; D.BPS.forEach(function (b) { if (!b.design && /\s+x\s?1$/i.test(b.n)) { b.n = b.n.replace(/\s+x\s?1$/i, ''); x1++; } });
  D.BPS.forEach(function (b) { if (b.ammo && !b.gear && !b.starter) delete b.ammo; if (b.cat0 != null) { b.cat = b.cat0; delete b.cat0; if (b.slot0 === null) { delete b.slot; } delete b.slot0; } });
  D.BPS.forEach(function (b) {
    if (b.starter || b.design) return;
    var n = noun(b.n), c = b.cat;
    // ammunition filed as a bow, a dagger or an artifact
    if (AMMO.test(n) && !NOT_AMMO.test(n) && !BOW.test(n) && ['Bow', 'Artifact', 'Dagger', 'Spear', 'Tool'].indexOf(c) >= 0) { set(b, 'Ammunition'); ammoOf(b); return; }
    // a weapon filed under the wrong kind (a shotel as an artifact, a javelin as a staff or a bow)
    if (c === 'Artifact' && SIEGE.test(n)) return set(b, 'Siege Engine');
    if (c === 'Artifact' && !b.dc && SURE.test(n)) { var w0 = WEAPON.find(function (x) { return x[1].test(n); }); if (w0) return set(b, w0[0]); }
    if (b.dc && (c === 'Artifact' || /javelin|pilum/i.test(n))) { var w = WEAPON.find(function (x) { return x[1].test(n); }); if (w) return set(b, w[0]); }
    if (c !== 'Artifact' && c !== 'Potion' && c !== 'Bow') return;
    if (c === 'Artifact' && /spike strip/i.test(n)) return set(b, 'Trap');
    if (c === 'Artifact' && SP[b.sp] && !AMMO.test(n) && !RULES.some(function (x) { return OVER.indexOf(x[0]) >= 0 && x[1].test(n); }) && !/\b(gate|bridge|walls?)\b/i.test(n)) return set(b, SP[b.sp]);
    var r = RULES.find(function (x) { return (x[2] || ['Artifact']).indexOf(c) >= 0 && x[1].test(n); });
    if (!r) return;
    set(b, r[0]);
    if (r[0] === 'Armor' && !b.slot) { b.slot = SLOT(n); b.slot0 = null; }
  });
  // a second, finer pass: the relics, cores and vessels left under Artifact, and poisons, oils, navigation, light and restraints
  var FINE = [['Relic', /\b(relic|restoration|reconstruction|recovery|reassembly|communion|reliquary)\b/i, ['Artifact']],
    ['Navigation', /\b(compass|sextant|astrolabe|octant|pelorus|barometer|binoculars|dividers|spyglass|telescope|sight tube|navigator'?s?|navigation|reckoning|chronometer|globe|chip log|rope log)\b/i, ['Tool', 'Artifact', 'Book', 'Potion']],
    ['Vessel', /\b(vessel|pot|jar|urn|bottle|chalice|cup|goblet|flagon|amphora)\b/i, ['Artifact', 'Tool']],
    ['Arcane Core', /\b(core|crystal|sphere|gem|eye|heart|shard)\b/i, ['Artifact']],
    ['Poison', /^(?!.*\b(antidote|blade|relic|ward|resist)).*\b(poison|venom|toxin)\b/i, ['Potion', 'Artifact']],
    ['Food', /\b(mead|tea|drink|ale|wine|cider)\b/i, ['Artifact']],
    ['Oil & Coating', /\b(oil|polish|coating|adhesive|consolidant|lacquer|varnish|wax|glue|treatment|solution)\b/i, ['Potion', 'Artifact']],
    ['Light Source', /\b(lantern|lamp|torch|candles?)\b/i, ['Tool', 'Artifact']],
    ['Restraint', /\b(manacles|shackles|chains?|cage|net|bindings?|fetters)\b/i, ['Tool', 'Artifact']]];
  D.BPS.forEach(function (b) { if (b.starter || b.design) return; var n = noun(b.n), r = FINE.find(function (x) { return x[2].indexOf(b.cat) >= 0 && x[1].test(n); });
    if (!r && b.cat === 'Artifact' && b.sp === 'Relic Restoration') r = ['Relic']; if (r) set(b, r[0]); });
  log.push('blueprint names without " x1": ' + x1);
  log.push('blueprint categories: ' + Object.keys(moved).sort().map(function (k) { return k + ' +' + moved[k]; }).join(', '));
})();
// ---- Audit fixes: duplicate names make the second entry unreachable (links and search find the first)
(function () {
  var seen = {}, dropped = 0, renamed = 0;
  D.BPS = D.BPS.filter(function (b) {
    var k = b.n.toLowerCase();
    if (!seen[k]) { seen[k] = b; return true; }
    var a = seen[k], same = JSON.stringify(Object.assign({}, a, { ds: 0 })) === JSON.stringify(Object.assign({}, b, { ds: 0 }));
    if (same) { dropped++; return false; }
    var tag = a.pr !== b.pr ? b.pr : 'Lv ' + b.lv, n = b.n + ' (' + tag + ')', i = 2; while (seen[n.toLowerCase()]) n = b.n + ' (' + tag + ' ' + (i++) + ')';
    b.n = n; seen[n.toLowerCase()] = b; renamed++; return true;
  });
  var subs = {}; D.SUBS = D.SUBS.filter(function (x) {
    var k = (x.par + '/' + x.n).toLowerCase(); if (!subs[k]) { subs[k] = x; return true; }
    // keep the entry with the real description, not the generic placeholder
    if (/expands the fantasy and gameplay style/i.test(subs[k].ds || '') && !/expands the fantasy and gameplay style/i.test(x.ds || '')) Object.assign(subs[k], x);
    dropped++; return false;
  });
  log.push('audit: duplicate Blueprints renamed ' + renamed + ', duplicates dropped ' + dropped);
})();

// ---- write
// Two outputs from one template:
//   app/FAND.html  one self-contained file with every data array inline (works offline, and the other scripts patch it)
//   site/          one page per section; pages share data/core.js, and only spells.html loads the large spell list
var SITE_DIR = process.argv[5] || path.join(ROOT, 'site');
// the template is split into tools/app/parts/ (styles.css and the script in topic files); a line holding only
// /*@include parts/x*/ or //@include parts/x is replaced by that file, so the stitched page is exactly the one big file
function expandIncludes(t) {
  return t.replace(/^[ \t]*(?:\/\*@include (\S+?)\*\/|\/\/@include (\S+))[ \t]*$/gm, function (m, a, b) {
    var p = path.join(path.dirname(TEMPLATE), a || b);
    if (!fs.existsSync(p)) throw new Error('template include not found: ' + (a || b));
    return fs.readFileSync(p, 'utf8').replace(/\n$/, '');
  });
}
var tpl = expandIncludes(fs.readFileSync(TEMPLATE, 'utf8'));
// The stat block generator (data/statblock.js) also runs in the page, for the stat block creator on the Tools page.
tpl = tpl.replace('/*__SBGEN__*/', function () { return 'const SBGEN=(function(){var module={exports:{}};' + fs.readFileSync(path.join(__dirname, '..', 'data', 'statblock.js'), 'utf8').replace(/<\/(script)/gi, '<\\/$1') + '\nreturn module.exports})();'; });
if (tpl.indexOf('<!--__DATA__-->') < 0) throw new Error('template is missing the <!--__DATA__--> marker');
var META = { built: new Date().toISOString().slice(0, 10), version: '1.24', realms: REALMS, counts: { spells: D.SPELLS.length } };
// The world is called Vestige on the site (Atrious in older vault notes). Folder paths and links keep the vault's names.
var WORLD = function (t) { return t.replace(/(^|[^\/\w])Atrious\b(?!\/)/g, '$1Vestige'); };
var FOLDER = function (o) { if (o && typeof o.f === 'string') o.f = o.f.replace(/^Atrious(?=\/|$)/, 'Vestige'); };
function lit(k) {
  if (k === 'VAULT' && D.VAULT) D.VAULT.notes.forEach(FOLDER);
  if (k === 'VAULT_DETAILS' && D.VAULT_DETAILS) Object.keys(D.VAULT_DETAILS).forEach(function (t) { var o = D.VAULT_DETAILS[t]; Object.keys(o).forEach(function (n) { FOLDER(o[n]); }); });
  if (k === 'MATS' || k === 'BPS' || k === 'MONSTERS') return 'const ' + k + '=' + WORLD(packMats(D[k], k === 'MATS')).replace(/<\/(script)/gi, '<\\/$1') + ';';
  var j = JSON.stringify(D[k]); if (k !== 'VAULT' && k !== 'VAULT_DETAILS') j = WORLD(j); return 'const ' + k + '=' + j.replace(/<\/(script)/gi, '<\\/$1') + ';'; }
// The material list is mostly the same text repeated (13,000 materials share a few hundred properties, traits, uses,
// and types), so each repeated value is stored once and referred to by number, and a harvest part's generated
// description is rebuilt from its name. The data file unpacks itself as it loads, so pages see the same list as before.
function packMats(L, regenDs) {
  var keys = {}; L.forEach(function (m) { Object.keys(m).forEach(function (f) { keys[f] = 1; }); });
  var T = {}, idx = {};
  Object.keys(keys).forEach(function (f) {
    var u = {}, n = 0, tot = 0; L.forEach(function (m) { if (m[f] == null || typeof m[f] === 'number') return; tot++; var s = JSON.stringify(m[f]); if (!(s in u)) { u[s] = n++; } });
    if (tot > 200 && n < tot / 4) { T[f] = Object.keys(u).sort(function (a, b) { return u[a] - u[b]; }).map(function (s) { return JSON.parse(s); }); idx[f] = u; }
  });
  // each row is an array in the order of T.__K (the field names, written once instead of on every row: about a third of
  // the file); a missing field is null and is left off when unpacked
  var K = Object.keys(keys);
  var rows = L.map(function (m) { var o = K.map(function (f) { var v = m[f]; if (v === undefined || (f === 'ds' && m.dsg && regenDs)) return null; return idx[f] && v != null && typeof v !== 'number' ? idx[f][JSON.stringify(v)] : v; });
    while (o.length && o[o.length - 1] === null) o.pop(); return o; });
  T.__K = K;
  var unpack = '(function(T,R){var art=function(w){return /^[aeiou]/i.test(w)?"an":"a"},K=T.__K;delete T.__K;R=R.map(function(a){var m={};for(var i=0;i<a.length;i++)if(a[i]!==null)m[K[i]]=a[i];return m});R.forEach(function(m){for(var f in T)if(typeof m[f]==="number")m[f]=T[f][m[f]];' +
    'if(m.dsg&&m.ds==null){var mon=m.from&&m.from[0],part=mon?m.n.slice(mon.length).trim().toLowerCase():m.n.toLowerCase();' +
    'm.ds="The "+part+" of "+art(mon||"")+" "+(mon||"creature")+", harvested at grade "+m.g+" in the "+m.realm+" Realm."+(m.use?" Crafters use it for "+m.use.charAt(0).toLowerCase()+m.use.slice(1)+".":"")}});return R})';
  return unpack + '(' + JSON.stringify(T) + ',' + JSON.stringify(rows) + ')';
}
var VAULT_FILE = process.env.VAULT_JSON || path.join(__dirname, '..', 'data', 'vault.json');
D.VAULT = fs.existsSync(VAULT_FILE) ? JSON.parse(fs.readFileSync(VAULT_FILE, 'utf8')) : { imported: '', notes: [] };
D.VAULT.notes = D.VAULT.notes.filter(function (n) { return !/^-+$/.test(n.n); });
// Notes written for the site in vault format (tools/data/vault-extra). A vault note with the same name wins.
(function () {
  var dir = path.join(__dirname, '..', 'data', 'vault-extra'), have = {}, added = 0;
  if (!fs.existsSync(dir)) return;
  D.VAULT.notes.forEach(function (n) { have[n.n.toLowerCase()] = 1; });
  (function walk(d) { fs.readdirSync(d).forEach(function (f) {
    var p = path.join(d, f); if (fs.statSync(p).isDirectory()) return walk(p);
    if (!/\.md$/i.test(f) || have[f.slice(0, -3).toLowerCase()]) return;
    var t = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'), fm = {}, m = /^---\n([\s\S]*?)\n---\n?/.exec(t);
    if (m) { m[1].split('\n').forEach(function (l) { var k = /^([\w -]+):\s*(.*)$/.exec(l); if (k) fm[k[1].trim()] = k[2].trim().replace(/^["']|["']$/g, ''); }); t = t.slice(m[0].length); }
    D.VAULT.notes.push({ n: f.slice(0, -3), f: path.relative(dir, d).split(path.sep).join('/') || 'FAND', fm: fm, md: t.trim(), site: 1 }); added++;
  }); })(dir);
  if (added) log.push('site notes in vault format added: ' + added + ' (tools/data/vault-extra)');
})();
// Spells come from the vault when it has them: every spell note with a school becomes a spell on the site.
(function () {
  var vs = D.VAULT.notes.filter(function (n) { return /(^|\/)Spells(\/|$)/i.test(n.f) && n.fm && n.fm.school; });
  if (!vs.length) return;
  D.SPELLS = vs.map(function (n) {
    // the description is the first real paragraph: some notes open with a tag line ("Wizard, School of Abjuration" or
    // "[[Chaos]] - Sorcerer, Wild Magic") and only then the text, so skip short lines with no sentence in them
    var fm = n.fm, paras = n.md.replace(/^#.*\n+/, '').replace(/^\*[^*\n]+\*\s*\n+/, '').split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var body = paras.find(function (x) { return /[.!?](\s|$)/.test(x.replace(/\[\[[^\]]*\]\]/g, '')) && !/^\[\[[^\]]*\]\]$/.test(x); }) || paras[0] || '';
    var lv = /cantrip/i.test(fm.level || '') ? 0 : parseInt(fm.level, 10) || 0;
    return { n: n.n, sc: fm.school, lv: lv, ct: fm.castingTime || '', rng: fm.range || '', dur: fm.duration || '', dmg: fm.damage || '', comp: fm.components || '',
      tier: fm.tier || '', rune: fm.rune || '', cls: (fm.class || '').replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1').split(/\s*,\s*/).filter(Boolean),
      desc: body.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, function (m, a) { return a.split('/').pop(); }).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim() };
  }).sort(function (a, b) { return a.n < b.n ? -1 : 1; });
  log.push('spells: ' + D.SPELLS.length + ' from the vault (replacing the generated list)');
  // The Bard-only School of Resonance lives in one vault note, not one note per spell: read its spells from there.
  (function () {
    var all = require(path.join(__dirname, '..', 'data', 'vault.json')).notes, r = all.find(function (x) { return x.n === 'School of Resonance'; });
    if (!r) return; var lv = 0, added = 0, have = {}; D.SPELLS.forEach(function (x) { have[x.n.toLowerCase()] = 1; });
    r.md.split(/\n(?=#{3,4} )/).forEach(function (sec) {
      var h3 = /^### (Cantrips|Level (\d))/.exec(sec); if (h3) { lv = h3[2] ? +h3[2] : 0; return; }
      var h4 = /^#### (.+)/.exec(sec); if (!h4 || have[h4[1].trim().toLowerCase()]) return;
      var f = function (k) { var m = new RegExp('\\*\\*' + k + ':\\*\\*\\s*(.+)').exec(sec); return m ? m[1].replace(/\*\*/g, '').trim() : ''; };
      var eff = f('Effect'), dm = /(\d+d\d+)(?: \+ \d+)? ?(\w+)? damage/i.exec(eff);
      D.SPELLS.push({ n: h4[1].trim(), sc: 'Resonance', lv: lv, ct: f('Casting Time'), rng: f('Range'), dur: f('Duration'), dmg: dm ? dm[1] + (dm[2] ? ' ' + dm[2][0].toUpperCase() + dm[2].slice(1) : '') : '', comp: f('Components'), tier: 'Resonance', rune: '', cls: ['Bard'], desc: eff + ' Resonance: needs the Bard\'s Resonance Phrase (a chant); registers as no school to Detect Magic.' });
      added++;
    });
    D.SPELLS.sort(function (a, b) { return a.n < b.n ? -1 : 1; });
    log.push('School of Resonance spells added: ' + added);
    // spells written for the site (data/spells-extra.js): high-level spells for every school, and more Resonance
    var xadd = 0; require(path.join(__dirname, '..', 'data', 'spells-extra.js')).trim().split('\n').forEach(function (l) {
      l = l.trim(); if (!l || l.charAt(0) === '/') return; var p = l.split('|'); if (p.length < 9) throw new Error('spells-extra: bad line ' + l.slice(0, 40));
      if (have[p[0].toLowerCase()]) return; have[p[0].toLowerCase()] = 1;
      var res = p[1] === 'Resonance', desc = p.slice(8).join('|');
      D.SPELLS.push({ n: p[0], sc: p[1], lv: +p[2], ct: p[3], rng: p[4], dur: p[5], dmg: p[6] === 'None' ? '' : p[6], comp: p[7], tier: res ? 'Resonance' : 'Original', rune: '', cls: res ? ['Bard'] : [],
        desc: desc + (res ? ' Resonance: needs the Bard\'s Resonance Phrase (a chant); registers as no school to Detect Magic.' : '') });
      xadd++;
    });
    // spells that roll dice but list none in their notes (the dice are in the rules they follow)
    var SFIX = { 'Absorb Elements': '1d6 (the triggering type)', 'Absorbing Ward': '1d6 (the triggering type)', 'Alter Self': '1d6 (natural weapons)', 'Life Transference': '4d8 Necrotic (to you; the target heals twice that)', 'Borrowed Vigor': '4d8 Necrotic (to you; the target heals twice that)', 'Bestow Curse': '1d8 Necrotic (one curse option)' }, sfix = 0;
    D.SPELLS.forEach(function (x) { if (SFIX[x.n] && !x.dmg) { x.dmg = SFIX[x.n]; sfix++; } });
    D.SPELLS.sort(function (a, b) { return a.n < b.n ? -1 : 1; });
    log.push('site spells added: ' + xadd + '; damage dice filled in: ' + sfix);
    // a spell with no classes gets the classes that cast most of its school (50+ spells there)
    var bySchool = {}; D.SPELLS.forEach(function (x) { (x.cls || []).forEach(function (c) { var k = x.sc + '|' + c; bySchool[k] = (bySchool[k] || 0) + 1; }); });
    D.SPELLS.forEach(function (x) { if ((x.cls || []).length) return; x.cls = ['Artificer', 'Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard'].filter(function (c) { return (bySchool[x.sc + '|' + c] || 0) >= 50; }); });
  })();
  // healing spells that state their dice only in the text (e.g. Cure Wounds) get a Healing value, so stage scaling applies
  var healed = 0; D.SPELLS.forEach(function (x) { if (x.dmg && x.dmg !== 'None') return; var m = /(?:regains?|heals?|restores?)[^.]{0,60}?(\d+d\d+)/i.exec(x.desc || ''); if (m) { x.dmg = m[1] + ' Healing'; healed++; } });
  log.push('healing spells given a Healing value from their text: ' + healed);
})();
// Notes that match a website entry are attached to it ("From the vault"); the rest stay in the Codex.
D.VAULT_DETAILS = { bp: {}, mat: {}, spell: {}, sub: {}, mon: {}, god: {} };
(function () {
  var idx = {};
  function add(t, arr, key) { arr.forEach(function (x) { var name = key ? key(x) : x.n, k = name.toLowerCase(); if (!idx[k]) idx[k] = [t, name]; }); }
  add('god', D.GODS, function (g) { return g.n.split(' - ')[0].trim(); }); add('bp', D.BPS); add('mat', D.MATS); add('mon', D.MONSTERS); add('sub', D.SUBS);
  var spellNames = {}; D.SPELLS.forEach(function (x) { spellNames[x.n.toLowerCase()] = x.n; });
  var codex = [], attached = 0;
  D.VAULT.notes.forEach(function (n) {
    var k = n.n.toLowerCase(), hit = idx[k] || (spellNames[k] ? ['spell', spellNames[k]] : null);
    var dataFolder = /(^|\/)(Blueprints|Materials|Spells|Subclasses)(\/|$)/i.test(n.f);
    if (hit && !/(^|\/)Runes(\/|$)/i.test(n.f) && (dataFolder || hit[0] === 'god' || hit[0] === 'mon' || hit[0] === 'sub')) { D.VAULT_DETAILS[hit[0]][hit[1]] = { f: n.f, md: n.md }; attached++; }
    else codex.push(n);
  });
  D.VAULT = { imported: D.VAULT.imported, notes: codex };
  log.push('vault notes: ' + codex.length + ' in the Codex, ' + attached + ' attached to website entries' + (D.VAULT.imported ? ' (imported ' + D.VAULT.imported + ')' : ' (none yet: run generators/importvault.js)'));
})();
// Hidden classes and Towers (data/hidden.js): website lore on the campaign owner's rules.
try { D.HIDDEN = require(path.join(__dirname, '..', 'data', 'hidden.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; D.HIDDEN = { towers: {}, classes: [] }; }
// more hidden classes written in parts (data/hidden-parts/out-*.json); duplicate names get their subclass or Rune added
(function () {
  var dir = path.join(__dirname, '..', 'data', 'hidden-parts');
  if (!fs.existsSync(dir)) return;
  var seen = {}; D.HIDDEN.classes.forEach(function (c) { seen[c.n.toLowerCase()] = 1; });
  fs.readdirSync(dir).filter(function (f) { return /^out-.*\.json$/.test(f); }).sort().forEach(function (f) {
    JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).forEach(function (c) {
      if (!c || !c.n || !c.tier) return;
      var n = c.n; if (seen[n.toLowerCase()]) n = c.n + ' (' + (c.sub || c.rune || c.base) + ')';
      if (seen[n.toLowerCase()]) return;
      seen[n.toLowerCase()] = 1; c.n = n; D.HIDDEN.classes.push(c);
    });
  });
})();
log.push('hidden classes: ' + D.HIDDEN.classes.length + ', towers: ' + Object.keys(D.HIDDEN.towers).length);
// The hidden class list is locked behind a passphrase (campaign owner's rule). The repository never holds the list in
// plain text: it keeps only data/hidden-lock.json, the list encrypted with AES-256-GCM under a key derived from the
// passphrase (PBKDF2-SHA256, 1,000,000 rounds), which the page decrypts when the passphrase is entered. The passphrase
// is not stored anywhere in the repository. To change the list: `node generators/hidden-tool.js export <file>` (with
// FAND_HIDDEN_CODE set) gives an editable copy outside the repo; `import <file>` locks it again (see that script).
var LOCK_FILE = path.join(__dirname, '..', 'data', 'hidden-lock.json');
var HIDDEN_LOCK = require(path.join(__dirname, 'hidden-lock.js'));
(function () {
  var cls = D.HIDDEN.classes || [];
  if (cls.length) {  // plain classes in the sources (only while migrating or importing): lock them, never ship them
    var code = process.env.FAND_HIDDEN_CODE; if (!code) throw new Error('Plain hidden classes found in the sources: set FAND_HIDDEN_CODE to lock them');
    fs.writeFileSync(LOCK_FILE, JSON.stringify(HIDDEN_LOCK.lock(cls, code), null, 1) + '\n');
    log.push('hidden classes locked into data/hidden-lock.json: ' + cls.length);
  }
  var L = fs.existsSync(LOCK_FILE) ? JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8')) : null;
  D.HIDDEN = { towers: D.HIDDEN.towers, counts: L ? L.counts : {}, byTower: L ? L.byTower : {}, lock: L ? L.lock : null, pin: L && L.pin || null };
})();
// Class changes past level 20 (data/stages.js)
try { D.STAGES = require(path.join(__dirname, '..', 'data', 'stages.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; D.STAGES = {}; }
// more features at each change's 7th and 14th levels (data/stages-more.js), merged into the 10-level steps by level
(function () { var M; try { M = require(path.join(__dirname, '..', 'data', 'stages-more.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return; }
  Object.keys(M).forEach(function (cls) { var S = D.STAGES[cls]; if (!S) return; M[cls].forEach(function (f) { var st = S.find(function (x) { return x.stage === Math.ceil(f[0] / 10); }); if (!st) return;
    if (!st.features.some(function (g) { return g[1] === f[1]; })) { st.features.push(f.slice()); st.features.sort(function (a, b) { return a[0] - b[0]; }); } }); });
})();
// Class changes every 20 levels (campaign owner's rule): stages II-V at 21, 41, 61, 81, named "<Class> II" and so on.
// The written ladder (data/stages.js) has a change every 10 levels; each 20-level stage takes the two written changes that
// fall inside it (II = the changes at 21 and 31, III = 41 and 51, IV = 61 and 71, V = 81 and 91) with their features at
// the same levels, and the first one's trial. The change at 11 now falls inside stage I and is left out.
(function () {
  var ROMAN = ['I', 'II', 'III', 'IV', 'V'], REALMS5 = { 2: 'Hell, Heaven, Chaos', 3: 'Abyss, Inner Realm', 4: 'Outer Realm, Void', 5: 'Inner Void, Primordial' };
  Object.keys(D.STAGES).forEach(function (cls) {
    var old = D.STAGES[cls], by = {}; old.forEach(function (x) { by[x.stage] = x; });
    D.STAGES[cls] = [2, 3, 4, 5].map(function (k) {
      var a = by[2 * k - 1], b = by[2 * k]; if (!a && !b) return null;
      return { stage: k, levels: ((k - 1) * 20 + 1) + '-' + (k * 20), realm: REALMS5[k], name: cls + ' ' + ROMAN[k - 1],
        blurb: [a && a.blurb, b && b.blurb].filter(Boolean).join(' '), trial: (a || b).trial, features: [].concat(a ? a.features : [], b ? b.features : []) };
    }).filter(Boolean);
  });
})();
log.push('class stages: ' + Object.keys(D.STAGES).length + ' classes, changes II-V every 20 levels');
// Subclass changes (data/sub-stages/out-*.json, written per subclass for every 10-level step): each subclass's II-V take
// its two features inside the stage (II = level 21 and 31, ...), named "<Subclass> II" and so on.
// Subclass features for levels 3-20 (the original subclass): the vault page's "Level Unlocks" table, or for subclasses
// whose page has none, data/sub-unlocks.json (written for the site). Stored on each subclass as lv: [[level, name, text]].
(function () {
  var extra = {}, f = path.join(__dirname, '..', 'data', 'sub-unlocks.json'); if (fs.existsSync(f)) extra = JSON.parse(fs.readFileSync(f, 'utf8'));
  var nv = 0, ne = 0;
  D.SUBS.forEach(function (s) {
    var v = D.VAULT_DETAILS && D.VAULT_DETAILS.sub[s.n], rows = [];
    if (v && v.md) v.md.split('\n').forEach(function (l) { var m = /^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/.exec(l); if (m && +m[1] <= 20) rows.push([+m[1], m[2], m[3]]); });
    if (rows.length) { s.lv = rows; nv++; } else if (extra[s.n]) { s.lv = extra[s.n]; s.lvSite = 1; ne++; }
  });
  // corrected summaries for published subclasses (data/sub-fix.json, keyed "level|feature"; "_ds" fixes the description),
  // checked against the books; the vault pages are unchanged
  var ff = path.join(__dirname, '..', 'data', 'sub-fix.json'), fix = fs.existsSync(ff) ? JSON.parse(fs.readFileSync(ff, 'utf8')) : {};
  D.SUBS.forEach(function (s) { var f = fix[s.n]; if (!f) return; if (f._ds) s.ds = f._ds;
    (s.lv || []).forEach(function (x) { var t = f[x[0] + '|' + x[1]]; if (t) x[2] = t; }); });
  // features the site adds to vault subclasses (data/sub-extra.json), shown with a marker; the vault pages are unchanged
  var xf = path.join(__dirname, '..', 'data', 'sub-extra.json'), xadd = fs.existsSync(xf) ? JSON.parse(fs.readFileSync(xf, 'utf8')) : {};
  D.SUBS.forEach(function (s) { if (!xadd[s.n] || !s.lv) return; var have = {}; s.lv.forEach(function (x) { have[x[0] + '|' + x[1]] = 1; });
    var add = xadd[s.n].filter(function (x) { return !have[x[0] + '|' + x[1]]; }).map(function (x) { return [x[0], x[1], x[2], 1]; });
    s.lv = s.lv.concat(add).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return a[0][0] - b[0][0] || a[1] - b[1]; }).map(function (p) { return p[0]; }); });
  // homebrew vault subclasses moved onto their class's usual feature levels (data/sub-relevel.json: old level -> new),
  // keeping the features in order; the vault pages are unchanged
  var rf = path.join(__dirname, '..', 'data', 'sub-relevel.json'), rel = fs.existsSync(rf) ? JSON.parse(fs.readFileSync(rf, 'utf8')) : {};
  D.SUBS.forEach(function (s) { var m = rel[s.n]; if (!m || !s.lv) return;
    s.lv = s.lv.map(function (x, i) { var y = x.slice(); if (m[x[0]]) y[0] = m[x[0]]; return [y, i]; }).sort(function (a, b) { return a[0][0] - b[0][0] || a[1] - b[1]; }).map(function (p) { return p[0]; }); s.lvMoved = 1; });
  // fuller descriptions written for the site (data/sub-desc.json) replace a subclass's one-line summary
  var df = path.join(__dirname, '..', 'data', 'sub-desc.json'), desc = fs.existsSync(df) ? JSON.parse(fs.readFileSync(df, 'utf8')) : {};
  D.SUBS.forEach(function (s) { if (desc[s.n]) { s.ds = desc[s.n]; s.dsSite = 1; } });
  log.push('subclass levels 3-20: ' + nv + ' from the vault, ' + ne + ' written for the site, ' + D.SUBS.filter(function (s) { return !s.lv; }).length + ' missing');
})();
// Profession stages II-V (data/prof-stages.json): like class changes, every 20 profession levels, past the vault's 1-20.
D.PROF_STAGES = {};
(function () { var f = path.join(__dirname, '..', 'data', 'prof-stages.json'); if (fs.existsSync(f)) D.PROF_STAGES = JSON.parse(fs.readFileSync(f, 'utf8'));
  log.push('profession stages: ' + Object.keys(D.PROF_STAGES).length + ' professions'); })();
// Each profession's Level Progression table in the vault stops at 20: carry it on to level 100 on the site, with the same
// rule (+1 bonus every 2 levels), a free specialty every 5 levels, and the stage changes and features from PROF_STAGES.
// Scavenging's bonus counts for both its crafting and its scavenging rolls.
var PROF_TABLE_MAX = 100;
(function () {
  var R = ['I', 'II', 'III', 'IV', 'V'], done = 0;
  D.VAULT.notes.forEach(function (n) {
    if (!/(^|\/)Professions(\/|$)/.test(n.f) || !D.PROF_STAGES[n.n.replace(/ \(Profession\)$/, '')]) return;
    var P = n.n.replace(/ \(Profession\)$/, ''), st = D.PROF_STAGES[P], what = P === 'Scavenging' ? 'crafting and scavenging bonus' : 'crafting bonus';
    var m = /(\| 20 \|[^\n]*\|[ \t]*\n)/.exec(n.md); if (!m) return;
    if (P === 'Scavenging') n.md = n.md.replace(/crafting bonus \|/g, 'crafting and scavenging bonus |');
    m = /(\| 20 \|[^\n]*\|[ \t]*\n)/.exec(n.md);
    var rows = [];
    for (var L = 21; L <= PROF_TABLE_MAX; L++) {
      var k = Math.floor((L - 1) / 20) + 1, S = st.find(function (x) { return x.stage === k; }) || {}, u = [];
      if ((L - 1) % 20 === 0) u.push('Stage ' + R[k - 1] + ': ' + (S.name || P) + ' (trial)');
      (S.features || []).forEach(function (f) { if (f[0] === L) u.push(f[1]); });
      if (L % 5 === 0) u.push('Free specialty');
      rows.push('| ' + L + ' | ' + (u.join(' · ') || (S.name || P) + ' work') + ' | +' + Math.floor(L / 2) + ' ' + what + ' |');
    }
    n.md = n.md.replace(m[1], m[1] + rows.join('\n') + '\n');
    n.md = n.md.replace(/It runs from 1 to 20/, 'It runs from 1 to 100 on this site');
    done++;
  });
  var pp = D.VAULT.notes.find(function (n) { return n.n === 'Profession Progression'; });
  if (pp) pp.md = pp.md.replace('It runs from 1 to 20, and each profession\'s own page lists its crafting bonus at each level.', 'It runs from 1 to 100 on this site (the tables show it to level ' + PROF_TABLE_MAX + '): every 2 levels add +1 to the profession bonus, and each profession\'s own page lists it at each level. Scavenging\'s bonus counts for both crafting and scavenging.');
  log.push('profession tables carried to level ' + PROF_TABLE_MAX + ': ' + done);
})();
D.SUBSTAGES = {};
(function () {
  var dir = path.join(__dirname, '..', 'data', 'sub-stages'); if (!fs.existsSync(dir)) return;
  var ROMAN = ['I', 'II', 'III', 'IV', 'V'], n = 0;
  fs.readdirSync(dir).filter(function (f) { return /^out-.*\.json$/.test(f); }).sort().forEach(function (f) {
    var o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    Object.keys(o).forEach(function (sub) {
      var by = {}; o[sub].forEach(function (x) { by[x.stage] = x; });
      D.SUBSTAGES[sub] = [2, 3, 4, 5].map(function (k) {
        var a = by[2 * k - 1], b = by[2 * k];
        return { stage: k, name: sub + ' ' + ROMAN[k - 1], features: [a, b].filter(Boolean).map(function (x) { return [(x.stage - 1) * 10 + 1, x.feat, x.text]; }) };
      });
      n++;
    });
  });
  log.push('subclass changes: ' + n + ' subclasses, II-V each');
})();
// ---- playable peoples (data/peoples/*.json): a full 5e-style profile for each people, and new peoples (new.json)
(function () {
  var dir = path.join(__dirname, '..', 'data', 'peoples'), info = {}, extra = [];
  if (fs.existsSync(dir)) fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f); }).sort().forEach(function (f) {
    var d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (Array.isArray(d)) d.forEach(function (r) { if (!r || !r.name) return; extra.push([r.name, r.short || '', r.bonus || {}, r.speed || 30, r.traitsShort || '', r.group || 'More peoples']); if (r.profile) info[r.name] = r.profile; });
    else Object.keys(d).forEach(function (k) { info[k] = d[k]; });
  });
  // profession bonuses (data/people-prof.json): +1 to one profession's rolls, shown as a trait on the profile
  var pf = path.join(__dirname, '..', 'data', 'people-prof.json'), np = 0;
  if (fs.existsSync(pf)) { var PP = JSON.parse(fs.readFileSync(pf, 'utf8'));
    Object.keys(info).forEach(function (n) { var p = PP.names[n]; if (!p) (PP.patterns || []).some(function (r) { if (new RegExp(r[0]).test(n)) { p = r[1]; return true; } return false; }); if (!p) return;
      var o = info[n]; o.prof = {}; o.prof[p] = 1; np++;
      o.traits = (o.traits || []).filter(function (t) { return t[0] !== 'Born to the Trade'; }).concat([['Born to the Trade', p === '*' ? 'Your people take to any work: you add +1 to the rolls of the profession you start with (crafting, scavenging, mining, and its other checks).' : 'Your people have a knack for ' + p + ': you add +1 to ' + p + ' rolls' + (p === 'Scavenging' ? ' (taking parts from a corpse)' : p === 'Harvesting' ? ' (gathering and mining)' : ' (crafting its Blueprints and its other checks)') + ', even before you take up the profession.']]); });
  }
  D.PEOPLES = { info: info, extra: extra };
  log.push('peoples: ' + Object.keys(info).length + ' profiles, ' + extra.length + ' new peoples, ' + np + ' with a profession bonus');
})();
// base class features by level 1-20 (data/class-prog.json): the level-up checklist and the sheet's class features
// Martial Cultivation (tools/data/cultivation.js): the mana path for melee classes
D.CULTIVATION = require(path.join(__dirname, '..', 'data', 'cultivation.js'));
// The Jianghu (tools/data/jianghu.js): the murim continent's rank ladder, mana cores, factions, masters and hooks (its monsters
// joined the Bestiary above)
// Dragonfall Island (tools/data/dragonfall.js): the four true-blooded dragon clans, and where dragonborn come from
D.DRAGONFALL = require(path.join(__dirname, '..', 'data', 'dragonfall.js'));
D.JIANGHU = (function () { var J = Object.assign({}, require(path.join(__dirname, '..', 'data', 'jianghu.js'))); delete J.monsters; return J; })();
(function () { var f = path.join(__dirname, '..', 'data', 'class-prog.json'); D.CLASS_PROG = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; })();
// ---- descriptions (website addition). Some vault materials have no description, only their property line repeated
// ("Property: Piercing Edge."), so a thousand of them read the same. Write one from what is known about each: the
// creature and part it comes from, where it is found and how it is gathered, what it is used for. Marked dsw.
(function () {
  // bare: nothing but the property line, or a few words of use before it ("Blood potions. Property: Lifedrinking.")
  var BARE = /^\s*([^.]{0,30}\.\s*)?(Property: [^.]+\.|Supply: used up in crafting\.)?\s*$/, n = 0;
  var art = function (w) { return /^[aeiou]/i.test(w) ? 'an' : 'a'; };
  var first = function (s) { var m = /^[^.!?]*[.!?]/.exec(String(s || '').trim()); return m ? m[0] : String(s || '').trim(); };
  var KIND = { B: 'Hard and edged, it is worked into blades, arrowheads, armor plates, and charms.', L: 'Alchemists and blood mages use it in potions, poisons, and rituals.',
    F: 'Supple and tough, it is tanned or woven into armor, cloaks, straps, and bindings.', E: 'A living essence that enchanters bind into foci, wards, and relics.',
    O: 'Smiths refine it for weapons, armor, and fittings.', W: 'Carvers and herbalists shape or brew it.', G: 'Gem-cutters set it in foci, rings, and spell vessels.',
    S: 'Masons and carvers shape it into blocks, heads, and charms.', K: 'Engineers fit it into mechanisms and siege engines.', U: 'It is used up when an item is crafted with it.' };
  var usedIn = {}; D.BPS.forEach(function (b) { (b.mats || []).forEach(function (x) { var k = String(x).toLowerCase(); (usedIn[k] = usedIn[k] || []).push(b.n); }); });
  D.MATS.forEach(function (m) {
    if (m.gen || !BARE.test(m.ds || '')) return;
    var bm = BARE.exec(m.ds || ''), useNote = bm && bm[1] ? bm[1].trim().replace(/\.$/, '') : '';
    var mon = (m.from || [])[0] || (m.org === 'Creature' ? m.origin : ''), out = [];
    if (mon && m.n.indexOf(mon) === 0) out.push('The ' + m.n.slice(mon.length).trim().toLowerCase() + ' of ' + art(mon) + ' ' + mon + ', taken at grade ' + (m.g || '?') + ' in the ' + m.realm + ' Realm.');
    else if (mon) out.push('Taken from ' + art(mon) + ' ' + mon + ' at grade ' + (m.g || '?') + ' in the ' + m.realm + ' Realm.');
    else if (m.hab) out.push(first(m.hab));
    else out.push(m.n + ' is ' + (m.org === 'Supply' ? 'a crafting supply' : art(String(m.ty || m.cat || 'material').toLowerCase().split(' / ')[0]) + ' ' + String(m.ty || m.cat || 'material').toLowerCase().split(' / ')[0]) + ' of grade ' + (m.g || '?') + ' from the ' + m.realm + ' Realm.');
    if (m.how) out.push(first(m.how));
    if (useNote) out.push('Used for ' + useNote.charAt(0).toLowerCase() + useNote.slice(1) + '.');
    else if (KIND[m.tc]) out.push(KIND[m.tc]);
    var ub = (usedIn[m.n.toLowerCase()] || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (ub.length) out.push('It goes into ' + ub.length + ' Blueprint' + (ub.length === 1 ? '' : 's') + ', such as ' + ub.slice(0, 3).join(', ') + '.');
    m.ds = out.join(' '); m.dsw = 1; n++;
  });
  log.push('materials given a description of their own: ' + n);
})();
// ---- spells that share a description word for word (Rune spells built from one template) get a rider from their name,
// so no two read the same
(function () {
  var RIDER = { Curse: 'Creatures it damages have disadvantage on saving throws until the end of your next turn.', Curtain: 'The area stays heavily obscured until the end of your next turn.',
    Emptiness: 'Creatures it damages can\'t regain hit points until the start of your next turn.', Script: 'A glowing sigil stays on the ground; the next creature to enter it before your next turn takes 4d6 more damage.',
    Light: 'The area fills with bright light, and allies in it end being blinded or frightened.', Reading: 'You learn the name, Runes, and greatest fear of every creature in the area.',
    Blossom: 'Thorned growth makes the area difficult terrain for 1 minute.', Oath: 'You lose 10 hit points; every creature it damages takes 2d6 more at the start of its next turn.',
    Anchor: 'Creatures in the area can\'t teleport or be moved against their will until the end of your next turn.', Mark: 'Creatures it damages are marked: your next attack against each has advantage.',
    Circle: 'Creatures in the area are pulled 15 ft toward its centre.', Wall: 'Instead of a sphere, a wall 60 ft long and 20 ft high; it blocks movement until the end of your next turn.',
    Skin: 'You gain 20 temporary hit points.', Ward: 'You and allies in the area gain resistance to its damage type for 1 minute.', Comfort: 'Allies in the area end one condition each.',
    Insight: 'You and allies in the area have advantage on Insight and Perception checks for 1 hour.', Aegis: 'Allies in the area gain +2 AC until the end of your next turn.',
    Storm: 'The damage strikes twice: half when cast, half at the start of your next turn.', Beat: 'Allies in the area regain 4d6 hit points.', Dark: 'The area becomes magical darkness for 1 minute.',
    Cycle: 'At the start of your next turn the effect repeats at half damage.', Impulse: 'Creatures it damages lose their reaction and are pushed 10 ft away.',
    Gloom: 'Creatures it damages are frightened of you until the end of your next turn.', Spell: 'Creatures it damages are charmed by you until the end of your next turn.',
    Guise: 'You and allies in the area look like whatever you choose for 1 hour.', Lure: 'Creatures it damages must move 15 ft toward you on their next turn.',
    Rift: 'A rift stays open for 1 minute: creatures that start their turn in it take 2d6 force damage.', Servant: 'A Medium spirit servant appears in the area and obeys you for 1 hour.',
    Contract: 'A creature it damages that fails a Wisdom save is bound to a one-task contract of your choosing.', Silence: 'The area is silenced for 1 minute.',
    Flame: 'The area burns for 1 minute: creatures that end their turn in it take 2d6 fire damage.', Whim: 'Roll a d6: on a 6 the damage is doubled; on a 1 it is halved.',
    Spike: 'One creature in the area of your choice takes 4d6 more damage.', Whisper: 'Creatures it damages can\'t speak until the end of your next turn.',
    Depth: 'Creatures in the area sink up to their knees and are restrained until the end of your next turn.', Passage: 'After it goes off, you can teleport to any empty space in the area.',
    Strike: 'Instead of a sphere, it hits one creature you can see within range, and that creature takes the full damage twice.' };
  var by = {}; D.SPELLS.forEach(function (s) { var k = (s.desc || '').trim(); if (k) (by[k] = by[k] || []).push(s); });
  var n = 0;
  Object.keys(by).forEach(function (k) { if (by[k].length < 2) return; by[k].forEach(function (s) { var w = s.n.split(/\s+/).pop(), r = RIDER[w] || ('As a ' + (s.sc || 'Rune') + ' working, it also leaves a lasting mark of its Law on the area for 1 minute.'); s.desc = (s.desc || '').trim() + ' ' + r; n++; }); });
  log.push('spells that shared a description given a rider: ' + n);
})();
// ---- property pages (website addition): every material property, its family, its text at each 5 Potency, and how many
// materials carry it
(function () {
  var cnt = {}; D.MATS.forEach(function (m) { if (m.pn) cnt[m.pn] = (cnt[m.pn] || 0) + 1; });
  D.PROPS = Object.keys(PR0.A).filter(function (k) { return k !== 'supply'; }).map(function (k) {
    var L = PR0.ladder(k); return { k: k, n: PR0.A[k][0], t: PR0.potText(PR0.A[k][1]), fam: L.famName, el: L.el, steps: L.steps, mats: cnt[PR0.A[k][0]] || 0 };
  });
  log.push('property pages: ' + D.PROPS.length + ' (' + D.PROPS.filter(function (x) { return x.mats; }).length + ' carried by materials)');
})();
// ---- where every material is found (owner's request, 2026-11-11). Gathered materials keep their site (m.where) and
// monster parts are found on their monster (the page says which, from the monster's habitat). Everything else gets a
// line here: its own source note when it names a place, otherwise a region of its realm suited to what it is.
(function () {
  var hsh = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  var VERB = { 'Ore / Metal': 'Mined in', 'Stone': 'Quarried in', 'Crystal / Gem': 'Found in the rock of', 'Wood / Plant': 'Grows in', 'Hide / Cloth / Fiber': 'Taken from the creatures of',
    'Bone / Fang / Horn / Scale': 'Taken from the creatures of', 'Blood / Organ': 'Drawn from the creatures of', 'Essence / Soul / Core': 'Gathered where power pools in', 'Mechanism': 'Salvaged in', 'Supply': 'Sold by suppliers who stock it from' };
  var n = 0;
  D.MATS.forEach(function (m) {
    if (m.where || (m.from && m.from.length) || m.found) return;
    if (m.src && !/^(Used in|Gathered|Drops from)/.test(m.src)) { m.found = m.src; n++; return; }
    var A = ATLAS0.REALMS[m.realm], regs = A && A.regions || []; if (!regs.length) return;
    var r = regs[hsh(m.n) % regs.length][0], v = VERB[m.ty] || 'Found in';
    m.found = v + ' ' + r.replace(/^The /, 'the ') + ', in the ' + m.realm + (/Realm$/.test(m.realm) ? '' : ' Realm'); n++;
  });
  log.push('where materials are found: ' + n + ' given a source line');
})();
// the realm atlas for the Realms page: write-ups, and each dimension with the names of its materials, gear and monsters
D.ATLAS = { realms: ATLAS0.REALMS, dims: ATLAS0.DIMS.map(function (d) {
  var o = {}; Object.keys(d).forEach(function (k) { if (k !== 'mats' && k !== 'gear') o[k] = d[k]; });
  o.mats = D.MATS.filter(function (m) { return m.dim === d.n; }).map(function (m) { return m.n; });
  o.gear = D.BPS.filter(function (b) { return b.dim === d.n; }).map(function (b) { return b.n; });
  o.mons = D.MONSTERS.filter(function (m) { return m.dim === d.n; }).map(function (m) { return m.n; });
  return o; }) };
log.push('realm atlas: ' + Object.keys(D.ATLAS.realms).length + ' realms, ' + D.ATLAS.dims.length + ' dimensions, ' + D.ATLAS.dims.reduce(function (a, d) { return a + d.mats.length; }, 0) + ' dimension materials, ' + D.ATLAS.dims.reduce(function (a, d) { return a + d.gear.length; }, 0) + ' dimension Blueprints, ' + D.ATLAS.dims.reduce(function (a, d) { return a + d.mons.length; }, 0) + ' dimension monsters');
var CORE = ['BPS', 'MATS', 'MONSTERS', 'SUBS', 'GODS', 'DEMONS', 'PATRONS', 'MAT_FX', 'HIDDEN', 'STAGES', 'SUBSTAGES', 'PROF_STAGES', 'PEOPLES', 'CLASS_PROG', 'PROPS', 'ATLAS', 'CULTIVATION', 'JIANGHU', 'DRAGONFALL'];
var metaLine = 'const META=' + JSON.stringify(META) + ';';
// pictures for monsters, gods, demons, and patrons (game-icons.net, CC BY 3.0): see generators/art.js
var ART = require('./art').buildArt(D), artLine = 'const ART=' + JSON.stringify(ART) + ';';
var VENDOR = fs.readFileSync(path.join(__dirname, '..', 'app', 'vendor', 'anthropic.js'), 'utf8');
// Accounts and campaigns (Supabase): on when tools/cloud/config.json has the project's URL and public key (see the README).
// The Supabase library (supabase-js 2.117.2, MIT) ships only then; pages load it when someone signs in.
var CLOUD = (function () {
  var f = path.join(__dirname, '..', 'cloud', 'config.json');
  var c = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return c.url && c.key ? { url: String(c.url).replace(/\/+$/, ''), key: String(c.key), google: !!c.google } : null;
})();
var cloudLine = 'const CLOUD=' + JSON.stringify(CLOUD) + ';';
var SUPA = CLOUD ? fs.readFileSync(path.join(__dirname, '..', 'app', 'vendor', 'supabase.js'), 'utf8') : '';
log.push('accounts: ' + (CLOUD ? 'on (' + CLOUD.url + ')' : 'off (no url and key in tools/cloud/config.json)'));
var noScriptEnd = function (js) { return js.replace(/<\/(script)/gi, '<\\/$1'); };
var single = '<script>\n' + noScriptEnd(VENDOR) + '\n</script>\n' + (SUPA ? '<script>\n' + noScriptEnd(SUPA) + '\n</script>\n' : '') + '<script>\nconst SITE=null;\n' + cloudLine + '\n' + ['BPS', 'SPELLS', 'VAULT', 'VAULT_DETAILS'].concat(CORE.slice(1)).map(lit).join('\n') + '\n' + metaLine + '\n' + artLine + '\n</script>';
var out = tpl.split('<!--__DATA__-->').join(single);
var PAGES = ['home', 'lore', 'codex', 'blueprints', 'materials', 'properties', 'bestiary', 'realms', 'gods', 'runes', 'professions', 'spells', 'magic', 'classes', 'subclasses', 'demons', 'patrons', 'forge', 'workshop', 'craft', 'shop', 'party', 'chargen', 'sheet', 'encounter', 'prep', 'hooks', 'npcs', 'journal', 'archive', 'library', 'hidden', 'towers', 'combat', 'rules', 'dice', 'tools', 'about', 'guide', 'help', 'account', 'settings'];
var site = {};
var PAGE_INFO = {
  home: ['Home', 'FAND (Fantasy and Numerous Disasters) campaign compendium: Blueprints, materials, monsters, realms, gods, spells, rules, and table tools for the world of Vestige.'],
  blueprints: ['Blueprints', D.BPS.length.toLocaleString('en-US') + ' craftable Blueprints across ten professions, with materials, rarity, damage, AC, and properties.'],
  properties: ['Properties', 'Every material property in FAND: what Potency (1-50) means, what each property does at every rank, what it gains every 5 Potency, and which materials carry it.'],
  materials: ['Materials', D.MATS.length.toLocaleString('en-US') + ' graded materials from eleven realms, with rank, Item Level, property, Potency, price, and sources.'],
  bestiary: ['Bestiary', D.MONSTERS.length.toLocaleString('en-US') + ' monsters across eleven realms, with grades, habitats, and drops.'],
  realms: ['Realms', 'The eleven realms of Vestige in ten tiers: their monsters, materials, gathering, and gods.'],
  gods: ['Gods', D.GODS.length + ' gods with their Runes, home realms, signature materials, Hands, and rivals.'],
  professions: ['Professions', 'The ten professions of FAND, their specialties, and example Blueprints by level.'],
  spells: ['Spells', D.SPELLS.length.toLocaleString('en-US') + ' spells across twenty schools, filterable by class, level, and casting time.'],
  shop: ['Shop', 'Buy and sell at a realm\'s market with a character\'s own coin: stock by shop and settlement, prices from the Economy rules, merchants who buy at half price, and a moneychanger.'],
  magic: ['Magic Towers', 'One Magic Tower for each school of magic, where its spells are taught and sold: learn a spell for good or buy a scroll, by rank.'],
  classes: ['Classes', 'Every class and its class changes (II at level 21, III at 41, IV at 61, V at 81), each with a trial and new features, plus an Apostle class for every god.'],
  subclasses: ['Subclasses', D.SUBS.length + ' official and homebrew subclasses for every class.'],
  demons: ['Demons', 'Archdevils, demon princes, Great Old Ones, and the named corruptions of FAND.'],
  patrons: ['Patrons', 'Warlock patrons of FAND: fiends, archfey, Great Old Ones, the undying, celestials, genies, and homebrew.'],
  rules: ['Rules', 'Rules summaries for Armor Class, material grading, properties, refining, economy, professions, realm travel, god contracts, classes, spells, and monster stats.'],
  dice: ['Dice', 'A dice roller for the table: any roll, mixed dice pools, saved rolls, and your roll history.'],
  tools: ['Tools', 'Table tools: mine shafts, scavenging, damage vs. AC, material grade, refining, encounters, treasure, currency, and realm Pressure.'],
  guide: ['New player guide', 'New to FAND? Every feature of the compendium in plain words, and hands-on tutorials: finding things, your first character, dice, crafting, the world, and running a game.'],
  workshop: ['Workshop', 'Blueprints forged by players in the FAND Forge: browse shared designs by name, design, or maker.'],
  forge: ['Forge', 'General Blueprints for every weapon, armor piece, shield, and focus: choose a material for each part (head, haft, grip) and see the finished item, with heavy penalties for the wrong materials.'],
  craft: ['Crafting planner', 'Plan a Blueprint: every material, where to get it, what it costs, and what your crafter is missing.'],
  party: ['Party', 'Track each character: god contract, rivals, gear and traits, materials, money, and realm Pressure.'],
  hidden: ['Hidden classes', 'Hidden classes of Vestige, unlocked only through quests and the Towers: Unique (one of a kind), Epic (a basic class specialised), and Legendary (following a Rune progenitor).'],
  towers: ['Towers', 'The Towers in every realm, built from the excess energy of unclaimed Runes: their floors, guardians, the Runes that feed them, and the hidden classes they hold.'],
  sheet: ['Character sheet', 'Create and play a character on a full sheet: abilities, saves, skills, AC from worn gear, attacks, spells and slots, contracts, class stage, and backstory, worked out with FAND\'s rules.'],
  library: ['The Archives', 'The Archives: the whole compendium as a library. Walk the hall, choose a bookshelf (Bestiary, Materials, Blueprints, Gods, Realms, Classes, Spells, Runes, the Codex), open a book and turn its pages. Through the gilded door, the Central Archives keep the martial arts.'],
  archive: ['Archive', 'Every note in one place: notes, mind maps, NPC contacts, quests, the party notebook and the session journal, in your FAND account. Private until you share them with a campaign or by link.'],
  journal: ['Session journal', 'Notes from each session of the campaign, saved on your device, with links to every monster, god, material, and realm.'],
  prep: ['Session prep', 'One page that rolls a whole session for your party: hooks, NPCs, three fights, a named foe, a Tower floor, loot, and the deeds that earn a level.'],
  chargen: ['Character generator', 'A whole level 1 character in one tap: pick a class, a people, and a background or leave them random, and FAND rolls the rest by its own rules.'],
  npcs: ['NPCs', 'The DM\'s roster of named NPCs: picture, role, faction, attitude to the party, looks, voice, wants, and secrets, with random NPCs built from the world of Vestige.'],
  hooks: ['Adventure hooks', 'Story starters built from the gods, Runes, realms, monsters, and Blueprints of Vestige, scaled to your party.'],
  encounter: ['Encounters', 'Build balanced encounters from a realm\'s Bestiary by party size and level.'],
  combat: ['Combat', 'Initiative, HP, and conditions, with FAND\'s flat AC applied to every hit.'],
  lore: ['Lore', 'The lore of Vestige: Infinatas and Inane, how the gods came to this realm, the pantheons, the contested Runes, the realms, and the progenitors.'],
  runes: ['Runes', 'Every Rune in FAND: its progenitor, who held it before vanishing or being killed, the gods who inherited and contest it, and the relics that channel it.'],
  codex: ['Codex', 'Every note from the FAND Obsidian vault: rules, Runes, realms, classes, gods, the Player\'s Guide, and patch notes.'],
  about: ['About', 'What has been built in FAND, version by version, and what is still open.'],
  account: ['Account', 'Sign in to FAND: your characters and saved data on every device, your profile, and your campaigns.'],
  settings: ['Settings', 'FAND settings: appearance, the assistant\'s API key, backups of your saved data, and installing the app.'],
  help: ['Help', 'How to use FAND: finding things, characters, dice, playing together, DM tools, phones and offline play, settings, and what to do when something looks wrong.']
};
// the hidden classes' ciphertext (about 2 MB that does not compress) is only needed to unlock: it moves to
// data/hidden-lock.js, which the page fetches when someone enters the DM code; core.js keeps the rest of the lock
var HLOCK = D.HIDDEN && D.HIDDEN.lock && D.HIDDEN.lock.data ? D.HIDDEN.lock.data : '';
if (HLOCK) D.HIDDEN.lock = Object.assign({}, D.HIDDEN.lock, { data: '', ext: 1 });
site['data/core.js'] = CORE.map(lit).join('\n') + '\n' + metaLine + '\n';
if (HLOCK) { D.HIDDEN.lock = Object.assign({}, D.HIDDEN.lock, { data: HLOCK }); delete D.HIDDEN.lock.ext; site['data/hidden-lock.js'] = 'const HIDDEN_LOCK_DATA=' + JSON.stringify(HLOCK) + ';\n'; }
site['data/spells.js'] = lit('SPELLS') + '\n';
site['vendor/anthropic.js'] = VENDOR;
if (SUPA) site['vendor/supabase.js'] = SUPA;
// QR codes for sharing a character (qrcode-generator 1.4.4, MIT, by Kazuhiko Arase), loaded only when Share is opened
site['vendor/qrcode.js'] = fs.readFileSync(path.join(__dirname, '..', 'app', 'vendor', 'qrcode.js'), 'utf8');
site['data/vault.js'] = lit('VAULT') + '\n';
site['data/vault-details.js'] = lit('VAULT_DETAILS') + '\n';
site['data/art.js'] = artLine + '\n';
// the picture picker's choices: fetched only when a DM opens it
var ICON_PICK = require('./art').buildPick();
site['data/icons-pick.js'] = 'const ICON_PICK=' + JSON.stringify(ICON_PICK) + ';\n';
log.push('picture picker: ' + ICON_PICK.length + ' choices');
log.push('art: ' + ART.icons.length + ' pictures for ' + (Object.keys(ART.mon).length + Object.keys(ART.god).length + Object.keys(ART.demon).length + Object.keys(ART.patron).length) + ' entries');
// a version stamp of this build's data: pages ask for data/*.js?v=<stamp>, so a new page never runs on a cached old data file
var DATA_V = require('crypto').createHash('sha1').update(Object.keys(site).filter(function (k) { return /^data\//.test(k); }).sort().map(function (k) { return site[k]; }).join('')).digest('hex').slice(0, 10);
// where the site lives (GitHub Pages): used for canonical links, sharing previews, and the sitemap search engines read
var SITE_URL = 'https://lucky40802.github.io/FAND/site/';
var LOADER = '(function(){var F=__FILES__,T=0,G=0,bar,txt;F.forEach(function(f){T+=f[1]});' +
  'function prog(){bar=bar||document.getElementById("bootbar");txt=txt||document.getElementById("boots");if(!bar)return;bar.parentNode.classList.add("on");bar.style.width=Math.min(100,G/T*100).toFixed(1)+"%";if(txt)txt.textContent=(G/1048576).toFixed(1)+" of "+(T/1048576).toFixed(1)+" MB"+(G<T*.98&&!(navigator.serviceWorker&&navigator.serviceWorker.controller)?" · the first visit downloads the compendium; after that FAND opens at once, even offline":"")}' +
  'function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);if(!r.body||!window.TextDecoder)return r.text().then(function(t){G+=t.length;prog();return t});var rd=r.body.getReader(),dec=new TextDecoder(),out=[];return rd.read().then(function pump(x){if(x.done){out.push(dec.decode());return out.join("")}G+=x.value.length;prog();out.push(dec.decode(x.value,{stream:true}));return rd.read().then(pump)})})}' +
  'function run(c){var s=document.createElement("script");s.text=c;document.body.appendChild(s)}' +
  'function ready(f){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f()}' +
  'function start(){var a=document.getElementById("fand-app");if(a){run(a.textContent);a.textContent=""}}' +
  // script tags (all at once, kept in order) let the browser keep each file's compiled code between visits. The data
  // files go first and the app only once they are all in, so a data file that fails never leaves the app running
  // without it; a file that fails as a tag (a dropped connection, or a phone too full for the browser to keep it) is
  // fetched once more, fresh, before the page says it couldn't load
  'function tags(){var A=F.filter(function(f){return /^app\\.js/.test(f[0])}),D=F.filter(function(f){return A.indexOf(f)<0}),n=0,bad=0;' +
  'function tag(u,ok,no){var s=document.createElement("script");s.src=u;s.async=false;s.onload=ok;s.onerror=no;document.head.appendChild(s)}' +
  'function again(u,ok){fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()}).then(function(t){run(t);ok()},function(){if(!bad++)fail()})}' +
  'function app(){if(!A.length)return ready(start);tag(A[0][0],function(){ready(start)},function(){again(A[0][0],function(){ready(start)})})}' +
  'function one(){if(++n===D.length&&!bad)app()}if(!D.length)app();D.forEach(function(f){tag(f[0],one,function(){again(f[0],one)})})}' +
  'function fail(){ready(function(){var c=document.getElementById("content");if(c)c.innerHTML="<div class=\\"loading\\">FAND couldn’t load its data. Check your connection and <a href=\\"\\">try again</a>.</div>"})}' +
  // the first visit fetches with a progress bar; once the files are saved (the offline worker, or this browser loaded this
  // exact version before) the page uses plain script tags, which skips compiling ~13 MB of script again on every page
  'var key=F.map(function(f){return f[0]}).join(),warm=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);try{warm=warm||localStorage.getItem("fand-loaded")===key}catch(e){}' +
  'if(!window.fetch||!/^https?:$/.test(location.protocol)||warm)return tags();' +
  'Promise.all(F.map(function(f){return get(f[0])})).then(function(cs){ready(function(){cs.forEach(run);start();try{localStorage.setItem("fand-loaded",key)}catch(e){}})},function(){tags()})})();';
// this build's stamp (the app and its data together): Settings → App shows it, and "Check for updates" compares it with
// the newest page on the server
var BUILD_ID = require('crypto').createHash('sha1').update(tpl + DATA_V).digest('hex').slice(0, 8);
// the app's code (everything after the <!--__DATA__--> marker up to the last </script>) is the same on every page:
// it ships once as app.js?v=<build>, cached by the browser and the offline worker, instead of inside all the pages
var APP_MARK = '<!--__DATA__-->\n<script>\n';
if (tpl.indexOf(APP_MARK) < 0) throw new Error('template: the app script must follow the <!--__DATA__--> marker');
var APP_A = tpl.indexOf(APP_MARK), APP_B = tpl.lastIndexOf('</script>');
site['app.js'] = tpl.slice(APP_A + APP_MARK.length, APP_B);
var APP_URL = 'app.js?v=' + BUILD_ID;
PAGES.forEach(function (pg) {
  // The page draws its frame at once; a small loader downloads the data with a progress bar, runs it, then starts the app
  // (kept in the page as <script type="text/x-fand">). If fetch can't be used (a file:// copy), it falls back to plain tags.
  var files = ['core', 'art', 'vault'].concat(pg === 'spells' || pg === 'sheet' || pg === 'tools' || pg === 'magic' || pg === 'journal' || pg === 'archive' || pg === 'library' || pg === 'chargen' || pg === 'encounter' || pg === 'combat' ? ['spells'] : []).map(function (f) { return ['data/' + f + '.js?v=' + DATA_V, Buffer.byteLength(site['data/' + f + '.js'], 'utf8')]; }).concat([[APP_URL, Buffer.byteLength(site['app.js'], 'utf8')]]);
  var tags = '<script>const SITE={page:' + JSON.stringify(pg) + ',v:' + JSON.stringify(DATA_V) + ',b:' + JSON.stringify(BUILD_ID) + '};' + cloudLine + '</script>\n<script>' + LOADER.replace('__FILES__', JSON.stringify(files)) + '</script>';
  var html = tpl.slice(0, APP_A) + tags + '\n' + tpl.slice(APP_B + '</script>'.length);
  var info = PAGE_INFO[pg];
  html = html.replace('<title>FAND · Fantasy and Numerous Disasters</title>', '<title>' + (pg === 'home' ? 'FAND · Fantasy and Numerous Disasters' : info[0] + ' · FAND') + '</title>')
    .replace(/<meta name="description" content="[^"]*">/, function () {
      var d = info[1].replace(/"/g, '&quot;');
      var url = SITE_URL + (pg === 'home' ? '' : pg + '.html');
      return '<meta name="description" content="' + d + '">\n<link rel="canonical" href="' + url + '">' + (pg === 'hidden' ? '\n<meta name="robots" content="noindex">' : '') + '\n<link rel="sitemap" type="application/xml" href="sitemap.xml">\n<meta property="og:title" content="' + (pg === 'home' ? 'FAND Compendium' : info[0] + ' · FAND Compendium') + '">\n<meta property="og:description" content="' + d + '">\n<meta property="og:type" content="website">\n<meta property="og:url" content="' + url + '">\n<meta property="og:image" content="' + SITE_URL + 'img/icons/icon-512.png">';
    });
  // Home Screen app (iPhone, iPad, Mac): manifest, icons, and the offline worker (see sw.js below)
  html = html.replace(/<link rel="icon"[^>]*>/, function (m) {
    return m + '\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="img/icons/icon-180.png">\n<meta name="theme-color" content="#0b0a12">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="apple-mobile-web-app-title" content="FAND">';
  });
  if (pg === 'spells') html = html.replace('Loading the compendium…', 'Loading ' + D.SPELLS.length.toLocaleString('en-US') + ' spells…');
  site[pg === 'home' ? 'index.html' : pg + '.html'] = html;
});
// the Home Screen app: a manifest and a service worker that keeps the whole site for offline play.
// The worker's cache is named after this build's stamp, so each deploy replaces the old copy in one step.
var PAGE_FILES = PAGES.map(function (pg) { return pg === 'home' ? 'index.html' : pg + '.html'; });
site['manifest.webmanifest'] = JSON.stringify({
  name: 'FAND Compendium', short_name: 'FAND', description: 'The FAND campaign compendium and table tools for the world of Vestige.',
  id: './', start_url: './index.html', scope: './', display: 'standalone', display_override: ['standalone', 'minimal-ui'], background_color: '#0b0a12', theme_color: '#0b0a12',
  categories: ['games', 'entertainment', 'reference'],
  // right-click the installed app's icon (Windows taskbar or Start menu, Android long-press) for these
  shortcuts: [
    { name: 'Character sheet', short_name: 'Sheet', url: './sheet.html', icons: [{ src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    { name: 'Dice', url: './dice.html', icons: [{ src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    { name: 'Bestiary', url: './bestiary.html', icons: [{ src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    { name: 'Combat tracker', short_name: 'Combat', url: './combat.html', icons: [{ src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] }
  ].concat(CLOUD ? [{ name: 'Sign in', description: 'Sign in to your FAND account', url: './account.html', icons: [{ src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] }] : []),
  icons: [
    { src: 'img/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'img/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'img/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2) + '\n';
var mapFiles = (function () { var d = path.join(__dirname, '..', 'data', 'maps'); return fs.existsSync(d) ? fs.readdirSync(d).filter(function (f) { return /\.(jpe?g|png|webp)$/i.test(f); }).map(function (f) { return 'img/maps/' + f; }) : []; })();
var PRECACHE = PAGE_FILES.concat([APP_URL], // (data/hidden-lock.js is left out: only a DM needs it, and the worker keeps it after their first unlock)
  ['data/core.js', 'data/art.js', 'data/vault.js', 'data/spells.js', 'data/vault-details.js'].map(function (f) { return f + '?v=' + DATA_V; }),
  ['vendor/anthropic.js', 'vendor/qrcode.js', 'dice-table.html', 'manifest.webmanifest', 'img/icons/icon-180.png', 'img/icons/icon-192.png', 'img/icons/icon-512.png'], SUPA ? ['vendor/supabase.js'] : [], mapFiles);
// what a first visit saves at once (2026-12-02, for phones): the app, the data every page uses, the home page and the icons.
// Everything else (the other pages, the maps, the vault's details) is saved the first time it is opened, kept through
// updates once saved, or all at once from Settings ("Save the whole site for offline play")
var CORECACHE = [APP_URL].concat(['data/core.js', 'data/art.js', 'data/vault.js', 'data/spells.js'].map(function (f) { return f + '?v=' + DATA_V; }),
  ['index.html', 'manifest.webmanifest', 'img/icons/icon-180.png', 'img/icons/icon-192.png', 'img/icons/icon-512.png'], SUPA ? ['vendor/supabase.js'] : []);
// the offline copy's name changes whenever any file changes (pages too), so a phone never keeps an old page offline
site['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + PAGES.filter(function (pg) { return pg !== 'hidden'; }).map(function (pg) {
  return '  <url><loc>' + SITE_URL + (pg === 'home' ? '' : pg + '.html') + '</loc><lastmod>' + META.built + '</lastmod><changefreq>weekly</changefreq><priority>' + (pg === 'home' ? '1.0' : /bestiary|materials|blueprints|gods|spells|classes|rules/.test(pg) ? '0.8' : '0.6') + '</priority></url>';
}).join('\n') + '\n  <url><loc>' + SITE_URL + 'dice-table.html</loc><lastmod>' + META.built + '</lastmod><changefreq>monthly</changefreq><priority>0.5</priority></url>\n</urlset>\n';
site['robots.txt'] = 'User-agent: *\nAllow: /\nSitemap: ' + SITE_URL + 'sitemap.xml\n';
// the physics Dice Table: a finished page of its own (tools/app/dice-table.html, see tools/app/dice-table/), copied in as is
site['dice-table.html'] = fs.readFileSync(path.join(__dirname, '..', 'app', 'dice-table.html'), 'utf8');
var SITE_V = require('crypto').createHash('sha1').update(Object.keys(site).filter(function (k) { return k !== 'sw.js'; }).sort().map(function (k) { return k + site[k]; }).join('')).digest('hex').slice(0, 8);
site['sw.js'] = [
  '// FAND offline worker, written by tools/generators/buildapp.js. Build ' + DATA_V + '.',
  'const CACHE="fand-' + DATA_V + '-' + SITE_V + '";',
  'const FILES=' + JSON.stringify(CORECACHE) + ',ALL=' + JSON.stringify(PRECACHE) + ';',
  '// Each file is saved on its own, so one file a phone refuses to store (the data is large) cannot stop the update.',
  'const save=(c,L)=>Promise.all(L.map(f=>fetch(new Request(f,{cache:/[?&]v=/.test(f)?"force-cache":"reload"})).then(res=>res.ok?c.put(f,res):null).catch(()=>null)));',
  '// a first visit saves only what every page needs (FILES); pages, maps and details this browser had saved under the last',
  '// version are saved again, fresh, so a player\'s offline pages survive an update',
  'self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("fand-")&&k!==CACHE).map(k=>caches.open(k).then(o=>o.keys()))).then(L=>{const had=new Set([].concat(...L).map(q=>new URL(q.url).pathname.split("/").pop()));return save(c,FILES.concat(ALL.filter(f=>!/[?&]v=/.test(f)&&!FILES.includes(f)&&had.has(f.split("?")[0]))))}))))});',
  '// Settings asks for the whole site, for a table with no signal',
  'self.addEventListener("message",e=>{if(e.data!=="fand-save-all")return;e.waitUntil(caches.open(CACHE).then(c=>save(c,ALL)).then(()=>e.source&&e.source.postMessage({fand:"saved",n:ALL.length})))});',
  'self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("fand-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});',
  'self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;',
  '  // pages and anything unversioned: the network first (always the newest site when online), the saved copy offline;',
  '  // versioned data (?v=build) never changes, so the saved copy is used first',
  '  // "Check for updates" asks the server directly (?fresh=…): never answered or kept by the worker',
  '  if(u.searchParams.has("fresh"))return;',
  '  const page=r.mode==="navigate",fixed=u.searchParams.has("v");',
  '  if(fixed)return e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));',
  '  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(page?new Request(u.pathname.split("/").pop()||"index.html"):r,cp))}return res}).catch(()=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:page}).then(hit=>hit||(page?c.match("index.html"):Response.error())))));',
  '});',
  ''
].join('\n');
console.log(log.join('\n'));
console.log(MODE, IN, '->', OUT, (t.length / 1e6).toFixed(2) + ' MB ->', (out.length / 1e6).toFixed(2) + ' MB');
console.log('site', SITE_DIR + ':', Object.keys(site).map(function (f) { return f + ' ' + (site[f].length / 1e6).toFixed(2) + ' MB'; }).join(', '));
if (MODE === 'go') {
  fs.writeFileSync(OUT, out);
  [SITE_DIR, path.join(SITE_DIR, 'data'), path.join(SITE_DIR, 'vendor')].forEach(function (d) { if (!fs.existsSync(d)) fs.mkdirSync(d); });
  Object.keys(site).forEach(function (f) { fs.writeFileSync(path.join(SITE_DIR, f), site[f]); });
  // hand-drawn realm maps (data/maps/*.jpg, from the campaign owner) are served as images
  var mapDir = path.join(__dirname, '..', 'data', 'maps');
  if (fs.existsSync(mapDir)) { fs.mkdirSync(path.join(SITE_DIR, 'img', 'maps'), { recursive: true }); fs.readdirSync(mapDir).filter(function (f) { return /\.(jpe?g|png|webp)$/i.test(f); }).forEach(function (f) { fs.copyFileSync(path.join(mapDir, f), path.join(SITE_DIR, 'img', 'maps', f)); }); }
  var iconDir = path.join(__dirname, '..', 'app', 'icons');
  fs.mkdirSync(path.join(SITE_DIR, 'img', 'icons'), { recursive: true });
  fs.readdirSync(iconDir).filter(function (f) { return /\.png$/.test(f); }).forEach(function (f) { fs.copyFileSync(path.join(iconDir, f), path.join(SITE_DIR, 'img', 'icons', f)); });
  console.log('written');
}
