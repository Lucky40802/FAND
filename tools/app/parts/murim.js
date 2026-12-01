// ════════════════════════════════════════════════════════════════
//  Murim, part two (campaign owner's request, 2026-12-01): lineages and inheritances, sect life (contribution, ranks, the
//  pavilion, sect quests), spirit herbs and beasts (herbs refine pills, beast cores are absorbed), duels and face, sworn
//  siblings and dual cultivation, heavenly tribulations, and the regions and rumours of the Murim continent. Stored on
//  c.cult: lineage, contrib, face, duels[], bonds[{id,k}], trib{to,dc,wave,waves,log}, chamber, ward, lentR.
// ════════════════════════════════════════════════════════════════
const murimLin=c=>{const k=c&&c.cult&&c.cult.lineage;return k?(CU().lineages||[]).find(l=>l.k===k)||null:null};
const murimLinMana=c=>{const L=murimLin(c),r=cultRealm(c);return L&&L.mana&&r>=2?L.mana*r:0};   // the Ninefold Vessel fills once the meridians open
const MURIM_AGE=/^Herb: (.+) \(([\d,]+-year)\)$/;
// herbs and beast cores in the pack: "Herb: Frostvein Lotus (1,000-year)", "Core: Thunder Hawk"
function murimHerbsHeld(c){const A=CU().herbAges||[];return (c.inv||[]).map(([n])=>{const m=MURIM_AGE.exec(String(n)),a=m&&A.find(x=>x[0]===m[2]);return a?{n:String(n),name:m[1],age:a[0],b:a[1]}:null}).filter(Boolean)}
function murimCoresHeld(c){return (c.inv||[]).map(([n])=>/^Core: (.+)$/.exec(String(n))).filter(Boolean).map(m=>(CU().beasts||[]).find(b=>b[0]===m[1])).filter(Boolean)}
function murimUse(c,n){const r=(c.inv||[]).find(z=>lc(z[0])===lc(n));if(!r)return false;r[1]=(+r[1]||0)-1;if(r[1]<=0)c.inv=c.inv.filter(z=>z!==r);return true}
// ── sect life ──
const murimContrib=c=>Math.max(0,+((c.cult||{}).contrib)||0);
function murimSectRank(c){const R=CU().sectRanks||[],v=murimContrib(c);let i=0;R.forEach((r,k)=>{if(v>=r[1])i=k});return i}
const MURIM_MRANK=['Third-rate','Second-rate','First-rate','Peak','Transcendent','Divine'];
function murimSectHTML(c){const C=CU(),K=c.cult;if(!K.sect)return '';const R=C.sectRanks,i=murimSectRank(c),nx=R[i+1],dm=dmUnlocked(),v=murimContrib(c);
  return `<div class="note cu-sect"><b>Sect rank:</b> ${esc(R[i][0])} · ${fmt(v)} contribution${nx?` <small>(${esc(nx[0])} at ${fmt(nx[1])})</small>`:''}<br><small>${esc(R[i][2])}</small>
    ${dm?`<span class="sh-noprint" style="display:flex;gap:4px;margin-top:4px"><input class="sel" type="number" min="0" style="width:7em" aria-label="Contribution" value="${v}" onchange="cultSet('${c.id}','contrib',Math.max(0,+this.value||0))"><small>The DM awards contribution.</small></span>`:''}
    <span class="sh-noprint" style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap"><select class="sel" id="cu-pv-${c.id}" aria-label="The sect's pavilion">${C.pavilion.map((x,k)=>`<option value="${k}"${x[1]>v?' disabled':''}>${esc(x[0])} · ${x[1]}</option>`).join('')}</select><button class="btn" type="button" onclick="murimPavilion('${c.id}')">Exchange</button></span></div>`}
function murimPavilion(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const C=CU(),P=C.pavilion[+(($('cu-pv-'+id)||{}).value)||0],v=murimContrib(c);if(!P)return;
  if(P[1]>v){toast(`${P[0]} costs ${P[1]} contribution; ${v} earned`);return}
  if(P[2]==='manual'){const need=MURIM_MRANK.indexOf(P[3]);if(murimSectRank(c)<need){toast(`${P[3]} manuals open to a ${C.sectRanks[need][0]}`);return}
    const known=new Set((c.cult.arts||[]).concat(cultManualsHeld(c))),pool=C.manuals.filter(m=>(m[1]===P[3]||(P[3]==='Peak'&&m[1]==='Peak'))&&!known.has(m[0])),own=pool.filter(m=>m[2]===c.cult.sect),M=(own.length?own:pool)[Math.floor(Math.random()*(own.length||pool.length))];
    if(!M){toast(`No ${P[3]} manual left that ${c.name||'they'} lack${c.name?'s':''}`);return}invAdd(c,'Manual: '+M[0],1,false,true);c.cult.contrib=v-P[1];cultSave(c);toast(`The pavilion gives ${c.name||'them'} the ${M[0]} (${M[1]})`);return}
  if(P[2]==='pill')c.cult.pills=(c.cult.pills||[]).concat({t:P[3],b:1+cultRealm(c)});else if(P[2]==='chamber')c.cult.chamber=true;
  c.cult.contrib=v-P[1];cultSave(c);toast(P[2]==='chamber'?'A seclusion chamber is yours: the next breakthrough has advantage':`${P[0]} from the pavilion`)}
// ── lineage, treasures, face, bonds: the rest of the box ──
const murimFace=c=>Math.max(-3,Math.min(5,+((c.cult||{}).face)||0));
const murimFaceName=v=>((CU().face||[]).find(f=>f[0]===v)||[0,''])[1];
function murimMoreHTML(c){const C=CU(),K=c.cult,dm=dmUnlocked(),L=murimLin(c),H=murimHerbsHeld(c),Co=murimCoresHeld(c),f=murimFace(c),B=(K.bonds||[]).map(b=>({b,p:PARTY.find(x=>x.id===b.id)})).filter(x=>x.p);
  const others=PARTY.filter(x=>x.id!==c.id&&cultOn(x)&&!B.some(y=>y.p.id===x.id));
  return `<div class="cu-grid cu-murim">
    <div class="note"><b>Lineage:</b> ${L?`${esc(L.n)}. ${esc(L.text)}`:'None known.'}${dm?`<select class="sel sh-noprint" aria-label="Lineage" onchange="cultSet('${c.id}','lineage',this.value)"><option value="">No lineage</option>${C.lineages.map(l=>`<option value="${l.k}"${L&&L.k===l.k?' selected':''}>${esc(l.n)}</option>`).join('')}</select><small>The DM grants a lineage.</small>`:''}</div>
    <div class="note"><b>Face:</b> ${f>0?'+':''}${f} · ${esc(murimFaceName(f))} <button class="btn sh-noprint" type="button" onclick="murimDuelOpen('${c.id}')">Record a duel</button>${(K.duels||[]).length?`<br><small>${K.duels.slice(0,3).map(d=>`${esc(d.res)} against ${esc(d.o||'someone')} (${d.d>0?'+':''}${d.d})`).join(' · ')}</small>`:''}</div>
    <div class="note"><b>Treasures:</b> ${H.map(h=>`<span class="chip" title="${esc(((C.herbs.find(x=>x[0]===h.name)||[])[2])||'')}">${esc(h.name)} <small>${esc(h.age)} · +${h.b}</small></span>`).join('')}${Co.map(b=>`<button type="button" class="chip" title="${esc(b[4])}" onclick="murimCore('${c.id}',${esc(JSON.stringify(b[0]))})">Absorb: ${esc(b[0])} core</button>`).join('')}${H.length||Co.length?'':'<small>Spirit herbs and beast cores in the pack show here (herbs refine pills).</small>'}</div>
    <div class="note"><b>Bonds:</b> ${B.map(({b,p})=>`<span class="chip">${esc(b.k==='dual'?'Dual cultivation':'Sworn sibling')}: ${esc(p.name||'?')}${b.k==='sworn'?` <button type="button" class="btn sh-noprint" onclick="murimGive('${c.id}','${p.id}')" title="Give up to your realm in mana">Give mana</button>`:''}<button type="button" class="btn sh-noprint" aria-label="End the bond" onclick="murimUnbond('${c.id}','${p.id}')">×</button></span>`).join('')||'<small>none</small>'}
      ${others.length?`<span class="sh-noprint" style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px"><select class="sel" id="cu-bp-${c.id}" aria-label="Who">${others.map(x=>`<option value="${x.id}">${esc(x.name||'?')}</option>`).join('')}</select><select class="sel" id="cu-bk-${c.id}" aria-label="Bond">${C.bonds.map(b=>`<option value="${b[0]}">${esc(b[1])}</option>`).join('')}</select><button class="btn" type="button" onclick="murimBond('${c.id}')">Bind</button></span>`:''}</div>
  </div>`}
function murimCore(id,name){const c=PARTY.find(x=>x.id===id),C=CU(),i=C.beasts.findIndex(b=>b[0]===name);if(!c||i<0||!cultOn(c))return;if(!murimUse(c,'Core: '+name))return;const r=cultRealm(c),K=c.cult,u=+K.used||0;let msg=C.beasts[i][4];
  if(i===0)K.used=Math.max(Math.min(0,u),u-2*r);else if(i===3)K.pills=(K.pills||[]).concat({t:'Restoring Pill',b:3});else if(i===6)K.pills=(K.pills||[]).concat({t:'Breakthrough Pill',b:5});else if([2,4,8].includes(i))K.chamber=true;else if(i===9)K.ward=1;
  cultSave(c);toast('Absorbed: '+msg)}
function murimDuelOpen(id){const c=PARTY.find(x=>x.id===id);if(!c)return;const C=CU();
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">A duel</h3><p class="note" style="margin:0 0 8px">${esc(C.duels)}</p>
    <div class="cu-grid"><label class="note">Opponent<input class="sel" id="md-o" maxlength="60" placeholder="Their name"></label>
    <label class="note">Their rank<select class="sel" id="md-r">${martialRanks().map((k,i)=>`<option value="${i}"${i===martialRankIdx(+c.level||1)?' selected':''}>${esc(k)}</option>`).join('')}</select></label>
    <label class="note">Terms<select class="sel" id="md-t">${['To first blood','Until one yields','To the death'].map(t=>`<option>${t}</option>`).join('')}</select></label>
    <label class="note">Result<select class="sel" id="md-x"><option value="won">Won</option><option value="lost">Lost</option><option value="refused">Refused the challenge</option></select></label></div>
    <div style="margin-top:10px"><button class="btn primary" type="button" onclick="murimDuel('${c.id}')">Record it</button></div>`)}
// face from a duel: beat a higher rank +2, an equal +1, a lower rank 0 (two ranks below: -1); lose to a higher rank 0, an
// equal -1, a lower rank -2; refusing a challenge -1
function murimDuelFace(mine,theirs,res){const d=theirs-mine;if(res==='refused')return -1;if(res==='won')return d>=1?2:d===0?1:d<=-2?-1:0;return d>=1?0:d===0?-1:-2}
function murimDuel(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const o=String(($('md-o')||{}).value||'').trim().slice(0,60),r=+(($('md-r')||{}).value)||0,res=($('md-x')||{}).value||'won',t=($('md-t')||{}).value||'',d=murimDuelFace(martialRankIdx(+c.level||1),r,res);
  const K=c.cult,was=murimFace(c);K.face=Math.max(-3,Math.min(5,was+d));K.duels=[{o,r,res,t,d}].concat(K.duels||[]).slice(0,10);openModal();cultSave(c);toast(`${res==='refused'?'Refused':res==='won'?'Won':'Lost'}${o?' against '+o:''}: face ${d>0?'+':''}${d} (${murimFaceName(murimFace(c))})`)}
function murimBond(id){const c=PARTY.find(x=>x.id===id),p=PARTY.find(x=>x.id===(($('cu-bp-'+id)||{}).value)),k=($('cu-bk-'+id)||{}).value||'sworn';if(!c||!p||!cultOn(c)||!cultOn(p))return;
  const has=x=>(x.cult.bonds||[]).filter(b=>b.k===k);if(k==='sworn'&&(has(c).length>=3||has(p).length>=3)){toast('Sworn siblings are four at most');return}
  if(k==='dual'){[c,p].forEach(x=>{(x.cult.bonds||[]).filter(b=>b.k==='dual').forEach(b=>murimUnbond(x.id,b.id,1))})}
  c.cult.bonds=(c.cult.bonds||[]).filter(b=>b.id!==p.id).concat({id:p.id,k});p.cult.bonds=(p.cult.bonds||[]).filter(b=>b.id!==c.id).concat({id:c.id,k});cultSave(c);
  toast(k==='dual'?`${c.name} and ${p.name} cultivate together`:`${c.name} and ${p.name} are sworn siblings`)}
function murimUnbond(id,pid,quiet){const c=PARTY.find(x=>x.id===id),p=PARTY.find(x=>x.id===pid);if(c&&c.cult)c.cult.bonds=(c.cult.bonds||[]).filter(b=>b.id!==pid);if(p&&p.cult)p.cult.bonds=(p.cult.bonds||[]).filter(b=>b.id!==id);if(!quiet&&c)cultSave(c)}
function murimGive(id,pid){const c=PARTY.find(x=>x.id===id),p=PARTY.find(x=>x.id===pid);if(!c||!p||!cultOn(c)||!cultOn(p))return;const n=Math.min(cultRealm(c),cultLeft(c),Math.max(0,+p.cult.used||0));
  if(n<1){toast(cultLeft(c)<1?'No mana left to give':`${p.name||'They'} ${p.name?'is':'are'} full`);return}c.cult.used=(+c.cult.used||0)+n;p.cult.used=(+p.cult.used||0)-n;cultSave(c);toast(`${n} mana to ${p.name||'them'} (once per short rest)`)}
const murimDualOf=c=>{const b=((c.cult||{}).bonds||[]).find(b=>b.k==='dual'),p=b&&PARTY.find(x=>x.id===b.id);return p&&cultOn(p)?p:null};
const murimDualExtra=c=>murimDualOf(c)?cultRealm(c):0;
// ── the breakthrough: a lineage's help, a partner's qi, the Clear Heart's quicker settling, and the tribulation ──
function murimBreakExtraHTML(c){const L=murimLin(c),p=murimDualOf(c),r=cultRealm(c);
  return `${L&&L.brk?`<p class="note" style="margin:4px 0">${esc(L.n)}: +${L.brk} on the save.</p>`:''}${p&&c.cult.lentR!==r?`<label class="note" style="display:flex;gap:6px"><input type="checkbox" id="cbk-d"> ${esc(p.name||'Your partner')} lends their qi (+${cultRealm(p)}, once a realm)</label>`:''}${r+1>=4?`<p class="note" style="margin:4px 0">From Flowing River on, success calls down a heavenly tribulation of ${r+1-2} waves.</p>`:''}`}
function murimBreakBonus(c){const L=murimLin(c),p=murimDualOf(c);let b=L&&L.brk||0;const why=[];if(b)why.push(L.n+' '+b);if(p&&($('cbk-d')||{}).checked&&c.cult.lentR!==cultRealm(c)){b+=cultRealm(p);why.push((p.name||'partner')+' '+cultRealm(p));c.cult.lentR=cultRealm(c)}return {b,why:why.join(' + ')}}
function murimDev(c,n){const L=murimLin(c);if(L&&L.k==='clear')n--;if(n<=0)return false;c.cult.dev=n;return true}
function murimTribStart(c,to,dc,tot){if(to<4)return false;c.cult.trib={to,dc,wave:0,waves:to-2,log:[`The save: ${tot} against DC ${dc}. The clouds gather.`]};cultSave(c);toast(`${tot} against DC ${dc}: the breakthrough holds, and the heavens answer. A tribulation of ${to-2} waves.`);murimTribOpen(c.id);return true}
const murimHP=c=>{const max=+c.hpMax||0;return {max,hp:c.hp===''||c.hp==null?max:+c.hp||0}};
function murimTribBoxHTML(c){const T=c.cult.trib;if(!T)return '';return `<div class="cu-dev cu-trib"><b>Heavenly tribulation.</b> Wave ${T.wave} of ${T.waves} survived on the way to ${esc(CU().realms[T.to-1][0])}. <button class="btn primary sh-noprint" type="button" onclick="murimTribOpen('${c.id}')">Face the next wave</button></div>`}
function murimTribOpen(id){const c=PARTY.find(x=>x.id===id),T=c&&c.cult&&c.cult.trib;if(!T)return;const H=murimHP(c),L=murimLin(c);
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">Heavenly tribulation: ${esc(CU().realms[T.to-1][0])}</h3><p class="note" style="margin:0 0 8px">${esc(CU().tribulation)}</p>
    <p><b>Wave ${T.wave+1} of ${T.waves}.</b> Hit points ${H.hp} / ${H.max}${+c.tempHp?` (+${+c.tempHp} temporary)`:''}. Each wave: ${Math.ceil(H.max/4)} lightning damage, a Constitution save DC ${T.dc} halves it${L&&L.trib?`; ${esc(L.n)} adds +${L.trib}`:''}${c.cult.ward?'; the dragon core turns one wave aside':''}.</p>
    <ol class="sh-ul cu-tlog">${T.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
    <div style="margin-top:10px"><button class="btn primary" type="button" id="cu-wave" onclick="murimTribWave('${c.id}')">Face wave ${T.wave+1}</button></div>`)}
function murimTribWave(id){const c=PARTY.find(x=>x.id===id),T=c&&c.cult&&c.cult.trib;if(!T)return;const H=murimHP(c),L=murimLin(c),save=(+((c.saveB||{}).con)||abMod(c,'con'))+(L&&L.trib||0),die=1+Math.floor(Math.random()*20),tot=die+save,ok=tot>=T.dc;
  let dmg=Math.ceil(Math.max(1,H.max)/4);if(ok)dmg=Math.floor(dmg/2);if(c.cult.ward){dmg=0;delete c.cult.ward}
  let tmp=+c.tempHp||0;const soak=Math.min(tmp,dmg);if(soak){c.tempHp=tmp-soak}const hp=Math.max(0,H.hp-(dmg-soak));c.hp=hp;T.wave++;
  T.log.push(`Wave ${T.wave}: save ${tot} (${ok?'halved':'failed'}), ${dmg} lightning damage${soak?` (${soak} on temporary hit points)`:''}; ${hp} hit points left.`);
  const log=store.get('dicelog',[]);log.unshift({e:'Tribulation wave '+T.wave+' · Con save',t:tot,r:[die],mod:save});store.set('dicelog',log.slice(0,50));
  if(hp<=0){const to=T.to;delete c.cult.trib;murimDev(c,1);openModal();cultSave(c);toast(`The lightning takes ${c.name||'them'} down: the breakthrough to ${CU().realms[to-1][0]} fails${c.cult.dev?' and the qi deviates':''}.`);return}
  if(T.wave>=T.waves){const to=T.to;c.cult.realm=to;delete c.cult.trib;openModal();cultSave(c);toast(`The clouds part. ${c.name||'They'} reach${c.name?'es':''} ${CU().realms[to-1][0]}, a ${cultRank(c)} martial artist.`);if(typeof inboxPush==='function')inboxPush(`${c.name||'A character'} survived the tribulation to ${CU().realms[to-1][0]}`,'sheet');return}
  saveParty();murimTribOpen(id)}
// ── the rules, on the Classes page (and in the Central Archives' books) ──
function murimRulesHTML(){const C=CU();if(!C||!C.lineages)return '';
  return `<h4>Lineages and inheritances</h4><p>A lineage is in the blood, or the residual will of someone older. A cultivator has one at most, and the DM grants it: at the start, or from an inheritance, a fallen master's cave with a trial at its door.</p><ul class="sh-ul">${C.lineages.map(l=>`<li><b>${esc(l.n)}</b> <small>${esc(l.how)}</small> ${esc(l.text)}</li>`).join('')}</ul>
    <h4>Sect life</h4><p>A sect pays in contribution: sect quests, duels won in its name, gifts to its treasury. Contribution raises your rank and buys from the sect's pavilion (the sheet's Exchange).</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Rank</th><th class="num">Contribution</th><th>What it opens</th></tr></thead><tbody>${C.sectRanks.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td class="num">${fmt(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">The pavilion: ${C.pavilion.map(x=>`${esc(x[0])} (${x[1]})`).join(', ')}. A pill from the pavilion has a bonus of 1 + your realm.</p>
    <h4>Spirit herbs and beasts</h4><p>Herbs refine pills like an organ does, by their age: ${C.herbAges.map(a=>`${esc(a[0])} +${a[1]}`).join(', ')}. In the pack, write a herb as <i>Herb: Frostvein Lotus (1,000-year)</i> and a beast core as <i>Core: Thunder Hawk</i>.</p>
    <ul class="sh-ul">${C.herbs.map(h=>`<li><b>${esc(h[0])}</b> (${esc(h[1])}): ${esc(h[2])}</li>`).join('')}</ul>
    <div class="tablewrap"><table class="t"><thead><tr><th>Spirit beast</th><th>Realm</th><th>Where</th><th>In a fight</th><th>Its core</th></tr></thead><tbody>${C.beasts.map(b=>`<tr><td><b>${esc(b[0])}</b></td><td>${esc(C.realms[b[1]-1][0])}</td><td>${esc(b[2])}</td><td>${esc(b[3])}</td><td>${esc(b[4])}</td></tr>`).join('')}</tbody></table></div>
    <h4>Duels and face</h4><p>${esc(C.duels)}</p><p class="note">Face: ${C.face.map(f=>`${f[0]>0?'+':''}${f[0]} ${esc(f[1])}`).join(' · ')}.</p>
    <h4>Sworn siblings and dual cultivation</h4><ul class="sh-ul">${C.bonds.map(b=>`<li><b>${esc(b[1])}</b>. ${esc(b[2])}</li>`).join('')}</ul>
    <h4>Heavenly tribulations</h4><p>${esc(C.tribulation)}</p>
    <h4>The Murim continent</h4><div class="tablewrap"><table class="t"><thead><tr><th>Region</th><th>The land</th><th>Who holds it</th><th>A rumour</th></tr></thead><tbody>${C.regions.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>`}
// ── DM tools, part two: an inheritance, a sect quest, a spirit beast, a rumour ──
function murimPartyRealm(){const R=CU().realms,P=PARTY.filter(c=>c&&c.level);if(!P.length)return 1;const cs=P.filter(cultOn);if(cs.length)return Math.max(...cs.map(cultRealm));
  const L=Math.round(P.reduce((a,c)=>a+(+c.level||1),0)/P.length);let r=1;R.forEach((x,i)=>{if(L>=x[1])r=i+1});return r}
const murimPick=a=>a[Math.floor(Math.random()*a.length)];
function murimHerbRoll(r){const C=CU(),a=C.herbAges[Math.max(0,Math.min(C.herbAges.length-1,Math.floor((r-1)/1.5)))];return 'Herb: '+murimPick(C.herbs)[0]+' ('+a[0]+')'}
function murimInherit(){const C=CU(),I=C.inheritance,r=murimPartyRealm(),pool=C.manuals.filter(m=>m[3]===Math.min(6,r+1)||m[3]===r);
  MURIM.inh={place:murimPick(I.places),trial:murimPick(I.trials),master:murimPick(I.masters),manual:(murimPick(pool)||C.manuals[0])[0],herb:murimHerbRoll(r+1),heir:Math.random()<1/3};murimSave2()}
function murimQuest(){const C=CU(),r=murimPartyRealm(),i=Math.floor(Math.random()*C.quests.length);MURIM.quest={i,r,pts:C.quests[i][2]*r};murimSave2()}
function murimQuestAward(){const Q=MURIM.quest;if(!Q)return;const who=PARTY.filter(c=>cultOn(c)&&c.cult.sect);if(!who.length){toast('No one in the party belongs to a sect');return}
  who.forEach(c=>{c.cult.contrib=murimContrib(c)+Q.pts});saveParty();toast(`${Q.pts} contribution each to ${who.map(c=>c.name).join(', ')}`)}
function murimBeast(){const C=CU(),r=murimPartyRealm(),pool=C.beasts.filter(b=>b[1]<=r),best=pool.filter(b=>b[1]>=r-1),b=murimPick(best.length?best:pool.length?pool:C.beasts);
  const L=PARTY.length?Math.round(PARTY.reduce((a,c)=>a+(+c.level||1),0)/PARTY.length):r*15,t=Math.max(1,Math.min(11,Math.ceil(L/10)));
  const mons=(typeof MONSTERS!=='undefined'?MONSTERS:[]).filter(m=>m.sb&&REALM[m.realm]&&REALM[m.realm].tier===t&&/beast|monstrosity|dragon/i.test(String(m.sb.ty||m.grp||''))),mon=mons.length?murimPick(mons).n:'';
  MURIM.beast={n:b[0],mon,herb:murimHerbRoll(b[1])};murimSave2()}
function murimEvent(){const C=CU();MURIM.ev={e:murimPick(C.events),reg:murimPick(C.regions)[0]};murimSave2()}
function murimGiveItem(sel,item){const c=PARTY.find(x=>x.id===(($(sel)||{}).value));if(!c||!item)return;invAdd(c,item,1,false,true);saveParty();toast(`${item.replace(/^\w+: /,'')} to ${c.name||'them'}`)}
var murimSave2=()=>{store.set('murim',MURIM);const el=$('murim-dm2');if(el)el.outerHTML=murimDM2HTML()};
function murimDM2HTML(){if(!dmUnlocked()||!CU()||!CU().lineages)return '';const C=CU(),I=MURIM.inh,Q=MURIM.quest,B=MURIM.beast,E=MURIM.ev,bm=B&&B.mon&&typeof MONSTERS!=='undefined'&&MONSTERS.find(m=>m.n===B.mon),Bd=B&&C.beasts.find(x=>x[0]===B.n);
  const who=id=>PARTY.length?`<select class="sel" id="${id}" aria-label="Give to">${PARTY.map(c=>`<option value="${c.id}">${esc(c.name||'?')}</option>`).join('')}</select>`:'';
  return `<div class="panel" id="murim-dm2" style="margin-top:12px;border-color:var(--acc)"><h4 style="margin:0 0 8px">Murim tools (DM): inheritances, quests, beasts, rumours</h4>
    <p class="note" style="margin:0 0 8px">Pitched at the party's realm (${esc(C.realms[murimPartyRealm()-1][0])}).</p>
    <div class="cu-grid">
      <div><button class="btn" type="button" onclick="murimInherit()">An inheritance</button>${I?`<div class="note" style="margin:6px 0 0">The legacy of ${esc(I.master)}, in ${esc(I.place)}. <b>Trial:</b> ${esc(I.trial)} <b>Inside:</b> the ${esc(I.manual)} manual, a ${esc(I.herb.replace(/^Herb: /,''))}${I.heir?', and the master\'s residual will (the Heir of a Fallen Master lineage, for whoever claims it)':''}.
        <span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${who('mi-who')}<button class="btn" type="button" onclick="murimGiveItem('mi-who','Manual: '+MURIM.inh.manual)">Give the manual</button><button class="btn" type="button" onclick="murimGiveItem('mi-who',MURIM.inh.herb)">Give the herb</button></span></div>`:''}</div>
      <div><button class="btn" type="button" onclick="murimQuest()">A sect quest</button>${Q?`<div class="note" style="margin:6px 0 0"><b>${esc(C.quests[Q.i][0])}.</b> ${esc(C.quests[Q.i][1])} <b>The catch:</b> ${esc(C.quests[Q.i][3])} <b>Reward:</b> ${Q.pts} contribution. <button class="btn" type="button" onclick="murimQuestAward()">Award it to the party's sect members</button></div>`:''}</div>
      <div><button class="btn" type="button" onclick="murimBeast()">A spirit beast</button>${B&&Bd?`<div class="note" style="margin:6px 0 0"><b>${esc(Bd[0])}</b> (${esc(C.realms[Bd[1]-1][0])}), from ${esc(Bd[2])}. ${esc(Bd[3])} It guards a ${esc(B.herb.replace(/^Herb: /,''))}. ${bm?`Use the stat block of ${typeof refChip==='function'?refChip(bm,esc(bm.n)):esc(bm.n)}, with its core's power.`:''} <b>Its core:</b> ${esc(Bd[4])}
        <span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${who('mb-who')}<button class="btn" type="button" onclick="murimGiveItem('mb-who','Core: '+MURIM.beast.n)">Give the core</button><button class="btn" type="button" onclick="murimGiveItem('mb-who',MURIM.beast.herb)">Give the herb</button></span></div>`:''}</div>
      <div><button class="btn" type="button" onclick="murimEvent()">A rumour of the martial world</button>${E?`<div class="note" style="margin:6px 0 0"><b>${esc(E.reg)}:</b> ${esc(E.e)}</div>`:''}</div>
    </div></div>`}
