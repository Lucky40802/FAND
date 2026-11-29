// The Central Archives: the compendium as a library, a page of its own in the top bar. The hall has bookshelves, a shelf has books, a
// book opens as a two-page spread whose entries open their full page. Works signed out.
module.exports = [
  { name: 'library: hall, shelf, book, turning pages, opening an entry, finding in a book', run: async t => {
    const p = await t.open('index');
    await p.click('#tabs a[data-tab="library"]'); await p.waitForLoadState('load'); await p.waitForSelector('.lib-case');
    t.ok(/library\.html/.test(p.url()) && await p.isVisible('#tabs a.tab.on[data-tab="library"]'), 'the Central Archives is a page of its own in the top bar');
    const shelves = await p.$$eval('.lib-case .lib-plaque', x => x.map(e => e.textContent));
    t.ok(['Bestiary', 'Materials', 'Blueprints', 'Gods and powers', 'Realms and places', 'Classes and paths', 'Spells', 'Runes', 'The Codex'].every(s => shelves.includes(s)), 'the hall has a shelf for everything: ' + shelves.join(', '));
    await p.click('.lib-case[data-libshelf="bestiary"]'); await p.waitForTimeout(150);
    t.ok(await p.isVisible('.lib-spine[data-libbook="Human"]') && /Bestiary/.test(await p.innerText('.lib-crumbs')), 'the Bestiary shelf has a book for each realm');
    await p.click('.lib-spine[data-libbook="Human"]'); await p.waitForTimeout(150);
    t.ok(/#\/library\/@bestiary\/Human$/.test(p.url()), 'a book has an address of its own: ' + p.url());
    t.ok(await p.isVisible('.lib-left .lib-title') && /Human Realm/.test(await p.innerText('.lib-title')), 'the book opens on its title page');
    t.eq(await p.$$eval('.lib-right .lib-e', x => x.length), 5, 'with the first five entries facing it');
    const first = await p.innerText('.lib-right .lib-e b');
    await p.click('.lib-turn [data-lib="next"]'); await p.waitForTimeout(700);
    t.eq(await p.$$eval('.lib-spread .lib-e', x => x.length), 10, 'a spread holds ten entries');
    t.ok(/Pages 3–4/.test(await p.innerText('.lib-turn')), 'Next page turns the page');
    await p.click('.lib-corner.lib-cl'); await p.waitForTimeout(700);
    t.ok(/Pages 1–2/.test(await p.innerText('.lib-turn')), 'and so does the corner of a page');
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(700);
    t.ok(/Pages 3–4/.test(await p.innerText('.lib-turn')), 'the arrow keys turn pages too');
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(700);
    await p.click('.lib-right .lib-e'); await p.waitForTimeout(250);
    t.ok((await p.innerText('#modal')).includes(first), 'an entry opens its full page');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    const name = await p.evaluate(() => MONSTERS.filter(m => m.realm === 'Human')[37].n);
    await p.fill('#lib-q', name.slice(0, 6)); await p.waitForTimeout(450);
    await p.click(`.lib-hits .chip:has-text("${name}")`); await p.waitForTimeout(150);
    t.ok((await p.innerText('.lib-spread')).includes(name), 'finding in the book turns to its page');
    await p.click('[data-libmode="list"]'); await p.waitForTimeout(200);
    t.ok(await p.$$eval('.lib-web .grid .card', x => x.length) >= 50 && !(await p.$('.lib-spread')), 'Website view shows the book as the site\'s own cards');
    await p.fill('#lib-q', first); await p.waitForTimeout(450);
    t.ok((await p.$$eval('.lib-web .grid .card', x => x.length)) >= 1 && (await p.innerText('.lib-web .grid')).includes(first), 'and the find box narrows the cards');
    await p.click('.lib-web .grid .card'); await p.waitForTimeout(250);
    t.ok((await p.innerText('#modal')).includes(first), 'a card opens its full page'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    await p.fill('#lib-q', ''); await p.waitForTimeout(450);
    await p.click('[data-libmode="book"]'); await p.waitForTimeout(200); t.ok(await p.isVisible('.lib-spread'), 'and Book brings the book back');
    await p.goBack(); await p.waitForTimeout(200);
    t.ok(await p.isVisible('.lib-spine[data-libbook="Human"]') && !(await p.$('.lib-spread')), 'Back goes from the book to its shelf');
    await p.goForward(); await p.waitForTimeout(200); t.ok(await p.isVisible('.lib-spread'), 'and Forward opens the book again');
    await p.click('.lib-crumbs [data-lib="hall"]'); await p.waitForTimeout(100);
    await p.click('.lib-case[data-libshelf="classes"]'); await p.click('.lib-spine[data-libbook="cultivation"]'); await p.waitForTimeout(150);
    t.ok(/Martial Cultivation/.test(await p.innerText('.lib-spread')) && /Tempered Body/.test(await p.innerText('.lib-spread')), 'the Martial Cultivation book reads as pages of rules');
    await p.evaluate(() => { const b = libShelves().find(s => s.k === 'classes').books.find(b => b.k === 'cultivation'); LIB.page = libSpreads(libBookEntries(b).length) - 1; libRender($('lib-host')); });
    t.ok(/The Sealed Stacks/.test(await p.innerText('.lib-spread')), 'and ends with the Central Archives themselves (their halls and stacks)');
  } },
  { name: 'library on a phone: the hall, a shelf and a book fit the screen', phone: true, run: async t => {
    const p = await t.open('library'); await p.waitForSelector('.lib-case');
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    t.ok(await p.isVisible('.lib-case') && await fits(), 'the hall');
    await p.click('.lib-case[data-libshelf="materials"]'); await p.waitForTimeout(150); t.ok(await fits(), 'a shelf');
    await p.click('.lib-spine >> nth=0'); await p.waitForTimeout(150); t.ok(await p.isVisible('.lib-spread') && await fits(), 'a book');
  } },
];
