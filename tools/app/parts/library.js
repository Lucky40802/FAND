// ── The Archives (its own page, in the top bar): the compendium as a library, with the Central Archives (the martial
// arts, Martial Cultivation) as a wing of its own. The hall holds bookshelves, a
// shelf holds books, and a book opens as a two-page spread of entries; an entry opens its full page. Built from the site's
// own data, so it needs no account. The Central Archives is the site's archive for Martial Cultivation, not a place in the
// game's world. ──
var LIB=(()=>{try{return Object.assign({shelf:'',book:'',page:0},JSON.parse(sessionStorage.getItem('fand.lib')||'{}'))}catch(e){return {shelf:'',book:'',page:0}}})();
const libSave=()=>{try{sessionStorage.setItem('fand.lib',JSON.stringify(LIB))}catch(e){}};
// a book's own shape on the shelf, the same every visit: width, height and the style of its gilt bands
const libVar=s=>{let h=7;for(const ch of String(s))h=(h*131+ch.charCodeAt(0))>>>0;return {w:h%15,h:(h>>4)%40,band:(h>>9)%3,lean:(h>>12)%9===0}};
const LIB_GEM='<svg class="lib-gem" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="currentColor"/><circle cx="10" cy="10" r="2" fill="#3a220c"/></svg>';
const libHue=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return `hsl(${h} 38% 34%)`};
const libSub=x=>x._t==='mon'?`${x.realm||''}${x.cr!=null?' · CR '+x.cr:''}`:x._t==='mat'?`${x.gr||''}${x.pn?' · '+x.pn:''}`:x._t==='bp'?`Lv ${x.lv}${x.cat?' · '+x.cat:''}`:x._t==='spell'?`Level ${x.lv}${x.sc?' · '+x.sc:''}`:x._t==='god'?(x.grp||''):x._t==='rune'?'Rune':(x.f||x.realm||'');
const byRealm=(arr)=>REALMS.map(r=>({k:r.n,n:r.n+' Realm',color:r.color,items:()=>arr().filter(x=>x.realm===r.n)})).filter(b=>b.items().length);
// the shelves: each book is {k, n, color, items() -> site entries} or {k, n, color, pages() -> [[title, text], ...]}
function libShelves(){const C=typeof CULTIVATION!=='undefined'?CULTIVATION:null,J=typeof JIANGHU!=='undefined'?JIANGHU:null,spells=typeof SP!=='undefined'?SP:[];
  const groupBooks=(arr,key,label)=>[...new Set(arr().map(key).filter(Boolean))].sort().map(g=>({k:g,n:label?label(g):g,color:libHue(g),items:()=>arr().filter(x=>key(x)===g)}));
  const S=[
    // the Central Archives: the site's archive of the martial arts (Martial Cultivation), a wing of its own
    {k:'central',n:'The Central Archives',wing:1,d:'The archive of the Murim path: realms and ranks, manuals and sects, lineages, sect life, spirit herbs and beasts, duels and bonds, breakthroughs and tribulations, and the continent itself.',books:C?libMurimBooks(C).concat(J?[{k:'cult-ranks',n:'Ranks of the Martial World',color:'hsl(210 30% 22%)',pages:()=>[['The ladder',J.rankText]].concat(J.ranks.map(r=>[`${r[0]}. ${r[1]}`,`Levels ${r[2]}–${r[3]}. ${r[8]} A beast of this rank carries a ${r[4]}, worth ${fmt(r[6])} gp when clear.`]))},
      {k:'cult-cores',n:'Mana Cores',color:'hsl(160 40% 22%)',pages:()=>J.cores.map(([h,t])=>[h,t])}]:[]):[]},
    // the Jianghu, the murim continent: what anyone may read of it (the masters' secrets stay in the DM's NPC roster)
    {k:'jianghu',n:'The Jianghu',d:'The murim continent of the Human Realm: its land, its sects and factions, its masters, its rumours and its beasts.',books:J?[
      {k:'jh-land',n:'The Rivers and Lakes',color:'hsl(195 45% 24%)',per:4,first:2,pages:()=>[[J.name,J.intro]].concat(J.map&&SITE?[{t:J.map.title,html:`<img src="${J.map.img}" alt="${esc(J.map.title)}" loading="lazy" style="width:100%;height:auto;border-radius:4px"><p>Two continents, north up. See the Realms page for the map with every city and sect seat.</p>`,s:J.map.title}]:[],[['Where it lies',J.where],['The libraries of the Jianghu',J.librariesText]].concat((J.libraries||[]).map(l=>[`${l[2]} (${l[0]}, ${l[1]})`,`Holds: ${l[3]} Lacks: ${l[4]}`])))},
      {k:'jh-factions',n:'Alliances, Families and the Black Road',color:'hsl(0 45% 26%)',per:4,first:2,pages:()=>J.factions.map(x=>[x[0],`${({orthodox:'Orthodox',family:'A martial family',unorthodox:'Of the unorthodox Black Road',neutral:'Neutral ground'})[x[1]]||''}. Seat: ${x[2]}. Teaches: ${x[3]}. ${x[4]}`])},
      {k:'jh-masters',n:'Masters of the Jianghu',color:'hsl(40 45% 24%)',per:4,first:2,pages:()=>J.npcs.map(x=>{const r=J.ranks[x[3]-1];return [`${x[0]}, ${x[1]}`,`${r?r[1]+' master':'A master'} of ${x[2]} (${x[4]}). ${x[5]}. Wants ${x[6].charAt(0).toLowerCase()+x[6].slice(1)}.`]})},
      {k:'jh-cores',n:'The Price of Mana Cores',color:'hsl(210 35% 24%)',per:4,first:2,pages:()=>J.ranks.map(r=>[`${r[4]} (${r[1]})`,`Carried by beasts of levels ${r[2]} to ${r[3]}. Worth ${gp(jhPrice(r,'clouded'))} clouded, ${gp(jhPrice(r,'clear'))} clear, ${gp(jhPrice(r,'flawless'))} flawless; a tainted core a quarter of that. Harvest: DC ${8+2*r[0]} Wisdom (Survival or Medicine). Set into a weapon, a clear one adds ${r[0]} damage; into armour, ${Math.max(1,Math.floor(r[0]/2))} AC.`])},
      {k:'jh-rumours',n:'Rumours of the Jianghu',color:'hsl(280 25% 24%)',per:4,first:2,pages:()=>J.hooks.map(h=>[h[0],h[1]])},
      {k:'jh-beasts',n:'Beasts of the Jianghu',color:'hsl(120 25% 22%)',items:()=>MONSTERS.filter(m=>m.jh)}
    ]:[]},
    {k:'lore',n:'Lore and history',d:'The story of Vestige: Infinatas and Inane, the gods, the god wars, the Runes, the Towers.',books:[
      {k:'lore-book',n:'The Lore of Vestige',color:'hsl(260 35% 28%)',per:2,first:1,pages:libWrite('lore',typeof renderLore==='function'&&renderLore,'rule')},
      ...(typeof TOWERS!=='undefined'&&TOWERS.length?[{k:'towers',n:'The Towers',color:'hsl(220 25% 26%)',per:6,first:3,pages:()=>TOWERS.map(w=>[w.name,`${w.realm} Realm · ${w.floors} floors${(w.runes||[]).length?' · Runes: '+w.runes.map(r=>r.n).join(', '):''}. ${w.look||''}`])}]:[])]},
    {k:'rules',n:'Rules of play',d:'How the game is played: the rulebook, the professions, and the guide for new players.',books:[
      {k:'rulebook',n:'The Rulebook',color:'hsl(355 40% 26%)',per:2,first:1,pages:libWrite('rules',typeof renderRules==='function'&&renderRules,'rule')},
      {k:'profbook',n:'The Professions',color:'hsl(35 45% 26%)',per:2,first:1,pages:libWrite('professions',typeof renderProfessions==='function'&&renderProfessions,'details')},
      {k:'guidebook',n:'A Guide for New Players',color:'hsl(170 35% 24%)',per:2,first:1,pages:libWrite('guide',typeof renderGuide==='function'&&renderGuide,'h3')}]},
    {k:'bestiary',n:'Bestiary',d:'Every creature of the realms, one book for each realm.',books:byRealm(()=>MONSTERS)},
    {k:'materials',n:'Materials',d:'Everything things are made of, by the realm it comes from, and the properties they carry.',books:byRealm(()=>MATS).concat(typeof PROPS!=='undefined'&&PROPS.length?[{k:'properties',n:'Properties',color:'hsl(48 45% 26%)',items:()=>PROPS}]:[])},
    {k:'blueprints',n:'Blueprints',d:'Designs for everything that can be made, one book for each profession.',books:groupBooks(()=>BPS.filter(b=>!b.design),b=>b.pr)},
    {k:'powers',n:'Gods and powers',d:'The pantheons, the demons and the patrons.',books:groupBooks(()=>GODS,g=>g.grp).concat(typeof DEMONS!=='undefined'&&DEMONS.length?[{k:'demons',n:'Demons',color:'hsl(0 45% 30%)',items:()=>DEMONS}]:[],typeof PATRONS!=='undefined'&&PATRONS.length?[{k:'patrons',n:'Patrons',color:'hsl(270 35% 32%)',items:()=>PATRONS}]:[])},
    {k:'realms',n:'Realms and places',d:'The eleven realms, from the Mortal Realm to the Primordial.',books:[{k:'realms',n:'The Realms',color:'hsl(210 40% 30%)',items:()=>REALMS},...(typeof DRAGONFALL!=='undefined'?[{k:'dragonfall',n:'Dragonfall Island',color:'hsl(14 55% 28%)',per:2,first:1,pages:()=>{const D=DRAGONFALL;return (SITE?[{t:D.map.title,html:`<img src="${D.map.img}" alt="${esc(D.map.title)}" loading="lazy" style="width:100%;height:auto;border-radius:4px"><p>${esc(D.where)}</p>`,s:D.where}]:[]).concat([['How the island fell',D.origin],['Where dragonborn come from',D.dragonborn],D.heart,['Where the bloodlines mix',D.mixText||'']],(D.borders||[]).map(b=>[`${b[2]} dragons: ${b[0].toLowerCase()}`,b[3]]),D.heartColours?[[D.heartColours[0]+' dragons: the heart',D.heartColours[1]]]:[],D.quarters.map(q=>[`${q[2]}: ${q[1]}`,`${q[6]} ${q[3]}, led by ${q[4]}, from ${q[5]}. ${q[7]} A dragonborn of this line: ${q[8]}`]))}}]:[]),{k:'atlas',n:'The Realm Atlas',color:'hsl(195 35% 24%)',per:2,first:1,pages:libWrite('realms',typeof renderRealms==='function'&&renderRealms,'details')}].concat(typeof REALM_MAPS!=='undefined'?Object.entries(REALM_MAPS).map(([rn,M])=>({k:'places-'+rn,n:'Places of the '+rn+' Realm',color:(REALM[rn]||{}).color||libHue(rn),pages:()=>M.places.map(([g,n,note])=>[n,(g?g+'. ':'')+(note||'')])})):[])},
    {k:'classes',n:'Classes and paths',d:'Every class and its subclasses, and the paths open to them.',books:Object.keys(CLASS_DIE).sort().map(c=>({k:c,n:c,color:libHue(c),items:()=>SUBS.filter(s=>s.par===c)}))
      .concat([{k:'class-changes',n:'Class Changes',color:'hsl(10 35% 26%)',per:2,first:1,pages:libWrite('classes',typeof renderClasses==='function'&&renderClasses,'details')}],
        typeof PEOPLES!=='undefined'&&PEOPLES.info?[{k:'peoples',n:'The Peoples',color:'hsl(90 25% 24%)',per:4,first:2,pages:()=>Object.entries(PEOPLES.info).map(([n,p])=>[n,`${p.desc||''} ${p.type||''}, ${p.size||''}; speed ${p.speed||30} ft${p.fly?', fly '+p.fly+' ft':''}${p.swim?', swim '+p.swim+' ft':''}${p.dv?', darkvision '+p.dv+' ft':''}. ${p.age||''}${(p.langs||[]).length?' Languages: '+p.langs.join(', ')+'.':''}`.trim()])}]:[])},
    {k:'spells',n:'Spells',d:'Every spell, one book for each school of magic.',books:spells.length?groupBooks(()=>spells,s=>s.sc):[]},
    {k:'runes',n:'Runes',d:'The Laws the gods fight over.',books:typeof RUNES!=='undefined'?[{k:'runes',n:'The Runes',color:'hsl(190 45% 28%)',items:()=>RUNES}]:[]},
    {k:'codex',n:'The Codex',d:'The campaign\'s own notes, word for word, one book for each folder.',books:groupBooks(()=>NOTES,n=>String(n.f||'Loose pages').split('/')[0]||'Loose pages')}
  ];return S.filter(s=>s.books.length)}
// on a phone the book shows one page at a time (and redraws when the screen turns)
const libPhone=()=>!!(window.matchMedia&&matchMedia('(max-width:700px)').matches);
if(window.matchMedia){const mq=matchMedia('(max-width:700px)'),re=()=>{if(TAB==='library'&&LIB.book&&$('lib-host'))libRender($('lib-host'))};mq.addEventListener?mq.addEventListener('change',re):mq.addListener(re)}
const LIB_PER=10,LIB_FIRST=5;   // a spread holds ten entries; the first spread is a title page and five
// a book can set its own page size: per (entries to a spread) and first (entries facing the title page)
const libPer=b=>b&&b.per||LIB_PER,libFirst=b=>b&&b.first!=null?b.first:LIB_FIRST;
const libSpreads=(n,b)=>1+Math.ceil(Math.max(0,n-libFirst(b))/libPer(b)),libSpreadOf=(i,b)=>i<libFirst(b)?0:1+Math.floor((i-libFirst(b))/libPer(b));
// the site's own write-ups (Lore, Rules, Professions, Classes, the Realm atlas, the Guide): the page is drawn out of
// sight and cut into its sections, one to a book page, and kept once drawn. Forms, buttons and handlers are left out.
const LIB_SCRAPE={};
function libScrape(key,fn,mode){if(LIB_SCRAPE[key])return LIB_SCRAPE[key];const real=$('content');if(!real||typeof fn!=='function')return [];
  const tmp=document.createElement('div'),txt=el=>(el.textContent||'').replace(/\s+/g,' ').trim(),tabWas=TAB;let out=[];
  const clean=el=>{el.querySelectorAll('input,select,textarea,canvas,script,svg.rm-svg,button:not([data-ref])').forEach(x=>x.remove());
    [el,...el.querySelectorAll('*')].forEach(x=>{[...x.attributes].forEach(a=>{if(/^on/i.test(a.name)||a.name==='id')x.removeAttribute(a.name)})});return el};
  tmp.hidden=true;real.id='';tmp.id='content';document.body.appendChild(tmp);
  try{fn();
    if(mode==='rule')out=[...tmp.querySelectorAll('section.rule')].map(x=>{const h=x.querySelector('h3'),t=h?txt(h):'';if(h)h.remove();return [t,x]});
    else if(mode==='details')out=[...tmp.querySelectorAll('details')].filter(d=>!d.parentElement.closest('details')).map(d=>{const su=d.querySelector('summary'),t=su?txt(su):'';if(su)su.remove();return [t,d]});
    else out=[...tmp.querySelectorAll('h3')].map(h=>{const box=document.createElement('div');let n=h.nextElementSibling;while(n&&n.tagName!=='H3'&&!n.querySelector('h3')){const nx=n.nextElementSibling;box.appendChild(n);n=nx}return [txt(h),box]})}
  catch(e){out=[]}
  tmp.remove();real.id='content';TAB=tabWas;
  return LIB_SCRAPE[key]=out.map(([t,el])=>[t,clean(el)]).filter(([t,el])=>t&&txt(el)).map(([t,el])=>({t,html:el.innerHTML,s:txt(el).slice(0,600)}))}
const libWrite=(key,fn,mode)=>()=>libScrape(key,fn,mode);
const libDesc=x=>{const s=String(x.ds||x.d||x.desc||'').replace(/\s+/g,' ').trim();return s.length>150?s.slice(0,147).replace(/\s+\S*$/,'')+'…':s};
const LIB_ORN='<svg class="lib-orn" viewBox="0 0 120 14" aria-hidden="true"><path d="M2 7h38M80 7h38" stroke="currentColor" stroke-width="1"/><path d="M60 1c-6 0-9 6-15 6 6 0 9 6 15 6s9-6 15-6c-6 0-9-6-15-6z" fill="currentColor"/><circle cx="42" cy="7" r="1.8" fill="currentColor"/><circle cx="78" cy="7" r="1.8" fill="currentColor"/></svg>';
const LIB_IC={book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6v14"/></svg>',grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'};
function libBookEntries(b){return b.items?b.items().map(x=>({x,t:x.n,s:libSub(x)})):b.pages().map(p=>Array.isArray(p)?{t:p[0],s:p[1],text:1}:{t:p.t,s:p.s,html:p.html,text:1})}
function libRender(host){const S=libShelves(),sh=S.find(s=>s.k===LIB.shelf),bk=sh&&sh.books.find(b=>b.k===LIB.book);if(!sh){LIB.shelf='';LIB.book=''}else if(!bk)LIB.book='';libSave();
  const crumbs=`<nav class="lib-crumbs" aria-label="Where you are in the library"><button type="button" class="lib-link" data-lib="hall">The Archives</button>${sh?` › <button type="button" class="lib-link" data-lib="shelf">${esc(sh.n)}</button>`:''}${bk?` › <span>${esc(bk.n)}</span>`:''}</nav>`;
  let body='';
  const row=(books,max)=>books.slice(0,max).map((b,i,a)=>{const v=libVar(b.k);return `<i class="${v.band?'b'+v.band:''}${i===a.length-1&&a.length>3?' lean':''}" style="--bc:${b.color};--bh:${70+v.h%28}%;--bw:${11+v.w%8}px"></i>`}).join('');
  if(!sh){const W=S.find(s=>s.wing),nB=S.reduce((a,s)=>a+s.books.length,0);
    body=`<div class="lib-hall"><div class="lib-arch"><span class="lib-key" aria-hidden="true">${LIB_GEM}</span><small class="lib-est">FAND's library</small><h3>The Archives</h3><p>Every book of the compendium, shelf by shelf. Choose a bookshelf, or go through the gilded door to the Central Archives, the archive of the martial arts.</p><div class="lib-count">${S.length} bookcases · ${fmt(nB)} books</div></div>
      ${W?`<button type="button" class="lib-case lib-wing" data-libshelf="${esc(W.k)}" aria-label="${esc(W.n)}: the martial arts, ${W.books.length} books"><span class="lib-wh"><span class="lib-plaque">${esc(W.n)}</span><span class="lib-wsub">The martial arts</span></span><span class="lib-row" aria-hidden="true">${row(W.books,14)}</span><span class="lib-d">${esc(W.d)}</span><small>${W.books.length} books · enter the wing →</small></button>`:''}
      <div class="lib-shelves">${S.filter(s=>!s.wing).map(s=>`<button type="button" class="lib-case" data-libshelf="${esc(s.k)}" aria-label="${esc(s.n)}: ${s.books.length} book${s.books.length>1?'s':''}"><span class="lib-plaque">${esc(s.n)}</span><span class="lib-row" aria-hidden="true">${row(s.books,11)}</span><span class="lib-d">${esc(s.d)}</span><small>${s.books.length} book${s.books.length>1?'s':''}</small></button>`).join('')}</div></div>`}
  else if(!bk){const tot=sh.books.reduce((a,b)=>a+libBookEntries(b).length,0);
    body=`<div class="lib-bookcase${sh.wing?' lib-bookcase-wing':''}"><div class="lib-bch"><span class="lib-plaque">${esc(sh.n)}</span><p>${esc(sh.d)} Choose a book.</p><small>${sh.books.length} book${sh.books.length>1?'s':''} · ${fmt(tot)} ${sh.books.some(b=>b.items)?'entries':'pages'}</small></div>
      <div class="lib-spines">${sh.books.map(b=>{const n=libBookEntries(b).length,v=libVar(b.k);return `<button type="button" class="lib-spine b${v.band}" data-libbook="${esc(b.k)}" style="--bc:${b.color};--bw:${52+v.w}px;--bh:${222+v.h}px" aria-label="${esc(b.n)}: ${n} ${b.items?'entries':'pages'}">${LIB_GEM}<span class="lib-lab"><span>${esc(b.n)}</span></span><small>${fmt(n)}</small></button>`}).join('')}<span class="lib-end" aria-hidden="true"></span></div></div>`}
  else{const E=libBookEntries(bk),mode=store.get('libview','book')==='list'?'list':'book',q=lc(LIB.q||''),match=e=>lc(e.t+' '+(e.s||'')+' '+(e.x?libDesc(e.x):'')).includes(q);
    const modeBar=`<div class="lib-mode" role="group" aria-label="How to read this book"><button type="button" class="lib-mb${mode==='book'?' on':''}" data-libmode="book" aria-pressed="${mode==='book'}">${LIB_IC.book}Book</button><button type="button" class="lib-mb${mode==='list'?' on':''}" data-libmode="list" aria-pressed="${mode==='list'}">${LIB_IC.grid}Website view</button></div>`;
    const find=w=>`<label class="lib-find${w?' lib-find-web':''}">Find in this book <input class="sel" id="lib-q" type="search" placeholder="Search ${esc(bk.n)}" value="${esc(LIB.q||'')}"></label>`;
    if(mode==='list'){const L=q?E.filter(match):E,shown=LIB.shown||60;
      body=`<div class="lib-web">${modeBar}<div class="lib-webh" style="--bc:${bk.color}"><h3>${esc(bk.n)}</h3><span class="note" style="margin:0">${esc(sh.n)} · ${fmt(E.length)} ${bk.items?'entries':'pages'}</span></div>${find(1)}
        ${bk.items?`<div class="grid">${L.slice(0,shown).map(e=>card(e.x)).join('')}</div>`:`<div class="lib-tlist">${L.slice(0,shown).map(e=>`<article class="panel"><h4>${esc(e.t)}</h4>${e.html?`<div class="lib-hw">${e.html}</div>`:`<p>${esc(e.s)}</p>`}</article>`).join('')}</div>`}${L.length?'':'<div class="note">Not in this book.</div>'}
        ${L.length>shown?`<div class="more"><button type="button" class="btn" data-lib="more">Show more · ${fmt(L.length-shown)} left</button></div>`:''}</div>`}
    else{const S=libSpreads(E.length,bk),P=libPer(bk),F=libFirst(bk);LIB.page=Math.max(0,Math.min(S-1,LIB.page|0));const sp=LIB.page,half=P/2,start=sp?F+(sp-1)*P:0,slice=E.slice(start,start+(sp?P:F));
      const ent=(e,i)=>e.html?`<div class="lib-e lib-t"><b>${esc(e.t)}</b><div class="lib-html">${e.html}</div></div>`:e.text?`<div class="lib-e lib-t"><b>${esc(e.t)}</b><span class="lib-tx">${esc(e.s)}</span></div>`:`<button type="button" class="lib-e" data-libent="${start+i}"><span class="lib-l"><b>${esc(e.t)}</b><i aria-hidden="true"></i><span class="lib-s">${esc(e.s)}</span></span>${libDesc(e.x)?`<span class="lib-ds">${esc(libDesc(e.x))}</span>`:''}</button>`;
      const left=sp?slice.slice(0,half).map(ent).join(''):`<div class="lib-title"><small>From the stacks of ${sh.wing?'the Central Archives':'the Archives'}</small>${LIB_ORN}<h3>${esc(bk.n)}</h3><p>${esc(sh.n)}</p>${LIB_ORN}<p class="lib-tc">${fmt(E.length)} ${bk.items?'entries':'pages'} · ${S*2} pages</p></div>`;
      const right=(sp?slice.slice(half).map((e,i)=>ent(e,i+half)):slice.map(ent)).join('')||'<p class="lib-blank">The rest of the page is blank.</p>';
      const turn=LIB.dir&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?' lib-turn-'+LIB.dir:'';LIB.dir='';
      const one=libPhone(),hf=LIB.half===1?1:0,first=!sp&&(!one||!hf),last=sp>=S-1&&(!one||hf),pg=sp*2+1+(one?hf:0);
      const pageL=`<div class="lib-page ${one?'lib-one':'lib-left'}"><div class="lib-ph">${esc(bk.n)}</div>${left}<div class="lib-pn">${sp*2+1}</div>${sp&&!one?'<button type="button" class="lib-corner lib-cl" data-lib="prev" tabindex="-1" aria-label="Previous page"></button>':''}</div>`;
      const pageR=`<div class="lib-page ${one?'lib-one':'lib-right'}"><div class="lib-ph">${esc(sh.n)}</div>${right}<div class="lib-pn">${sp*2+2}</div>${sp<S-1&&!one?'<button type="button" class="lib-corner lib-cr" data-lib="next" tabindex="-1" aria-label="Next page"></button>':''}</div>`;
      body=`<div class="lib-read">${modeBar}<div class="lib-book${turn}" style="--bc:${bk.color}"><div class="lib-spread${one?' lib-single':''}"><span class="lib-ribbon" aria-hidden="true"></span>${one?(hf?pageR:pageL):pageL+pageR}</div>
        <div class="lib-turn"><button type="button" class="lib-gilt" data-lib="prev" aria-label="Previous page"${first?' disabled':''}>←<span class="lib-tl"> Previous page</span></button><span class="lib-at">${one?`Page ${pg} of ${S*2}<small class="lib-swipe">Swipe to turn the page</small>`:`Pages ${sp*2+1}–${sp*2+2} of ${S*2} · ${fmt(E.length)} ${bk.items?'entries':'pages'}`}</span><button type="button" class="lib-gilt" data-lib="next" aria-label="Next page"${last?' disabled':''}><span class="lib-tl">Next page </span>→</button></div>
        ${find(0)}${LIB.q?`<div class="lib-hits">${E.map((e,i)=>({e,i})).filter(({e})=>match(e)).slice(0,20).map(({e,i})=>`<button type="button" class="chip" data-libgo="${i}">${esc(e.t)}</button>`).join('')||'<span class="lib-at">Not in this book.</span>'}</div>`:''}</div></div>`}}
  host.innerHTML=`<div class="lib">${crumbs}${body}</div>`;
  host.onclick=e=>{const t=e.target.closest('[data-lib],[data-libshelf],[data-libbook],[data-libent],[data-libgo],[data-libmode]');if(!t)return;
    if(t.dataset.libmode){store.set('libview',t.dataset.libmode);LIB.shown=60;libRender(host);return}
    if(t.dataset.libshelf){LIB.shelf=t.dataset.libshelf;LIB.book='';LIB.page=0;LIB.q=''}else if(t.dataset.libbook){LIB.book=t.dataset.libbook;LIB.page=0;LIB.half=0;LIB.q='';LIB.shown=60}
    else if(t.dataset.libent!=null){const b=libShelves().find(s=>s.k===LIB.shelf).books.find(b=>b.k===LIB.book),x=libBookEntries(b)[+t.dataset.libent];if(x&&x.x)openItem(x.x);return}
    else if(t.dataset.libgo!=null){const i=+t.dataset.libgo,b=libShelves().find(s=>s.k===LIB.shelf).books.find(b=>b.k===LIB.book),F=libFirst(b),P=libPer(b);LIB.page=libSpreadOf(i,b);LIB.half=i<F||(i-F)%P>=P/2?1:0;LIB.q=''}
    else{const a=t.dataset.lib;if(a==='hall'){LIB.shelf='';LIB.book=''}else if(a==='shelf')LIB.book='';else if(a==='prev'){if(libPhone()&&LIB.half===1)LIB.half=0;else{LIB.page--;LIB.half=1}LIB.dir='prev'}else if(a==='next'){if(libPhone()&&LIB.half!==1)LIB.half=1;else{LIB.page++;LIB.half=0}LIB.dir='next'}else if(a==='more')LIB.shown=(LIB.shown||60)+60}
    if(TAB==='library'){const h=libHash();if(location.hash!==h)history[t.dataset.lib==='prev'||t.dataset.lib==='next'||t.dataset.libgo!=null?'replaceState':'pushState'](null,'',h)}
    libRender(host);const f=host.querySelector('.lib-crumbs');if(f&&f.scrollIntoView&&!/^(prev|next|more)$/.test(t.dataset.lib||''))f.scrollIntoView({block:'nearest'})};
  const spr=host.querySelector('.lib-spread');if(spr){let x0=null,y0=0;
    spr.addEventListener('touchstart',e=>{const p=e.touches[0];x0=p.clientX;y0=p.clientY},{passive:true});
    spr.addEventListener('touchend',e=>{if(x0==null)return;const p=e.changedTouches[0],dx=p.clientX-x0,dy=p.clientY-y0;x0=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const b=host.querySelector(`.lib-turn [data-lib="${dx<0?'next':'prev'}"]`);if(b&&!b.disabled)b.click()}},{passive:true})}
  const q=$('lib-q');if(q){q.oninput=()=>{clearTimeout(libRender.t);libRender.t=setTimeout(()=>{LIB.q=q.value;libRender(host);const n=$('lib-q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}}}
// arrow keys turn the pages of an open book
document.addEventListener('keydown',e=>{if(TAB!=='library'||!LIB.book||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')||$('modal')&&$('modal').classList.contains('open'))return;
  const b=document.querySelector(`.lib [data-lib="${e.key==='ArrowRight'?'next':e.key==='ArrowLeft'?'prev':''}"]`);if(b&&!b.disabled){e.preventDefault();b.click()}});
// the address says where you are (#/library/@shelf/book/page): Back goes from a book to its shelf and to the hall, and
// every book has a link of its own. An item opened from a book (#/library/mon/Name) leaves the place as it is.
const libHash=()=>'#/library'+(LIB.shelf?'/@'+encodeURIComponent(LIB.shelf)+(LIB.book?'/'+encodeURIComponent(LIB.book)+(LIB.page?'/'+(LIB.page+1):''):''):'');
function libFromHash(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('?')[0].split('/');if(h[0]!=='library'||!h[1]){LIB.shelf='';LIB.book='';LIB.page=0;LIB.q='';return true}
  if(h[1][0]!=='@')return false;const sh=h[1].slice(1),bk=h[2]||'';if(sh!==LIB.shelf||bk!==LIB.book)LIB.q='';if(sh!==LIB.shelf||bk!==LIB.book||Math.max(0,(+h[3]||1)-1)!==LIB.page)LIB.half=0;LIB.shelf=sh;LIB.book=bk;LIB.page=Math.max(0,(+h[3]||1)-1);return true}
function renderLibrary(){libFromHash();$('content').innerHTML='<div class="page lib-wrap"><div id="lib-host"></div></div>';libRender($('lib-host'))}
window.addEventListener('popstate',()=>{if(TAB==='library'&&$('lib-host')&&libFromHash())libRender($('lib-host'))});
// the Central Archives' books: Martial Cultivation
function libMurimBooks(C){const R=C.realms,B=(k,n,h,pages)=>({k,n,color:`hsl(${h} 45% 30%)`,pages});
  return [B('murim-path','The Path',40,()=>[['Martial Cultivation',C.intro],['Mana',C.mana+' '+C.dc],['Building a technique',C.advice]].concat(C.features.map(f=>[`Level ${f[0]}: ${f[1]}`,f[2]]))),
    B('murim-realms','Realms and Ranks',10,()=>R.map((r,i)=>[`${r[0]} · ${typeof jhRanksFor==='function'&&jhRanksFor(r[1],r[2])||C.ranks[i]}`,`Levels ${r[1]}–${r[2]}. Power die ${r[3]}, rolled ${i+1} time${i?'s':''} for each Power effect; ${r[4]} effects, ${r[5]} techniques${r[6]?', breakthrough DC '+r[6]:''}. ${r[7]}`])),
    B('murim-manuals','Manuals',200,()=>C.manuals.map(m=>{const f=C.forms.find(x=>x[0]===m[4]),a=C.aspects.find(x=>x[0]===m[5]);return [`${m[0]} · ${m[1]}`,`${m[2]?m[2]+'. ':''}Needs ${R[m[3]-1][0]}. ${f?f[1]:m[4]}, ${a?a[1]:m[5]}, ${m[6].join(', ')}. While known: ${m[7]}`]})),
    B('murim-sects','Sects',0,()=>C.sects.map(x=>[`${x[0]} · ${x[1]}`,`${x[6]} Seat: ${x[2]}. Signature art: ${x[3]}. Entry trial: ${x[4]} Rival: ${x[5]}.`])),
    B('murim-body','Body and Breath',120,()=>C.body.map(b=>[`${b[1]} (level ${b[0]})`,b[2]]).concat(C.focus.map(f=>['Focus: '+f[1],f[2]]))),
    B('murim-tech','Forms, Aspects and Effects',260,()=>C.forms.map(f=>['Form: '+f[1],`${f[2]} mana. ${f[3]}`]).concat(C.aspects.map(a=>['Aspect: '+a[1],`${a[2]} mana, ${a[3]} damage. ${a[4]}`]),C.effects.map(e=>['Effect: '+e[1],`${e[2]} mana. ${e[3]}`]))),
    B('murim-break','Breakthroughs and Tribulations',330,()=>[['Breakthroughs',C.breakthrough],['Heavenly tribulations',C.tribulation||''],['Qi deviation',C.deviation]].concat(C.pills.map(p=>[p[0],p[1]])).filter(x=>x[1])),
    B('murim-lineage','Lineages and Inheritances',290,()=>(C.lineages||[]).map(l=>[l.n,l.how+' '+l.text]).concat(C.inheritance?[['Inheritances','A fallen master\'s legacy waits in places like '+C.inheritance.places.slice(0,4).join(', ')+'. A trial guards it: '+C.inheritance.trials.slice(0,3).join(' ')]]:[])),
    B('murim-sect','Sect Life',20,()=>(C.sectRanks||[]).map(r=>[r[0]+' · '+r[1]+' contribution',r[2]]).concat((C.pavilion||[]).length?[['The pavilion',C.pavilion.map(x=>x[0]+' ('+x[1]+')').join(', ')+'.']]:[],(C.quests||[]).map(q=>['Quest: '+q[0],q[1]+' The catch: '+q[3]]))),
    B('murim-herbs','Spirit Herbs and Beasts',100,()=>(C.herbs||[]).map(h=>[h[0],h[1]+'. '+h[2]]).concat((C.beasts||[]).map(b=>[b[0]+' · '+R[b[1]-1][0],b[2]+'. '+b[3]+' '+b[4]]))),
    B('murim-duels','Duels, Face and Bonds',350,()=>(C.duels?[['Duels and face',C.duels],['The ladder of face',(C.face||[]).map(f=>(f[0]>0?'+':'')+f[0]+' '+f[1]).join(', ')+'.']]:[]).concat((C.bonds||[]).map(b=>[b[1],b[2]]))),
    B('murim-talisman','The Talisman School',0,()=>(typeof SP!=='undefined'?SP:[]).filter(x=>x.sc==='Talisman').sort((a,b)=>a.lv-b.lv||(a.n<b.n?-1:1)).map(x=>[x.n+' · '+(x.lv?ORDN(x.lv):'cantrip'),x.desc])),
    B('murim-world','The Murim Continent',160,()=>(C.regions||[]).map(r=>[r[0],r[1]+' Held by: '+r[2]+'. Rumour: '+r[3]]).concat((C.world||[]).map(o=>[o[0],o[1]]),(C.events||[]).length?[['What the martial world talks about',C.events.join(' ')]]:[]))]}
