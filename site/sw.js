// FAND offline worker, written by tools/generators/buildapp.js. Build 6b4919f231.
const CACHE="fand-6b4919f231-3457675a";
const FILES=["app.js?v=39720b9a","data/core.js?v=6b4919f231","data/art.js?v=6b4919f231","data/vault.js?v=6b4919f231","data/spells.js?v=6b4919f231","index.html","manifest.webmanifest","img/icons/icon-180.png","img/icons/icon-192.png","img/icons/icon-512.png","vendor/supabase.js"],ALL=["index.html","lore.html","codex.html","blueprints.html","materials.html","properties.html","bestiary.html","realms.html","gods.html","runes.html","professions.html","spells.html","magic.html","classes.html","subclasses.html","demons.html","patrons.html","forge.html","workshop.html","craft.html","shop.html","party.html","chargen.html","sheet.html","encounter.html","prep.html","hooks.html","npcs.html","journal.html","archive.html","library.html","hidden.html","towers.html","combat.html","rules.html","dice.html","tools.html","about.html","guide.html","help.html","account.html","settings.html","app.js?v=39720b9a","data/core.js?v=6b4919f231","data/art.js?v=6b4919f231","data/vault.js?v=6b4919f231","data/spells.js?v=6b4919f231","data/vault-details.js?v=6b4919f231","vendor/anthropic.js","vendor/qrcode.js","dice-table.html","manifest.webmanifest","img/icons/icon-180.png","img/icons/icon-192.png","img/icons/icon-512.png","vendor/supabase.js","img/maps/close-heart.jpg","img/maps/close-pangea.jpg","img/maps/close-plains.jpg","img/maps/dragonfall.jpg","img/maps/human.jpg","img/maps/jianghu-clean.jpg","img/maps/jianghu.jpg","img/maps/world-clean.jpg","img/maps/world.jpg"];
// Each file is saved on its own, so one file a phone refuses to store (the data is large) cannot stop the update.
const save=(c,L)=>Promise.all(L.map(f=>fetch(new Request(f,{cache:/[?&]v=/.test(f)?"force-cache":"reload"})).then(res=>res.ok?c.put(f,res):null).catch(()=>null)));
// a first visit saves only what every page needs (FILES); pages, maps and details this browser had saved under the last
// version are saved again, fresh, so a player's offline pages survive an update
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("fand-")&&k!==CACHE).map(k=>caches.open(k).then(o=>o.keys()))).then(L=>{const had=new Set([].concat(...L).map(q=>new URL(q.url).pathname.split("/").pop()));return save(c,FILES.concat(ALL.filter(f=>!/[?&]v=/.test(f)&&!FILES.includes(f)&&had.has(f.split("?")[0]))))}))))});
// Settings asks for the whole site, for a table with no signal
self.addEventListener("message",e=>{if(e.data!=="fand-save-all")return;e.waitUntil(caches.open(CACHE).then(c=>save(c,ALL)).then(()=>e.source&&e.source.postMessage({fand:"saved",n:ALL.length})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("fand-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  // pages and anything unversioned: the network first (always the newest site when online), the saved copy offline;
  // versioned data (?v=build) never changes, so the saved copy is used first
  // "Check for updates" asks the server directly (?fresh=…): never answered or kept by the worker
  if(u.searchParams.has("fresh"))return;
  const page=r.mode==="navigate",fixed=u.searchParams.has("v");
  if(fixed)return e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(page?new Request(u.pathname.split("/").pop()||"index.html"):r,cp))}return res}).catch(()=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:page}).then(hit=>hit||(page?c.match("index.html"):Response.error())))));
});
