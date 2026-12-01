// ── The Jianghu (tools/data/jianghu.js, read as JIANGHU): the murim continent of the Human Realm. One ladder of ranks for
// every fighter and every monster (a monster's rank comes from its level), mana cores (cut from beasts, sold, absorbed by
// cultivators, set in gear), and on the sheet: absorbing a core and the impurity it leaves. ──
const JHD=()=>typeof JIANGHU!=='undefined'?JIANGHU:null;
const jhRank=lv=>{const J=JHD();if(!J)return null;lv=Math.max(1,+lv||1);return J.ranks.find(r=>lv>=r[2]&&lv<=r[3])||J.ranks[J.ranks.length-1]};
const monRank=m=>jhRank(monLevel(m));
// one ladder for everyone (the owner's choice, 2026-12-01): a character's rank comes from their level, like a monster's
const martialRanks=()=>JHD()?JHD().ranks.map(r=>r[1]):[];
const martialRankIdx=L=>{const r=jhRank(L);return r?r[0]-1:0};
const jhRanksFor=(lo,hi)=>{const J=JHD();if(!J)return '';const L=J.ranks.filter(r=>r[3]>=lo&&r[2]<=hi).map(r=>r[1]);return L.length>1?L[0]+' to '+L[L.length-1]:L[0]||''};
const jhRankN=n=>{const J=JHD();return J&&J.ranks[Math.max(1,Math.min(J.ranks.length,+n||1))-1]};
// a monster's core: none for humanoids (their mana lives in the dantian) or constructs; tainted for the undead
function monCore(m){const r=monRank(m);if(!r)return null;const k=m.body||m.plan||'';
  if(k==='humanoid')return {r,none:'Its mana lives in its dantian: a humanoid leaves no core behind.'};
  if(k==='construct')return {r,none:'It runs on a crafted heart, not a core.'};
  return {r,tainted:k==='undead',pearl:r[0]===1}}
const JH_Q={clouded:.5,clear:1,flawless:2};
const jhPrice=(r,q,tainted)=>Math.round(r[6]*(JH_Q[q]||1)*(tainted?.25:1));
function monRankBadge(m){const r=monRank(m);return r?`<span class="b jh-rk" style="--rk:${r[5]}" title="Rank ${r[0]} of 8: ${esc(r[1])}, levels ${r[2]}–${r[3]}">${esc(r[1])}</span>`:''}
function monCoreHTML(m){const C=monCore(m);if(!C)return '';const r=C.r,dc=8+2*r[0],cu=typeof CU==='function'&&CU(),realm=cu&&cu.realms[r[7]-1];
  return `<div class="jh-core" style="--rk:${r[5]}"><span class="jh-gem" aria-hidden="true"></span><div class="jh-cb">
    <div><b>Rank ${r[0]} of 8: ${esc(r[1])}</b> <small class="note" style="margin:0">levels ${r[2]}–${r[3]}${realm?' · matches a cultivator in '+esc(realm[0]):''}</small></div>
    ${C.none?`<div>${esc(C.none)}</div>`:`<div>${C.pearl?`One in four carries a <b>${esc(r[4])}</b> (a 4 on a d4)`:`Carries a <b>${C.tainted?'tainted ':''}${esc(r[4])}</b>${C.tainted?', black at the centre':''}`}. To take it: 10 minutes and a DC ${dc} Wisdom (Survival or Medicine) check within an hour of the kill (fail by 5 and it cracks).</div>
    <div>Worth <b>${gp(jhPrice(r,'clear',C.tainted))}</b> clear · ${gp(jhPrice(r,'clouded',C.tainted))} clouded · ${gp(jhPrice(r,'flawless',C.tainted))} flawless. A cultivator absorbs it for ${r[0]===1?'1 mana':r[0]+'d4 mana'} and ${C.tainted?2:1} impurity.</div>`}
    </div></div>`}
// the rules panel (Classes page, after Martial Cultivation)
function jhRulesHTML(){const J=JHD();if(!J)return '';const cu=typeof CU==='function'&&CU();
  return `<details class="panel fold" id="jianghu-ranks" style="margin-bottom:14px"><summary><b style="font-family:var(--serif)">Ranks and mana cores</b> <small style="color:var(--muted)">the martial world's ladder, for fighters and beasts alike, and the cores beasts carry</small></summary>
    <p style="margin:8px 0">${esc(J.rankText)}</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Rank</th><th>Levels</th><th>Core</th><th class="num">Clear core</th><th>Cultivator realm</th><th>What it means</th></tr></thead><tbody>${J.ranks.map(r=>`<tr><td><span class="b jh-rk" style="--rk:${r[5]}">${r[0]}. ${esc(r[1])}</span></td><td>${r[2]}–${r[3]}</td><td>${esc(r[4])}</td><td class="num">${gp(r[6])}</td><td>${cu?esc(cu.realms[r[7]-1][0]):''}</td><td>${esc(r[8])}</td></tr>`).join('')}</tbody></table></div>
    ${J.cores.map(([h,t])=>`<h4>${esc(h)}</h4><p>${esc(t)}</p>`).join('')}
    <p class="note">Every monster's page in the Bestiary shows its rank and its core. On the sheet, a cultivator's Martial Cultivation box can absorb a core and tracks impurity.</p></details>`}

// ── the sheet: absorbing cores and impurity (c.cult.imp) ──
const jhHold=c=>cultRealm(c)+2;               // the highest core rank a realm can hold safely (Tempered Body: First-rate)
const jhImp=c=>Math.max(0,+((c.cult||{}).imp)||0),jhSafe=c=>2*cultRealm(c),jhOver=c=>Math.max(0,jhImp(c)-jhSafe(c));
const jhPen=c=>Math.floor(jhOver(c)/2);
function jhBoxHTML(c){if(!JHD()||!cultOn(c))return '';const imp=jhImp(c),safe=jhSafe(c),over=jhOver(c),J=JHD(),hold=jhHold(c);
  return `<div class="jh-box"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>Mana cores</b><span class="b${over?' red':''}">Impurity ${imp} / ${safe}</span>${over?`<small class="note" style="margin:0;color:var(--red)">Over: disadvantage on breakthrough saves${jhPen(c)?`, technique DC −${jhPen(c)}`:''}</small>`:`<small class="note" style="margin:0">safe up to ${safe}; cores up to ${esc(jhRankN(hold)[1])} are safe to absorb</small>`}</div>
    <div class="jh-abs sh-noprint"><label>Core<select class="sel" id="jh-ar-${c.id}">${J.ranks.map(r=>`<option value="${r[0]}"${r[0]===Math.min(hold,3)?' selected':''}>${esc(r[4])} (${esc(r[1])})${r[0]>hold?' · risky':''}</option>`).join('')}</select></label>
      <label class="jh-tn"><input type="checkbox" id="jh-at-${c.id}"> Tainted (undead)</label>
      <button class="btn primary" type="button" onclick="jhAbsorb('${c.id}')">Absorb (short rest)</button>${imp?`<button class="btn" type="button" onclick="jhPurge('${c.id}')" title="A long rest spent meditating: purge 1, or 2 with a DC 12 Constitution save">Purge impurity</button>`:''}</div></div>`}
function jhLog(e,R){const log=store.get('dicelog',[]);log.unshift({e,t:R.t,r:R.r,mod:R.mod});store.set('dicelog',log.slice(0,50))}
function jhAbsorb(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const rk=+(($('jh-ar-'+id)||{}).value||1),r=jhRankN(rk),tainted=!!($('jh-at-'+id)||{}).checked;if(!r)return;
  const snap=JSON.stringify(c.cult),above=rk-jhHold(c),con=(+((c.saveB||{}).con)||abMod(c,'con'));
  if(above>0){const dc=10+3*above,R=rollMulti('1d20'+(con>=0?'+':'')+con);if(!R)return;jhLog('Absorb a '+r[4]+' · Con save',R);
    if(R.t<dc){c.cult.used=cultMax(c);cultSave(c);undoToast(`Qi deviation! ${R.t} against DC ${dc}: the ${r[4]} is wasted, all mana is lost, and ${c.name||'they'} gain${c.name?'s':''} a level of exhaustion (mark it on the sheet).`,()=>{c.cult=JSON.parse(snap);cultSave(c)});return}}
  let gain=1;if(rk>1){const R=rollMulti(rk+'d4');if(!R)return;gain=R.t;jhLog('Absorb a '+r[4],R)}
  const before=cultLeft(c);c.cult.used=Math.max(0,(+c.cult.used||0)-gain);c.cult.imp=jhImp(c)+(tainted?2:1);cultSave(c);
  undoToast(`${r[4]} absorbed${above>0?' (the save held)':''}: +${cultLeft(c)-before} mana (rolled ${gain}), impurity ${jhImp(c)}${jhOver(c)?', over the safe limit':''}`,()=>{c.cult=JSON.parse(snap);cultSave(c)})}
function jhPurge(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c)||!jhImp(c))return;const snap=JSON.stringify(c.cult),con=(+((c.saveB||{}).con)||abMod(c,'con')),R=rollMulti('1d20'+(con>=0?'+':'')+con);if(!R)return;
  jhLog('Purge impurity · Con save',R);const n=R.t>=12?2:1;c.cult.imp=Math.max(0,jhImp(c)-n);cultSave(c);
  undoToast(`A night of meditation: ${R.t} against DC 12, ${n} impurity purged (${jhImp(c)} left)`,()=>{c.cult=JSON.parse(snap);cultSave(c)})}

// ── NPCs: a named master of the Jianghu into the DM's roster ──
function npcJianghu(){const J=JHD();if(!J)return;const have=new Set(NPCS.map(n=>n.name)),L=J.npcs.filter(x=>!have.has(x[0])),x=(L.length?L:J.npcs)[Math.floor(Math.random()*(L.length||J.npcs.length))],r=jhRankN(x[3]);
  const sect=typeof CU==='function'&&CU()&&(CU().sects||[]).find(f=>f[0]===x[2]),side=(J.factions.find(f=>f[0]===x[2])||[])[1]||(sect?lc(sect[1]):'');
  const n={id:uid(),name:x[0],role:'Other',home:x[2],title:x[1]+' · '+x[4],fac:'',realm:'Human',att:side==='cult'||side==='demonic'?-1:side==='orthodox'||side==='neutral'?1:0,looks:x[5],voice:'',wants:x[6],secret:x[7],
    notes:`${r?r[1]+' (rank '+r[0]+' of 8)':''} of ${x[2]}, in the Jianghu.`,d:new Date().toISOString().slice(0,10)};
  NPCS.unshift(n);npcSave2();NPC_EDIT=n.id;renderNpcs();toast(n.name+' added: change anything, then Save')}

// ── hooks: a tale of the Jianghu, with a beast or a master of the continent ──
function jhHook(R){const J=JHD();if(!J)return null;const pk=a=>a.length?a[Math.floor(R()*a.length)]:null,h=pk(J.hooks),m=pk(MONSTERS.filter(x=>x.jh)),who=pk(J.npcs);if(!h)return null;
  return {g:null,text:`<b>${esc(h[0])}.</b> ${esc(h[1])}${who?` <span class="note">Someone who could be involved: <b>${esc(who[0])}</b>, ${esc(who[1])} (${esc(who[2])}).</span>`:''}${m?` <span class="note">A beast of the Jianghu to drop in: ${refChip(m,esc(m.n))}.</span>`:''}`}}

// ── maps drawn from the owner's sheet (the Jianghu, Dragonfall Island): one system for both, with the markers of the owner's
// own key: a hollow circle for a capital, a dot for a town, a small dot for a village, the mine sign, a star for a dungeon or
// tower, an X for a port city; and the site's own: a red diamond for a sect seat, an element-coloured diamond for a clan seat ──
const MAP_MK={
  'Capital':['Capital','<circle cx="12" cy="12" r="7" fill="#fff" stroke="#2a1d12" stroke-width="3"/>'],
  'Town':['Town / city','<circle cx="12" cy="12" r="5.5" fill="#2a1d12" stroke="#fff" stroke-width="1.5"/>'],
  'Village':['Village','<circle cx="12" cy="12" r="3.5" fill="#5b4a3a" stroke="#fff" stroke-width="1.2"/>'],
  'Port city':['Port city','<path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M6 6l12 12M18 6L6 18" stroke="#1f4a6e" stroke-width="2.6" stroke-linecap="round"/>'],
  'Major mine':['Major mine','<path d="M4 7h16M8 7v12M16 7v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M4 7h16M8 7v12M16 7v12" stroke="#5a3a1c" stroke-width="2.6" stroke-linecap="round"/>'],
  'Dungeon':['Dungeon / tower','<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill="#c0392b" stroke="#fff" stroke-width="1.4"/>'],
  'Sect seat':['Sect seat','<path d="M12 3l8 9-8 9-8-9z" fill="#8e2b2b" stroke="#fff" stroke-width="1.6"/>'],
  'Clan seat':['Clan seat','<path d="M12 3l8 9-8 9-8-9z" fill="var(--mkc,#8e2b2b)" stroke="#fff" stroke-width="1.6"/>'],
  'Heart':['The Fallen Heart','<circle cx="12" cy="12" r="7.5" fill="#3a8fc4" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="12" r="2.6" fill="#fff"/>']};
const MAP_PL={'Capital':'Capitals','Town':'Towns and cities','Village':'Villages','Port city':'Port cities','Major mine':'Major mines','Dungeon':'Dungeons and towers','Sect seat':'Sect seats','Clan seat':'Clan seats','Heart':'The heart of the island'};
const mapMk=g=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${(MAP_MK[g]||MAP_MK.Town)[1]}</svg>`;
const DF_EL={Fire:'#d2502a',Earth:'#8a6a2a',Water:'#2f78c0',Wind:'#4aa596'};
function mapSecHTML(id,M,sub,regions,extra,colorOf){if(!M||!SITE)return '';const groups=Object.keys(MAP_MK).filter(g=>M.places.some(p=>p[0]===g));
  return `<section class="sec" id="${id}"><div class="sec-h"><h3>${esc(M.title)}</h3><p>${sub} · <a href="${M.img}" target="_blank" rel="noopener">open full size</a></p></div>
    <div class="rmap mapx" style="position:relative"><img src="${M.img}" alt="${esc(M.title)}" loading="lazy">
      ${(M.regions||[]).map(([n,x,y])=>`<span class="jh-rl" style="left:${x}%;top:${y}%">${esc(n.replace(/^The /,''))}</span>`).join('')}${(M.labels||[]).map(([n,x,y,k])=>`<span class="jh-rl ${k==='big'?'jh-big':k==='mix'?'jh-mix':'jh-sea'}" style="left:${x}%;top:${y}%">${esc(n)}</span>`).join('')}
      ${M.places.map(([g,n,note,x,y])=>`<button class="rmap-pin mk" data-pin="${esc(n)}" title="${esc(n+(note?' · '+note:''))}" style="left:${x}%;top:${y}%${colorOf&&colorOf(n)?';--mkc:'+colorOf(n):''}">${mapMk(g)}<span>${esc(n)}</span></button>`).join('')}</div>
    <div class="chips mk-key" style="margin-top:8px"><b>Key</b>${groups.map(g=>`<span class="chip" style="cursor:default">${mapMk(g)} ${esc(MAP_MK[g][0])}</span>`).join('')}</div>
    ${extra||''}
    <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));margin-top:10px">${regions||''}
      ${groups.map(g=>{const L=M.places.filter(p=>p[0]===g);return `<div class="panel"><b>${esc(L.length>1?MAP_PL[g]:MAP_MK[g][0])}</b> <small style="color:var(--muted)">${L.length}</small><ul style="margin:6px 0 0;padding-left:18px;line-height:1.6">${L.map(([,n,note])=>`<li><a href="#" data-pinfind="${esc(n)}">${esc(n)}</a>${note?` <small style="color:var(--muted)">${esc(note)}</small>`:''}</li>`).join('')}</ul></div>`}).join('')}
    </div></section>`}
function jhMapHTML(){const J=JHD(),M=J&&J.map;if(!M)return '';const R=(typeof CU==='function'&&CU()&&CU().regions)||[],reg=n=>R.find(r=>r[0]===n);
  return mapSecHTML('map-jianghu',M,'The murim continent, east of Pangea: two continents drawn from the campaign owner\'s coastlines, in the style of the owner\'s map (brown for mountains, greens for forest by density, pencil roads)',
    `<div class="panel"><b>Regions</b> <small style="color:var(--muted)">${M.regions.length}</small><ul class="jh-regs">${M.regions.map(([n])=>{const r=reg(n);return `<li><b>${esc(n)}</b>${r?` <small>${esc(r[1])} Held by: ${esc(r[2])}.</small><br><small style="color:var(--muted)">Rumour: ${esc(r[3])}</small>`:''}</li>`}).join('')}</ul></div>`)}
// ── Dragonfall Island (tools/data/dragonfall.js): the island of the four true-blooded dragon clans, where dragonborn begin ──
const DFD=()=>typeof DRAGONFALL!=='undefined'?DRAGONFALL:null;
function dfMapHTML(){const D=DFD();if(!D)return '';const seat=n=>D.quarters.find(q=>q[5]===n);
  const extra=`<div class="df-lore"><p><b>${esc(D.where)}</b> ${esc(D.origin)}</p><p><b>Where dragonborn come from.</b> ${esc(D.dragonborn)}</p><p><b>${esc(D.heart[0])}.</b> ${esc(D.heart[1])}</p>
    ${D.borders?`<h4>Where the bloodlines mix</h4><p>${esc(D.mixText)}</p><div class="df-qs">${D.borders.map(b=>`<div class="panel df-q df-mixq"><div class="df-qh"><span class="b df-el">${esc(b[0])} · ${esc(b[1])}</span><b>${esc(b[2])} dragons</b></div><p>${esc(b[3])}</p></div>`).join('')}${D.heartColours?`<div class="panel df-q df-mixq"><div class="df-qh"><span class="b df-el">The Fallen Heart · all four</span><b>${esc(D.heartColours[0])} dragons</b></div><p>${esc(D.heartColours[1])}</p></div>`:''}</div>`:''}</div>
    <div class="df-qs">${D.quarters.map(q=>`<div class="panel df-q" style="--el:${DF_EL[q[1]]||'var(--acc)'}"><div class="df-qh"><span class="b df-el">${esc(q[0])} · ${esc(q[1])}</span><b>${esc(q[2])}</b></div>
      <p>${esc(q[6])}</p><p><b>${esc(q[3])}</b>, led by ${esc(q[4])}, from ${esc(q[5])}. ${esc(q[7])}</p><p class="note" style="margin:0"><b>A dragonborn of this line:</b> ${esc(q[8])}</p></div>`).join('')}</div>`;
  return mapSecHTML('map-dragonfall',D.map,'The mountain island off the south-east of Pangea, cleaned from the campaign owner\'s drawing: north fire, east earth, south water, west wind','',extra,n=>{const q=seat(n);return q&&DF_EL[q[1]]})}
