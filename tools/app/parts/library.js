// ── The Central Archives (its own page, in the top bar): the compendium as a library. The hall holds bookshelves, a
// shelf holds books, and a book opens as a two-page spread of entries; an entry opens its full page. Built from the site's
// own data, so it needs no account. Where it stands in the world: the new continent of the Human Realm (CULTIVATION). ──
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
      .concat(C?[{k:'cultivation',n:'Martial Cultivation',color:'hsl(43 60% 30%)',pages:()=>[['Martial Cultivation',C.intro],['Mana',C.mana+' '+C.dc]].concat(C.realms.map(r=>[r[0],`Levels ${r[1]}–${r[2]}. Power die ${r[3]}, ${r[4]} effects, ${r[5]} techniques${r[6]?', breakthrough DC '+r[6]:''}. ${r[7]}`]),[['Breakthroughs',C.breakthrough],['Building a technique',C.advice]],C.forms.map(f=>['Form: '+f[1],`${f[2]} mana. ${f[3]}`]),C.aspects.map(a=>['Aspect: '+a[1],`${a[2]} mana, ${a[3]} damage. ${a[4]}`]),C.effects.map(e=>['Effect: '+e[1],`${e[2]} mana. ${e[3]}`]),C.features.map(f=>[`Level ${f[0]}: ${f[1]}`,f[2]]),C.archives?[[C.archives.name,C.archives.where+' '+C.archives.text]].concat(C.archives.offers.map(o=>[o[0],o[1]])):[])}]:[])},
    {k:'spells',n:'Spells',d:'Every spell, one book for each school of magic.',books:spells.length?groupBooks(()=>spells,s=>s.sc):[]},
    {k:'runes',n:'Runes',d:'The Laws the gods fight over.',books:typeof RUNES!=='undefined'?[{k:'runes',n:'The Runes',color:'hsl(190 45% 28%)',items:()=>RUNES}]:[]},
    {k:'codex',n:'The Codex',d:'The campaign\'s own notes, word for word, one book for each folder.',books:groupBooks(()=>NOTES,n=>String(n.f||'Loose pages').split('/')[0]||'Loose pages')}
  ];return S.filter(s=>s.books.length)}
const LIB_PER=10;
function libBookEntries(b){return b.items?b.items().map(x=>({x,t:x.n,s:libSub(x)})):b.pages().map(([t,s])=>({t,s,text:1}))}
function libRender(host){const S=libShelves(),sh=S.find(s=>s.k===LIB.shelf),bk=sh&&sh.books.find(b=>b.k===LIB.book);if(!sh){LIB.shelf='';LIB.book=''}else if(!bk)LIB.book='';libSave();
  const crumbs=`<nav class="lib-crumbs" aria-label="Where you are in the library"><button type="button" class="lib-link" data-lib="hall">The Central Archives</button>${sh?` › <button type="button" class="lib-link" data-lib="shelf">${esc(sh.n)}</button>`:''}${bk?` › <span>${esc(bk.n)}</span>`:''}</nav>`;
  let body='';
  if(!sh){const C=typeof CULTIVATION!=='undefined'&&CULTIVATION.archives;
    body=`<div class="lib-hall"><div class="lib-arch"><h3>The Central Archives</h3><p>${C?esc(C.where)+' ':''}Every book in its stacks is open to you here. Choose a bookshelf.</p></div>
      <div class="lib-shelves">${S.map(s=>`<button type="button" class="lib-case" data-libshelf="${esc(s.k)}" aria-label="${esc(s.n)}: ${s.books.length} book${s.books.length>1?'s':''}"><span class="lib-plaque">${esc(s.n)}</span><span class="lib-row" aria-hidden="true">${s.books.slice(0,9).map((b,i)=>`<i style="--bc:${b.color};--bh:${78+((i*37)%22)}%"></i>`).join('')}</span><span class="lib-d">${esc(s.d)}</span><small>${s.books.length} book${s.books.length>1?'s':''}</small></button>`).join('')}</div></div>`}
  else if(!bk){body=`<div class="lib-bookcase"><h3>${esc(sh.n)}</h3><p class="note">${esc(sh.d)} Choose a book.</p><div class="lib-spines">${sh.books.map(b=>{const n=libBookEntries(b).length;return `<button type="button" class="lib-spine" data-libbook="${esc(b.k)}" style="--bc:${b.color}" aria-label="${esc(b.n)}: ${n} ${b.items?'entries':'pages'}"><span>${esc(b.n)}</span><small>${n}</small></button>`}).join('')}</div></div>`}
  else{const E=libBookEntries(bk),pages=Math.max(1,Math.ceil(E.length/LIB_PER));LIB.page=Math.max(0,Math.min(pages-1,LIB.page|0));const half=Math.ceil(LIB_PER/2),slice=E.slice(LIB.page*LIB_PER,LIB.page*LIB_PER+LIB_PER);
    const ent=(e,i)=>e.text?`<div class="lib-e lib-t"><b>${esc(e.t)}</b><span>${esc(e.s)}</span></div>`:`<button type="button" class="lib-e" data-libent="${LIB.page*LIB_PER+i}"><b>${esc(e.t)}</b><span>${esc(e.s)}</span></button>`;
    body=`<div class="lib-book" style="--bc:${bk.color}"><div class="lib-spread"><div class="lib-page lib-left"><div class="lib-ph">${esc(bk.n)}</div>${slice.slice(0,half).map((e,i)=>ent(e,i)).join('')}<div class="lib-pn">${LIB.page*2+1}</div></div><div class="lib-page lib-right"><div class="lib-ph">${esc(sh.n)}</div>${slice.slice(half).map((e,i)=>ent(e,i+half)).join('')||'<div class="note">The rest of the page is blank.</div>'}<div class="lib-pn">${LIB.page*2+2}</div></div></div>
      <div class="lib-turn"><button type="button" class="btn" data-lib="prev"${LIB.page?'':' disabled'}>← Previous page</button><span class="note" style="margin:0">Pages ${LIB.page*2+1}–${LIB.page*2+2} of ${pages*2} · ${E.length} ${bk.items?'entries':'entries'}</span><button type="button" class="btn" data-lib="next"${LIB.page<pages-1?'':' disabled'}>Next page →</button></div>
      <label class="lib-find">Find in this book <input class="sel" id="lib-q" type="search" placeholder="Search ${esc(bk.n)}" value="${esc(LIB.q||'')}"></label>${LIB.q?`<div class="lib-hits">${E.map((e,i)=>({e,i})).filter(({e})=>lc(e.t+' '+(e.s||'')).includes(lc(LIB.q))).slice(0,20).map(({e,i})=>`<button type="button" class="chip" data-libgo="${i}">${esc(e.t)}</button>`).join('')||'<span class="note">Not in this book.</span>'}</div>`:''}</div>`}
  host.innerHTML=`<div class="lib">${crumbs}${body}</div>`;
  host.onclick=e=>{const t=e.target.closest('[data-lib],[data-libshelf],[data-libbook],[data-libent],[data-libgo]');if(!t)return;
    if(t.dataset.libshelf){LIB.shelf=t.dataset.libshelf;LIB.book='';LIB.page=0;LIB.q=''}else if(t.dataset.libbook){LIB.book=t.dataset.libbook;LIB.page=0;LIB.q=''}
    else if(t.dataset.libent!=null){const b=libShelves().find(s=>s.k===LIB.shelf).books.find(b=>b.k===LIB.book),x=libBookEntries(b)[+t.dataset.libent];if(x&&x.x)openItem(x.x);return}
    else if(t.dataset.libgo!=null){LIB.page=Math.floor(+t.dataset.libgo/LIB_PER);LIB.q=''}
    else{const a=t.dataset.lib;if(a==='hall'){LIB.shelf='';LIB.book=''}else if(a==='shelf')LIB.book='';else if(a==='prev')LIB.page--;else if(a==='next')LIB.page++}
    if(TAB==='library'){const h=libHash();if(location.hash!==h)history[t.dataset.lib==='prev'||t.dataset.lib==='next'||t.dataset.libgo!=null?'replaceState':'pushState'](null,'',h)}
    libRender(host);const f=host.querySelector('.lib-crumbs');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'})};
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
