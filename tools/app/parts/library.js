// ── The Archives (its own page, in the top bar): the compendium as a library, with the Central Archives (the martial
// arts, Martial Cultivation) as a wing of its own. The hall holds bookshelves, a
// shelf holds books, and a book opens as a two-page spread of entries; an entry opens its full page. Built from the site's
// own data, so it needs no account. Where it stands in the world: the new continent of the Human Realm (CULTIVATION). ──
var LIB=(()=>{try{return Object.assign({shelf:'',book:'',page:0},JSON.parse(sessionStorage.getItem('fand.lib')||'{}'))}catch(e){return {shelf:'',book:'',page:0}}})();
const libSave=()=>{try{sessionStorage.setItem('fand.lib',JSON.stringify(LIB))}catch(e){}};
const libSeed=s=>{let h=7;for(const ch of String(s))h=(h*33+ch.charCodeAt(0))%9973;return h};
const libHue=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return `hsl(${h} 38% 34%)`};
const libSub=x=>x._t==='mon'?`${x.realm||''}${x.cr!=null?' · CR '+x.cr:''}`:x._t==='mat'?`${x.gr||''}${x.pn?' · '+x.pn:''}`:x._t==='bp'?`Lv ${x.lv}${x.cat?' · '+x.cat:''}`:x._t==='spell'?`Level ${x.lv}${x.sc?' · '+x.sc:''}`:x._t==='god'?(x.grp||''):x._t==='rune'?'Rune':(x.f||x.realm||'');
const byRealm=(arr)=>REALMS.map(r=>({k:r.n,n:r.n+' Realm',color:r.color,items:()=>arr().filter(x=>x.realm===r.n)})).filter(b=>b.items().length);
// the shelves: each book is {k, n, color, items() -> site entries} or {k, n, color, pages() -> [[title, text], ...]}
function libShelves(){const C=typeof CULTIVATION!=='undefined'?CULTIVATION:null,J=typeof JIANGHU!=='undefined'?JIANGHU:null,spells=typeof SP!=='undefined'?SP:[];
  const groupBooks=(arr,key,label)=>[...new Set(arr().map(key).filter(Boolean))].sort().map(g=>({k:g,n:label?label(g):g,color:libHue(g),items:()=>arr().filter(x=>key(x)===g)}));
  const S=[
    // the Central Archives: the martial arts (Martial Cultivation), a wing of their own
    {k:'central',n:'The Central Archives',wing:1,d:'The martial arts: Martial Cultivation, its realms, forms, aspects and teachings. At the heart of the new continent in the Human Realm.',books:C?[
      {k:'cult-path',n:'The Path of Cultivation',color:'hsl(4 55% 30%)',pages:()=>[['Martial Cultivation',C.intro],['Who walks the path',C.classes.join(', ')+'. Any melee class can walk it; it runs alongside the class.'],['Mana',C.mana],['Techniques in battle',C.dc],['Building a technique',C.advice]]},
      {k:'cult-realms',n:'The Six Realms',color:'hsl(43 60% 28%)',pages:()=>C.realms.map(r=>[r[0],`Levels ${r[1]}–${r[2]}. Power die ${r[3]}, ${r[4]} effects, ${r[5]} techniques${r[6]?', breakthrough DC '+r[6]:''}. ${r[7]}`]).concat([['Breakthroughs',C.breakthrough]])},
      {k:'cult-forms',n:'Forms',color:'hsl(200 45% 26%)',pages:()=>C.forms.map(f=>[f[1],`${f[2]} mana. ${f[3]}`])},
      {k:'cult-aspects',n:'Aspects',color:'hsl(18 65% 32%)',pages:()=>C.aspects.map(a=>[a[1],`${a[2]} mana, ${a[3]} damage, drawn from the ${a[5]} Rune. ${a[4]}`])},
      {k:'cult-effects',n:'Effects',color:'hsl(280 30% 28%)',pages:()=>C.effects.map(e=>[e[1],`${e[2]} mana${e[4]>1?', up to '+e[4]+' times':''}. ${e[3]}`])},
      {k:'cult-teachings',n:'Teachings of the Path',color:'hsl(150 35% 24%)',pages:()=>C.features.map(f=>[`Level ${f[0]}: ${f[1]}`,f[2]])},
      ...(J?[{k:'cult-ranks',n:'Ranks of the Martial World',color:'hsl(210 30% 22%)',pages:()=>[['The ladder',J.rankText]].concat(J.ranks.map(r=>[`${r[0]}. ${r[1]}`,`Levels ${r[2]}–${r[3]}. ${r[8]} A beast of this rank carries a ${r[4]}, worth ${fmt(r[6])} gp when clear.`]))},
        {k:'cult-cores',n:'Mana Cores',color:'hsl(160 40% 22%)',pages:()=>J.cores.map(([h,t])=>[h,t])}]:[]),
      {k:'cult-halls',n:'The Halls of the Archives',color:'hsl(30 30% 22%)',pages:()=>C.archives?[[C.archives.name,C.archives.where+' '+C.archives.text]].concat(C.archives.offers.map(o=>[o[0],o[1]])):[]}
    ].filter(b=>b.pages().length):[]},
    // the Jianghu, the murim continent: what anyone may read of it (the masters' secrets stay in the DM's NPC roster)
    {k:'jianghu',n:'The Jianghu',d:'The murim continent of the Human Realm: its land, its sects and factions, its masters, its rumours and its beasts.',books:J?[
      {k:'jh-land',n:'The Rivers and Lakes',color:'hsl(195 45% 24%)',per:4,first:2,pages:()=>[[J.name,J.intro],['Where it lies',J.where]].concat(typeof REALM_MAPS!=='undefined'&&REALM_MAPS.Human?REALM_MAPS.Human.places.filter(p=>p[0]==='The Jianghu').map(p=>[p[1],p[2]]):[])},
      {k:'jh-factions',n:'Sects and Factions',color:'hsl(0 45% 26%)',per:4,first:2,pages:()=>J.factions.map(x=>[x[0],`${({orthodox:'An orthodox sect',family:'A martial family',unorthodox:'Of the unorthodox Black Road',cult:'The demonic cult',neutral:'Neutral ground'})[x[1]]||''}. Seat: ${x[2]}. Teaches: ${x[3]}. ${x[4]}`])},
      {k:'jh-masters',n:'Masters of the Jianghu',color:'hsl(40 45% 24%)',per:4,first:2,pages:()=>J.npcs.map(x=>{const r=J.ranks[x[3]-1];return [`${x[0]}, ${x[1]}`,`${r?r[1]+' master':'A master'} of ${x[2]} (${x[4]}). ${x[5]}. Wants ${x[6].charAt(0).toLowerCase()+x[6].slice(1)}.`]})},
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
    {k:'realms',n:'Realms and places',d:'The eleven realms, from the Mortal Realm to the Primordial.',books:[{k:'realms',n:'The Realms',color:'hsl(210 40% 30%)',items:()=>REALMS},{k:'atlas',n:'The Realm Atlas',color:'hsl(195 35% 24%)',per:2,first:1,pages:libWrite('realms',typeof renderRealms==='function'&&renderRealms,'details')}].concat(typeof REALM_MAPS!=='undefined'?Object.entries(REALM_MAPS).map(([rn,M])=>({k:'places-'+rn,n:'Places of the '+rn+' Realm',color:(REALM[rn]||{}).color||libHue(rn),pages:()=>M.places.map(([g,n,note])=>[n,(g?g+'. ':'')+(note||'')])})):[])},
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
  if(!sh){const W=S.find(s=>s.wing);
    body=`<div class="lib-hall"><div class="lib-arch"><h3>The Archives</h3><p>Every book of the compendium, shelf by shelf. Choose a bookshelf, or go through the gilded door to the Central Archives, keepers of the martial arts.</p></div>
      ${W?`<button type="button" class="lib-case lib-wing" data-libshelf="${esc(W.k)}" aria-label="${esc(W.n)}: the martial arts, ${W.books.length} books"><span class="lib-wh"><span class="lib-plaque">${esc(W.n)}</span><span class="lib-wsub">The martial arts</span></span><span class="lib-row" aria-hidden="true">${W.books.map((b,i)=>`<i style="--bc:${b.color};--bh:${80+((i*37)%20)}%"></i>`).join('')}</span><span class="lib-d">${esc(W.d)}</span><small>${W.books.length} books · enter the wing →</small></button>`:''}
      <div class="lib-shelves">${S.filter(s=>!s.wing).map(s=>`<button type="button" class="lib-case" data-libshelf="${esc(s.k)}" aria-label="${esc(s.n)}: ${s.books.length} book${s.books.length>1?'s':''}"><span class="lib-plaque">${esc(s.n)}</span><span class="lib-row" aria-hidden="true">${s.books.slice(0,9).map((b,i)=>`<i style="--bc:${b.color};--bh:${78+((i*37)%22)}%"></i>`).join('')}</span><span class="lib-d">${esc(s.d)}</span><small>${s.books.length} book${s.books.length>1?'s':''}</small></button>`).join('')}</div></div>`}
  else if(!bk){body=`<div class="lib-bookcase${sh.wing?' lib-bookcase-wing':''}"><h3>${esc(sh.n)}</h3><p class="note">${esc(sh.d)} Choose a book.</p><div class="lib-spines">${sh.books.map(b=>{const n=libBookEntries(b).length;return `<button type="button" class="lib-spine" data-libbook="${esc(b.k)}" style="--bc:${b.color};--bw:${42+(libSeed(b.k)%14)}px;--bt:${150+(libSeed(b.k+'h')%26)}px" aria-label="${esc(b.n)}: ${n} ${b.items?'entries':'pages'}"><span>${esc(b.n)}</span><small>${n}</small></button>`}).join('')}</div></div>`}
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
