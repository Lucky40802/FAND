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
  // a faction the party stands well with sends its own work (a quest only friends are given)
  const fr=typeof standAll==='function'?standAll().filter(a=>a[0]==='jianghu'&&standGet(a[1])>=1):[];if(fr.length&&R()<.4){const f=pk(fr)[1],F=(J.factions||[]).find(x=>x[0]===f)||[];
    return {g:null,text:`<b>Work for a friend of ${esc(f)}.</b> ${esc(f)} trusts the party now, and asks a favour it would give no stranger: ${esc(lc(h[1]).replace(/\.$/,''))}. ${F[2]?`Its people wait at ${esc(F[2])}.`:''} <span class="note">Only offered to a party ${esc(f)} counts as a friend (standing ${standGet(f)>0?'+':''}${standGet(f)}).</span>`}}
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
// trade routes on a drawn map: a minimum spanning tree over the places in M.trade's kinds (minus M.tradeSkip), each edge a gentle curve
// (the viewBox is 100 wide and 74.8 high, the picture's own shape, so the percentages line up with the pins)
function mapTradeSVG(M){if(!M.trade)return '';const skip=M.tradeSkip||[],P=M.places.filter(p=>M.trade.includes(p[0])&&!skip.includes(p[1]));if(P.length<2)return '';
  const d=(a,b)=>Math.hypot(a[3]-b[3],(a[4]-b[4])*0.748);const inT=[P[0]],left=P.slice(1),edges=[];
  while(left.length){let best=Infinity,bi=null,bj=-1;inT.forEach(t=>left.forEach((l,j)=>{const x=d(t,l);if(x<best){best=x;bi=t;bj=j}}));const l=left.splice(bj,1)[0];edges.push([bi,l]);inT.push(l)}
  return `<svg class="trade-routes" viewBox="0 0 100 74.8" preserveAspectRatio="none" aria-hidden="true">${edges.map(([a,b])=>{const dx=b[3]-a[3],dy=(b[4]-a[4])*0.748,L=Math.hypot(dx,dy)||1,k=L*0.12,mx=(a[3]+b[3])/2,my=(a[4]+b[4])*0.374;
    return `<path d="M${a[3]} ${a[4]*0.748} Q${(mx-dy/L*k).toFixed(2)} ${(my+dx/L*k).toFixed(2)} ${b[3]} ${b[4]*0.748}"/>`}).join('')}</svg>`}
function mapSecHTML(id,M,sub,regions,extra,colorOf){if(!M||!SITE)return '';const groups=Object.keys(MAP_MK).filter(g=>M.places.some(p=>p[0]===g));
  return `<section class="sec" id="${id}"><div class="sec-h"><h3>${esc(M.title)}</h3><p>${sub} · <a href="${M.img}" target="_blank" rel="noopener">open full size</a> · <button type="button" class="map-fsb" data-mapfs="${id}">Full screen, with zoom</button> · <button type="button" class="map-fsb" data-mapprint="${id}">Print</button>${mapDM()?` · <button type="button" class="map-fsb" data-mapprint="${id}" data-pl="1">Print for the players</button>`:''}</p></div>
    <div class="rmap mapx" style="position:relative"><img src="${M.img}" alt="${esc(M.title)}" loading="lazy" onload="mapDeclutter(this.parentNode);mapFogPins()">${mapTradeSVG(M)}
      ${(M.regions||[]).map(([n,x,y])=>`<button type="button" class="jh-rl jh-rlb" data-rgfind="${esc(n)}" style="left:${x}%;top:${y}%" title="${esc(n)}: read about it">${esc(n.replace(/^The /,''))}</button>`).join('')}${(M.labels||[]).map(([n,x,y,k])=>k==='big'?`<span class="jh-rl jh-big" style="left:${x}%;top:${y}%">${esc(n)}</span>`:`<button type="button" class="jh-rl jh-rlb ${k==='mix'?'jh-mix':'jh-sea'}" data-rgfind="${esc(n)}" style="left:${x}%;top:${y}%" title="${esc(n)}: read about it">${esc(n)}</button>`).join('')}
      ${M.places.map(([g,n,note,x,y])=>`<button class="rmap-pin mk" data-pin="${esc(n)}" data-g="${esc(g)}" title="${esc(n+(note?' · '+note:'')+(lawOf(n)?' · Law: '+lawOf(n)[2]+'; forbids '+(lawOf(n)[5].map(x=>x[1]).join(', ')||'nothing in particular'):''))}" style="left:${x}%;top:${y}%${colorOf&&colorOf(n)?';--mkc:'+colorOf(n):''}">${mapMk(g)}<span>${esc(n)}</span></button>`).join('')}${M.close?M.places.map(([,n,,x,y])=>`<span class="jh-rl jh-pl" style="left:${x}%;top:${y}%">${esc(n)}</span>`).join(''):''}<div class="map-ov" data-ov="${id}">${typeof mapOvHTML==='function'?mapOvHTML(id):''}</div></div>
    ${typeof mapToolsHTML==='function'?mapToolsHTML(id):''}
    <div class="chips mk-key" style="margin-top:8px"><b>Key</b>${groups.map(g=>`<button type="button" class="chip mk-f" data-mkf="${esc(g)}" aria-pressed="true" title="Show or hide ${esc(MAP_MK[g][0].toLowerCase())} on the map">${mapMk(g)} ${esc(MAP_MK[g][0])}</button>`).join('')}${M.trade?'<span class="chip" style="cursor:default"><svg viewBox="0 0 28 10" width="28" height="10" aria-hidden="true"><path d="M1 6 Q14 0 27 6" fill="none" stroke="#5a3b1c" stroke-width="2" stroke-dasharray="3 2.5" stroke-linecap="round"/></svg> Trade route</span>':''}<input class="sel map-q" type="search" data-mapq="${id}" placeholder="Find a place" aria-label="Find a place on ${esc(M.title)}"></div>
    ${M.close?'':mapCloseHTML(id,M)}${extra||''}
    ${M.close?'':`<div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));margin-top:10px">${regions||''}
      ${groups.map(g=>{const L=M.places.filter(p=>p[0]===g);return `<div class="panel"><b>${esc(L.length>1?MAP_PL[g]:MAP_MK[g][0])}</b> <small style="color:var(--muted)">${L.length}</small><ul style="margin:6px 0 0;padding-left:18px;line-height:1.6">${L.map(([,n,note])=>`<li><a href="#" data-pinfind="${esc(n)}">${esc(n)}</a>${note?` <small style="color:var(--muted)">${esc(note)}</small>`:''}</li>`).join('')}</ul></div>`}).join('')}
    </div>`}</section>`}
// ── close-ups: a part of a map drawn larger (a crop of the same sheet, tools/data/maps/close-*.jpg), with the places
// inside it moved to the crop's own percentages. Its own id, so the DM can keep hidden places and fog on it as well.
const MAP_CLOSE={'map-human':[['map-close-pangea','img/maps/close-pangea.jpg',[30,32,56,74],'Close-up: the heart of Pangea'],['map-close-pangea-south','img/maps/close-pangea-south.jpg',[6,58,42,94],'Close-up: the south of Pangea and its islands']],
  'map-jianghu':[['map-close-plains','img/maps/close-plains.jpg',[40,20,80,50],'Close-up: the Central Plains around Hwaseong'],['map-close-mountains','img/maps/close-mountains.jpg',[12,66,56,96],'Close-up: the Ten Thousand Mountains']],
  'map-dragonfall':[['map-close-heart','img/maps/close-heart.jpg',[30,25,70,70],'Close-up: the Fallen Heart'],['map-close-north','img/maps/close-north.jpg',[22,2,78,42],'Close-up: the Burning North']]};
function mapCloseM(M,img,box,title){const [x0,y0,x1,y1]=box,inb=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1,mx=x=>+((x-x0)/(x1-x0)*100).toFixed(2),my=y=>+((y-y0)/(y1-y0)*100).toFixed(2);
  return {close:1,img,title,places:M.places.filter(p=>inb(p[3],p[4])).map(p=>[p[0],p[1],p[2],mx(p[3]),my(p[4])]),
    regions:(M.regions||[]).filter(r=>inb(r[1],r[2])).map(r=>[r[0],mx(r[1]),my(r[2])]),labels:(M.labels||[]).filter(l=>inb(l[1],l[2])).map(l=>[l[0],mx(l[1]),my(l[2]),l[3]])}}
function mapCloseHTML(id,M){const L=MAP_CLOSE[id];if(!L)return '';
  return L.map(([cid,img,box,title])=>{const C=mapCloseM(M,img,box,title);return `<details class="fold map-close" data-close="${cid}"><summary><b>${esc(title)}</b> <small style="color:var(--muted)">${C.places.length} places, drawn larger</small></summary>${mapSecHTML(cid,C,'Part of the map above, drawn larger','','')}</details>`}).join('')}
function jhMapHTML(){const J=JHD(),M=J&&J.map;if(!M)return '';const R=(typeof CU==='function'&&CU()&&CU().regions)||[],reg=n=>R.find(r=>r[0]===n);
  return mapSecHTML('map-jianghu',Object.assign({},M,{trade:['Capital','Town','Village','Port city']}),'The murim continent, east of Pangea: two continents drawn from the campaign owner\'s coastlines, in the style of the owner\'s map (brown for mountains, greens for forest by density, pencil roads)',
    `<div class="panel"><b>Regions</b> <small style="color:var(--muted)">${M.regions.length}</small><ul class="jh-regs">${M.regions.map(([n])=>{const r=reg(n),key=lc(n.replace(/^The /,'')),bs=MONSTERS.filter(m=>m.jh&&!m.master&&lc(m.hab||'').includes(key));return `<li data-rgi="${esc(n)}"><b>${esc(n)}</b>${bs.length?` <small>Beasts: ${bs.map(m=>refChip(m,esc(m.n))).join(' ')}</small>`:''}${r?` <small>${esc(r[1])} Held by: ${esc(r[2])}.</small><br><small style="color:var(--muted)">Rumour: ${esc(r[3])}</small>`:''}</li>`}).join('')}</ul></div>`)}
// ── Dragonfall Island (tools/data/dragonfall.js): the island of the four true-blooded dragon clans, where dragonborn begin ──
const DFD=()=>typeof DRAGONFALL!=='undefined'?DRAGONFALL:null;
function dfMapHTML(){const D=DFD();if(!D)return '';const seat=n=>D.quarters.find(q=>q[5]===n);
  const extra=`<div class="df-lore" data-rgi="Dragonfall Island"><p><b>${esc(D.where)}</b> ${esc(D.origin)}</p><p><b>Where dragonborn come from.</b> ${esc(D.dragonborn)}</p><p><b>${esc(D.heart[0])}.</b> ${esc(D.heart[1])}</p>${typeof dfStoriesHTML==='function'?dfStoriesHTML(D):''}
    ${D.borders?`<h4>Where the bloodlines mix</h4><p>${esc(D.mixText)}</p><div class="df-qs">${D.borders.map(b=>`<div class="panel df-q df-mixq" data-rgi="${esc(b[2].replace(' and ',' · '))}"><div class="df-qh"><span class="b df-el">${esc(b[0])} · ${esc(b[1])}</span><b>${esc(b[2])} dragons</b></div><p>${esc(b[3])}</p></div>`).join('')}${D.heartColours?`<div class="panel df-q df-mixq" data-rgi="${esc(D.heartColours[0].replace(' and ',' · '))}"><div class="df-qh"><span class="b df-el">The Fallen Heart · all four</span><b>${esc(D.heartColours[0])} dragons</b></div><p>${esc(D.heartColours[1])}</p></div>`:''}</div>`:''}</div>
    <div class="df-qs">${D.quarters.map(q=>`<div class="panel df-q" data-rgi="${esc(q[2])}" style="--el:${DF_EL[q[1]]||'var(--acc)'}"><div class="df-qh"><span class="b df-el">${esc(q[0])} · ${esc(q[1])}</span><b>${esc(q[2])}</b></div>
      <p>${esc(q[6])}</p><p><b>${esc(q[3])}</b>, led by ${esc(q[4])}, from ${esc(q[5])}. ${esc(q[7])}</p><p class="note" style="margin:0"><b>A dragonborn of this line:</b> ${esc(q[8])}</p></div>`).join('')}</div>`;
  return mapSecHTML('map-dragonfall',D.map,'The mountain island off the south-east of Pangea, cleaned from the campaign owner\'s drawing: north fire, east earth, south water, west wind','',extra,n=>{const q=seat(n);return q&&DF_EL[q[1]]})}

// a region's name on a map finds its write-up (in the same section, else anywhere on the page: the world map's Jianghu
// regions open the Jianghu map's list) and lights it up
document.addEventListener('click',e=>{const b=e.target.closest('[data-rgfind]');if(!b)return;e.preventDefault();const n=b.dataset.rgfind,sec=b.closest('section')||document;
  const find=root=>root.querySelector(`[data-rgi="${CSS.escape(n)}"]`)||root.querySelector(`[data-rgi="${CSS.escape('The '+n)}"]`);
  const t=find(sec)||find(document);if(!t){toast(n);return}document.querySelectorAll('.rg-on').forEach(x=>x.classList.remove('rg-on'));t.classList.add('rg-on');t.scrollIntoView({block:'center',behavior:'smooth'})});

// ── travel on the world map: distance between two places at Pangea's scale (about 6 miles to a pixel of the owner's sheet,
// 1,895 by 1,418), days by foot, horse, wagon and ship, and a roll of the journey's encounters (one check a day, 18+ on a d20)
const TRV={a:'',b:''};
const trvLand=p=>/^the Jianghu/.test(p[2]||'')?'jianghu':/^Dragonfall Island/.test(p[2]||'')?'dragonfall':'pangea';
const TRV_LAND={pangea:'Pangea',jianghu:'the Jianghu',dragonfall:'Dragonfall Island'};
function trvPlaces(){const M=REALM_MAPS&&REALM_MAPS.Human;return M?M.places:[]}
function trvCalc(){const P=trvPlaces(),a=P.find(p=>p[1]===TRV.a),b=P.find(p=>p[1]===TRV.b);if(!a||!b||a===b)return null;
  const px=Math.hypot((a[3]-b[3])*18.95,(a[4]-b[4])*14.18),miles=Math.round(px*6),la=trvLand(a),lb=trvLand(b),sea=la!==lb;
  const road=Math.round(miles*1.25),d=(m,v)=>Math.max(1,Math.ceil(m/v));
  return {a,b,miles,road,sea,la,lb,foot:{slow:d(road,18),normal:d(road,24),fast:d(road,30)},horse:d(road,40),wagon:d(road,20),ship:d(Math.round(miles*1.1),72)}}
function trvHTML(){const P=trvPlaces();if(!P.length)return '';const opt=sel=>`<option value="">Choose a place</option>${['pangea','jianghu','dragonfall'].map(l=>{const L=P.filter(p=>trvLand(p)===l);return L.length?`<optgroup label="${esc(TRV_LAND[l])}">${L.map(p=>`<option${p[1]===sel?' selected':''}>${esc(p[1])}</option>`).join('')}</optgroup>`:''}).join('')}`;
  const R=trvCalc();
  return `<div class="panel trv" id="trv"><b>Travel</b> <small class="note" style="margin:0">how far, and how long, from one place to another</small>
    <div class="trv-f"><label>From<select class="sel" id="trv-a" onchange="TRV.a=this.value;trvDraw()">${opt(TRV.a)}</select></label><label>To<select class="sel" id="trv-b" onchange="TRV.b=this.value;trvDraw()">${opt(TRV.b)}</select></label></div>
    ${R?`<div class="trv-r"><div><b>${fmt(R.miles)} miles</b> as the crow flies${R.sea?`, across the sea from ${esc(TRV_LAND[R.la])} to ${esc(TRV_LAND[R.lb])}`:`, about ${fmt(R.road)} by road`}.</div>
      ${R.sea?`<div>By sailing ship: <b>${R.ship} day${R.ship>1?'s':''}</b> (72 miles a day), plus the roads to the ports.</div>`:`<div>On foot: <b>${R.foot.normal} days</b> at a normal pace (${R.foot.slow} slow, stealthy; ${R.foot.fast} fast, −5 passive Perception) · on horseback: <b>${R.horse}</b> · by wagon: <b>${R.wagon}</b>${R.ship<R.foot.normal?` · by ship along the coast: <b>${R.ship}</b>`:''}</div>`}
      <div class="note" style="margin:0">It is <b>${esc(calSeason()[0].toLowerCase())}</b> on the calendar (${esc(calSeason()[3])}): the season changes the days and the weather.</div>${lawWarnHTML(R.b)}${(()=>{const B=bountyFor(R.b);return B?`<div class="note law-w" style="margin:4px 0"><span class="law-bad"><b>Wanted:</b> ${esc(B.on)} has ${B.gp} gp on the party's heads. Notices are up in its towns, and hunters may be waiting on the road.</span></div>`:''})()}${tradeHTML(R)}
      <div><button class="btn" type="button" onclick="trvRoll()">🎲 Roll the journey</button></div><div id="trv-log" class="trv-log" aria-live="polite"></div></div>`:''}</div>`}
function trvDraw(){const el=$('trv');if(el)el.outerHTML=trvHTML()}
// ── seasons and weather on the road. The calendar's year is 360 days: spring from day 1, summer 91, autumn 181,
// winter 271. The season slows land travel (mud, snow) and the sea (winter storms), and each day of a journey has a
// 1 in 6 chance of weather worth telling, some of which cost time.
const SEASONS=[['Spring',1.1,1,'thaw and mud'],['Summer',1,1,'long dry days'],['Autumn',1.05,1.1,'rain and early dark'],['Winter',1.5,1.25,'snow, ice and storms']];
const calSeason=(d=(typeof calDay==='function'?calDay():1))=>SEASONS[Math.floor(((Math.max(1,d)-1)%360)/90)];
const TRV_WX={Spring:[['A downpour turns the road to soup',.5],['Fog until noon; the party keeps to the road',0],['A river in flood: the ford is gone, and the way round costs a day',1],['A clear, warm day; spirits are high',0]],
  Summer:[['A heatwave: each traveller makes a DC 10 Constitution save or gains a level of exhaustion without extra water',0],['A thunderstorm in the afternoon; the party shelters',.5],['Dust on the wind and dry wells',0],['A cool, starry night',0]],
  Autumn:[['Cold rain all day',.5],['A gale strips the trees and blocks the road with a fallen trunk',.5],['Harvest on every farm: food is cheap and the inns are full',0],['Mist in the valleys at dawn',0]],
  Winter:[['A blizzard: the party digs in and loses a day',1],['Ice on the road; mounts go slowly',.5],['Bitter cold: DC 10 Constitution saves without cold-weather gear',0],['Bright, still frost; the snow carries sound for miles',0]]};
const TRV_WXL={jianghu:{Spring:'Plum blossom along the Central Plains; the sects hold their spring gatherings',Summer:'The monsoon rains over the southern rivers',Autumn:'The great river runs low; ferries are cheap',Winter:'Snow closes the high passes to all but masters of lightness skill'},
  dragonfall:{Spring:'Steam from the Fallen Heart hangs over the island like a cloud',Summer:'The fire quarter\'s vents smoke; the air tastes of sulphur',Autumn:'Dragons fly high on the autumn winds; their shadows cross the road',Winter:'The water quarter\'s coast freezes, and the clans trade across the ice'},
  sea:{Spring:'Good winds; the ship makes half a day',Summer:'Becalmed for a day',Autumn:'Heavy seas; everyone aboard is sick',Winter:'A storm at sea: the ship runs before it and loses a day'}};
// the calendar: today's weather where the party is (the same every time for the same day and land), and each land's festivals
const FESTS={pangea:[['Spring',30,'The Blossom Fair','Blossom Shire\'s spring market; every guild hires'],['Summer',45,'Midsummer Lights','lanterns on every river, and the long night of songs'],['Autumn',20,'The Iron Harvest','Ironblood opens its forges to all comers for three days'],['Winter',60,'The Long Night','fires in every square on the longest night of the year']],
  jianghu:[['Spring',10,'The Plum Gathering','the orthodox sects meet on Plum Peak; disputes are settled by duel'],['Summer',70,'The Dragon Boat Race','on the great river at Lotus Crossing; the sects race for face'],['Autumn',50,'The Moon Festival','families reunite; no sect may draw a blade for three days'],['Winter',85,'The Closing of the Gates','the sects close their gates to outsiders until spring']],
  dragonfall:[['Spring',40,'The Breathing of the Heart','the Fallen Heart steams; the clans gather to judge'],['Summer',15,'The Ember Flight','Clan Ashkarr\'s young dragons first fly over the Burning North'],['Autumn',75,'The Tide of Scales','shed scales wash up in the Drowned South, and mortals gather them'],['Winter',30,'The Ice Market','the frozen coast of the south becomes a market between clans and mortals']]};
function calLand(){const P=mapNewest('mapAt'),pl=P&&P.at&&trvPlaces().find(p=>p[1]===P.at);return pl?trvLand(pl):'pangea'}
function calWx(d){const se=calSeason(d),land=calLand(),r=((d*2654435761)>>>0)%1000/1000,L=TRV_WX[se[0]],w=L[Math.floor(r*L.length)][0],x=TRV_WXL[land]&&r>.75?TRV_WXL[land][se[0]]:'';return {land,season:se[0],text:x||w}}
function calFests(d){const out=[];for(let k=0;k<2;k++){const yr=Math.floor((d-1)/360)+k;Object.entries(FESTS).forEach(([land,L])=>L.forEach(([se,day,n,why])=>{const at=yr*360+SEASONS.findIndex(x=>x[0]===se)*90+day;if(at>=d&&at<=d+45)out.push({day:at,t:`${n} (${TRV_LAND[land]}): ${why}`,quest:1})}))}return out}
function calWxHTML(d){const W=calWx(d);return `<div class="note cal-wx" style="margin:8px 0 0"><b>Weather today</b> in ${esc(TRV_LAND[W.land])}: ${esc(W.text)}.</div>`}
function trvRoll(){const R=trvCalc(),el=$('trv-log');if(!R||!el)return;const S=calSeason(),days=Math.max(1,Math.round((R.sea?R.ship*S[2]:R.foot.normal*S[1]))),pool=l=>MONSTERS.filter(m=>l==='jianghu'?m.jh&&!m.master:l==='dragonfall'?m.df&&+m.lvl<60:m.realm==='Human'&&!m.jh&&!m.df&&!m.myth);
  const rnd=Math.random,hits=[];for(let d=1;d<=Math.min(days,60);d++){if(1+Math.floor(rnd()*20)>=18){const land=d<=days/2?R.la:R.lb,atSea=R.sea&&d>days/3&&d<days*2/3;
    if(land==='jianghu'&&!atSea&&rnd()<.5){const ev=jhTravelEvent(rnd);if(ev){hits.push([d,null,ev]);continue}}
    const L=pool(land);const m=L[Math.floor(rnd()*L.length)];if(m)hits.push([d,m,'',atSea])}}
  const BH=bountyFor(R.b);if(BH&&rnd()<.6){const d=Math.max(1,days-1-Math.floor(rnd()*Math.min(3,days)));hits.push([d,null,`Bounty hunters sent by <b>${esc(BH.on)}</b> catch up with the party: ${1+Math.floor(rnd()*4)} of them, after the ${BH.gp} gp on its heads${BH.why?` (${esc(BH.why)})`:''}. They would rather take the party alive.`]);hits.sort((x,y)=>x[0]-y[0])}
  const wx=[];let lost=0;for(let d=1;d<=Math.min(days,60);d++)if(rnd()<1/6){const land=d<=days/2?R.la:R.lb,atSea=R.sea&&d>days/3&&d<days*2/3,W=TRV_WXL[atSea?'sea':land];
    if(W&&rnd()<.35){const t=W[S[0]];const cost=atSea?(S[0]==='Winter'?1:S[0]==='Summer'?1:S[0]==='Spring'?-.5:0):0;lost+=cost;wx.push([d,t,cost])}else{const w=TRV_WX[S[0]][Math.floor(rnd()*4)];lost+=w[1];wx.push([d,w[0],w[1]])}}
  const all=Math.max(1,Math.round(days+lost)),TD=tradeRun(R,hits,all);
  TRV.last={trade:TD&&`Trade: ${TD.q} loads of ${TD.G[0]} bought at ${TD.b} gp, ${TD.kept} reached ${R.b[1]} and sold at ${TD.s} gp; tolls ${TD.toll} gp, port fees ${TD.port} gp; ${TD.net>=0?'profit':'loss'} ${Math.abs(TD.net)} gp.`,net:TD?TD.net:0,a:R.a[1],b:R.b[1],days:all,season:S[0],wx:wx.map(([d,t])=>`Day ${d}: ${t}`),hits:hits.map(([d,m,ev,sea])=>`Day ${d}: ${m?m.n+(sea?' (at sea)':''):ev.replace(/<[^>]+>/g,'')}`)};
  const lostTxt=lost>0?` The weather cost ${lost} day${lost>1?'s':''}.`:lost<0?' Good winds saved half a day.':'';
  el.innerHTML=`<div class="note trv-wx" style="margin:4px 0"><b>${esc(S[0])}</b> (${esc(S[3])})${S[1]>1&&!R.sea?`: land travel takes ${Math.round((S[1]-1)*100)}% longer`:S[2]>1&&R.sea?`: sailing takes ${Math.round((S[2]-1)*100)}% longer`:''}.${lostTxt} ${all} day${all>1?'s':''} in all.</div>`
    +(hits.length?`<div class="note" style="margin:4px 0">${hits.length} encounter${hits.length>1?'s':''}.</div><ul>${hits.map(([d,m,ev,sea])=>`<li>Day ${d}: ${m?refChip(m,esc(m.n))+(sea?' (at sea)':''):ev}</li>`).join('')}</ul>`:`<div class="note" style="margin:4px 0">Not one encounter.</div>`)
    +(wx.length?`<div class="sh-lab" style="text-align:left">Weather</div><ul class="trv-wxl">${wx.map(([d,t,c])=>`<li>Day ${d}: ${esc(t)}${c>0?` <small>(+${c} day)</small>`:''}</li>`).join('')}</ul>`:'')
    +(TD?`<div class="note trade-r" style="margin:4px 0"><b>The cargo:</b> ${TD.q} loads of ${esc(TD.G[0])} cost ${TD.cost} gp. ${TD.fights?`${TD.fights} fight${TD.fights>1?'s':''} on the road lost ${TD.q-TD.kept} load${TD.q-TD.kept===1?'':'s'}. `:''}${TD.kept} sold at ${TD.s} gp for ${TD.take} gp${TD.toll?`, less ${TD.toll} gp in the Compact's tolls`:''}${TD.port?` and ${TD.port} gp in port fees`:''}: <b class="${TD.net>=0?'good':'bad'}">${TD.net>=0?'a profit of':'a loss of'} ${Math.abs(TD.net)} gp</b>.${TD.net>0&&role()!=='player'?` <button class="btn" type="button" onclick="tradeLoot()">Profit to the loot pool</button>`:''}</div>`:'')
    +`<div class="trv-sv"><button class="btn" type="button" onclick="trvSave()">Save the journey</button><small class="note" style="margin:0">${role()!=='player'?'to the journal, and drawn on the map for the party':'to the journal'}</small></div>`}

// ── the sheet: a dragonborn's Dragonfall bloodline (c.dfLine). Pure lines come from the four clans; the colours from the
// borderlands where two bloods mixed (gold and green from the Fallen Heart). Breath and resistance as the colours give them.
const DF_LINES=[
  ['ashkarr','Clan Ashkarr (pure fire)','fire','15-foot cone'],['gravhorn','Clan Gravhorn (pure earth)','piercing','5 by 30-foot line'],
  ['thalassyr','Clan Thalassyr (pure water)','cold','15-foot cone'],['aerivane','Clan Aerivane (pure wind)','thunder','5 by 30-foot line'],
  ['red','Red (fire and earth)','fire','15-foot cone'],['brass','Brass (fire and earth)','fire','5 by 30-foot line'],
  ['black','Black (earth and water)','acid','5 by 30-foot line'],['copper','Copper (earth and water)','acid','5 by 30-foot line'],
  ['white','White (water and wind)','cold','15-foot cone'],['silver','Silver (water and wind)','cold','15-foot cone'],
  ['blue','Blue (wind and fire)','lightning','5 by 30-foot line'],['bronze','Bronze (wind and fire)','lightning','5 by 30-foot line'],
  ['gold','Gold (all four, the Fallen Heart)','fire','15-foot cone'],['green','Green (wind and earth, the Fallen Heart)','poison','15-foot cone']];
const dfIsDragonborn=c=>/dragonborn/i.test(String(c.race||'')+' '+String(c.race2||''));
const dfBreathDice=L=>(L>=16?5:L>=11?4:L>=6?3:2)+'d6';
function dfBoxHTML(c){const D=DFD();if(!D||!dfIsDragonborn(c)||SHEET_BLANK)return '';const k=c.dfLine||'',L=DF_LINES.find(x=>x[0]===k),lv=+c.level||1,dc=8+profBonus(lv)+abMod(c,'con');
  const q=L&&D.quarters.find(x=>lc(x[3]).includes(L[0])),b=L&&!q&&(D.borders||[]).find(x=>lc(x[2]).includes(L[0]))||(L&&['gold','green'].includes(L[0])?['The Fallen Heart','all four',D.heartColours[0],D.heartColours[1]]:null);
  return `<div class="sh-box df-box"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>Dragonfall bloodline</b><small class="note" style="margin:0">every dragonborn line began with a drop of a true-blooded dragon's blood on Dragonfall Island</small></div>
    <label class="df-pick sh-noprint">Line<select class="sel" onchange="dfSet('${c.id}',this.value)"><option value="">Choose the line</option>${DF_LINES.map(x=>`<option value="${x[0]}"${x[0]===k?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label>
    ${L?`<div class="df-line"><div><b>Breath weapon:</b> ${esc(L[3])}, ${esc(L[2])} damage, <b>${dfBreathDice(lv)}</b>; DC ${dc} ${L[3].includes('cone')?'Constitution':'Dexterity'} save for half. <button class="btn" type="button" onclick="rollShow('${dfBreathDice(lv)}','Breath weapon (${esc(L[2])})')">Roll it</button></div>
      <div><b>Resistance:</b> ${esc(L[2])} damage.</div>${q?`<div class="note" style="margin:0"><b>${esc(q[3])}:</b> ${esc(q[8])}</div>`:b?`<div class="note" style="margin:0">${esc(b[3]||'')}</div>`:''}</div>`:'<div class="note" style="margin:6px 0 0">Choose the clan or the colour the line came from: it sets the breath and the resistance.</div>'}</div>`}
// a drop of a clan's blood, given by a true-blooded dragon to someone who is not dragonborn (a reward the DM grants):
// a small gift now, and every child after it is a dragonborn of that line
const DF_DROP_GIFT={fire:'Your blood runs hot: resistance to fire damage, and you can\'t be harmed by ordinary cold weather.',piercing:'Your skin hardens in patches like hide: resistance to piercing damage from nonmagical attacks.',cold:'You can hold your breath for an hour and see through murky water: resistance to cold damage.',thunder:'The wind answers you: resistance to thunder damage, and you take no damage from falls of 30 feet or less.'};
function dfDropHTML(c){const D=DFD();if(!D||dfIsDragonborn(c)||SHEET_BLANK)return '';const k=c.dfDrop||'',L=DF_LINES.slice(0,4).find(x=>x[0]===k),dm=role()!=='player'&&dmUnlocked();
  if(!L&&!dm)return '';const q=L&&D.quarters.find(x=>lc(x[3]).includes(L[0]));
  return `<div class="sh-box df-box df-drop"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>A dragon\'s drop</b><small class="note" style="margin:0">${L?'given a drop of a true-blooded dragon\'s blood: the first of a new dragonborn line':'a reward the DM can give: a clan elder\'s drop of blood, the start of a dragonborn line'}</small></div>
    ${dm?`<label class="df-pick sh-noprint">Clan<select class="sel" onchange="dfDropSet('${c.id}',this.value)"><option value="">None</option>${DF_LINES.slice(0,4).map(x=>`<option value="${x[0]}"${x[0]===k?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label>`:''}
    ${L?`<div class="df-line"><div><b>The gift:</b> ${esc(DF_DROP_GIFT[L[2]]||'')}</div><div class="note" style="margin:0">Every child born to ${esc(c.name||'them')} after the drop is a dragonborn of ${esc(q?q[3]:L[1])}${q?`, and the clan at ${esc(q[5])} will know them by smell`:''}.</div></div>`:''}</div>`}
function dfDropSet(id,v){const c=PARTY.find(x=>x.id===id);if(!c)return;c.dfDrop=v||undefined;saveParty();if(TAB==='sheet')renderSheet();if(v)toast((c.name||'They')+' has a dragon\'s drop')}
function dfSet(id,v){const c=PARTY.find(x=>x.id===id);if(!c)return;c.dfLine=v||undefined;saveParty();if(TAB==='sheet')renderSheet()}

// ── after a fight: the cores of the fallen, to harvest (store 'corequeue'). The harvester rolls d20 + their bonus (Wisdom,
// with Survival or Medicine) against DC 8 + 2 × rank: fail by 5 and it cracks; meet it for Clouded, beat it by 5 for Clear,
// by 10 for Flawless. A Third-rate beast has a pearl only on a 4 on a d4. A harvested core goes to the loot pool.
function jhQueueCores(mons){const Q=store.get('corequeue',[]);mons.forEach(m=>{const C=monCore(m);if(C&&!C.none)Q.push({id:uid(),n:m.n,rank:C.r[0],core:C.r[4],tainted:!!C.tainted,at:Date.now()})});store.set('corequeue',Q.slice(-40))}
function jhHarvestHTML(){const Q=store.get('corequeue',[]);if(!Q.length)return '';const P=PARTY.filter(c=>c&&c.name);
  return `<details class="fold jh-hv" open style="margin-top:12px"><summary><b>Cores to harvest</b> <small style="color:var(--muted)">${Q.length} from the fallen · within an hour, 10 minutes each</small></summary>
    <div class="jh-hvw"><label>Harvester<select class="sel" id="hv-who" onchange="const c=PARTY.find(x=>x.id===this.value);if(c)$('hv-bon').value=abMod(c,'wis')">${P.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="">Someone else</option></select></label>
      <label>Bonus<input class="sel" id="hv-bon" type="number" value="${P[0]?abMod(P[0],'wis'):0}" title="Wisdom, with proficiency in Survival or Medicine if they have it"></label></div>
    <ul class="jh-hvl">${Q.map(q=>{const r=jhRankN(q.rank);return `<li><span><b>${esc(q.n)}</b> · ${q.tainted?'tainted ':''}${esc(q.core)} <small class="note" style="margin:0">DC ${8+2*q.rank}${q.rank===1?', a pearl one time in four':''}</small></span><span><button class="btn primary" type="button" onclick="jhHarvest('${q.id}')">Harvest</button><button class="btn" type="button" onclick="jhHarvestDrop('${q.id}')" aria-label="Leave the core of ${esc(q.n)}">Leave it</button></span></li>`}).join('')}</ul></details>`}
function jhHarvestDraw(){const el=document.querySelector('.jh-hv');const h=jhHarvestHTML();if(el)el.outerHTML=h||'';else if(TAB==='combat')renderCombat()}
function jhHarvestDrop(id){store.set('corequeue',store.get('corequeue',[]).filter(q=>q.id!==id));jhHarvestDraw()}
function jhHarvest(id){const Q=store.get('corequeue',[]),q=Q.find(x=>x.id===id);if(!q)return;const bon=+(($('hv-bon')||{}).value)||0,dc=8+2*q.rank;
  const drop=()=>store.set('corequeue',Q.filter(x=>x!==q));
  if(q.rank===1){const d=1+Math.floor(Math.random()*4);if(d<4){drop();toast(`No pearl in this one (a ${d} on the d4).`);jhHarvestDraw();return}}
  const R=rollMulti('1d20'+(bon>=0?'+':'')+bon);if(!R)return;jhLog('Harvest the core of '+q.n+' · DC '+dc,R);
  const by=R.t-dc,qual=by<=-5?null:by<0?'':by>=10?'Flawless':by>=5?'Clear':'Clouded';drop();
  if(qual===null){toast(`${R.t} against DC ${dc}: the ${q.core} cracks and is lost.`);jhHarvestDraw();return}
  if(qual===''){toast(`${R.t} against DC ${dc}: not yet free. Try again (it dissolves an hour after the kill).`);store.set('corequeue',Q);jhHarvestDraw();return}
  const name=`Mana core: ${q.tainted?'tainted ':''}${q.core} (${qual})`,P=lootPool(),x=P.items.find(y=>y.n===name);if(x)x.q++;else P.items.push({n:name,q:1});if(!P.from)P.from='the fallen';store.set('lootpool',P);
  toast(`${R.t} against DC ${dc}: a ${qual.toLowerCase()} ${q.core} from the ${q.n}, worth ${gp(jhPrice(jhRankN(q.rank),qual.toLowerCase(),q.tainted))}. It is in the loot pool.`);jhHarvestDraw()}

// ── cores at market and at the Forge. A core item is named "Mana core: [tainted ]<core> (<Clouded|Clear|Flawless>)".
const JH_CORE_RE=/^Mana core: (tainted )?(.+?) \((Clouded|Clear|Flawless)\)$/;
function jhCoreParse(n){const m=JH_CORE_RE.exec(String(n||''));if(!m)return null;const J=JHD();const r=J&&J.ranks.find(x=>x[4]===m[2]);return r?{r,tainted:!!m[1],q:m[3]}:null}
function jhCoreValue(n){const p=jhCoreParse(n);return p?jhPrice(p.r,p.q.toLowerCase(),p.tainted):0}
// the crystal market: clear cores for sale at the shop's markup; the rarest only in the biggest towns (rank up to settlement size + 1)
function jhMarketHTML(c,rn,C,size){const J=JHD();if(!J)return '';const top=Math.min(5,(size||2)+1),rows=J.ranks.slice(0,top);
  return `<section class="panel jh-mkt"><h4 style="margin:0;font-family:var(--serif);font-size:1.15rem">Crystal market</h4><div class="note" style="margin:2px 0 8px">Clear mana cores, at 50% over their worth. A bigger settlement has rarer ones. Sell cores from a pack to the shopkeeper like any other item.</div>
    <div class="tablewrap"><table class="t"><thead><tr><th>Core</th><th>Rank</th><th class="num">Price</th><th></th></tr></thead><tbody>${rows.map(r=>{const each=shopCoins(jhPrice(r,'clear')*1.5,rn);return `<tr><td><span class="jh-gemsm" style="--rk:${r[5]}" aria-hidden="true"></span> ${esc(r[4])}</td><td>${esc(r[1])}</td><td class="num">${esc(fmtCoin(each*C.gp,rn))}</td><td><button class="btn" type="button" onclick="jhCoreBuy(${r[0]})"${shopHave(c,rn)+1e-9>=each?'':' disabled'}>Buy</button></td></tr>`}).join('')}</tbody></table></div></section>`}
function jhCoreBuy(k){const S=shopState(),c=PARTY.find(x=>x.id===S.who),r=jhRankN(k);if(!c||!r)return;const rn=S.realm,each=shopCoins(jhPrice(r,'clear')*1.5,rn);
  if(shopHave(c,rn)+1e-9<each){toast(`${c.name||'They'} can't afford a ${r[4]}`);return}
  const snap=JSON.stringify(c),n=`Mana core: ${r[4]} (Clear)`;if(!invAdd(c,n,1,true,false)){toast(`${c.name||'Their'} pack is full`);return}
  shopPay(c,rn,each);saveParty();renderShop();undoToast(`${c.name||'They'} bought a ${r[4]} for ${fmtCoin(each*shopCoin(rn).gp,rn)}`,()=>shopRestore(c,snap))}
// the Forge: a clouded, clear or flawless core set into the piece. Weapon: +1 damage of its element per rank (clouded half,
// flawless +1 more). Armour or shield: +1 AC for every two ranks (flawless +1). Tainted cores add a curse: the DM's to name.
function jhForgeCoreBonus(p,kind){if(!p)return '';const k=p.r[0],q=p.q;
  if(kind==='armour'){const ac=Math.max(q==='Clouded'?0:1,Math.floor(k/2))+(q==='Flawless'?1:0);return `+${ac} AC`}
  const d=q==='Clouded'?Math.max(1,Math.floor(k/2)):k+(q==='Flawless'?1:0);return `+${d} damage`}
function jhForgeCoreHTML(){const own=[];PARTY.forEach(c=>(c.inv||[]).forEach(([n,q])=>{const p=+q>0&&jhCoreParse(n);if(p)own.push({c,n,p})}));
  const st=store.get('forgecore',{n:'',kind:'weapon'}),pick=own.find(o=>o.n===st.n)||own[0],kind=st.kind==='armour'?'armour':'weapon';
  return `<details class="fold jh-fc" style="margin-bottom:14px"><summary><b>Set a mana core</b> <small style="color:var(--muted)">${own.length?own.length+' core'+(own.length===1?'':'s')+' in the party\'s packs':'no cores in the party\'s packs yet'}</small></summary>
    <div class="note" style="margin:6px 0">A core set into a weapon adds damage of its beast's element: +1 per rank (a clouded core half that, a flawless one +1 more). In armour or a shield it adds +1 AC for every two ranks (flawless +1). A tainted core works the same, and carries a curse the DM names. The core is used up.</div>
    ${own.length?`<div class="jh-fcw"><label>Core<select class="sel" id="fc-n" onchange="store.set('forgecore',{n:this.value,kind:$('fc-k').value});$('fc-out').textContent=jhForgeCoreOut()">${own.map(o=>`<option value="${esc(o.n)}"${pick&&o.n===pick.n?' selected':''}>${esc(o.n.replace(/^Mana core: /,''))} · ${esc(o.c.name||'')}</option>`).join('')}</select></label>
      <label>Into<select class="sel" id="fc-k" onchange="store.set('forgecore',{n:$('fc-n').value,kind:this.value});$('fc-out').textContent=jhForgeCoreOut()"><option value="weapon"${kind==='weapon'?' selected':''}>a weapon</option><option value="armour"${kind==='armour'?' selected':''}>armour or a shield</option></select></label>
      <b id="fc-out" aria-live="polite">${esc(jhForgeCoreBonus(pick&&pick.p,kind))}</b>
      <button class="btn primary" type="button" onclick="jhForgeCoreSet()">Set it</button></div>`:`<div class="note">Harvest cores after a fight (Combat) or buy them in the Shop's crystal market.</div>`}</details>`}
function jhForgeCoreOut(){const n=($('fc-n')||{}).value,k=($('fc-k')||{}).value;return jhForgeCoreBonus(jhCoreParse(n),k)}
function jhForgeCoreSet(){const n=($('fc-n')||{}).value,k=($('fc-k')||{}).value,p=jhCoreParse(n);if(!p)return;const c=PARTY.find(x=>(x.inv||[]).some(z=>z[0]===n&&+z[1]>0));if(!c)return;
  const what=prompt(`Which ${k==='armour'?'armour or shield':'weapon'} takes the ${p.r[4]}?`,'');if(what===null)return;const item=what.trim()||(k==='armour'?'armour':'weapon');
  const snap=JSON.stringify(c),row=c.inv.find(z=>z[0]===n);row[1]=(+row[1]||0)-1;c.inv=c.inv.filter(z=>(+z[1]||0)>0);
  const note=`${item}: set with a ${p.q.toLowerCase()} ${p.tainted?'tainted ':''}${p.r[4]} (${jhForgeCoreBonus(p,k)}${p.tainted?', and a curse':''})`;c.notes=(c.notes?c.notes+'\n':'')+note;saveParty();if(TAB==='forge')renderForge();
  undoToast(`${c.name||'They'}: ${note}. It is written in their notes.`,()=>{const o=JSON.parse(snap);Object.keys(c).forEach(k=>{if(!(k in o))delete c[k]});Object.assign(c,o);saveParty();if(TAB==='forge')renderForge()})}

// ── map names never sit on a marker or on each other: once the picture has its size (and on every resize), each name is
// nudged to the nearest clear spot inside the picture. The names are placed in order, so the first ones keep their place.
function mapDeclutter(box){if(!box||!box.getBoundingClientRect)return;const B=box.getBoundingClientRect();if(!B.width||!B.height)return;
  const L=[...box.querySelectorAll('.jh-rl')];L.forEach(e=>e.style.translate='');
  const rel=r=>({l:r.left-B.left,t:r.top-B.top,r:r.right-B.left,b:r.bottom-B.top});
  const pins=[...box.querySelectorAll('.rmap-pin')].map(p=>{const r=rel(p.getBoundingClientRect());return {l:r.l-2,t:r.t-2,r:r.r+2,b:r.b+2}}),placed=[];
  const hit=(a,b)=>{const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);return x>0&&y>0?x*y:0};
  L.forEach(e=>{const r=rel(e.getBoundingClientRect()),w=r.r-r.l,h=r.b-r.t;
    const inX=r.l<0?-r.l:r.r>B.width?B.width-r.r:0,inY=r.t<0?-r.t:r.b>B.height?B.height-r.b:0;let best=null;
    for(const dy of [0,-.7,.7,-1.4,1.4,-2.1,2.1,-2.8,2.8,-3.5,3.5])for(const dx of [0,-.35,.35,-.7,.7,-1.05,1.05]){
      const ox=inX+dx*w,oy=inY+dy*h,c={l:r.l+ox,t:r.t+oy,r:r.r+ox,b:r.b+oy};if(c.l<0||c.t<0||c.r>B.width||c.b>B.height)continue;
      const cost=pins.reduce((a,p)=>a+hit(c,p),0)+placed.reduce((a,p)=>a+hit(c,p)*3,0),d=Math.hypot(ox,oy),sc=cost*100+d;
      if(!best||sc<best.sc)best={sc,ox,oy,c};if(!cost&&!dx&&!dy)break}
    if(!best)best={ox:inX,oy:inY,c:{l:r.l+inX,t:r.t+inY,r:r.r+inX,b:r.b+inY}};
    if(best.ox||best.oy)e.style.translate=`${Math.round(best.ox)}px ${Math.round(best.oy)}px`;placed.push(best.c)})}
let mapDeclT=0;window.addEventListener('resize',()=>{clearTimeout(mapDeclT);mapDeclT=setTimeout(()=>document.querySelectorAll('.mapx').forEach(mapDeclutter),150)});

// ── the road in the Jianghu: besides beasts, the people of the rivers and lakes (its factions and named masters)
// ── the party's standing with the Jianghu's factions and Dragonfall's clans, from −3 (blood enemies) to +3 (sworn
// friends). Shared on the characters (c.jhStand = {t, s:{name:n}}). The DM moves it here, from a quest's reward
// ("Standing +1: House Baek" among the reward items) and from events on the road; patrols on the road react to it.
const STAND_W=['Blood enemies','Hostile','Wary','Unknown','Friendly','Honoured','Sworn friends'];
const standAll=()=>{const J=JHD(),D=DFD();return [...(J&&J.factions||[]).map(f=>['jianghu',f[0]]),...(D&&D.quarters||[]).map(q=>['dragonfall',q[3]])]};
const standGet=n=>{const S=mapNewest('jhStand');return Math.max(-3,Math.min(3,+(S&&S.s&&S.s[n])||0))};
function standAdd(n,d,why){const S=mapNewest('jhStand'),o=Object.assign({},S&&S.s||{}),A=standAll().concat(Object.keys(o).filter(k=>!standAll().some(a=>a[1]===k)).map(k=>['sect',k])),hit=A.find(a=>lc(a[1])===lc(n))||A.find(a=>lc(a[1]).includes(lc(n)));if(!hit){toast('No faction or clan called '+n);return false}
  o[hit[1]]=Math.max(-3,Math.min(3,(+o[hit[1]]||0)+d));mapToAll('jhStand',{t:Date.now(),s:o});const m=`Standing with ${hit[1]}: ${STAND_W[o[hit[1]]+3].toLowerCase()} (${o[hit[1]]>0?'+':''}${o[hit[1]]})${why?' · '+why:''}`;
  const L=store.get('questlog',[]);L.unshift({at:Date.now(),t:m});store.set('questlog',L.slice(0,100));toast(m);standDraw();
  if(d<0&&o[hit[1]]===-3&&mapDM()&&!bountyAll().some(b=>b.on===hit[1]))bountyAdd(hit[1],250,'blood enemies of '+hit[1]);return true}
function standHTML(){const A=standAll();if(!A.length)return '';const dm=role()!=='player'&&dmUnlocked(),row=([,n])=>{const v=standGet(n);return `<li class="stand-r"><span>${esc(n)}</span><span class="b${v>0?' green':v<0?' red':''}">${esc(STAND_W[v+3])}${v?` (${v>0?'+':''}${v})`:''}</span>${dm?`<span class="stand-b"><button class="btn" type="button" aria-label="Lower standing with ${esc(n)}" onclick="standAdd(${esc(JSON.stringify(n))},-1)">−</button><button class="btn" type="button" aria-label="Raise standing with ${esc(n)}" onclick="standAdd(${esc(JSON.stringify(n))},1)">+</button></span>`:''}</li>`};
  return `<details class="fold stand" id="stand"><summary><b>The party's standing</b> <small style="color:var(--muted)">with the Jianghu's factions and Dragonfall's clans${dm?'; a quest reward of “Standing +1: House Baek” moves it too':''}</small></summary>
    <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:8px"><div class="panel"><b>The Jianghu</b><ul class="stand-l">${A.filter(a=>a[0]==='jianghu').map(row).join('')}</ul></div><div class="panel"><b>Dragonfall's clans</b><ul class="stand-l">${A.filter(a=>a[0]==='dragonfall').map(row).join('')}</ul></div>${(()=>{const S=mapNewest('jhStand'),k=Object.keys(S&&S.s||{}).filter(n=>!A.some(a=>a[1]===n));return k.length?`<div class="panel"><b>Sects</b> <small class="note" style="margin:0">from Martial Cultivation</small><ul class="stand-l">${k.map(n=>row(['sect',n])).join('')}</ul></div>`:''})()}</div></details>`}
function standDraw(){const el=$('stand');if(el){const o=el.open;el.outerHTML=standHTML();const n=$('stand');if(n)n.open=o}}
const standReact=n=>{const v=standGet(n);return v>=2?` They know the party's name: they wave it through and share their fire.`:v===1?` They have heard good things of the party and let it pass with a nod.`:v<=-2?` They know the party's faces. Swords come out before any question is asked.`:v===-1?` They have heard of the party, and nothing good: the questions are sharp and the toll is double.`:''};
// ── what the party knows: the season, where it is, the places revealed to it, its standing and its journeys, read-only
function knowHTML(){if(!SITE||!PARTY.length)return '';const P=mapNewest('mapAt'),seen=mapSeenAll(),S=mapNewest('jhStand'),st=Object.entries(S&&S.s||{}).filter(([,v])=>+v),T=mapTrailsAll(),d=typeof calDay==='function'?calDay():1,se=calSeason(d);
  return `<details class="fold know" id="know"${role()==='player'?' open':''}><summary><b>What the party knows</b> <small style="color:var(--muted)">the season, where you are, what you have found, who knows you</small></summary>
    <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:8px">
      <div class="panel"><b>Now</b><p style="margin:4px 0">Day ${d}, ${esc(se[0].toLowerCase())} (${esc(se[3])}).</p>${P?`<p style="margin:0">The party is ${P.at?'at <b>'+esc(P.at)+'</b>':'marked on the map'}.</p>`:''}</div>
      <div class="panel"><b>Places found</b>${seen.length?`<ul class="stand-l">${seen.map(p=>`<li>${esc(p.n)}${p.note?` <small class="note" style="margin:0">${esc(p.note)}</small>`:''}</li>`).join('')}</ul>`:'<p class="note" style="margin:4px 0 0">None yet.</p>'}</div>
      <div class="panel"><b>Who knows you</b>${st.length?`<ul class="stand-l">${st.map(([n,v])=>`<li class="stand-r"><span>${esc(n)}</span><span class="b${v>0?' green':' red'}">${esc(STAND_W[Math.max(-3,Math.min(3,+v))+3])}</span></li>`).join('')}</ul>`:'<p class="note" style="margin:4px 0 0">No one, yet.</p>'}</div>
      <div class="panel"><b>Journeys</b>${T.length?`<ol class="stand-l">${T.map(x=>`<li>${esc(x.label||'')}</li>`).join('')}</ol>`:'<p class="note" style="margin:4px 0 0">None saved yet.</p>'}</div>
    </div></details>`}
// a town's prices follow the party's standing with the faction that holds it (the Shop's DM price change)
const STAND_PRICE={3:-25,2:-10,1:-10,0:0,'-1':10,'-2':25,'-3':100};
function standShopHTML(S){if(typeof standAll!=='function'||!JHD())return '';return `<label class="note" style="margin:0;display:flex;gap:6px;align-items:center" title="Prices follow the party's standing with whoever holds this town">Whose town <select class="sel" onchange="standShop(this.value)"><option value="">No one's</option>${standAll().map(([,n])=>`<option${S.fac===n?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`}
function standShop(n){const S=shopState();S.fac=n||undefined;S.adj=n?STAND_PRICE[standGet(n)]:0;shopSave();renderShop();if(n)toast(`${n}: ${STAND_W[standGet(n)+3].toLowerCase()}, so prices ${S.adj<0?'drop '+(-S.adj)+'%':S.adj>0?(S.adj===100?'double':'rise '+S.adj+'%'):'stay as they are'}`)}
// ── the Laws of Pangea (archive/pangea): each capital's people, the law that holds it, its court, its heaviest penalty,
// and what it forbids (a pattern matched against what the party carries); the Compact binds all six between peoples
const LAWS=[
  ['Highmarch','Dragon-kin','Royalty, handed down through the dragon\'s blood','The Chancery, in the Crown\'s name; a jury of twelve for crimes against the Crown','Whatever the Chancery decides; never punishment of a whole house',[[/dragon'?s? blood|drop of .*blood|blood of a dragon/i,'giving or selling dragon\'s blood to another people (also a crime under the Compact)']],'A noble house is quietly buying up the blood of lesser houses.'],
  ['Blossom Shire','Halflings','Governance, kept by the families and the Moot','The Moot\'s Court: the Thain and two householders the disputants choose','Exile from the Shire for a season',[[/common store|stolen grain/i,'taking from the common store']],'The Shire must feed any traveller who asks, and the party is not the only stranger asking this week.'],
  ['The Empire','Humans','Governance by the Pack','The Hearth Court: the Pack hears both sides and decides','A Pack vote can overturn the Court once; no one is tried twice',[],'The Alpha\'s second term is ending, and two packs are already buying votes.'],
  ['Riverend','Elves','Worship of the progenitors and the river\'s spirit','The Bankmoot: the Listeners, with witnesses from each ward','Exile downstream, working the banks, for repeat offences against the river',[[/poison|river.?damming|dam\b/i,'harming the river or its courses'],[/sacrific/i,'giving anyone to the river as a sacrifice']],'Riverend must stay neutral, and both sides of a feud have just arrived to ask for its help.'],
  ['Ironblood','Dwarves','Governance, sworn as the Oath of the Vein','The Judgment of the Stone, appealed once to the Mine Council','Exile to the Isle Quarry, working until the Council is satisfied',[[/\bore\b|ingot of ironblood|vein/i,'carrying the Vein\'s ore without a share from the Council']],'A shaft has struck a sealed chamber the Oath says must not be opened.'],
  ['The Mound','Beastmen','Inheritance, through the bloodline and the Mound\'s dead','The Elders on the Mound\'s top; the sentence is carried out by the victim\'s kin-house','A blood-debt, recorded by the Keeper, paid by the offender\'s kin',[[/bloodline|blood of the kin/i,'selling or giving away bloodline'],[/grave|bone|corpse|remains/i,'disturbing the dead (the Keeper may veto anything that does)']],'A kin-house has not paid a blood-debt for three generations, and the victim\'s house has run out of patience.']];
const LAW_COMPACT='The Pangea Compact binds all six capitals between peoples: the Continental Assembly settles borders, mines, river tolls and the free passage of caravans, treaties with other realms, and crimes one people commits against another. No capital may punish anyone for their birth or bloodline.';
const lawOf=n=>LAWS.find(l=>l[0]===n);
function lawCap(p){if(!p||trvLand(p)!=='pangea')return null;const caps=trvPlaces().filter(q=>lawOf(q[1]));let best=null,bd=1e9;caps.forEach(q=>{const d=Math.hypot(q[3]-p[3],q[4]-p[4]);if(d<bd){bd=d;best=q}});return best?lawOf(best[1]):null}
const partyItems=()=>PARTY.flatMap(c=>[...(c.inv||[]),...(c.gear||[])].map(x=>Array.isArray(x)?x[0]:x&&typeof x==='object'?x.n||x.name||'':String(x||'')).filter(Boolean).map(n=>[c.name||'Someone',n]));
function lawWarnHTML(p){const L=lawCap(p);if(!L)return '';const bad=[];L[5].forEach(([re,why])=>partyItems().forEach(([who,n])=>{if(re.test(n))bad.push([who,n,why])}));
  return `<div class="note law-w" style="margin:4px 0"><b>${esc(L[0])}'s law</b> (${esc(L[1])}): ${esc(L[2])}. Heaviest penalty: ${esc(L[4].charAt(0).toLowerCase()+L[4].slice(1))}.${bad.length?` <span class="law-bad"><b>Careful:</b> ${bad.map(([w,n,why])=>`${esc(w)} carries ${esc(n)}, and ${esc(L[0])} forbids ${esc(why)}`).join('; ')}.</span>`:''}</div>`}
function lawsHTML(){if(!SITE)return '';return `<details class="fold laws" id="laws"><summary><b>The Laws of Pangea</b> <small style="color:var(--muted)">six capitals, six peoples, one Compact</small></summary>
  <p class="note" style="margin:8px 0">${esc(LAW_COMPACT)}</p><div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">${LAWS.map(l=>`<div class="panel" data-rgi="${esc(l[0])}"><b>${esc(l[0])}</b> <small class="note" style="margin:0">${esc(l[1])}</small>
    <p style="margin:4px 0"><b>Held by:</b> ${esc(l[2])}.</p><p style="margin:4px 0"><b>Justice:</b> ${esc(l[3])}. <b>At worst:</b> ${esc(l[4])}.</p>${l[5].length?`<p style="margin:4px 0"><b>Forbidden:</b> ${l[5].map(x=>esc(x[1])).join('; ')}.</p>`:''}${mapDM()?`<p class="note" style="margin:4px 0 0"><b>Hook:</b> ${esc(l[6])}</p>`:''}</div>`).join('')}</div></details>`}

// ── bounties: a land or a faction wants the party (c.bounty = {t, L:[{id,on,gp,why,day}]}, shared on the characters).
// The DM posts, pays off or pardons them; a faction that falls to blood enemies posts one itself. Hunters come on the road.
const bountyAll=()=>{const B=mapNewest('bounty');return B&&B.L||[]};
function bountySet(L){mapToAll('bounty',{t:Date.now(),L});const el=$('bounty');if(el)el.outerHTML=bountyHTML();const r=$('rumour');if(r)r.outerHTML=rumourHTML()}
function bountyAdd(on,gp,why){if(!on)return;const L=bountyAll().filter(b=>b.on!==on);L.push({id:uid(),on,gp:Math.max(1,Math.round(+gp||100)),why:why||'',day:typeof calDay==='function'?calDay():1});bountySet(L);toast(`${on} posts a bounty of ${gp} gp on the party`)}
function bountyEnd(id,paid){const b=bountyAll().find(x=>x.id===id);if(!b)return;bountySet(bountyAll().filter(x=>x.id!==id));const J=store.get('journal',[]);J.push({t:`Bounty ${paid?'paid':'pardoned'}: ${b.on}`,d:new Date().toISOString().slice(0,10),body:`${b.on}'s bounty of ${b.gp} gp${b.why?' ('+b.why+')':''} is ${paid?'paid off':'pardoned'}.`});store.set('journal',J);toast(`${b.on}: the bounty is ${paid?'paid':'pardoned'}`)}
function bountyHTML(){const L=bountyAll(),dm=mapDM();if(!L.length&&!dm)return '';const who=[...LAWS.map(l=>l[0]),...standAll().map(a=>a[1])];
  return `<div class="panel bounty" id="bounty"><b>Bounties on the party</b>${L.length?`<ul class="stand-l">${L.map(b=>`<li class="stand-r"><span><b>${esc(b.on)}</b>: ${b.gp} gp${b.why?` <small class="note" style="margin:0">${esc(b.why)}</small>`:''} <small class="note" style="margin:0">since day ${b.day}</small></span>${dm?`<span class="stand-b"><button class="btn" type="button" onclick="bountyEnd('${b.id}',1)">Paid</button><button class="btn" type="button" onclick="bountyEnd('${b.id}',0)">Pardoned</button></span>`:''}</li>`).join('')}</ul>`:'<p class="note" style="margin:4px 0">None. The party is wanted nowhere.</p>'}
    ${dm?`<div class="bounty-f"><select class="sel" id="bn-on" aria-label="Who posts it">${who.map(n=>`<option>${esc(n)}</option>`).join('')}</select><input class="sel" id="bn-gp" type="number" min="1" value="200" aria-label="Gold pieces"><input class="sel" id="bn-why" maxlength="120" placeholder="Why (a broken law, a killing…)" aria-label="Why"><button class="btn" type="button" onclick="bountyAdd($('bn-on').value,$('bn-gp').value,$('bn-why').value.trim())">Post a bounty</button></div>`:''}</div>`}
const bountyFor=p=>{if(!p)return null;const L=bountyAll(),land=trvLand(p),cap=lawCap(p);return L.find(b=>cap&&b.on===cap[0])||(land==='jianghu'?L.find(b=>standAll().some(a=>a[0]==='jianghu'&&a[1]===b.on)):land==='dragonfall'?L.find(b=>standAll().some(a=>a[0]==='dragonfall'&&a[1]===b.on)):null)};

// ── trade runs: buy where a good is cheap, sell where it is dear. The season moves prices, a festival in the land
// raises them, the Compact's tolls take their share on Pangea's roads, and every fight on the road costs a tenth.
const GOODS=[['Iron ingots',10,['Ironblood'],['Blossom Shire','The Mound','dragonfall']],['Dwarven tools',25,['Ironblood'],['Riverend','jianghu']],['Grain',2,['Blossom Shire'],['Ironblood','Highmarch','dragonfall']],['River pearls',40,['Riverend'],['The Empire','Highmarch','jianghu']],
  ['Furs and hides',8,['The Mound'],['The Empire','Riverend']],['Wine',6,['The Empire'],['Ironblood','The Mound','jianghu']],['Silk',30,['jianghu'],['pangea','dragonfall']],['Spirit herbs',50,['jianghu'],['pangea','dragonfall']],['Black glass',20,['dragonfall'],['jianghu','pangea']],['Shed dragon scales',120,['dragonfall'],['Highmarch','jianghu','The Empire']]];
const TRD8={g:'',q:10};
function tradePrice(G,p,day){const land=trvLand(p),cap=lawCap(p),keys=[land,p[1],cap&&cap[0]].filter(Boolean),se=calSeason(day)[0];
  let f=G[2].some(k=>keys.includes(k))?.7:G[3].some(k=>keys.includes(k))?1.5:1;if(se==='Winter'&&/Grain|Furs|Wine/.test(G[0]))f*=1.25;if(se==='Autumn'&&/Grain|Wine/.test(G[0]))f*=.8;
  if(calFests(Math.max(1,day-3)).some(e=>e.day>=day-3&&e.day<=day+3&&e.t.includes(TRV_LAND[land])))f*=1.2;return Math.round(G[1]*f*100)/100}
function tradeHTML(R){const day=typeof calDay==='function'?calDay():1;
  return `<details class="fold trade" id="trade"${TRD8.g?' open':''}><summary><b>A trade run</b> <small style="color:var(--muted)">buy in ${esc(R.a[1])}, sell in ${esc(R.b[1])}</small></summary><table class="t trade-t"><thead><tr><th>Good</th><th class="num">Buy</th><th class="num">Sell</th><th class="num">Each</th></tr></thead><tbody>${GOODS.map(G=>{const b=tradePrice(G,R.a,day),s=tradePrice(G,R.b,day+(R.sea?R.ship:R.foot.normal)),d=Math.round((s-b)*100)/100;return `<tr${TRD8.g===G[0]?' class="on"':''}><td><label><input type="radio" name="tr-g" value="${esc(G[0])}"${TRD8.g===G[0]?' checked':''} onchange="TRD8.g=this.value"> ${esc(G[0])}</label></td><td class="num">${b}</td><td class="num">${s}</td><td class="num ${d>0?'good':'bad'}">${d>0?'+':''}${d}</td></tr>`}).join('')}</tbody></table>
    <label class="note" style="margin:6px 0 0;display:flex;gap:6px;align-items:center">Loads to carry <input class="sel" type="number" min="1" max="500" value="${TRD8.q}" style="width:80px" onchange="TRD8.q=Math.max(1,Math.min(500,Math.round(+this.value||1)))"></label><p class="note" style="margin:4px 0 0">Choose a good, then roll the journey: tolls and fights on the road come out of the cargo.</p></details>`}
function tradeRun(R,hits,days){const G=GOODS.find(g=>g[0]===TRD8.g);if(!G)return null;const day=typeof calDay==='function'?calDay():1,b=tradePrice(G,R.a,day),s=tradePrice(G,R.b,day+days),q=TRD8.q,fights=hits.filter(h=>h[1]).length;
  const kept=Math.max(0,Math.round(q*Math.pow(.9,fights))),toll=(R.la==='pangea'||R.lb==='pangea')?Math.round(q*b*.05*100)/100:0,port=R.sea?Math.round(q*b*.03*100)/100:0,cost=Math.round(q*b*100)/100,take=Math.round(kept*s*100)/100,net=Math.round((take-cost-toll-port)*100)/100;
  return {G,q,kept,b,s,toll,port,cost,take,net,fights}}

function tradeLoot(){const L=TRV.last;if(!L||!(L.net>0)||L.looted)return;L.looted=1;const P=lootPool();P.gp=Math.round((P.gp+L.net)*100)/100;if(!P.from)P.from='a trade run, '+L.a+' to '+L.b;store.set('lootpool',P);toast(`${L.net} gp of profit is in the loot pool`)}

// ── the rumour board: three rumours in a town (one true, one half-true, one false), drawn from the DM's hidden places
// nearby, the bounties, the nearest capital's troubles, the festivals and the party's standing. Only the DM sees which is which.
const RUM={at:'',L:[]};
const RUM_FALSE=['A dragon has been seen nesting in the old mill, and it eats only sheep with black faces.','The well water here turns anyone who drinks it at midnight into a toad for a day.','The local lord is really three halflings in a long coat.','There is a road under the river that only opens on the day of a festival.','Every coin minted this year is cursed; spend them fast.','The party has already been paid twice for the job it has not done yet.','The bridge troll retired and now runs the bakery.','A sect master is hiding here, disguised as the stable boy.'];
function rumourRoll(at){const P=trvPlaces(),pl=P.find(p=>p[1]===at);if(!pl)return;const R=Math.random,pk=a=>a[Math.floor(R()*a.length)],d=typeof calDay==='function'?calDay():1;
  const near=store.get('mapsecrets',[]).filter(s=>s.map==='map-human'&&Math.hypot(s.x-pl[3],s.y-pl[4])<18),L=lawCap(pl),B=bountyAll(),fe=calFests(d).filter(e=>e.t.includes(TRV_LAND[trvLand(pl)])),S=mapNewest('jhStand'),st=Object.entries(S&&S.s||{}).filter(([,v])=>+v);
  const truths=[...near.map(s=>`Shepherds won't graze past the hills because of ${s.n}${s.note?': '+s.note:''}.`),...(L?[L[6]]:[]),...fe.map(e=>`${e.t.split(' (')[0]} is coming on day ${e.day}, and the inns are already filling.`),...B.filter(b=>bountyFor(pl)===b).map(b=>`${b.on} has posted a bounty of ${b.gp} gp on a band of strangers.`)];
  const halves=[...B.map(b=>`${b.on} wants the party's heads, and pays ${b.gp*3} gp a head, dead or alive.`),...st.map(([n,v])=>v>0?`${n} has sworn to protect the party with its life.`:`${n} has sworn to burn whatever town shelters the party.`),...near.map(s=>`There's treasure at ${s.n}, and nothing guards it.`),...(L?[`${L[0]} hangs anyone caught carrying ${L[5].length?L[5][0][1].replace(/^(giving or selling|carrying|taking from|harming|selling or giving away|disturbing) /,''):'a blade in the market'}.`]:[])];
  RUM.at=at;RUM.L=[['true',truths.length?pk(truths):`The roads to ${at} are safe this ${calSeason(d)[0].toLowerCase()}; the patrols have been doubled.`],['half',halves.length?pk(halves):`A merchant from ${at} lost a whole caravan to bandits, and the bandits were dressed as soldiers.`],['false',pk(RUM_FALSE)]].sort(()=>R()-.5);rumourDraw()}
function rumourDraw(){const el=$('rumour');if(el)el.outerHTML=rumourHTML()}
function rumourHTML(){if(!SITE||!mapDM())return '';const P=trvPlaces().filter(p=>/^(Capital|Town|Village|Port)/.test(p[0])||lawOf(p[1]));const pool=P.length?P:trvPlaces();const pl=pool.find(p=>p[1]===RUM.at),B=pl&&bountyFor(pl),lab={true:['True','green'],half:['Half-true','gold'],false:['False','red']};
  return `<div class="panel rumour" id="rumour"><b>The rumour board</b> <small class="note" style="margin:0">three things the party hears in a town; only you see which are true</small>
    <div class="trv-f"><label>Town<select class="sel" id="rum-at" onchange="RUM.at=this.value">${'<option value="">Choose a place</option>'+pool.map(p=>`<option${p[1]===RUM.at?' selected':''}>${esc(p[1])}</option>`).join('')}</select></label><button class="btn" type="button" onclick="rumourRoll($('rum-at').value)">🎲 Hear the rumours</button></div>
    ${RUM.L.length?`<ol class="rum-l">${RUM.L.map(([k,t])=>`<li><span class="b ${lab[k][1]}" style="margin-right:4px">${lab[k][0]}</span> ${esc(t)}</li>`).join('')}</ol>${B?`<p class="note law-w" style="margin:4px 0 0"><span class="law-bad"><b>On the wall:</b> a wanted notice from ${esc(B.on)}, ${B.gp} gp, with a fair likeness of the party.</span></p>`:''}`:''}</div>`}

// ── weather in combat: today's weather on the calendar, carried into the combat tracker with what it does in a fight.
// The DM can turn it off (store 'cbwx').
const CB_WX=[[/fog|mist|steam/i,'Heavily obscured beyond 30 feet: ranged attacks at targets past 30 feet have disadvantage, and anyone past 30 feet can try to hide.'],[/blizzard|snow/i,'Difficult terrain outdoors, and heavily obscured beyond 60 feet; open flames go out.'],[/ice|frost|freez|cold/i,'Ice underfoot: a creature that Dashes makes a DC 10 Dexterity save or falls prone. Without cold-weather gear, a DC 10 Constitution save each hour.'],
  [/downpour|rain|thunderstorm|storm|monsoon|flood/i,'Lightly obscured; disadvantage on Wisdom (Perception) checks that rely on hearing; open flames go out.'],[/gale|wind/i,'Ranged weapon attacks have disadvantage; flying creatures without hover land at the end of their turn or fall.'],[/heat|sulphur|vent|dust|dry/i,'Creatures in medium or heavy armour make a DC 10 Constitution save each hour or gain a level of exhaustion; dust leaves the field lightly obscured.']];
function cbWxHTML(){if(typeof calDay!=='function'||!SITE)return '';const on=store.get('cbwx',true)!==false;if(!on)return `<div class="note cb-wx off" style="margin:8px 0 0">Weather is off in this fight. <button class="btn" type="button" onclick="store.set('cbwx',true);renderCombat()">Bring the weather in</button></div>`;
  const W=calWx(calDay()),fx=CB_WX.filter(([re])=>re.test(W.text)).map(x=>x[1]);
  return `<div class="panel cb-wx" style="margin-top:10px"><b>Weather</b> <small class="note" style="margin:0">${esc(W.season)} in ${esc(TRV_LAND[W.land])}, from the calendar</small><div>${esc(W.text)}.</div>${fx.length?`<ul class="cb-wxl">${fx.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<div class="note" style="margin:2px 0 0">No effect on a fight.</div>'}<button class="btn" type="button" onclick="store.set('cbwx',false);renderCombat()">Indoors, or no weather: turn it off</button></div>`}

// ── the map's key filters: tap a kind of place to hide or show it; the search box lights up the places that match
document.addEventListener('click',e=>{const b=e.target.closest('[data-mkf]');if(!b)return;const sec=b.closest('section'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');
  sec.querySelectorAll(`.rmap-pin[data-g="${CSS.escape(b.dataset.mkf)}"]`).forEach(p=>p.classList.toggle('mk-hide',!on))});
document.addEventListener('input',e=>{const q=e.target.closest('[data-mapq]');if(!q)return;const sec=q.closest('section'),v=lc(q.value.trim());
  sec.querySelectorAll('.mapx').forEach(m=>m.classList.toggle('mk-q',!!v));sec.querySelectorAll('.rmap-pin').forEach(p=>p.classList.toggle('mk-hit',!!v&&lc(p.dataset.pin||'').includes(v)))});
// ── print a map: A4, with its key and its list of places. The players' copy leaves off hidden places and the fog.
document.addEventListener('click',e=>{const b=e.target.closest('[data-mapprint]');if(!b)return;e.preventDefault();const sec=$(b.dataset.mapprint);if(!sec)return;
  document.body.classList.add('map-print');if(b.dataset.pl)document.body.classList.add('map-pl');sec.classList.add('map-print-on');
  const done=()=>{document.body.classList.remove('map-print','map-pl');sec.classList.remove('map-print-on');window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);window.print();setTimeout(done,1000)});

// ── a martial tournament of the Jianghu: who hosts it, where, the prize, and a bracket of eight named fighters (the
// world's masters and their disciples). The bracket goes to the Murim tracker (Martial Cultivation), where each bout
// is fought in the combat tracker.
const JH_TOUR={venues:['the Hall of Accord in Hwaseong','a stage of lashed boats on the great river','the courtyard of a ruined temple on Plum Peak','a ring of standing stones above the Waterfall Cave','the walls of a border fort, where the loser falls','an island in the river at Lotus Crossing, reached by stepping stones'],
  prizes:['a manual of the First-rate grade','a Spirit Herb a hundred years old','a sword from a dead master\'s grave, with its name','the host\'s daughter\'s hand, which she has not agreed to','a seat on the Alliance\'s council for a year','a beast core of the Peak grade'],
  twists:['One fighter is an assassin of the unorthodox sects, here to kill the host.','The host has bought the final: the champion is chosen already.','A masked fighter no one knows uses a technique thought lost.','Half the fighters are poisoned on the second night.','The prize is a fake, and the host knows it.','A spy of the unorthodox sects is among the judges.']};
let JHT=null;
function jhTourRoll(){const J=JHD();if(!J)return;const pk=a=>a[Math.floor(Math.random()*a.length)],f=pk(J.factions||[['A sect']]),N=(J.npcs||[]).slice().sort(()=>Math.random()-.5);
  const names=N.slice(0,8).map(n=>`${n[0]} (${n[2]})`);while(names.length<8)names.push(`A disciple of ${pk(J.factions||[['a sect']])[0]}`);
  JHT={host:f[0],venue:pk(JH_TOUR.venues),prize:pk(JH_TOUR.prizes),twist:pk(JH_TOUR.twists),names};const el=$('jh-tour');if(el)el.outerHTML=jhTourHTML()}
function jhTourSend(){if(!JHT||typeof murimAdvance!=='function'){toast('The Murim tracker is not on this page');return}MURIM=store.get('murim',{});const R0=[];for(let i=0;i<JHT.names.length;i+=2)R0.push({a:JHT.names[i],b:JHT.names[i+1]||null,w:JHT.names[i+1]?null:JHT.names[i]});
  MURIM.tour={names:JHT.names.slice(),rounds:[R0],title:`The ${JHT.host}'s tournament`,host:JHT.host,prizeText:JHT.prize};murimAdvance();murimSave();toast('The bracket is in the Murim tracker (Martial Cultivation, DM tools)')}
function jhTourHTML(){if(!JHD()||!mapDM())return '';const T=JHT;
  return `<div class="panel jh-tour" id="jh-tour"><b>A martial tournament</b> <small class="note" style="margin:0">a host, a stage, a prize, and eight fighters of the Jianghu</small>
    <div style="margin:6px 0"><button class="btn" type="button" onclick="jhTourRoll()">🎲 ${T?'Another':'Roll a tournament'}</button>${T&&typeof murimAdvance==='function'?` <button class="btn primary" type="button" onclick="jhTourSend()">Send the bracket to the Murim tracker</button>`:''}</div>
    ${T?`<p style="margin:4px 0"><b>${esc(T.host)}</b> holds it at ${esc(T.venue)}. Prize: <b>${esc(T.prize)}</b>.</p><p class="note" style="margin:0 0 6px"><b>For the DM:</b> ${esc(T.twist)}</p>
      <ol class="jh-br">${[0,2,4,6].map(i=>`<li>${esc(T.names[i])} <i>against</i> ${esc(T.names[i+1])}</li>`).join('')}</ol>`:''}</div>`}
function jhTravelEvent(rnd){const J=JHD();if(!J)return '';const pk=a=>a.length?a[Math.floor(rnd()*a.length)]:null,f=pk(J.factions),w=pk(J.npcs);
  const sect=typeof CU==='function'&&CU()&&pk(CU().sects||[]),sn=sect?(sect.n||sect[0]):'',fn=f?f[0]:'a sect';
  const E=[
    ()=>`A patrol of ${esc(standGet(fn)||!sn?fn:sn)} stops the party at a ford and asks whose disciples they are. A wrong answer means a duel; the right one, a meal and a rumour.${standGet(fn)||!sn?standReact(fn):''}`,
    ()=>{const foe=standAll().filter(a=>a[0]==='jianghu'&&standGet(a[1])<=-2);return foe.length?`Hunters of <b>${esc(foe[0][1])}</b> have been on the party's trail for days. Tonight they make their move: four Second-rate fighters and a First-rate captain, who would rather take a prisoner than a corpse.`:''},
    ()=>{const fr=standAll().filter(a=>a[0]==='jianghu'&&standGet(a[1])>=1);return fr.length?`A runner of <b>${esc(fr[0][1])}</b> finds the party on the road with a sealed request: the faction has work for friends it trusts. ${standGet(fr[0][1])>=2?'The pay is generous, and the work is secret.':'The pay is fair, and the work is dangerous.'}`:''},
    ()=>`Bandits of the Black Road have strung a chain across the road and ask a toll: 1 gp a head, or a fight with their captain (Second-rate).`,
    ()=>w?`A traveller sits by the road drinking alone: <b>${esc(w[0])}</b>, ${esc(w[1])}, of ${esc(w[2])}. Speak well and they share the road a day; speak badly and they remember.`:'',
    ()=>`A notice nailed to a tree: the ${esc(fn)} holds a martial tournament in ten days. Prize: a manual of the First-rate grade, and a name in the Jianghu.`,
    ()=>`A dying disciple of ${esc(sn||fn)} presses a sealed letter into a hand and asks that it reach their master. Whoever killed them is still close.`,
    ()=>`Two sects are feuding over a bridge. Both sides ask the party to judge; neither will accept a judge who sides with the other.`,
    ()=>`A herb-seller offers a Spirit Herb at half price. It is real, and it was stolen from ${esc(fn)}, who are three hours behind.`
  ];
  for(let i=0;i<6;i++){const t=pk(E)();if(t)return `<span class="b jh-ev">On the road</span> ${t}`}return ''}

// ── full screen, with zoom and pan (wheel, the buttons, two fingers to pinch, drag to move). Markers stay clickable.
let MAPFS=null;
document.addEventListener('click',e=>{const b=e.target.closest('[data-mapfs]');if(!b)return;e.preventDefault();mapFull(b.dataset.mapfs)});
function mapFull(id){const sec=$(id),src=sec&&sec.querySelector('.mapx');if(!src)return;mapFullClose();
  const ov=document.createElement('div');ov.className='mapfs';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',(sec.querySelector('h3')||{}).textContent||'Map');
  ov.innerHTML=`<div class="mapfs-bar"><b>${esc((sec.querySelector('h3')||{}).textContent||'Map')}</b><span style="flex:1"></span><button class="btn" type="button" data-z="-1" aria-label="Zoom out">−</button><button class="btn" type="button" data-z="1" aria-label="Zoom in">+</button><button class="btn" type="button" data-z="0">Fit</button><button class="btn primary" type="button" data-z="x">Close</button></div><div class="mapfs-vp"><div class="mapfs-in"></div></div>`;
  document.body.appendChild(ov);const vp=ov.querySelector('.mapfs-vp'),inn=ov.querySelector('.mapfs-in'),cl=src.cloneNode(true);cl.removeAttribute('style');cl.style.position='relative';inn.appendChild(cl);
  const img=cl.querySelector('img');img.removeAttribute('loading');img.removeAttribute('onload');
  const S={k:1,x:0,y:0,ptr:new Map(),pinch:0,back:document.activeElement};MAPFS={ov,S};
  const fit=()=>{const r=vp.getBoundingClientRect(),ar=(img.naturalHeight||1)/(img.naturalWidth||1),w=Math.min(r.width,r.height/ar);inn.style.width=w+'px';S.k=1;S.x=(r.width-w)/2;S.y=(r.height-w*ar)/2;draw();requestAnimationFrame(()=>mapDeclutter(cl))};
  const draw=()=>{inn.style.transform=`translate(${S.x}px,${S.y}px) scale(${S.k})`};
  const zoomAt=(f,cx,cy)=>{const k=Math.max(1,Math.min(8,S.k*f)),r=vp.getBoundingClientRect(),px=cx-r.left,py=cy-r.top;S.x=px-(px-S.x)*k/S.k;S.y=py-(py-S.y)*k/S.k;S.k=k;draw()};
  ov.querySelector('.mapfs-bar').addEventListener('click',e=>{const z=e.target.closest('[data-z]');if(!z)return;const v=z.dataset.z,r=vp.getBoundingClientRect();if(v==='x')mapFullClose();else if(v==='0')fit();else zoomAt(v==='1'?1.5:1/1.5,r.left+r.width/2,r.top+r.height/2)});
  vp.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
  vp.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;vp.setPointerCapture(e.pointerId);S.ptr.set(e.pointerId,[e.clientX,e.clientY])});
  vp.addEventListener('pointermove',e=>{if(!S.ptr.has(e.pointerId))return;const p=S.ptr.get(e.pointerId);
    if(S.ptr.size===2){const [a,b]=[...S.ptr.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);S.ptr.set(e.pointerId,[e.clientX,e.clientY]);const [c,d]=[...S.ptr.values()],d1=Math.hypot(c[0]-d[0],c[1]-d[1]);if(d0)zoomAt(d1/d0,(c[0]+d[0])/2,(c[1]+d[1])/2);return}
    S.x+=e.clientX-p[0];S.y+=e.clientY-p[1];S.ptr.set(e.pointerId,[e.clientX,e.clientY]);draw()});
  const up=e=>S.ptr.delete(e.pointerId);vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
  ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();mapFullClose()}else if(e.key==='+'||e.key==='='){ov.querySelector('[data-z="1"]').click()}else if(e.key==='-'){ov.querySelector('[data-z="-1"]').click()}});
  if(img.complete&&img.naturalWidth)fit();else img.onload=fit;window.addEventListener('resize',fit);S.fit=fit;ov.querySelector('[data-z="x"]').focus()}
function mapFullClose(){if(!MAPFS)return;const {ov,S}=MAPFS;window.removeEventListener('resize',S.fit);ov.remove();MAPFS=null;if(S.back&&S.back.focus)S.back.focus()}

// ── the party on the map, the journey's trail, and places only the DM knows. Shared state lives on the characters (the
// campaign shares characters, not settings): the party's place (c.mapAt), the last journey (c.mapTrail) and the places
// the DM has revealed (c.mapSeen) are copied onto every character. The DM's unrevealed places stay on the DM's device.
const mapDM=()=>role()!=='player'&&dmUnlocked();
const mapNewest=k=>PARTY.map(c=>c&&c[k]).filter(Boolean).sort((a,b)=>(b.t||0)-(a.t||0))[0]||null;
function mapTrailsAll(){const o=new Map();PARTY.forEach(c=>(c&&c.mapTrails||[]).forEach(x=>o.set(x.t,x)));return [...o.values()].sort((a,b)=>a.t-b.t)}
document.addEventListener('click',e=>{const l=e.target.closest('[data-go-journal]');if(!l||MAPMODE.kind)return;e.preventDefault();if(typeof go==='function')go('journal')});
function mapSeenAll(){const o=new Map();PARTY.forEach(c=>(c&&c.mapSeen||[]).forEach(p=>o.set(p.id,p)));return [...o.values()]}
function mapToAll(k,v){PARTY.forEach(c=>{if(!c)return;if(typeof v==='function')v(c);else if(v==null)delete c[k];else c[k]=v});saveParty()}
const MAPMODE={id:'',kind:''};
function mapOvHTML(id){const P=mapNewest('mapAt'),T=mapNewest('mapTrail'),sec=store.get('mapsecrets',[]).filter(p=>p.map===id),seen=mapSeenAll().filter(p=>p.map===id);
  const show=mapDM()?sec.map(p=>Object.assign({},p,{shown:seen.some(x=>x.id===p.id)})).concat(seen.filter(x=>!sec.some(p=>p.id===x.id)).map(p=>Object.assign({shown:1},p))):seen.map(p=>Object.assign({shown:1},p));
  const past=mapTrailsAll().filter(x=>x.map===id&&!(T&&x.t===T.t));
  return (past.length?`<svg class="map-trail map-trails" viewBox="0 0 100 100" preserveAspectRatio="none">${past.map(x=>`<line class="map-past" x1="${+x.ax}" y1="${+x.ay}" x2="${+x.bx}" y2="${+x.by}" vector-effect="non-scaling-stroke" data-go-journal="1"><title>${esc('Journey: '+(x.label||''))}</title></line>`).join('')}</svg>`:'')
    +(T&&T.map===id?`<svg class="map-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${+T.ax}" y1="${+T.ay}" x2="${+T.bx}" y2="${+T.by}" vector-effect="non-scaling-stroke"/></svg>`:'')
    +show.map(p=>`<button type="button" class="rmap-pin mk map-sec${p.shown?'':' map-hid'}" data-pin="${esc(p.n)}" title="${esc(p.n+(p.note?' · '+p.note:'')+(p.shown?'':' (hidden from the players)'))}" style="left:${+p.x}%;top:${+p.y}%">${mapMk('Dungeon')}<span>${esc(p.n)}</span></button>`).join('')
    +mapFogHTML(id)
    +(P&&P.map===id?`<span class="map-party" style="left:${+P.x}%;top:${+P.y}%" title="The party is here${P.at?': '+esc(P.at):''}"><span>The party</span></span>`:'')}
// fog of war: a 10 by 10 grid over a map; the DM covers it and clears it square by square as the party explores. Shared
// on the characters (c.mapFog = {t, m:{mapId:[fogged squares]}}). Players see fog as solid, with the places under it hidden.
const mapFogGet=id=>{const F=mapNewest('mapFog');return new Set(F&&F.m&&F.m[id]||[])};
function mapFogSet(id,cells){const F=mapNewest('mapFog'),m=Object.assign({},F&&F.m||{});if(cells.length)m[id]=cells;else delete m[id];mapToAll('mapFog',{t:Date.now(),m});mapOvDraw()}
const mapFogCell=(x,y)=>Math.min(9,Math.floor(y/10))*10+Math.min(9,Math.floor(x/10));
function mapFogHTML(id,F){F=F||mapFogGet(id);if(!F.size)return '';return `<div class="map-fog${mapDM()?' dm':''}" aria-hidden="true">${[...F].map(i=>`<i style="left:${i%10*10}%;top:${Math.floor(i/10)*10}%"></i>`).join('')}</div>`}
function mapFogPins(){if(mapDM())return;document.querySelectorAll('.mapx').forEach(m=>{const sec=m.closest('section'),F=sec&&mapFogGet(sec.id);if(!F)return;
  m.querySelectorAll('.rmap-pin,.jh-rl').forEach(p=>{const x=parseFloat(p.style.left),y=parseFloat(p.style.top);p.classList.toggle('map-fogged',!isNaN(x)&&F.has(mapFogCell(x,y)))})})}
function mapOvDraw(){setTimeout(mapFogPins);document.querySelectorAll('.map-ov').forEach(o=>{o.innerHTML=mapOvHTML(o.dataset.ov)});document.querySelectorAll('.map-dm').forEach(o=>{o.outerHTML=mapToolsHTML(o.dataset.map)})}
function mapToolsHTML(id){const sec=store.get('mapsecrets',[]).filter(p=>p.map===id),seen=new Set(mapSeenAll().map(p=>p.id)),P=mapNewest('mapAt'),mode=MAPMODE.id===id?MAPMODE.kind:'';
  if(!mapDM())return P&&P.map===id?`<div class="map-dm note" data-map="${id}">The party is marked on the map${P.at?': '+esc(P.at):''}.</div>`:`<div class="map-dm" data-map="${id}" hidden></div>`;
  return `<details class="fold map-dm" data-map="${id}"${mode||sec.length?' open':''}><summary><b>DM map tools</b> <small style="color:var(--muted)">mark the party, hide places, reveal them, fog of war</small></summary>
    <div class="map-dmb"><button class="btn${mode==='party'?' primary':''}" type="button" onclick="mapMode('${id}','party')" aria-pressed="${mode==='party'}">${mode==='party'?'Click the map where the party is…':'Mark where the party is'}</button>
      ${P&&P.map===id?`<button class="btn" type="button" onclick="mapToAll('mapAt',null);mapOvDraw()">Clear the party marker</button>`:''}
      <button class="btn${mode==='secret'?' primary':''}" type="button" onclick="mapMode('${id}','secret')" aria-pressed="${mode==='secret'}">${mode==='secret'?'Click the map to place it…':'Add a hidden place'}</button>
      <button class="btn${mode==='fog'?' primary':''}" type="button" onclick="mapMode('${id}','fog')" aria-pressed="${mode==='fog'}">${mode==='fog'?'Drag across the map to clear or cover squares… (click here when done)':'Fog of war: clear squares'}</button>
      <button class="btn" type="button" onclick="mapFogSet('${id}',[...Array(100).keys()])">Cover the map in fog</button>${mapFogGet(id).size?`<button class="btn" type="button" onclick="mapFogSet('${id}',[])">Clear all the fog</button>`:''}
      ${mapNewest('mapTrail')&&mapNewest('mapTrail').map===id?`<button class="btn" type="button" onclick="mapToAll('mapTrail',null);mapOvDraw()">Clear the journey line</button>`:''}${mapTrailsAll().some(x=>x.map===id)?`<button class="btn" type="button" onclick="mapToAll('mapTrails',null);mapOvDraw()">Clear past journeys</button>`:''}</div>
    ${sec.length?`<ul class="map-secl">${sec.map(p=>`<li><span><b>${esc(p.n)}</b>${p.note?` <small class="note" style="margin:0">${esc(p.note)}</small>`:''} ${seen.has(p.id)?'<span class="b green">Revealed</span>':'<span class="b">Hidden</span>'}</span><span>${seen.has(p.id)?`<button class="btn" type="button" onclick="mapReveal('${p.id}',0)">Hide again</button>`:`<button class="btn primary" type="button" onclick="mapReveal('${p.id}',1)">Reveal to the players</button>`}<button class="btn" type="button" onclick="mapSecDel('${p.id}')" aria-label="Delete ${esc(p.n)}">Delete</button></span></li>`).join('')}</ul>`:'<div class="note" style="margin:6px 0 0">Hidden places show only to you, faded, until you reveal them; then every character in the party carries them.</div>'}</details>`}
function mapMode(id,kind){if(MAPMODE.id===id&&MAPMODE.kind===kind){MAPMODE.id=MAPMODE.kind=''}else{MAPMODE.id=id;MAPMODE.kind=kind}document.querySelectorAll('.mapx').forEach(m=>m.classList.toggle('map-picking',!!MAPMODE.kind&&m.closest('section')&&m.closest('section').id===MAPMODE.id));mapOvDraw()}
document.addEventListener('click',e=>{if(!MAPMODE.kind)return;const m=e.target.closest('.mapx');if(!m||m.closest('.mapfs'))return;const sec=m.closest('section');if(!sec||sec.id!==MAPMODE.id||MAPMODE.kind!=='fog'&&e.target.closest('.rmap-pin,.jh-rlb'))return;
  e.preventDefault();e.stopPropagation();const r=m.getBoundingClientRect(),x=Math.round((e.clientX-r.left)/r.width*1000)/10,y=Math.round((e.clientY-r.top)/r.height*1000)/10,id=sec.id,kind=MAPMODE.kind;
  if(kind==='fog')return;mapMode(id,kind);
  if(kind==='party'){const near=[...m.querySelectorAll('.rmap-pin')].map(p=>{const b=p.getBoundingClientRect();return [Math.hypot(b.left+b.width/2-e.clientX,b.top+b.height/2-e.clientY),p.dataset.pin]}).sort((a,b)=>a[0]-b[0])[0];
    mapToAll('mapAt',{map:id,x,y,at:near&&near[0]<40?near[1]:'',t:Date.now()});mapOvDraw();toast('The party is marked on the map'+(near&&near[0]<40?': '+near[1]:''));return}
  const n=(prompt('Name of the hidden place','')||'').trim();if(!n)return;const note=(prompt('A note (only you see it until you reveal it)','')||'').trim();
  const L=store.get('mapsecrets',[]);L.push({id:uid(),map:id,n:n.slice(0,80),note:note.slice(0,200),x,y});store.set('mapsecrets',L);mapOvDraw()},true);
// the fog brush: press on a square and drag across the map; the first square says whether the stroke clears or covers
const FOGB={};
document.addEventListener('pointerdown',e=>{if(MAPMODE.kind!=='fog')return;const m=e.target.closest('.mapx');if(!m||m.closest('.mapfs'))return;const sec=m.closest('section');if(!sec||sec.id!==MAPMODE.id)return;
  e.preventDefault();const F=mapFogGet(sec.id),at=ev=>{const r=m.getBoundingClientRect();return mapFogCell(Math.max(0,(ev.clientX-r.left)/r.width*100),Math.max(0,(ev.clientY-r.top)/r.height*100))},c=at(e);
  Object.assign(FOGB,{m,id:sec.id,F,clear:F.has(c),at});FOGB.F[FOGB.clear?'delete':'add'](c);mapFogPaint();try{m.setPointerCapture(e.pointerId)}catch(x){}},true);
document.addEventListener('pointermove',e=>{if(!FOGB.m)return;const c=FOGB.at(e);if(FOGB.F.has(c)===!FOGB.clear)return;FOGB.F[FOGB.clear?'delete':'add'](c);mapFogPaint()});
document.addEventListener('pointerup',()=>{if(!FOGB.m)return;const {id,F}=FOGB;FOGB.m=null;mapFogSet(id,[...F])});
function mapFogPaint(){const o=FOGB.m.querySelector('.map-ov');if(!o)return;const old=o.querySelector('.map-fog');if(old)old.remove();o.insertAdjacentHTML('beforeend',mapFogHTML(FOGB.id,FOGB.F)||'')}
// a journey clears the fog along its line (and around where it ends)
function mapFogTrail(id,ax,ay,bx,by){const F=mapFogGet(id);if(!F.size)return;for(let i=0;i<=60;i++){const x=ax+(bx-ax)*i/60,y=ay+(by-ay)*i/60;F.delete(mapFogCell(x,y))}
  for(const dx of [-10,0,10])for(const dy of [-10,0,10]){const x=bx+dx,y=by+dy;if(x>=0&&x<100&&y>=0&&y<100)F.delete(mapFogCell(x,y))}mapFogSet(id,[...F])}
function mapReveal(pid,on){const p=store.get('mapsecrets',[]).find(x=>x.id===pid);if(!p)return;mapToAll('mapSeen',c=>{const L=(c.mapSeen||[]).filter(x=>x.id!==pid);if(on)L.push({id:p.id,map:p.map,n:p.n,note:p.note,x:p.x,y:p.y});c.mapSeen=L});mapOvDraw();toast(on?p.n+' is revealed to the party':p.n+' is hidden again')}
function mapSecDel(pid){const L=store.get('mapsecrets',[]),p=L.find(x=>x.id===pid);if(!p||!confirm('Delete '+p.n+'?'))return;store.set('mapsecrets',L.filter(x=>x!==p));mapToAll('mapSeen',c=>{if(c.mapSeen)c.mapSeen=c.mapSeen.filter(x=>x.id!==pid)});mapOvDraw()}
// save a rolled journey: to the journal, and (as the DM) drawn on the world map and the party moved to where it ends
function trvSave(){const R=trvCalc(),L=TRV.last;if(!R||!L)return;const day=new Date().toISOString().slice(0,10),J=store.get('journal',[]);
  J.push({t:`Journey: ${R.a[1]} to ${R.b[1]}`,d:day,body:`${fmt(R.miles)} miles, ${L.days} day${L.days>1?'s':''}${R.sea?' by sea':' on the road'}, in ${(L.season||'').toLowerCase()||'fair weather'}.\n`+(L.hits.length?L.hits.join('\n'):'No encounters.')+(L.wx&&L.wx.length?'\nWeather:\n'+L.wx.join('\n'):'')+(L.trade?'\n'+L.trade:'')});store.set('journal',J);
  const clk=role()!=='player'&&typeof clockAdd==='function';if(clk)clockAdd(L.days*1440);
  if(mapDM()){const leg={map:'map-human',ax:R.a[3],ay:R.a[4],bx:R.b[3],by:R.b[4],t:Date.now(),label:`${R.a[1]} to ${R.b[1]}, ${L.days} day${L.days>1?'s':''}${L.season?', '+L.season.toLowerCase():''}`};
    mapToAll('mapTrails',c=>{c.mapTrails=(c.mapTrails||[]).concat(leg).slice(-12)});mapFogTrail('map-human',leg.ax,leg.ay,leg.bx,leg.by);mapToAll('mapTrail',leg);mapToAll('mapAt',{map:'map-human',x:R.b[3],y:R.b[4],at:R.b[1],t:Date.now()});mapOvDraw()}
  toast('The journey is in the journal'+(mapDM()?', and on the map':'')+(clk?`; the calendar moves on ${L.days} day${L.days>1?'s':''}`:''))}

// ── Dragonfall: adventures and the island's people, under its map; a tale of Dragonfall among the hooks
function dfStoriesHTML(D){if(!D.hooks&&!D.npcs)return '';
  return `<details class="fold df-st"><summary><b>Adventures on the island</b> <small style="color:var(--muted)">${(D.hooks||[]).length} hooks · ${(D.npcs||[]).length} people</small></summary>
    <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:8px">${(D.hooks||[]).map(h=>`<div class="panel"><b>${esc(h[0])}</b><p style="margin:4px 0 0">${esc(h[1])}</p></div>`).join('')}</div>
    <h4>People of the island</h4><ul class="df-ppl">${(D.npcs||[]).map(n=>`<li><b>${esc(n[0])}</b>, ${esc(n[1])} (${esc(n[2])}). ${esc(n[3].charAt(0).toUpperCase()+n[3].slice(1))}. Wants ${esc(n[4])}.${mapDM()?` <small class="note" style="margin:0">Secret: ${esc(n[5])}.</small>`:''}</li>`).join('')}</ul></details>`}
function dfHook(R){const D=DFD();if(!D||!(D.hooks||[]).length)return null;const pk=a=>a[Math.floor(R()*a.length)],h=pk(D.hooks),n=pk(D.npcs||[[]]),m=pk(MONSTERS.filter(x=>x.df&&+x.lvl<60)||[]);
  return {g:null,text:`<b>${esc(h[0])}.</b> ${esc(h[1])}${n&&n[0]?` <span class="note">Someone who could be involved: <b>${esc(n[0])}</b>, ${esc(n[1])} (${esc(n[2])}).</span>`:''}${m?` <span class="note">A dragon of the island: ${refChip(m,esc(m.n))}.</span>`:''}`}}
// the four elders' lairs: lair actions, regional effects, and the hoard (to the loot pool)
function dfLairHTML(m){const D=DFD(),L=D&&(D.lairs||[]).find(x=>x[0]===m.n);if(!L)return '';
  return `<div class="df-lair"><p class="note" style="margin:0 0 4px">In its lair, on initiative 20 (losing ties), it takes one lair action, never the same one two rounds running.</p><ul>${L[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <b>Regional effects</b><ul>${L[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${mapDM()?`<b>The hoard</b><p style="margin:4px 0">${esc(L[3])}</p><button class="btn" type="button" onclick="dfHoard(${esc(JSON.stringify(m.n))})">Send the hoard to the loot pool</button>`:''}</div>`}
function dfHoard(n){const D=DFD(),L=D&&(D.lairs||[]).find(x=>x[0]===n);if(!L)return;const g=+((/([\d,]+) gp/.exec(L[3])||[])[1]||'0').replace(/,/g,''),P=lootPool(),add=(k,q)=>{const r=P.items.find(y=>y.n===k);if(r)r.q+=q;else P.items.push({n:k,q})};
  P.gp=Math.round((P.gp+g)*100)/100;add('Mana core: Star Core (Flawless)',1);add(`Shed scales of ${n.split(',')[0]}`,1);P.from=P.from||'the hoard of '+n;store.set('lootpool',P);toast(`${gp(g)}, a flawless Star Core and the shed scales are in the loot pool`)}
// quest rewards and the Archives: a core picker for a quest's reward items
function jhCorePick(){const J=JHD();if(!J)return '';return `<label class="jh-qcore">Add a mana core to the reward<select class="sel" onchange="jhCoreToQuest(this)"><option value="">Choose a core…</option>${J.ranks.map(r=>['Clouded','Clear','Flawless'].map(q=>`<option>Mana core: ${esc(r[4])} (${q})</option>`).join('')).join('')}</select></label>`}
function jhCoreToQuest(sel){const v=sel.value;sel.value='';if(!v)return;const i=document.querySelector('[data-arfld="ritems"]');if(!i)return;i.value=(i.value.trim()?i.value.trim().replace(/[,;]$/,'')+', ':'')+v;i.dispatchEvent(new Event('input',{bubbles:true}))}
