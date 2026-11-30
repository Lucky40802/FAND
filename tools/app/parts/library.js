// ── The Central Archives (its own page, in the top bar): the compendium as a library. The hall holds bookshelves, a
// shelf holds books, and a book opens as a two-page spread of entries; an entry opens its full page. Built from the site's
// own data, so it needs no account. It is the site's archive (Martial Cultivation's included), not a place in the world. ──
var LIB=(()=>{try{return Object.assign({shelf:'',book:'',page:0},JSON.parse(sessionStorage.getItem('fand.lib')||'{}'))}catch(e){return {shelf:'',book:'',page:0}}})();
const libSave=()=>{try{sessionStorage.setItem('fand.lib',JSON.stringify(LIB))}catch(e){}};
const libHue=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return `hsl(${h} 38% 34%)`};
const libSub=x=>x._t==='mon'?`${x.realm||''}${x.cr!=null?' · CR '+x.cr:''}`:x._t==='mat'?`${x.gr||''}${x.pn?' · '+x.pn:''}`:x._t==='bp'?`Lv ${x.lv}${x.cat?' · '+x.cat:''}`:x._t==='spell'?`Level ${x.lv}${x.sc?' · '+x.sc:''}`:x._t==='god'?(x.grp||''):x._t==='rune'?'Rune':(x.f||x.realm||'');
const byRealm=(arr)=>REALMS.map(r=>({k:r.n,n:r.n+' Realm',color:r.color,items:()=>arr().filter(x=>x.realm===r.n)})).filter(b=>b.items().length);
// the shelves: each book is {k, n, color, items() -> site entries} or {k, n, color, pages() -> [[title, text], ...]}
function libShelves(){const C=typeof CULTIVATION!=='undefined'?CULTIVATION:null,spells=typeof SP!=='undefined'?SP:[];
  const groupBooks=(arr,key,label)=>[...new Set(arr().map(key).filter(Boolean))].sort().map(g=>({k:g,n:label?label(g):g,color:libHue(g),items:()=>arr().filter(x=>key(x)===g)}));
  const S=[
    {k:'bestiary',n:'Bestiary',d:'Every creature of the realms, one book for each realm.',books:byRealm(()=>MONSTERS)},
    {k:'materials',n:'Materials',d:'Everything things are made of, by the realm it comes from.',books:byRealm(()=>MATS)},
    {k:'blueprints',n:'Blueprints',d:'Designs for everything that can be made, one book for each profession.',books:groupBooks(()=>BPS.filter(b=>!b.design),b=>b.pr)},
    {k:'powers',n:'Gods and powers',d:'The pantheons, the demons and the patrons.',books:groupBooks(()=>GODS,g=>g.grp).concat(typeof DEMONS!=='undefined'&&DEMONS.length?[{k:'demons',n:'Demons',color:'hsl(0 45% 30%)',items:()=>DEMONS}]:[],typeof PATRONS!=='undefined'&&PATRONS.length?[{k:'patrons',n:'Patrons',color:'hsl(270 35% 32%)',items:()=>PATRONS}]:[])},
    {k:'realms',n:'Realms and places',d:'The eleven realms, from the Mortal Realm to the Primordial.',books:[{k:'realms',n:'The Realms',color:'hsl(210 40% 30%)',items:()=>REALMS}].concat(typeof REALM_MAPS!=='undefined'?Object.entries(REALM_MAPS).map(([rn,M])=>({k:'places-'+rn,n:'Places of the '+rn+' Realm',color:(REALM[rn]||{}).color||libHue(rn),pages:()=>M.places.map(([g,n,note])=>[n,(g?g+'. ':'')+(note||'')])})):[])},
    {k:'classes',n:'Classes and paths',d:'Every class and its subclasses, and the paths open to them.',books:Object.keys(CLASS_DIE).sort().map(c=>({k:c,n:c,color:libHue(c),items:()=>SUBS.filter(s=>s.par===c)}))
      },
    ...(C?[{k:'cultivation',n:'Martial Cultivation',d:'The archive of the Murim path: realms and ranks, manuals, sects, body tempering, breakthroughs and pills.',books:libMurimBooks(C)}]:[]),
    {k:'spells',n:'Spells',d:'Every spell, one book for each school of magic.',books:spells.length?groupBooks(()=>spells,s=>s.sc):[]},
    {k:'runes',n:'Runes',d:'The Laws the gods fight over.',books:typeof RUNES!=='undefined'?[{k:'runes',n:'The Runes',color:'hsl(190 45% 28%)',items:()=>RUNES}]:[]},
    {k:'codex',n:'The Codex',d:'The campaign\'s own notes, word for word, one book for each folder.',books:groupBooks(()=>NOTES,n=>String(n.f||'Loose pages').split('/')[0]||'Loose pages')}
  ];return S.filter(s=>s.books.length)}
// a book's own shape on the shelf, the same every visit: width, height and the style of its gilt bands
const libVar=s=>{let h=7;for(const ch of String(s))h=(h*131+ch.charCodeAt(0))>>>0;return {w:h%15,h:(h>>4)%40,band:(h>>9)%3,lean:(h>>12)%9===0}};
const LIB_GEM='<svg class="lib-gem" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="currentColor"/><circle cx="10" cy="10" r="2" fill="#3a220c"/></svg>';
const LIB_PER=10,LIB_FIRST=5;   // a spread holds ten entries; the first spread is a title page and five
const libSpreads=n=>1+Math.ceil(Math.max(0,n-LIB_FIRST)/LIB_PER),libSpreadOf=i=>i<LIB_FIRST?0:1+Math.floor((i-LIB_FIRST)/LIB_PER);
const libDesc=x=>{const s=String(x.ds||x.d||x.desc||'').replace(/\s+/g,' ').trim();return s.length>150?s.slice(0,147).replace(/\s+\S*$/,'')+'…':s};
const LIB_ORN='<svg class="lib-orn" viewBox="0 0 120 14" aria-hidden="true"><path d="M2 7h38M80 7h38" stroke="currentColor" stroke-width="1"/><path d="M60 1c-6 0-9 6-15 6 6 0 9 6 15 6s9-6 15-6c-6 0-9-6-15-6z" fill="currentColor"/><circle cx="42" cy="7" r="1.8" fill="currentColor"/><circle cx="78" cy="7" r="1.8" fill="currentColor"/></svg>';
const LIB_IC={book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6v14"/></svg>',grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'};
function libBookEntries(b){return b.items?b.items().map(x=>({x,t:x.n,s:libSub(x)})):b.pages().map(([t,s])=>({t,s,text:1}))}
function libRender(host){const S=libShelves(),sh=S.find(s=>s.k===LIB.shelf),bk=sh&&sh.books.find(b=>b.k===LIB.book);if(!sh){LIB.shelf='';LIB.book=''}else if(!bk)LIB.book='';libSave();
  const crumbs=`<nav class="lib-crumbs" aria-label="Where you are in the library"><button type="button" class="lib-link" data-lib="hall">The Central Archives</button>${sh?` › <button type="button" class="lib-link" data-lib="shelf">${esc(sh.n)}</button>`:''}${bk?` › <span>${esc(bk.n)}</span>`:''}</nav>`;
  let body='';
  if(!sh){const C=typeof CULTIVATION!=='undefined'&&CULTIVATION.archives;
    const nB=S.reduce((a,s)=>a+s.books.length,0);
    body=`<div class="lib-hall"><div class="lib-arch"><span class="lib-key" aria-hidden="true">${LIB_GEM}</span><small class="lib-est">FAND's library</small><h3>The Central Archives</h3><p>The compendium's books, and the archive of Martial Cultivation. Every book in its stacks is open to you here. Choose a bookshelf.</p><div class="lib-count">${S.length} bookcases · ${fmt(nB)} books</div></div>
      <div class="lib-shelves">${S.map(s=>`<button type="button" class="lib-case" data-libshelf="${esc(s.k)}" aria-label="${esc(s.n)}: ${s.books.length} book${s.books.length>1?'s':''}"><span class="lib-plaque">${esc(s.n)}</span><span class="lib-row" aria-hidden="true">${s.books.slice(0,11).map((b,i,a)=>{const v=libVar(b.k);return `<i class="${v.band?'b'+v.band:''}${i===a.length-1&&a.length>3?' lean':''}" style="--bc:${b.color};--bh:${70+v.h%28}%;--bw:${11+v.w%8}px"></i>`}).join('')}</span><span class="lib-d">${esc(s.d)}</span><small>${s.books.length} book${s.books.length>1?'s':''}</small></button>`).join('')}</div></div>`}
  else if(!bk){const tot=sh.books.reduce((a,b)=>a+libBookEntries(b).length,0);
    body=`<div class="lib-bookcase"><div class="lib-bch"><span class="lib-plaque">${esc(sh.n)}</span><p>${esc(sh.d)} Choose a book.</p><small>${sh.books.length} book${sh.books.length>1?'s':''} · ${fmt(tot)} ${sh.books.some(b=>b.items)?'entries':'pages'}</small></div>
      <div class="lib-spines">${sh.books.map(b=>{const n=libBookEntries(b).length,v=libVar(b.k);return `<button type="button" class="lib-spine b${v.band}" data-libbook="${esc(b.k)}" style="--bc:${b.color};--bw:${52+v.w}px;--bh:${222+v.h}px" aria-label="${esc(b.n)}: ${n} ${b.items?'entries':'pages'}">${LIB_GEM}<span class="lib-lab"><span>${esc(b.n)}</span></span><small>${fmt(n)}</small></button>`}).join('')}<span class="lib-end" aria-hidden="true"></span></div></div>`}
  else{const E=libBookEntries(bk),mode=store.get('libview','book')==='list'?'list':'book',q=lc(LIB.q||''),match=e=>lc(e.t+' '+(e.s||'')+' '+(e.x?libDesc(e.x):'')).includes(q);
    const modeBar=`<div class="lib-mode" role="group" aria-label="How to read this book"><button type="button" class="lib-mb${mode==='book'?' on':''}" data-libmode="book" aria-pressed="${mode==='book'}">${LIB_IC.book}Book</button><button type="button" class="lib-mb${mode==='list'?' on':''}" data-libmode="list" aria-pressed="${mode==='list'}">${LIB_IC.grid}Website view</button></div>`;
    const find=w=>`<label class="lib-find${w?' lib-find-web':''}">Find in this book <input class="sel" id="lib-q" type="search" placeholder="Search ${esc(bk.n)}" value="${esc(LIB.q||'')}"></label>`;
    if(mode==='list'){const L=q?E.filter(match):E,shown=LIB.shown||60;
      body=`<div class="lib-web">${modeBar}<div class="lib-webh" style="--bc:${bk.color}"><h3>${esc(bk.n)}</h3><span class="note" style="margin:0">${esc(sh.n)} · ${fmt(E.length)} ${bk.items?'entries':'pages'}</span></div>${find(1)}
        ${bk.items?`<div class="grid">${L.slice(0,shown).map(e=>card(e.x)).join('')}</div>`:`<div class="lib-tlist">${L.slice(0,shown).map(e=>`<article class="panel"><h4>${esc(e.t)}</h4><p>${esc(e.s)}</p></article>`).join('')}</div>`}${L.length?'':'<div class="note">Not in this book.</div>'}
        ${L.length>shown?`<div class="more"><button type="button" class="btn" data-lib="more">Show more · ${fmt(L.length-shown)} left</button></div>`:''}</div>`}
    else{const S=libSpreads(E.length);LIB.page=Math.max(0,Math.min(S-1,LIB.page|0));const sp=LIB.page,half=LIB_PER/2,start=sp?LIB_FIRST+(sp-1)*LIB_PER:0,slice=E.slice(start,start+(sp?LIB_PER:LIB_FIRST));
      const ent=(e,i)=>e.text?`<div class="lib-e lib-t"><b>${esc(e.t)}</b><span class="lib-tx">${esc(e.s)}</span></div>`:`<button type="button" class="lib-e" data-libent="${start+i}"><span class="lib-l"><b>${esc(e.t)}</b><i aria-hidden="true"></i><span class="lib-s">${esc(e.s)}</span></span>${libDesc(e.x)?`<span class="lib-ds">${esc(libDesc(e.x))}</span>`:''}</button>`;
      const left=sp?slice.slice(0,half).map(ent).join(''):`<div class="lib-title"><small>From the stacks of the Central Archives</small>${LIB_ORN}<h3>${esc(bk.n)}</h3><p>${esc(sh.n)}</p>${LIB_ORN}<p class="lib-tc">${fmt(E.length)} ${bk.items?'entries':'pages'} · ${S*2} pages</p></div>`;
      const right=(sp?slice.slice(half).map((e,i)=>ent(e,i+half)):slice.map(ent)).join('')||'<p class="lib-blank">The rest of the page is blank.</p>';
      const turn=LIB.dir&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?' lib-turn-'+LIB.dir:'';LIB.dir='';
      body=`<div class="lib-read">${modeBar}<div class="lib-book${turn}" style="--bc:${bk.color}"><div class="lib-spread"><span class="lib-ribbon" aria-hidden="true"></span>
        <div class="lib-page lib-left"><div class="lib-ph">${esc(bk.n)}</div>${left}<div class="lib-pn">${sp*2+1}</div>${sp?'<button type="button" class="lib-corner lib-cl" data-lib="prev" tabindex="-1" aria-label="Previous page"></button>':''}</div>
        <div class="lib-page lib-right"><div class="lib-ph">${esc(sh.n)}</div>${right}<div class="lib-pn">${sp*2+2}</div>${sp<S-1?'<button type="button" class="lib-corner lib-cr" data-lib="next" tabindex="-1" aria-label="Next page"></button>':''}</div></div>
        <div class="lib-turn"><button type="button" class="lib-gilt" data-lib="prev"${sp?'':' disabled'}>← Previous page</button><span class="lib-at">Pages ${sp*2+1}–${sp*2+2} of ${S*2} · ${fmt(E.length)} ${bk.items?'entries':'pages'}</span><button type="button" class="lib-gilt" data-lib="next"${sp<S-1?'':' disabled'}>Next page →</button></div>
        ${find(0)}${LIB.q?`<div class="lib-hits">${E.map((e,i)=>({e,i})).filter(({e})=>match(e)).slice(0,20).map(({e,i})=>`<button type="button" class="chip" data-libgo="${i}">${esc(e.t)}</button>`).join('')||'<span class="lib-at">Not in this book.</span>'}</div>`:''}</div></div>`}}
  host.innerHTML=`<div class="lib">${crumbs}${body}</div>`;
  host.onclick=e=>{const t=e.target.closest('[data-lib],[data-libshelf],[data-libbook],[data-libent],[data-libgo],[data-libmode]');if(!t)return;
    if(t.dataset.libmode){store.set('libview',t.dataset.libmode);LIB.shown=60;libRender(host);return}
    if(t.dataset.libshelf){LIB.shelf=t.dataset.libshelf;LIB.book='';LIB.page=0;LIB.q=''}else if(t.dataset.libbook){LIB.book=t.dataset.libbook;LIB.page=0;LIB.q='';LIB.shown=60}
    else if(t.dataset.libent!=null){const b=libShelves().find(s=>s.k===LIB.shelf).books.find(b=>b.k===LIB.book),x=libBookEntries(b)[+t.dataset.libent];if(x&&x.x)openItem(x.x);return}
    else if(t.dataset.libgo!=null){LIB.page=libSpreadOf(+t.dataset.libgo);LIB.q=''}
    else{const a=t.dataset.lib;if(a==='hall'){LIB.shelf='';LIB.book=''}else if(a==='shelf')LIB.book='';else if(a==='prev'){LIB.page--;LIB.dir='prev'}else if(a==='next'){LIB.page++;LIB.dir='next'}else if(a==='more')LIB.shown=(LIB.shown||60)+60}
    if(TAB==='library'){const h=libHash();if(location.hash!==h)history[t.dataset.lib==='prev'||t.dataset.lib==='next'||t.dataset.libgo!=null?'replaceState':'pushState'](null,'',h)}
    libRender(host);const f=host.querySelector('.lib-crumbs');if(f&&f.scrollIntoView&&!/^(prev|next|more)$/.test(t.dataset.lib||''))f.scrollIntoView({block:'nearest'})};
  const q=$('lib-q');if(q){q.oninput=()=>{clearTimeout(libRender.t);libRender.t=setTimeout(()=>{LIB.q=q.value;libRender(host);const n=$('lib-q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}}}
// arrow keys turn the pages of an open book
document.addEventListener('keydown',e=>{if(TAB!=='library'||!LIB.book||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')||$('modal')&&$('modal').classList.contains('open'))return;
  const b=document.querySelector(`.lib [data-lib="${e.key==='ArrowRight'?'next':e.key==='ArrowLeft'?'prev':''}"]`);if(b&&!b.disabled){e.preventDefault();b.click()}});
// the address says where you are (#/library/@shelf/book/page): Back goes from a book to its shelf and to the hall, and
// every book has a link of its own. An item opened from a book (#/library/mon/Name) leaves the place as it is.
const libHash=()=>'#/library'+(LIB.shelf?'/@'+encodeURIComponent(LIB.shelf)+(LIB.book?'/'+encodeURIComponent(LIB.book)+(LIB.page?'/'+(LIB.page+1):''):''):'');
function libFromHash(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('?')[0].split('/');if(h[0]!=='library'||!h[1]){LIB.shelf='';LIB.book='';LIB.page=0;LIB.q='';return true}
  if(h[1][0]!=='@')return false;const sh=h[1].slice(1),bk=h[2]||'';if(sh!==LIB.shelf||bk!==LIB.book)LIB.q='';LIB.shelf=sh;LIB.book=bk;LIB.page=Math.max(0,(+h[3]||1)-1);return true}
function renderLibrary(){libFromHash();$('content').innerHTML='<div class="page lib-wrap"><div id="lib-host"></div></div>';libRender($('lib-host'))}
window.addEventListener('popstate',()=>{if(TAB==='library'&&$('lib-host')&&libFromHash())libRender($('lib-host'))});

// the Martial Cultivation bookcase: one book for each part of the path
function libMurimBooks(C){const R=C.realms,B=(k,n,h,pages)=>({k,n,color:`hsl(${h} 45% 30%)`,pages});
  return [B('murim-path','The Path',40,()=>[['Martial Cultivation',C.intro],['Mana',C.mana+' '+C.dc],['Building a technique',C.advice]].concat(C.features.map(f=>[`Level ${f[0]}: ${f[1]}`,f[2]]))),
    B('murim-realms','Realms and Ranks',10,()=>R.map((r,i)=>[`${r[0]} · ${C.ranks[i]}`,`Levels ${r[1]}–${r[2]}. Power die ${r[3]}, rolled ${i+1} time${i?'s':''} for each Power effect; ${r[4]} effects, ${r[5]} techniques${r[6]?', breakthrough DC '+r[6]:''}. ${r[7]}`])),
    B('murim-manuals','Manuals',200,()=>C.manuals.map(m=>{const f=C.forms.find(x=>x[0]===m[4]),a=C.aspects.find(x=>x[0]===m[5]);return [`${m[0]} · ${m[1]}`,`${m[2]?m[2]+'. ':''}Needs ${R[m[3]-1][0]}. ${f?f[1]:m[4]}, ${a?a[1]:m[5]}, ${m[6].join(', ')}. While known: ${m[7]}`]})),
    B('murim-sects','Sects',0,()=>C.sects.map(x=>[`${x[0]} · ${x[1]}`,`${x[6]} Seat: ${x[2]}. Signature art: ${x[3]}. Entry trial: ${x[4]} Rival: ${x[5]}.`])),
    B('murim-body','Body and Breath',120,()=>C.body.map(b=>[`${b[1]} (level ${b[0]})`,b[2]]).concat(C.focus.map(f=>['Focus: '+f[1],f[2]]))),
    B('murim-tech','Forms, Aspects and Effects',260,()=>C.forms.map(f=>['Form: '+f[1],`${f[2]} mana. ${f[3]}`]).concat(C.aspects.map(a=>['Aspect: '+a[1],`${a[2]} mana, ${a[3]} damage. ${a[4]}`]),C.effects.map(e=>['Effect: '+e[1],`${e[2]} mana. ${e[3]}`]))),
    B('murim-break','Breakthroughs and Pills',330,()=>[['Breakthroughs',C.breakthrough],['Qi deviation',C.deviation]].concat(C.pills.map(p=>[p[0],p[1]]))),
    B('murim-world','The Murim Continent',160,()=>(C.world||[]).map(o=>[o[0],o[1]]))]}
