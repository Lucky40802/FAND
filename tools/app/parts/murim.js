// ════════════════════════════════════════════════════════════════
//  Murim, part two (campaign owner's request, 2026-12-01): lineages and inheritances, sect life (contribution, ranks, the
//  pavilion, sect quests), spirit herbs and beasts (herbs refine pills, beast cores are absorbed), duels and face, sworn
//  siblings and dual cultivation, heavenly tribulations, and the regions and rumours of the Murim continent. Stored on
//  c.cult: lineage, contrib, face, duels[], bonds[{id,k}], trib{to,dc,wave,waves,log}, chamber, ward, lentR.
// ════════════════════════════════════════════════════════════════
const murimLin=c=>{const k=c&&c.cult&&c.cult.lineage;return k?(CU().lineages||[]).find(l=>l.k===k)||null:null};
const murimLinMana=c=>{const L=murimLin(c),r=cultRealm(c);return L&&L.mana&&r>=2?L.mana*r:0};   // the Ninefold Vessel fills once the meridians open
const MURIM_AGE=/^(?:Herb: )?(.+) \(([\d,]+-year)\)$/;   // a herb of the vault ("Frostvein Lotus (1,000-year)"), or an older "Herb: …" note
// herbs and beast cores in the pack: "Herb: Frostvein Lotus (1,000-year)", "Core: Thunder Hawk"
function murimHerbsHeld(c){const A=CU().herbAges||[];return (c.inv||[]).map(([n])=>{const m=MURIM_AGE.exec(String(n)),a=m&&A.find(x=>x[0]===m[2]);return a&&(CU().herbs||[]).some(h=>h[0]===m[1])?{n:String(n),name:m[1],age:a[0],b:a[1]}:null}).filter(Boolean)}
function murimCoresHeld(c){return (c.inv||[]).map(([n])=>/^Core: (.+)$/.exec(String(n))).filter(Boolean).map(m=>(CU().beasts||[]).find(b=>b[0]===m[1])).filter(Boolean)}
function murimUse(c,n){const r=(c.inv||[]).find(z=>lc(z[0])===lc(n));if(!r)return false;r[1]=(+r[1]||0)-1;if(r[1]<=0)c.inv=c.inv.filter(z=>z!==r);return true}
// ── sect life ──
const murimContrib=c=>Math.max(0,+((c.cult||{}).contrib)||0);
function murimSectRank(c){const R=CU().sectRanks||[],v=murimContrib(c);let i=0;R.forEach((r,k)=>{if(v>=r[1])i=k});return i}
const MURIM_MRANK=['Third-rate','Second-rate','First-rate','Peak','Transcendent','Divine'];
function murimSectHTML(c){const C=CU(),K=c.cult;if(!K.sect)return '';const R=C.sectRanks,i=murimSectRank(c),nx=R[i+1],dm=dmUnlocked(),v=murimContrib(c);
  return `${murimBoardHTML(c)}<div class="note cu-sect"><b>Sect rank:</b> ${esc(R[i][0])} · ${fmt(v)} contribution${nx?` <small>(${esc(nx[0])} at ${fmt(nx[1])})</small>`:''}<br><small>${esc(R[i][2])}</small>
    ${!K.founded&&(i>=4||dm)?`<button class="btn sh-noprint" type="button" style="margin-top:4px" onclick="murimFoundOpen('${c.id}')">Found your own sect</button>`:''}
    ${dm?`<span class="sh-noprint" style="display:flex;gap:4px;margin-top:4px"><input class="sel" type="number" min="0" style="width:7em" aria-label="Contribution" value="${v}" onchange="cultSet('${c.id}','contrib',Math.max(0,+this.value||0))"><small>The DM awards contribution.</small></span>`:''}
    <span class="sh-noprint" style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap"><select class="sel" id="cu-pv-${c.id}" aria-label="The sect's pavilion">${C.pavilion.map((x,k)=>`<option value="${k}"${x[1]>v?' disabled':''}>${esc(x[0])} · ${x[1]}</option>`).join('')}</select><button class="btn" type="button" onclick="murimPavilion('${c.id}')">Exchange</button></span>${C.sects.some(x=>x[0]===K.sect)?`<br><small>The party's standing with the ${esc(K.sect)}: <b>${SECT_STAND_W[sectStandGet(K.sect)+3]}</b>.</small>`:''}</div>${sectStandHTML(dm)}`}
function murimPavilion(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const C=CU(),P=C.pavilion[+(($('cu-pv-'+id)||{}).value)||0],v=murimContrib(c);if(!P)return;
  if(P[1]>v){toast(`${P[0]} costs ${P[1]} contribution; ${v} earned`);return}
  if(P[2]==='manual'){const need=MURIM_MRANK.indexOf(P[3]);if(murimSectRank(c)<need){toast(`${P[3]} manuals open to a ${C.sectRanks[need][0]}`);return}
    const known=new Set((c.cult.arts||[]).concat(cultManualsHeld(c))),pool=C.manuals.concat(murimWritten().filter(m=>m[2]===c.cult.sect)).filter(m=>m[1]===P[3]&&!known.has(m[0])),own=pool.filter(m=>m[2]===c.cult.sect),M=(own.length?own:pool)[Math.floor(Math.random()*(own.length||pool.length))];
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
    <label class="note">Their sect<select class="sel" id="md-s"><option value="">None, or not known</option>${C.sects.map(x=>`<option>${esc(x[0])}</option>`).join('')}</select></label>
    <label class="note">Result<select class="sel" id="md-x"><option value="won">Won</option><option value="lost">Lost</option><option value="refused">Refused the challenge</option></select></label></div>
    <div style="margin-top:10px"><button class="btn primary" type="button" onclick="murimDuel('${c.id}')">Record it</button></div>`)}
// face from a duel: beat a higher rank +2, an equal +1, a lower rank 0 (two ranks below: -1); lose to a higher rank 0, an
// equal -1, a lower rank -2; refusing a challenge -1
function murimDuelFace(mine,theirs,res){const d=theirs-mine;if(res==='refused')return -1;if(res==='won')return d>=1?2:d===0?1:d<=-2?-1:0;return d>=1?0:d===0?-1:-2}
function murimDuel(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const o=String(($('md-o')||{}).value||'').trim().slice(0,60),r=+(($('md-r')||{}).value)||0,res=($('md-x')||{}).value||'won',t=($('md-t')||{}).value||'',d=murimDuelFace(martialRankIdx(+c.level||1),r,res);
  const K=c.cult,was=murimFace(c);K.face=Math.max(-3,Math.min(5,was+d));const sc=($('md-s')||{}).value||'';K.duels=[{o,r,res,t,d,sc}].concat(K.duels||[]).slice(0,10);murimLog(c,'⚔',`${res==='refused'?'Refused a challenge':res==='won'?'Won a duel':'Lost a duel'}${o?' against '+o:''}${sc?' of the '+sc:''} (${t.toLowerCase()})`);openModal();cultSave(c);if(sc&&res==='won'&&sc!==K.sect)sectStandAdd(sc,-1,'its disciple was beaten',false);toast(`${res==='refused'?'Refused':res==='won'?'Won':'Lost'}${o?' against '+o:''}: face ${d>0?'+':''}${d} (${murimFaceName(murimFace(c))})`)}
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
  if(hp<=0){const to=T.to;delete c.cult.trib;murimDev(c,1);murimLog(c,'⚡',`Fell to the tribulation of ${CU().realms[to-1][0]}`);openModal();cultSave(c);toast(`The lightning takes ${c.name||'them'} down: the breakthrough to ${CU().realms[to-1][0]} fails${c.cult.dev?' and the qi deviates':''}.`);return}
  if(T.wave>=T.waves){const to=T.to;c.cult.realm=to;delete c.cult.trib;murimLog(c,'⚡',`Survived the heavenly tribulation and reached ${CU().realms[to-1][0]}`);openModal();cultSave(c);toast(`The clouds part. ${c.name||'They'} reach${c.name?'es':''} ${CU().realms[to-1][0]}, a ${cultRank(c)} martial artist.`);if(typeof inboxPush==='function')inboxPush(`${c.name||'A character'} survived the tribulation to ${CU().realms[to-1][0]}`,'sheet');return}
  saveParty();murimTribOpen(id)}
// ── the rules, on the Classes page (and in the Central Archives' books) ──
function murimRulesHTML(){const C=CU();if(!C||!C.lineages)return '';
  return `<h4>Building further</h4><p>The technique builder starts from a template or a manual you know, or from a description. From Core Formation a technique can take a <b>second aspect</b> (its own mana + 1): both riders apply, and some pairs make a combo. Sweep and Palm can take a <b>shape</b> (${(C.shapes||[]).map(x=>esc(x[1])+(x[2]?' +'+x[2]:'')).join(', ')}). At the anvil, <b>bind a catalyst</b> from the pack, used up: a mana core adds a power die; a herb of the technique's element makes it 1 mana cheaper, any other herb +1 save DC. A technique grows with use: ${(C.mastery||[]).slice(1).map(m=>`<b>${esc(m[1])}</b> at ${m[0]} uses (${esc(m[2])})`).join(', ')}.</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Combo</th><th>Aspects</th><th>What it adds</th></tr></thead><tbody>${(C.combos||[]).map(x=>`<tr><td><b>${esc(x[2])}</b></td><td>${esc([x[0],x[1]].map(k=>(C.aspects.find(a=>a[0]===k)||[,k])[1]).join(' + '))}</td><td>${esc(x[3])}</td></tr>`).join('')}</tbody></table></div>
    <h4>Clashing techniques</h4><p>When both sides use a technique in the same round and one aspect beats the other, the techniques clash: the stronger rolls one more power die and the weaker one's extra damage is halved. The combat tracker shows it.</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Stronger</th><th>Weaker</th><th>Why</th></tr></thead><tbody>${(C.clash||[]).map(x=>`<tr><td><b>${esc((C.aspects.find(a=>a[0]===x[0])||[,x[0]])[1])}</b></td><td>${esc((C.aspects.find(a=>a[0]===x[1])||[,x[1]])[1])}</td><td>${esc(x[2])}</td></tr>`).join('')}</tbody></table></div>
    <h4>The pill furnace</h4><p>Up to three spirit herbs go into one pill: its bonus is the best herb's plus half the rest (no more than 3 + twice your realm, unless one herb alone is stronger). Roll d20 + Wisdom + realm against 8 + 2 for each herb + 2 for each step a herb's age is beyond your realm. Beat it by 5 for a pure pill; make it and the pill carries 1 impurity; miss by less than 5 for a cloudy pill (bonus −2, 2 impurity); miss by 5 or more and the furnace bursts: the herbs are lost and you take 1d6 fire damage a realm. Impurity comes with the pill when it is taken (a Marrow Cleansing Pill purges it).</p>
    <h4>Talisman supplies</h4><p>Every talisman needs a sheet of ${esc(((C.talSupplies||[])[0]||['Talisman Paper'])[0])}, and a talisman of 1st level or higher needs ink for its level: ${(C.talSupplies||[]).filter(t=>t[2]).map(t=>`${esc(t[0])} (up to ${ORDN(t[2])})`).join(', ')}. The continent's shops sell them; ready talismans, the party's own designs among them, turn up in shops and loot (a found talisman tears at DC 11 + its level).</p>
    <h4>Standing with the sects</h4><p>The party's standing with each sect runs from blood enemies (−3) to sworn friends (+3), beside its standing with the Jianghu's factions. Joining a sect makes it friendly; a sect quest done raises it; beating its disciple in a duel lowers it; a war makes it a blood enemy. Whatever raises a sect lowers its rival, and the other way round.</p>
    <h4>Tournament prizes</h4><p>The DM chooses the champion's prize: a manual of their realm, a Breakthrough Pill, a talisman, an old herb, or honour alone (one more face). The champion gains face and the honour on their journal, and a faction that hosted the tournament thinks better of the party.</p>
    <h4>Lineages and inheritances</h4><p>A lineage is in the blood, or the residual will of someone older. A cultivator has one at most, and the DM grants it: at the start, or from an inheritance, a fallen master's cave with a trial at its door.</p><ul class="sh-ul">${C.lineages.map(l=>`<li><b>${esc(l.n)}</b> <small>${esc(l.how)}</small> ${esc(l.text)}</li>`).join('')}</ul>
    <h4>Sect life</h4><p>A sect pays in contribution: sect quests, duels won in its name, gifts to its treasury. Contribution raises your rank and buys from the sect's pavilion (the sheet's Exchange).</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Rank</th><th class="num">Contribution</th><th>What it opens</th></tr></thead><tbody>${C.sectRanks.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td class="num">${fmt(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">The pavilion: ${C.pavilion.map(x=>`${esc(x[0])} (${x[1]})`).join(', ')}. A pill from the pavilion has a bonus of 1 + your realm.</p>
    <h4>Spirit herbs and beasts</h4><p>Herbs refine pills like an organ does, by their age: ${C.herbAges.map(a=>`${esc(a[0])} +${a[1]}`).join(', ')}. Every herb is a material of the vault in four ages (<i>Frostvein Lotus (1,000-year)</i>), found on the Murim continent; its beasts are in the Bestiary, with their cores. A named beast core in the pack (<i>Core: Thunder Hawk</i>) is absorbed from the sheet.</p>
    <ul class="sh-ul">${C.herbs.map(h=>`<li><b>${esc(h[0])}</b> (${esc(h[1])}): ${esc(h[2])}</li>`).join('')}</ul>
    <div class="tablewrap"><table class="t"><thead><tr><th>Spirit beast</th><th>Realm</th><th>Where</th><th>In a fight</th><th>Its core</th></tr></thead><tbody>${C.beasts.map(b=>`<tr><td><b>${esc(b[0])}</b></td><td>${esc(C.realms[b[1]-1][0])}</td><td>${esc(b[2])}</td><td>${esc(b[3])}</td><td>${esc(b[4])}</td></tr>`).join('')}</tbody></table></div>
    <h4>Duels and face</h4><p>${esc(C.duels)}</p><p class="note">Face: ${C.face.map(f=>`${f[0]>0?'+':''}${f[0]} ${esc(f[1])}`).join(' · ')}.</p>
    <h4>Sworn siblings and dual cultivation</h4><ul class="sh-ul">${C.bonds.map(b=>`<li><b>${esc(b[1])}</b>. ${esc(b[2])}</li>`).join('')}</ul>
    <h4>Heavenly tribulations</h4><p>${esc(C.tribulation)}</p>
    ${typeof SCHOOL_INFO!=='undefined'&&SCHOOL_INFO.Talisman?`<h4>The Talisman school</h4><p>${esc(SCHOOL_INFO.Talisman[0])} ${esc(SCHOOL_INFO.Talisman[1])}</p><p class="note">A talisman is inscribed in an hour with a spell slot of its level (a cantrip needs none) and ${gp(5)} of ink a level; the slot stays spent until the talisman is torn, and a caster keeps up to twice their proficiency bonus inscribed at once. Whoever carries it tears it as an action, at the inscriber's save DC and spell attack. ${(typeof SP!=='undefined'?SP:[]).filter(x=>x.sc==='Talisman').length} talismans, cantrips to 9th level, are on the Spells page.</p>`:''}
    <h4>The Murim continent</h4><div class="tablewrap"><table class="t"><thead><tr><th>Region</th><th>The land</th><th>Who holds it</th><th>A rumour</th></tr></thead><tbody>${C.regions.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>`}
// ── DM tools, part two: an inheritance, a sect quest, a spirit beast, a rumour ──
function murimPartyRealm(){const R=CU().realms,P=PARTY.filter(c=>c&&c.level);if(!P.length)return 1;const cs=P.filter(cultOn);if(cs.length)return Math.max(...cs.map(cultRealm));
  const L=Math.round(P.reduce((a,c)=>a+(+c.level||1),0)/P.length);let r=1;R.forEach((x,i)=>{if(L>=x[1])r=i+1});return r}
const murimPick=a=>a[Math.floor(Math.random()*a.length)];
function murimHerbRoll(r){const C=CU(),a=C.herbAges[Math.max(0,Math.min(C.herbAges.length-1,Math.floor((r-1)/1.5)))];return murimPick(C.herbs)[0]+' ('+a[0]+')'}
function murimInherit(){const C=CU(),I=C.inheritance,r=murimPartyRealm(),pool=C.manuals.filter(m=>m[3]===Math.min(6,r+1)||m[3]===r);
  MURIM.inh={place:murimPick(I.places),trial:murimPick(I.trials),master:murimPick(I.masters),manual:(murimPick(pool)||C.manuals[0])[0],herb:murimHerbRoll(r+1),heir:Math.random()<1/3};murimSave2()}
function murimQuest(){const C=CU(),r=murimPartyRealm(),i=Math.floor(Math.random()*C.quests.length);MURIM.quest={i,r,pts:C.quests[i][2]*r};murimSave2()}
function murimQuestAward(){const Q=MURIM.quest;if(!Q)return;const who=PARTY.filter(c=>cultOn(c)&&c.cult.sect);if(!who.length){toast('No one in the party belongs to a sect');return}
  who.forEach(c=>{c.cult.contrib=murimContrib(c)+Q.pts});saveParty();toast(`${Q.pts} contribution each to ${who.map(c=>c.name).join(', ')}`)}
function murimBeast(){const C=CU(),r=murimPartyRealm(),pool=C.beasts.filter(b=>b[1]<=r),best=pool.filter(b=>b[1]>=r-1),b=murimPick(best.length?best:pool.length?pool:C.beasts);
  const L=PARTY.length?Math.round(PARTY.reduce((a,c)=>a+(+c.level||1),0)/PARTY.length):r*15,t=Math.max(1,Math.min(11,Math.ceil(L/10)));
  // a beast of the Jianghu near the party's level first (its own stat block, rank and core), else a beast of the Bestiary at the party's realm tier
  const M=typeof MONSTERS!=='undefined'?MONSTERS:[],lvOf=m=>typeof monLevel==='function'?monLevel(m):0,jh=M.filter(m=>m.jh&&m.sb&&Math.abs(lvOf(m)-L)<=8&&/beast|monstrosity|dragon|plant|elemental/i.test(String(m.sb.ty||m.body||m.grp||'')));
  const mons=jh.length?jh:M.filter(m=>m.sb&&REALM[m.realm]&&REALM[m.realm].tier===t&&/beast|monstrosity|dragon/i.test(String(m.sb.ty||m.grp||''))),mon=mons.length?murimPick(mons).n:'';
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
      <div><button class="btn" type="button" onclick="murimQuest()">A sect quest</button>${Q?`<div class="note" style="margin:6px 0 0"><b>${esc(C.quests[Q.i][0])}.</b> ${esc(C.quests[Q.i][1])} <b>The catch:</b> ${esc(C.quests[Q.i][3])} <b>Reward:</b> ${Q.pts} contribution. <button class="btn" type="button" onclick="murimQuestAward()">Award it to the party's sect members</button>${murimBoardSects().length?`<span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px"><select class="sel" id="mq-sect" aria-label="Sect board">${murimBoardSects().map(n=>`<option>${esc(n)}</option>`).join('')}</select><button class="btn" type="button" onclick="murimBoardPost()">Post it on the sect's board</button></span>`:''}</div>`:''}</div>
      <div><button class="btn" type="button" onclick="murimBeast()">A spirit beast</button>${B&&Bd?`<div class="note" style="margin:6px 0 0"><b>${esc(Bd[0])}</b> (${esc(C.realms[Bd[1]-1][0])}), from ${esc(Bd[2])}. ${esc(Bd[3])} It guards a ${esc(B.herb.replace(/^Herb: /,''))}. ${bm?`Use the stat block of ${typeof refChip==='function'?refChip(bm,esc(bm.n)):esc(bm.n)}${bm.jh?' (a beast of the Jianghu)':''}, with its core's power. <button class="btn" type="button" onclick="murimBeastFight()">Add to the combat tracker</button>`:''} <b>Its core:</b> ${esc(Bd[4])}
        <span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${who('mb-who')}<button class="btn" type="button" onclick="murimGiveItem('mb-who','Core: '+MURIM.beast.n)">Give the core</button><button class="btn" type="button" onclick="murimGiveItem('mb-who',MURIM.beast.herb)">Give the herb</button></span></div>`:''}</div>
      <div><span style="display:flex;gap:4px;flex-wrap:wrap;align-items:center"><button class="btn primary" type="button" onclick="murimStarter()">Start a Murim campaign</button><label class="note" style="margin:0">at level <input class="sel" id="ms-lv" type="number" min="1" max="100" value="5" style="width:4.5em"></label></span>${MURIM.starter?`<div class="note" style="margin:6px 0 0">Made for the ${esc(MURIM.starter.sect)}: ${MURIM.starter.names.map(esc).join(', ')}. A first quest is on the sect's board, and a rumour is below. <a href="${pageUrl('party')}" data-go="party">Open the Party page</a>.</div>`:''}</div>
      <div><span style="display:flex;gap:4px;flex-wrap:wrap"><select class="sel" id="mf-reg" aria-label="Region">${C.regions.map(r=>`<option>${esc(r[0])}</option>`).join('')}</select>${who('mf-who')}<button class="btn" type="button" onclick="murimForage()">Forage for herbs</button></span>${MURIM.forage?`<div class="note" style="margin:6px 0 0"><b>${esc(MURIM.forage.reg)}:</b> ${esc(MURIM.forage.msg)}</div>`:''}</div>
      <div><button class="btn" type="button" onclick="murimEvent()">A rumour of the martial world</button>${E?`<div class="note" style="margin:6px 0 0"><b>${esc(E.reg)}:</b> ${esc(E.e)}</div>`:''}</div>
      <div style="grid-column:1/-1"><button class="btn" type="button" onclick="murimAdventure()">${MURIM.adv?'Another':'A'} starter adventure</button> <small class="note" style="margin:0">three acts for the party: the road in, a herb and its guardian, a tournament</small>${murimAdvHTML()}</div>
      <div><b>Talismans</b> <small class="note" style="margin:0">supplies, or a ready talisman (the party's own designs too)</small><span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px"><select class="sel" id="tal-sup-n" aria-label="What to give">${(C.talSupplies||[]).map(t=>`<option>${esc(t[0])}</option>`).join('')}<optgroup label="Ready talismans">${talReady().map(t=>`<option value="Talisman: ${esc(t.n)}">${esc(t.n)}${t.custom?' (by '+esc(t.by)+')':''}</option>`).join('')}</optgroup></select><input class="sel" id="tal-sup-q" type="number" min="1" max="99" value="5" style="width:4.5em" aria-label="How many">${who('tal-sup-who')}<button class="btn" type="button" onclick="talGiveSupply('tal-sup-who')">Give</button></span></div>
    </div>${sectStandHTML(true)}</div>`}

// ── the combat tracker (2026-12-01): a cultivator's mana and techniques on their row, and a heavenly tribulation as a hazard
// in the turn order (its lightning strikes on its turn; the waves left are its "HP") ──
function cbCultHTML(x){if(x.trib)return cbTribRowHTML(x);if(!x.pc)return x.tech&&x.tech.length?cbEnemyTechHTML(x):'';const c=PARTY.find(p=>p.id===x.pc);if(!c||!cultOn(c))return '';const left=cultLeft(c),max=cultMax(c);
  const T=(c.cult.tech||[]).map((t,i)=>({t,i,art:0})).concat((c.cult.arts||[]).map((n,i)=>({t:cultArtTech(n),i,art:1})).filter(o=>o.t));
  return `<details class="cb-cu"><summary><span class="b blue" title="Mana">${left} / ${max} mana</span>${c.cult.trib?' <span class="b gold">Tribulation</span>':''}</summary><div class="cb-cub">
    ${T.map(o=>{const k=cultCostFor(c,o.t),d=cultDice(c,o.t);return `<button type="button" class="btn" onclick="cbCultUse('${c.id}',${o.i},${o.art})"${left<k?' disabled':''} title="${esc(cultText(c,o.t))}">${esc(o.t.name)} <small>${k}${d?' · '+esc(d):''}</small></button>`}).join('')||'<small class="note" style="margin:0">No techniques yet</small>'}
    <button type="button" class="btn" onclick="cultSpend('${c.id}',1);renderCombat()" aria-label="Spend 1 mana">−1</button><button type="button" class="btn" onclick="cultSpend('${c.id}',-1);renderCombat()" aria-label="Regain 1 mana">+1</button>
    ${c.cult.trib&&!CB.list.some(y=>y.trib===c.id)?`<button type="button" class="btn primary" onclick="cbTribAdd('${c.id}')">Bring down the tribulation</button>`:''}</div></details>`}
function cbCultUse(id,i,art){const c=PARTY.find(x=>x.id===id),t=c&&c.cult&&(art?cultArtTech((c.cult.arts||[])[i]):c.cult.tech[i]),u0=c&&c.cult&&+c.cult.used||0;cultUse(id,i,art);if(t&&c&&(+c.cult.used||0)>u0)cbClashNote('pc',c.name||'A cultivator',t.name,[t.aspect,t.aspect2].filter(Boolean));renderCombat()}
function cbTribRowHTML(x){const c=PARTY.find(p=>p.id===x.trib),T=c&&c.cult&&c.cult.trib;if(!T)return ' <small class="note" style="margin:0">The clouds have parted.</small>';
  return ` <span class="b gold">Hazard</span> <button type="button" class="btn primary" onclick="cbTribStrike('${x.id}')">Lightning: wave ${T.wave+1} of ${T.waves} on ${esc(c.name||'them')}</button>`}
function cbTribAdd(id){const c=PARTY.find(p=>p.id===id),T=c&&c.cult&&c.cult.trib;if(!T)return;const by=CB.list.find(y=>y.pc===id);
  CB.list.push({id:uid(),name:'Heavenly Tribulation',trib:id,init:(by?+by.init:0)+1,dex:0,hp:T.waves-T.wave,max:T.waves,ac:0,dodge:0,cond:[]});const cur=CB.list[CB.turn];CB.list=cbOrder(CB.list);CB.turn=Math.max(0,CB.list.indexOf(cur));saveCB();renderCombat();toast('The clouds gather over '+(c.name||'them')+': the tribulation acts just before them')}
function cbTribStrike(xid){const x=cbFind(xid);if(!x)return;const c=PARTY.find(p=>p.id===x.trib);if(!c||!c.cult.trib){cbDrop(xid);saveCB();renderCombat();return}
  murimTribWave(c.id);const T=c.cult.trib;if(T){openModal();x.hp=T.waves-T.wave;toast(T.log[T.log.length-1])}else cbDrop(xid);cbPullHP(CB);saveCB();renderCombat()}
// ── loot (2026-12-01): spirit herbs and manuals in treasure wherever the party cultivates (or on the Murim continent, in the
// Human Realm), herbs in alchemists' shops and manuals in the Human Realm's arcane curio shops ──
const murimAgeFor=lv=>lv<20?0:lv<45?1:lv<75?2:3;
const murimRealmFor=lv=>{let r=1;(CU().realms||[]).forEach((x,i)=>{if(lv>=x[1])r=i+1});return r};
function murimLoot(rn,lv,sz,R){const C=CU();if(!C||!C.herbs)return [];R=R||Math.random;if(rn!=='Human'&&!PARTY.some(c=>cultOn(c)))return [];const out=[],pk=a=>a[Math.floor(R()*a.length)];
  if(R()<[.25,.5,1][sz]){const a=C.herbAges[Math.min(C.herbAges.length-1,murimAgeFor(lv)+(sz===2&&R()<.3?1:0))];out.push(pk(C.herbs)[0]+' ('+a[0]+')')}
  if(R()<[.08,.15,.25][sz]){const L=talReady().filter(t=>t.lv<=Math.max(1,Math.ceil(Math.min(9,lv/10))));if(L.length)out.push('Talisman: '+pk(L).n)}
  if(C.talSupplies&&R()<[.1,.2,.3][sz]){const i=Math.min(C.talSupplies.length-1,R()<.5?0:Math.max(1,Math.ceil(Math.min(9,lv/10)/3)));out.push(C.talSupplies[i][0])}
  if(R()<[0,.15,.4][sz]){const r=murimRealmFor(lv),pool=C.manuals.filter(m=>m[3]===r),any=C.manuals.filter(m=>m[3]<=r),M=pk(pool.length?pool:any);if(M)out.push('Manual: '+M[0])}
  return out}
const MURIM_HERB_GP=[20,150,1200,10000],MURIM_MAN_GP={'Third-rate':60,'Second-rate':300,'First-rate':1500,'Peak':8000};
function murimShop(realm,kind,size,R){const C=CU();if(!C||!C.herbs)return [];const f=(typeof realmBase==='function'&&realmBase('Human'))?realmBase(realm)/realmBase('Human'):1,pk=a=>a.splice(Math.floor(R()*a.length),1)[0],out=[];
  if(kind==='alch'){const ages=[0,0,1,1,2][size]||0,pool=C.herbs.slice();for(let i=0;i<Math.min(pool.length,[0,1,2,3,4][size]||0);i++){const h=pk(pool),a=i===0&&size>=4?ages:Math.max(0,ages-(i?1:0));out.push({n:h[0]+' ('+C.herbAges[a][0]+')',sub:'Spirit herb · '+C.herbAges[a][0]+' · refines a +'+C.herbAges[a][1]+' pill',q:1+Math.floor(R()*(a?1:3)),price:Math.round(MURIM_HERB_GP[a]*f*SHOP_MARKUP*(0.85+R()*0.3))})}}
  if((kind==='arcane'||kind==='alch')&&realm==='Human'&&(C.talSupplies||[]).length&&size>=1){C.talSupplies.slice(0,Math.min(C.talSupplies.length,1+size)).forEach((t,i)=>{if(i&&R()<.4)return;const m=typeof findMat==='function'&&findMat(t[0]);out.push({n:t[0],sub:'Talisman supply · '+(t[2]?'inscribes up to level '+t[2]:'one sheet a talisman'),q:i?1+Math.floor(R()*3):5+Math.floor(R()*10),price:Math.round(((m&&m.price)||[2,10,60,400][i]||5)*f*SHOP_MARKUP*(0.85+R()*0.3))})})}
  if(kind==='arcane'&&realm==='Human'&&size>=2){const L=talReady();for(let i=0;i<Math.min(L.length,size-1);i++){const t=pk(L);out.push({n:'Talisman: '+t.n,sub:'A ready talisman · '+(t.lv?ORDN(t.lv):'cantrip')+' · DC '+talFoundDC(t.lv)+(t.custom?' · designed by '+t.by:''),q:1,price:Math.round(50*Math.max(1,t.lv*t.lv)*SHOP_MARKUP*(0.85+R()*0.3))})}}
  if(kind==='arcane'&&realm==='Human'){const ranks=['Third-rate','Second-rate','First-rate'].slice(0,[0,1,1,2,3][size]||1),pool=C.manuals.filter(m=>ranks.includes(m[1])&&!m[2]);for(let i=0;i<Math.min(pool.length,[0,1,1,2,2][size]||0);i++){const M=pk(pool);out.push({n:'Manual: '+M[0],sub:'Martial manual · '+M[1]+' · needs '+C.realms[M[3]-1][0],q:1,price:Math.round(MURIM_MAN_GP[M[1]]*SHOP_MARKUP*(0.85+R()*0.3))})}}
  return out}
function murimBeastFight(){const B=MURIM.beast,m=B&&B.mon&&MON_IDX.get(lc(B.mon));if(!m)return;const C=store.get('combat',{round:1,turn:0,list:[]}),x=monCombatant(m,0);x.name=B.n+' ('+m.n+')';C.list.push(x);store.set('combat',C);if(typeof CB!=='undefined')CB=C;toast(B.n+' waits in the combat tracker')}

// ── the party's own sect (2026-12-01): an Elder (or anyone, with the DM) founds a sect. It lives on the founder's
// character, so everyone in the campaign sees it: c.cult.founded = {name, side, seat, gp, disc:{outer,inner,core},
// rel:{sect: -3..3}, war:{vs, score, log}|null, log:[]}. The Party page shows it; members choose it as their sect. ──
const MURIM_SSTR={'Plum Peak Sect':10,'Stone Bell Temple':10,'Soft Water Sect':9,'Southern Summit Sect':10,'Ragged Banner Union':8,'Lin Needle Clan':7,'Night River Union':7,'Northern Wolf Clan':9,'Five Venoms Valley':7,'The Crimson Heaven Cult':14};
const MURIM_REL=['Enemy','Hostile','Wary','Neutral','Friendly','Allied','Sworn ally'];
function murimFounded(L){return (L||PARTY).filter(c=>c&&c.cult&&c.cult.founded&&c.cult.founded.name).map(c=>({c,S:c.cult.founded}))}
function murimFoundOpen(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">Found a sect</h3><p class="note" style="margin:0 0 8px">${esc(c.name||'They')} found${c.name?'s':''} a sect of their own. Party members can join it from their sheet (Sect), and the Party page keeps its treasury, disciples, standing and wars.</p>
    <div class="cu-grid"><label class="note">Name<input class="sel" id="mf-n" maxlength="50" value="${esc(murimSect().name)}"></label>
    <label class="note">Side<select class="sel" id="mf-s"><option>Orthodox</option><option>Unorthodox</option><option>Demonic</option><option>Neutral</option></select></label>
    <label class="note">Seat<input class="sel" id="mf-t" maxlength="60" placeholder="Where its halls stand" value="${esc(murimSect().seat)}"></label></div>
    <div style="margin-top:10px"><button class="btn primary" type="button" onclick="murimFound('${c.id}')">Found it</button></div>`)}
function murimFound(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const name=String(($('mf-n')||{}).value||'').trim().slice(0,50);if(!name){toast('Name the sect');return}
  if(murimFounded().some(f=>lc(f.S.name)===lc(name))||(CU().sects||[]).some(x=>lc(x[0])===lc(name))){toast('A sect of that name already exists');return}
  c.cult.founded={name,side:($('mf-s')||{}).value||'Orthodox',seat:String(($('mf-t')||{}).value||'').trim().slice(0,60),gp:0,disc:{outer:3,inner:0,core:0},rel:{},war:null,log:[new Date().toISOString().slice(0,10)+': founded by '+(c.name||'its founder')+'.']};c.cult.sect=name;openModal();cultSave(c);toast(name+' is founded. It is on the Party page.')}
const murimSStr=(S,V)=>{const D=S.disc||{};return Math.floor(((+D.outer||0)+3*(+D.inner||0)+9*(+D.core||0))/5)+murimMembers(S,V).length*2};
const murimMembers=(S,V)=>(V||PARTY).filter(c=>cultOn(c)&&c.cult.sect===S.name);
const murimSFind=id=>{const c=PARTY.find(x=>x.id===id);return c&&c.cult&&c.cult.founded?{c,S:c.cult.founded}:null};
function murimSLog(S,t){S.log=[new Date().toISOString().slice(0,10)+': '+t].concat(S.log||[]).slice(0,30)}
function murimPSectHTML(V){const F=murimFounded(V);if(!F.length)return '';const C=CU();
  return F.map(({c,S})=>{const ed=clCanEdit(c)||dmUnlocked(),D=S.disc||{},M=murimMembers(S,V),W=S.war,st=murimSStr(S,V);
    return `<div class="panel ms-panel" id="ms-${c.id}"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b style="font-family:var(--serif);font-size:1.2rem">${esc(S.name)}</b><span class="b">${esc(S.side)}</span> <small class="note" style="margin:0">${S.seat?'seated at '+esc(S.seat)+' · ':''}founded by ${esc(c.name||'?')} · strength ${st}</small></div>
      <div class="cu-grid" style="margin-top:8px">
        <div class="note"><b>Members:</b> ${M.map(x=>esc(x.name||'?')).join(', ')||'none yet (choose it as Sect on a sheet)'}</div>
        <div class="note"><b>Treasury:</b> ${gp(+S.gp||0)}${ed?`<span class="sh-noprint" style="display:flex;gap:4px;flex-wrap:wrap"><input class="sel" type="number" id="ms-g-${c.id}" placeholder="gp" style="width:7em"><button class="btn" type="button" onclick="murimSGold('${c.id}',1)">Add</button><button class="btn" type="button" onclick="murimSGold('${c.id}',-1)">Spend</button><button class="btn" type="button" onclick="murimSSeason('${c.id}')" title="A season of the sect's life: its disciples bring in the treasury's income">A season passes</button></span>`:''}</div>
        <div class="note"><b>Disciples:</b> ${+D.outer||0} outer · ${+D.inner||0} inner · ${+D.core||0} core${ed?`<span class="sh-noprint" style="display:flex;gap:4px;flex-wrap:wrap"><button class="btn" type="button" onclick="murimSRecruit('${c.id}')" title="A week of recruiting: 1d4 + the founder's face">Recruit</button><button class="btn" type="button" onclick="murimSTrain('${c.id}','inner')" title="Three outer disciples become one inner disciple (100 gp)">Train inner</button><button class="btn" type="button" onclick="murimSTrain('${c.id}','core')" title="Three inner disciples become one core disciple (500 gp)">Train core</button></span>`:''}</div>
      </div>
      <details class="ms-rel"><summary class="note"><b>Standing with the sects</b></summary><div class="ms-relg">${C.sects.map(x=>{const v=+((S.rel||{})[x[0]])||0;return `<label class="note">${esc(x[0])}<select class="sel"${ed?'':' disabled'} onchange="murimSRel('${c.id}',${esc(JSON.stringify(x[0]))},+this.value)">${MURIM_REL.map((n,k)=>`<option value="${k-3}"${k-3===v?' selected':''}>${n}</option>`).join('')}</select></label>`}).join('')}</div></details>
      <div class="note ms-war">${W?`<b>At war with ${esc(W.vs)}</b> · ${W.score>0?'+':''}${W.score} (the war ends at +5 or −5)${ed?` <button class="btn primary sh-noprint" type="button" onclick="murimSBattle('${c.id}')">Fight a battle</button> <button class="btn sh-noprint" type="button" onclick="murimSPeace('${c.id}')">Make peace</button>`:''}${(W.log||[]).length?`<br><small>${W.log.slice(0,3).map(esc).join(' · ')}</small>`:''}`:ed?`<span class="sh-noprint" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center"><b>Sect war:</b><select class="sel" id="ms-w-${c.id}">${C.sects.map(x=>`<option>${esc(x[0])}</option>`).join('')}</select><button class="btn" type="button" onclick="murimSWar('${c.id}')">Declare war</button></span>`:'At peace.'}</div>
      ${(S.log||[]).length?`<details><summary class="note">The sect's record</summary><ul class="sh-ul">${S.log.slice(0,10).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}</div>`}).join('')}
function murimSDone(c){saveParty();if(TAB==='party')renderParty();else if(TAB==='sheet')renderSheet()}
function murimSGold(id,sg){const F=murimSFind(id);if(!F)return;const n=Math.max(0,+(($('ms-g-'+id)||{}).value)||0);if(!n){toast('Type an amount');return}const S=F.S;if(sg<0&&n>(+S.gp||0)){toast('The treasury holds '+gp(+S.gp||0));return}S.gp=(+S.gp||0)+sg*n;murimSLog(S,(sg>0?'Gained ':'Spent ')+gp(n)+'.');murimSDone(F.c)}
function murimSSeason(id){const F=murimSFind(id);if(!F)return;const S=F.S,D=S.disc||{},inc=(+D.outer||0)*5+(+D.inner||0)*25+(+D.core||0)*100;S.gp=(+S.gp||0)+inc;murimSLog(S,'A season passed: '+gp(inc)+' from the disciples\' work and the faithful\'s gifts.');murimSDone(F.c);toast(S.name+': '+gp(inc)+' to the treasury')}
function murimSRecruit(id){const F=murimSFind(id);if(!F)return;const S=F.S,n=Math.max(1,1+Math.floor(Math.random()*4)+Math.max(0,murimFace(F.c)));S.disc=S.disc||{};S.disc.outer=(+S.disc.outer||0)+n;murimSLog(S,n+' outer disciple'+(n>1?'s':'')+' joined.');murimSDone(F.c);toast(n+' new outer disciple'+(n>1?'s':'')+' at '+S.name)}
function murimSTrain(id,to){const F=murimSFind(id);if(!F)return;const S=F.S,D=S.disc=S.disc||{},from=to==='core'?'inner':'outer',cost=to==='core'?500:100;
  if((+D[from]||0)<3){toast('Three '+from+' disciples are needed');return}if((+S.gp||0)<cost){toast('Training costs '+gp(cost)+'; the treasury holds '+gp(+S.gp||0));return}D[from]-=3;D[to]=(+D[to]||0)+1;S.gp-=cost;murimSLog(S,'Three '+from+' disciples trained into a '+to+' disciple.');murimSDone(F.c)}
function murimSRel(id,sect,v){const F=murimSFind(id);if(!F)return;F.S.rel=F.S.rel||{};F.S.rel[sect]=Math.max(-3,Math.min(3,v));saveParty()}
function murimSWar(id){const F=murimSFind(id);if(!F)return;const vs=($('ms-w-'+id)||{}).value;if(!vs)return;F.S.war={vs,score:0,log:[]};F.S.rel=F.S.rel||{};F.S.rel[vs]=-3;if(sectStandGet(vs)>-3)sectStandAdd(vs,-3-sectStandGet(vs),'war declared',false);murimSLog(F.S,'War declared on '+vs+'.');murimSDone(F.c)}
function murimSPeace(id){const F=murimSFind(id);if(!F||!F.S.war)return;murimSLog(F.S,'Peace with '+F.S.war.vs+' at '+F.S.war.score+'.');F.S.rel[F.S.war.vs]=-1;F.S.war=null;murimSDone(F.c)}
// a battle: each side rolls d20 + its strength (ours: disciples and members; theirs: the sect's size); win by 10+ for 2 points
function murimSBattle(id){const F=murimSFind(id);if(!F||!F.S.war)return;const S=F.S,W=S.war,us=murimSStr(S),them=MURIM_SSTR[W.vs]||8,a=1+Math.floor(Math.random()*20),b=1+Math.floor(Math.random()*20),m=(a+us)-(b+them),d=m>0?(m>=10?2:1):m<0?(m<=-10?-2:-1):0;
  W.score=Math.max(-5,Math.min(5,W.score+d));W.log=[`${a}+${us} against ${b}+${them}: ${d>0?'won':d<0?'lost':'a draw'}`].concat(W.log||[]).slice(0,10);
  if(W.score>=5){const sec=CU().sects.find(x=>x[0]===W.vs),spoil=500*Math.max(1,murimPartyRealm());S.gp=(+S.gp||0)+spoil;murimSLog(S,`Won the war against ${W.vs}: ${gp(spoil)} in reparations${sec?', and a copy of the '+sec[3]+' for the library':''}.`);murimMembers(S).forEach(c=>{c.cult.face=Math.min(5,murimFace(c)+1)});S.war=null;toast('Victory over '+W.vs+'! Every member gains 1 face.')}
  else if(W.score<=-5){S.gp=Math.floor((+S.gp||0)/2);S.disc=S.disc||{};S.disc.outer=Math.floor((+S.disc.outer||0)/2);murimSLog(S,'Lost the war against '+W.vs+': half the treasury and half the outer disciples are gone.');S.war=null;toast('Defeat: '+W.vs+' wins the war')}
  else toast(W.log[0]+` (war at ${W.score>0?'+':''}${W.score})`);murimSDone(F.c)}

// ── design a technique by describing it (2026-12-01): FAND reads the words for a form, an aspect and effects, fills the
// rest with Power, and trims it to the realm's limits; or the AI (Groq) picks the parts from the same lists ──
const MURIM_WORDS={form:[['needle',/needle|dart|throw|hidden weapon|shuriken/],['step',/step|leap|qinggong|run(s|ning)? (on|across)|walk on|treetop|light ?body|wall/],['guard',/guard|block|parry|deflect|counter|riposte/],['breath',/breath|stance|harden|inner|circulat|meditat|body becomes/],['sweep',/sweep|arc|spin|whirl|cleave|around me|all around|crescent/],['lunge',/lunge|dash|charge|thrust|rush|close the distance/],['palm',/palm|blast|ranged|beam|wave of|shoot|projectile|from afar/],['strike',/strike|slash|cut|punch|fist|kick|blade|sword|hit/]],
  aspect:[['frost',/frost|ice|freez|cold|snow|winter|chill/],['flame',/fire|flame|burn|blaze|inferno|ember|scorch/],['thunder',/thunder|lightning|storm|shock|spark/],['wind',/wind|gale|air|tempest|breeze/],['blood',/blood|drain|leech|vampir|crimson life/],['radiance',/radian|holy|light|sun|moon|dawn|glow/],['void',/void|force|space|nothing|shadow|dark/],['iron',/iron|steel|metal|stone|diamond|adamant/]],
  fx:[['push',/knock(s|ing)? (it |them |the target )?back|push|repel|send (it|them) flying/],['prone',/topple|knock(s|ing)? (it |them )?down|trip|prone|sweep the leg/],['disarm',/disarm|knock the weapon|drop (its|their) weapon/],['bleed',/bleed|deep wound|gash/],['stun',/stun|daze|paraly|freeze in place/],['barrier',/barrier|shield|protect|ward/],['counter',/counter|riposte|strike back/],['swift',/swift|fast|speed|quick/],['reach',/far|long reach|wide|reach/],['echo',/echo|twice|again|afterimage|second strike/],['seal',/pressure point|seal|slow/],['mute',/silence|throat|mute/],['pierce',/pierc|through armou?r|armou?r.?break/],['aura',/sword aura|sword qi|blade qi|qi blade/]]};
function murimFit(c,t){t.fx=(t.fx||[]).slice();if(t.fx.includes('counter')&&t.form!=='guard')t.fx=t.fx.filter(k=>k!=='counter');if(t.fx.includes('reach')&&!['sweep','palm'].includes(t.form))t.fx=t.fx.filter(k=>k!=='reach');if(t.fx.includes('aura')&&!['strike','lunge','sweep','step'].includes(t.form))t.fx=t.fx.filter(k=>k!=='aura');
  const R=cultR(c);while(t.fx.length>R[4]||cultCost(t)>cultCap(c)){const i=t.fx.lastIndexOf('power')>0?t.fx.lastIndexOf('power'):t.fx.length-1;if(i<0)break;t.fx.splice(i,1)}
  while(t.fx.length<R[4]&&cultCost({...t,fx:t.fx.concat('power')})<=cultCap(c)&&t.fx.filter(k=>k==='power').length<9)t.fx.push('power');return t}
const MURIM_FN={strike:'Strike',lunge:'Lunge',sweep:'Sweep',palm:'Palm',guard:'Guard',breath:'Breath',step:'Step',needle:'Needle'},MURIM_AN={iron:'Iron',flame:'Crimson Flame',thunder:'Thunder',frost:'Frost Lotus',wind:'Gale',void:'Void',blood:'Blood Moon',radiance:'Radiant Dawn'};
function murimReadTech(c,text){const s=lc(String(text||'')).trim();if(!s)return null;const W=MURIM_WORDS,first=(L,d)=>(L.find(([k,rx])=>rx.test(s))||[d])[0];
  const form=first(W.form,'strike'),aspect=first(W.aspect,'iron'),fx=W.fx.filter(([k,rx])=>rx.test(s)).map(([k])=>k).filter(k=>!(k==='counter'&&form!=='guard')),t={name:'',form,aspect,fx:fx.slice(0,3)};
  // the strongest effect first: power is filled in after the chosen effects
  t.fx=['power'].concat(t.fx);murimFit(c,t);t.name=(MURIM_AN[aspect]||'')+' '+(MURIM_FN[form]||'Strike');return t}
async function murimAskTech(c){const C=CU(),R=cultR(c),d=String(CUB&&CUB.desc||'').trim();if(!d){toast('Describe the technique first');return}const b=$('cub-ai');if(b){b.disabled=true;b.textContent='Asking…'}
  const sys=`You design martial techniques for a tabletop game. Answer with JSON only: {"name": a short evocative technique name (original, not from any book or show), "form": one key, "aspect": one key, "fx": a list of effect keys}. Forms: ${C.forms.map(f=>f[0]+' ('+f[1]+', '+f[2]+' mana)').join('; ')}. Aspects: ${C.aspects.map(a=>a[0]+' ('+a[1]+', '+a[2]+' mana)').join('; ')}. Effects: ${C.effects.map(e=>e[0]+' ('+e[1]+', '+e[2]+' mana'+(e[4]>1?', up to '+e[4]+' times':'')+')').join('; ')}. Rules: at most ${R[4]} effects; total mana (form + aspect + each effect) at most ${cultCap(c)}; counter needs the guard form; reach needs sweep or palm. Prefer 'power' for any spare slots.${cultRealm(c)>=3?` Optionally "aspect2": a second, different aspect (it costs its own mana + 1).`:''} For sweep or palm, optionally "shape": one of ${(C.shapes||[]).map(x=>x[0]+(x[2]?' (+'+x[2]+' mana)':'')).join(', ')}.`;
  try{const out=groqParse(await groqCall([{role:'system',content:sys},{role:'user',content:d.slice(0,300)}],true)),ok=(k,l)=>C[l].some(x=>x[0]===k);
    const t={name:String(out.name||'').replace(/[<>]/g,'').trim().slice(0,60),form:ok(out.form,'forms')?out.form:'strike',aspect:ok(out.aspect,'aspects')?out.aspect:'iron',fx:(Array.isArray(out.fx)?out.fx:[]).filter(k=>ok(k,'effects'))};if(cultRealm(c)>=3&&ok(out.aspect2,'aspects')&&out.aspect2!==t.aspect)t.aspect2=out.aspect2;if(['sweep','palm'].includes(t.form)&&(C.shapes||[]).some(x=>x[0]===out.shape&&x[0]!=='arc'))t.shape=out.shape;['wpn','cat','col','look','cry','uses'].forEach(f=>{if(CUB.t&&CUB.t[f]!=null)t[f]=CUB.t[f]});
    murimFit(c,t);if(!t.name)t.name=(MURIM_AN[t.aspect]||'')+' '+(MURIM_FN[t.form]||'Strike');CUB.t=t;cubRender();toast('The AI made '+t.name)}
  catch(e){toast(e.message||'The AI could not answer');if(b){b.disabled=false;b.textContent='Ask the AI'}}}
// ── the Talisman school (2026-12-01, the campaign owner's request): magic of the Murim continent, learned only there. A caster
// who has studied it (c.talisman, granted by the DM: the Vermilion Ink Hall in Hwaseong, or a talisman master of the
// continent) can open the school; its spells are inscribed as talismans ahead of time with a spell slot, and anyone who
// carries one tears it to release it at the inscriber's save DC. Held talismans: c.tal = [{n, lv, dc, atk, by}] ──
const talSpells=c=>Object.values(c.spells||{}).flat().map(n=>typeof spByName==='function'&&spByName(n)).filter(x=>x&&x.sc==='Talisman').concat(c.talisman?(c.talCustom||[]):[]);
// a talisman by name: the Spells page's, or one of the party's own designs
const talByName=n=>(typeof spByName==='function'&&spByName(n))||PARTY.reduce((a,x)=>a.concat(x.talCustom||[]),[]).find(x=>x.n===n)||null;
const talCast=c=>{const k=[c.cls,c.cls2].find(x=>x&&CAST_ABIL[x]);if(!k)return null;const a=CAST_ABIL[k],m=Math.floor(((+((c.abil||{})[a])||10)-10)/2),pb=profBonus(+c.level||1);return {a,dc:8+pb+m,atk:pb+m}};
const talMax=c=>2*profBonus(+c.level||1);
const talHasSchool=c=>(c.schools||[]).some(x=>x&&x.n==='Talisman');
function talBoxHTML(c){if(SHEET_BLANK)return '';const K=talCast(c),H=c.tal||[],dm=dmUnlocked(),loose=talLoose(c),sup=talSupplyCount(c);if(!K&&!H.length&&!loose.length)return '';
  const known=talSpells(c),tot=K&&typeof slotTotals==='function'?slotTotals(c):{};
  return `<div class="sh-box tal-box"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>Talismans</b>${c.talisman?'<span class="b gold">Talisman school</span>':''}<small class="note" style="margin:0">${H.length} held${K?' · up to '+talMax(c)+' inscribed at once · DC '+K.dc:''}</small></div>
    ${K&&!c.talisman?`<p class="note" style="margin:6px 0">The Talisman school is taught only on the Murim continent: at the Vermilion Ink Hall in Hwaseong, or by a talisman master of the continent. ${dm?`<button class="btn sh-noprint" type="button" onclick="talLearn('${c.id}')">${esc(c.name||'They')} studied it there</button>`:'The DM marks it once you have studied there.'}</p>`:''}
    ${K&&c.talisman&&!talHasSchool(c)?`<p class="note" style="margin:6px 0">${esc(c.name||'They')} may open the Talisman school at the next level-up${dm?`, or <button class="btn sh-noprint" type="button" onclick="talOpen('${c.id}')">open it now</button>`:''}; its spells are then learned like any other school's.</p>`:''}
    ${K&&c.talisman&&talHasSchool(c)?`<div class="sh-noprint" style="margin-top:6px"><button class="btn" type="button" onclick="talDesignOpen('${c.id}')">Design a talisman</button>${(c.talCustom||[]).length?` <small class="note" style="margin:0">Your own: ${(c.talCustom||[]).map(x=>esc(x.n)).join(', ')}</small>`:''}</div>`:''}
    ${K&&known.length?`<div class="sh-noprint cu-row" style="margin-top:6px"><select class="sel" id="tal-pick-${c.id}" aria-label="Talisman to inscribe">${known.map(x=>`<option value="${esc(x.n)}">${esc(x.n)} · ${x.lv?ORDN(x.lv):'cantrip'}</option>`).join('')}</select><button class="btn" type="button" onclick="talInscribe('${c.id}')" title="Spends a spell slot of its level or higher (a cantrip none), which stays spent until the talisman is torn, and an hour of writing">Inscribe</button><small class="note" style="margin:0">Ink: ${gp(5)} a level.</small></div>`:''}
    ${K&&c.talisman?`<div class="note" style="margin:4px 0 0">Supplies: ${sup.length?sup.map(([n,q])=>`${esc(n)} ×${q}`).join(', '):'none. Every talisman needs a sheet of Talisman Paper, and ink for its level (shops of the Murim continent sell both)'}</div>`:''}
    ${loose.length?`<div class="note" style="margin:4px 0 0">In the pack: ${loose.map(n=>`${esc(n)} <button type="button" class="btn sh-noprint" style="padding:1px 8px" onclick="talCarry('${c.id}',${esc(JSON.stringify(n))})" title="Ready it to be torn in play">Carry it</button>`).join(' ')}</div>`:''}
    ${H.length?`<div class="tal-held">${H.map((t,i)=>{const sp=typeof spByName==='function'&&spByName(t.n);return `<span class="chip tal-chip" title="${esc(sp?sp.desc:'')}"><b>${esc(t.n)}</b> <small>${t.lv?ORDN(t.lv):'cantrip'} · DC ${t.dc}${t.by?' · by '+esc(t.by):''}</small><button type="button" class="btn sh-noprint" onclick="talTear('${c.id}',${i})">Tear</button>${PARTY.length>1?`<select class="sel sh-noprint" aria-label="Give ${esc(t.n)} to" onchange="talGive('${c.id}',${i},this.value)"><option value="">Give…</option>${PARTY.filter(x=>x.id!==c.id).map(x=>`<option value="${x.id}">${esc(x.name||'?')}</option>`).join('')}</select>`:''}</span>`}).join('')}</div>`:K&&c.talisman?'<small class="note">No talismans inscribed yet.</small>':''}
  </div>`}
function talSave(c){saveParty();if(TAB==='sheet')renderSheet()}
function talLearn(id){const c=PARTY.find(x=>x.id===id);if(!c||!dmUnlocked())return;c.talisman=true;talSave(c);toast(`${c.name||'They'} studied talismancy on the Murim continent: the school can be opened`)}
function talOpen(id){const c=PARTY.find(x=>x.id===id);if(!c||!dmUnlocked()||!c.talisman)return;c.schools=(c.schools||[]).concat({n:'Talisman',m:1});talSave(c);toast('The Talisman school is open: choose its spells like any other school\'s')}
function talInscribe(id){const c=PARTY.find(x=>x.id===id);if(!c||!c.talisman)return;const K=talCast(c),n=(($('tal-pick-'+id)||{}).value||''),sp=talByName(n);if(!K||!sp||sp.sc!=='Talisman')return;
  if((c.tal||[]).filter(t=>t.by===c.name).length>=talMax(c)){toast(`${c.name||'They'} can keep ${talMax(c)} talismans inscribed at once`);return}
  const sup=talSupplyFor(c,sp.lv);if(!sup){toast(`${sp.n} needs a sheet of Talisman Paper${sp.lv?' and '+talInkFor(sp.lv)+' (or a stronger ink)':''} in ${c.name||'the'}'s pack`);return}
  let paid=0;if(sp.lv>0){const tot=slotTotals(c);c.slotUsed=c.slotUsed||{};for(const l of Object.keys(tot).map(Number).filter(l=>l>=sp.lv).sort((a,b)=>a-b)){const u=c.slotUsed[l]||{};for(let k=0;k<tot[l];k++)if(!u[k]){u[k]=true;c.slotUsed[l]=u;paid=l;break}if(paid)break}
    if(!paid){toast('No free slot of level '+sp.lv+' or higher is left');return}}
  murimUse(c,sup.paper);if(sup.ink)murimUse(c,sup.ink);c.tal=(c.tal||[]).concat(Object.assign({n:sp.n,lv:Math.max(sp.lv,paid),dc:K.dc,atk:K.atk,by:c.name||''},sp.custom?{def:{dmg:sp.dmg,desc:sp.desc}}:{}));talSave(c);toast(`${sp.n} inscribed${paid?' with a level '+paid+' slot':''}: a sheet of paper${sup.ink?' and the '+sup.ink:''} used`)}
function talTear(id,i){const c=PARTY.find(x=>x.id===id),t=c&&(c.tal||[])[i];if(!t)return;const sp=talByName(t.n)||t.def,was=JSON.stringify(c.tal);c.tal.splice(i,1);talSave(c);
  const d=sp&&sp.dmg&&/\dd\d/.test(sp.dmg)?String(sp.dmg).replace(/^([\dd+ ]+).*$/,'$1').trim():'',k=sp&&t.lv>sp.lv&&sp.lv>0?t.lv-sp.lv:0;
  if(d)rollShow(k?d.replace(/(\d+)d(\d+)/,(m,a,b)=>(+a+k)+'d'+b):d,t.n);undoToast(`${c.name||'They'} tear${c.name?'s':''} the ${t.n}: save DC ${t.dc}, spell attack +${t.atk}${k?` (inscribed ${k} level${k>1?'s':''} higher: one more die)`:''}`,()=>{c.tal=JSON.parse(was);talSave(c)})}
function talGive(id,i,to){const c=PARTY.find(x=>x.id===id),p=PARTY.find(x=>x.id===to),t=c&&(c.tal||[])[i];if(!t||!p)return;c.tal.splice(i,1);p.tal=(p.tal||[]).concat(t);talSave(c);toast(`${t.n} to ${p.name||'them'}: anyone can tear it`)}

// ── the sect's notice board (2026-12-01): the DM posts a sect quest to a sect's board; it is written on every party member of
// that sect (characters are what a campaign shares), so the players see it on their sheets, take it, and the DM marks it
// done, which pays its contribution to whoever took it. A quest: {id, t, x, pts, sect, st: 'open'|'taken', by: [names]} ──
const murimBoardSects=()=>[...new Set(PARTY.filter(c=>cultOn(c)&&c.cult.sect).map(c=>c.cult.sect))];
function murimBoardPost(){const Q=MURIM.quest,sect=(($('mq-sect')||{}).value||'');if(!Q||!sect)return;const C=CU(),q=C.quests[Q.i],who=PARTY.filter(c=>cultOn(c)&&c.cult.sect===sect);if(!who.length)return;
  const post={id:uid(),t:q[0],x:q[1],pts:Q.pts,sect,st:'open',by:[]};who.forEach(c=>{c.cult.board=(c.cult.board||[]).concat(JSON.parse(JSON.stringify(post)))});saveParty();toast(`Posted on the ${sect}'s board: ${who.map(c=>c.name).join(', ')} can see it`)}
// change one quest on every copy (each member of its sect holds one)
function murimBoardSet(sect,qid,fn){PARTY.filter(c=>c.cult&&(c.cult.board||[]).some(q=>q.id===qid)).forEach(c=>{c.cult.board=c.cult.board.map(q=>q.id===qid?fn(q):q).filter(Boolean)});saveParty();if(TAB==='sheet')renderSheet()}
function murimBoardTake(id,qid){const c=PARTY.find(x=>x.id===id);if(!c||!clCanEdit(c))return;murimBoardSet(c.cult.sect,qid,q=>Object.assign({},q,{st:'taken',by:[...new Set((q.by||[]).concat(c.name||'?'))]}));toast((c.name||'They')+' took the quest')}
function murimBoardDone(id,qid){if(!dmUnlocked())return;const c=PARTY.find(x=>x.id===id),q=c&&(c.cult.board||[]).find(x=>x.id===qid);if(!q)return;const takers=PARTY.filter(x=>cultOn(x)&&x.cult.sect===q.sect&&(q.by||[]).includes(x.name));
  takers.forEach(x=>{const r0=murimSectRank(x);x.cult.contrib=murimContrib(x)+q.pts;murimLog(x,'📜',`${q.t} done for the ${q.sect} (+${q.pts} contribution)`);const r1=murimSectRank(x);if(r1>r0)murimLog(x,'🏯',`Rose to ${CU().sectRanks[r1][0]} of the ${q.sect}`)});murimBoardSet(q.sect,qid,()=>null);if(takers.length)sectStandAdd(q.sect,1,'a sect quest done',true);toast(takers.length?`${q.t}: ${q.pts} contribution to ${takers.map(x=>x.name).join(', ')}`:`${q.t} taken off the board`)}
function murimBoardHTML(c){const B=((c.cult||{}).board||[]).filter(q=>q.sect===c.cult.sect);if(!B.length)return '';const dm=dmUnlocked();
  return `<div class="note cu-board"><b>The sect's notice board</b>${B.map(q=>`<div class="cu-bq"><b>${esc(q.t)}</b> <span class="b">${q.pts} contribution</span>${q.st==='taken'?` <span class="b green">taken by ${esc((q.by||[]).join(', '))}</span>`:''}<br><small>${esc(q.x)}</small>
    <span class="sh-noprint" style="display:flex;gap:4px;margin-top:4px">${!(q.by||[]).includes(c.name)?`<button class="btn" type="button" onclick="murimBoardTake('${c.id}','${q.id}')">Take it</button>`:''}${dm?`<button class="btn" type="button" onclick="murimBoardDone('${c.id}','${q.id}')">${q.st==='taken'?'Done: pay the contribution':'Take it down'}</button>`:''}</span></div>`).join('')}</div>`}

// ── enemies of the Murim continent who write talismans (2026-12-02): a caster's stat block gets a few talismans of its level ──
function talEnemyFeat(sb,L,R){const T=(typeof SP!=='undefined'?SP:[]).filter(x=>x.sc==='Talisman');if(!T.length)return null;R=R||Math.random;
  const top=Math.max(0,Math.min(9,Math.ceil(L/2))),pool=T.filter(x=>x.lv<=top&&x.lv>=Math.max(0,top-3)),n=Math.min(pool.length,2+Math.floor(L/10)),pick=[];
  while(pick.length<n){const x=pool[Math.floor(R()*pool.length)];if(!pick.includes(x))pick.push(x)}const md=Math.max(...[3,4,5].map(i=>Math.floor((((sb.ab||[])[i]||10)-10)/2))),dc=8+(sb.pb||2)+md;
  return ['Talismans',`It carries talismans of the Murim continent, written in cinnabar ink, and tears one as an action (save DC ${dc}): ${pick.sort((a,b)=>a.lv-b.lv).map(x=>x.n+(x.dmg?' ('+x.dmg+')':'')).join(', ')}.`]}
// ── foraging for spirit herbs, by region of the continent (2026-12-02): Wisdom (Survival) against the herb's age ──
const MURIM_FORAGE={'The Northern Steppe':/north|steppe|snow|ice|grass|wolf/i,'Bell Mountain':/bell|temple|pine|monk|shrine/i,'The Central Plains':/plain|garden|farm|orchard|loam|courtyard|elder/i,'The River Ports':/river|pond|lake|spring|reed|willow|turtle/i,
  'The Eastern Coast':/sea|reef|coast|isle|strait|bamboo/i,'The Western Waste':/waste|desert|crater|meteor/i,'The Ten Thousand Mountains':/mountain|cliff|cave|black pool|volcan|granite|graveyard/i,'The Southern Jungles':/south|jungle|swamp|marsh|venom|canop|basin/i};
function murimForage(){const C=CU(),reg=($('mf-reg')||{}).value||'',c=PARTY.find(x=>x.id===(($('mf-who')||{}).value)),rx=MURIM_FORAGE[reg];if(!c){toast('Choose who forages');return}
  const wis=Math.floor(((+((c.abil||{}).wis)||10)-10)/2),pb=profBonus(+c.level||1),die=1+Math.floor(Math.random()*20),tot=die+wis+pb,herbs=C.herbs.filter(h=>!rx||rx.test(h[1])),pool=herbs.length?herbs:C.herbs;
  const ai=tot>=25?3:tot>=20?2:tot>=15?1:tot>=10?0:-1,log=store.get('dicelog',[]);log.unshift({e:(c.name||'?')+' forages in '+reg+' · Wisdom (Survival)',t:tot,r:[die],mod:wis+pb});store.set('dicelog',log.slice(0,50));
  let msg;if(ai<0)msg=`${tot}: ${c.name||'They'} find${c.name?'s':''} nothing but weeds today.`;else{const h=pool[Math.floor(Math.random()*pool.length)],n=h[0]+' ('+C.herbAges[ai][0]+')';invAdd(c,n,1,false,true);saveParty();msg=`${tot}: ${c.name||'They'} find${c.name?'s':''} a ${n} (${h[1]}).`}
  if(die===1){murimBeast();msg+=' A spirit beast guards the slope: see the beast below.'}MURIM.forage={reg,msg};murimSave2()}
// ── a Murim campaign in one click (2026-12-02): four characters of the chosen level (three cultivators and a talisman
// caster who studied at the Vermilion Ink Hall), all of one orthodox sect, a first quest on its board and a rumour ──
// the talismans a starting talisman caster knows when the spell list isn't loaded on this page (one of each level)
const MURIM_TAL0=[['Spark Talisman',0],['Healing Talisman',1],['Thunder Talisman',2],['Five Thunders Talisman',3],['Fire Dragon Talisman',4],['Heaven-Splitting Thunder Talisman',5]];
function murimStarter(){const C=CU(),L=Math.max(1,Math.min(100,+(($('ms-lv')||{}).value)||5)),sect=murimPick(C.sects.filter(x=>x[1]==='Orthodox'))[0],nm=()=>typeof NPC_FIRST!=='undefined'?murimPick(NPC_FIRST)+' '+murimPick(NPC_LAST):'Wanderer';
  const realm=(()=>{let r=1;C.realms.forEach((x,i)=>{if(L>=x[1])r=i+1});return r})(),made=[];
  [['Fighter','strike','iron'],['Monk','palm','thunder'],['Rogue','needle','void'],['Wizard']].forEach(([cls,form,aspect])=>{const c=genFill({cls,level:L}).c;c.id=uid();c.name=nm();
    if(form){c.cult={on:true,realm,used:0,sect,contrib:0,tech:[]};const t={name:(MURIM_AN[aspect]||'')+' '+(MURIM_FN[form]||'Strike'),form,aspect,fx:[]};murimFit(c,t);c.cult.tech=[t];const M=C.manuals.find(m=>m[3]===1&&(m[4]===form||m[5]===aspect));if(M)c.cult.arts=[M[0]]}
    else{c.talisman=true;c.schools=(c.schools||[]).concat({n:'Talisman',m:1});const T=typeof SP!=='undefined'&&SP.some(x=>x.sc==='Talisman')?SP.filter(x=>x.sc==='Talisman'):MURIM_TAL0.map(([n,lv])=>({n,lv})),mx=Math.max(1,Math.min(9,Math.ceil(L/2)));c.spells=c.spells||{};[0,1,Math.min(mx,2),Math.min(mx,3)].forEach(lv=>{const x=T.find(s=>s.lv===lv&&!Object.values(c.spells).flat().includes(s.n));if(x)(c.spells[lv]=c.spells[lv]||[]).push(x.n)});talStock(c,L)}
    PARTY.push(c);made.push(c)});
  saveParty();MURIM.quest=null;murimQuest();const Q=MURIM.quest,q=C.quests[Q.i],post={id:uid(),t:q[0],x:q[1],pts:Q.pts,sect,st:'open',by:[]};made.filter(c=>c.cult).forEach(c=>{c.cult.board=[JSON.parse(JSON.stringify(post))]});saveParty();murimEvent();
  MURIM.starter={sect,names:made.map(c=>c.name+' ('+c.cls+')'),L};murimAdventure();toast(`${made.length} characters of the ${sect} are on the Party page, with a quest on the sect's board`)}
// ── a tournament match fought in the combat tracker (2026-12-02): the two fighters go to the tracker; whoever is left
// standing (or the DM's choice) wins the match, and party members gain or lose face by their ranks ──
function murimFight(ri,mi){const T=MURIM.tour,m=T&&T.rounds[ri]&&T.rounds[ri][mi];if(!m||!m.a||!m.b)return;const C=store.get('combat',{round:1,turn:0,list:[]}),lv=PARTY.length?Math.round(PARTY.reduce((a,c)=>a+(+c.level||1),0)/PARTY.length):10;
  C.list=[];C.round=1;C.turn=0;[m.a,m.b].forEach((n,k)=>{const c=PARTY.find(x=>x.name===n);if(c)C.list.push({id:uid(),name:n,pc:c.id,init:0,dex:0,hp:hpNow(c),max:+c.hpMax||0,thp:+c.tempHp||0,ac:charStats(c).ac,dodge:charStats(c).dodge,cond:[]});
    else{const S=sbMake({kind:'npc',cls:murimPick(CU().classes),level:lv,realm:'Human',seed:(Date.now()+k)>>>0,jh:true}).m.sb;C.list.push({id:uid(),name:n,init:0,dex:0,hp:+S.hp||10*lv,max:+S.hp||10*lv,ac:+S.ac||0,dodge:S.pb||2,cond:[],tech:murimEnemyTech(lv,Math.random)})}});
  C.duel={ri,mi,a:m.a,b:m.b};store.set('combat',C);if(typeof CB!=='undefined')CB=C;toast(m.a+' and '+m.b+' face each other in the combat tracker');if(TAB==='combat')renderCombat();else go('combat')}
function cbDuelHTML(){const D=CB&&CB.duel;if(!D)return '';const down=n=>{const x=CB.list.find(y=>y.name===n);return x&&x.hp<=0},w=down(D.a)&&!down(D.b)?D.b:down(D.b)&&!down(D.a)?D.a:'';
  return `<div class="panel cb-duel" style="margin-top:12px;border-color:var(--gold)"><b style="font-family:var(--serif)">Tournament match: ${esc(D.a)} against ${esc(D.b)}</b> <span class="note" style="margin:0">${w?esc(w)+' is the last one standing.':'Fight it out; the one left standing wins.'}</span>
    <span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${[D.a,D.b].map(n=>`<button class="btn${n===w?' primary':''}" type="button" onclick="cbDuelWin(${esc(JSON.stringify(n))})">${esc(n)} wins</button>`).join('')}</span></div>`}
function cbDuelWin(n){const D=CB.duel;if(!D)return;MURIM=store.get('murim',{});const T=MURIM.tour;if(T&&T.rounds[D.ri]&&T.rounds[D.ri][D.mi])murimWin(D.ri,D.mi,n);
  // face for party members: the loser's and winner's ranks by level
  const pa=PARTY.find(x=>x.name===D.a),pb2=PARTY.find(x=>x.name===D.b),rk=c=>c?martialRankIdx(+c.level||1):null,lv=c=>c?martialRankIdx(+c.level||1):martialRankIdx(Math.round(PARTY.reduce((a,c)=>a+(+c.level||1),0)/Math.max(1,PARTY.length)));
  [[pa,pb2,D.a],[pb2,pa,D.b]].forEach(([me,them,name])=>{if(!me||!cultOn(me))return;const d=murimDuelFace(rk(me),lv(them),name===n?'won':'lost');me.cult.face=Math.max(-3,Math.min(5,murimFace(me)+d));me.cult.duels=[{o:name===D.a?D.b:D.a,r:lv(them),res:name===n?'won':'lost',t:'Tournament',d}].concat(me.cult.duels||[]).slice(0,10);murimLog(me,'🏟',`${name===n?'Won':'Lost'} a tournament match against ${name===D.a?D.b:D.a}`)});
  saveParty();delete CB.duel;saveCB();renderCombat();toast(n+' wins the match'+(T&&T.champion?' and the tournament!':''))}

// the talisman's slot (2026-12-02, the balance check): a slot spent on a talisman stays spent until the talisman is torn, so
// talismans move magic in time and between hands but never add to a caster's day (banked, they had added 34–67% more
// slots). After a long rest, one slot of each held talisman's level stays marked, wherever in the party it is carried.
function talBind(c){const mine=PARTY.reduce((a,x)=>a.concat((x.tal||[]).filter(t=>t.by&&t.by===c.name)),[]).filter(t=>t.lv>0);if(!mine.length||typeof slotTotals!=='function')return;
  const tot=slotTotals(c);c.slotUsed=c.slotUsed||{};mine.forEach(t=>{for(const l of Object.keys(tot).map(Number).filter(l=>l>=t.lv).sort((a,b)=>a-b)){const u=c.slotUsed[l]||{};let k=0;while(k<tot[l]&&u[k])k++;if(k<tot[l]){u[k]=true;c.slotUsed[l]=u;break}}})}

// ── written manuals (2026-12-04): a cultivator writes a technique down as a manual. The manual lives on its author
// (c.cult.written, shared with the campaign like every character) in the manuals' own form, a "Manual: …" copy goes into
// the pack to give or sell, and the author's sect keeps a copy in its pavilion (the author earns contribution) ──
function murimWritten(){return PARTY.reduce((a,c)=>a.concat(((c.cult||{}).written)||[]),[])}
// the lowest realm that can hold a technique (effects, the mana cap, a second aspect)
function murimNeeds(t){const C=CU();for(let r=1;r<=C.realms.length;r++){const R=C.realms[r-1];if((t.fx||[]).length<=R[4]&&cultCost(t)<=2*r+2&&(!t.aspect2||r>=3))return r}return C.realms.length}
function murimWrite(id,i){const c=PARTY.find(x=>x.id===id),t=c&&c.cult&&(c.cult.tech||[])[i];if(!t)return;const C=CU(),name=t.name.trim();
  if((C.manuals||[]).some(m=>lc(m[0])===lc(name))||murimWritten().some(m=>lc(m[0])===lc(name))){toast('A manual of that name already exists');return}
  const need=murimNeeds(t),rank=MURIM_MRANK[Math.min(MURIM_MRANK.length,need)-1],ink=25*need;
  if(!confirm(`Write ${name} down as a ${rank} manual? It takes a week of downtime and ${ink} gp of ink and paper. Anyone of ${C.realms[need-1][0]} or higher can learn it from the book.`))return;
  const M=[name,rank,c.cult.sect||'',need,t.form,t.aspect,(t.fx||[]).slice(),'Written by '+(c.name||'a cultivator')+'.',{aspect2:t.aspect2||'',shape:t.shape||'',by:c.name||''}];
  c.cult.written=(c.cult.written||[]).concat([M]);invAdd(c,'Manual: '+name,1,false,true);murimLog(c,'✒',`Wrote the ${name}, a ${rank} manual`);const pts=c.cult.sect?10*need:0;if(pts)c.cult.contrib=murimContrib(c)+pts;cultSave(c);
  toast(`${name} is written: a ${rank} manual in ${c.name||'their'}'s pack${pts?`, a copy in the ${c.cult.sect}'s pavilion (+${pts} contribution)`:''}`)}
// ── enemy techniques (2026-12-04): a designed technique or two for an enemy cultivator of a level, with combos and shapes ──
function murimEnemyTech(L,R){const C=CU();if(!C||L<3)return [];R=R||Math.random;let r=1;C.realms.forEach((x,i)=>{if(L>=x[1])r=i+1});const c={id:'_e',name:'Enemy',cls:'Fighter',level:L,abil:{con:14},cult:{on:true,realm:r,used:0,tech:[]}},pk=a=>a[Math.floor(R()*a.length)],out=[];
  for(let k=0;k<(L>=20?2:1);k++){const form=pk(C.forms)[0],aspect=pk(C.aspects)[0],t={name:'',form,aspect,fx:['power']};if(r>=3&&R()<.5){const a2=pk(C.aspects.filter(a=>a[0]!==aspect))[0];t.aspect2=a2}
    if(['sweep','palm'].includes(form)&&R()<.6)t.shape=pk(C.shapes.filter(x=>x[0]!=='arc'))[0];const ctl=pk(['stun','prone','seal','bleed','push','swift','barrier']);if(cultCheck(c,Object.assign({},t,{name:'x',fx:t.fx.concat(ctl)})).length===0)t.fx.push(ctl);
    while(t.fx.length<C.realms[r-1][4]&&cultCost(Object.assign({},t,{fx:t.fx.concat('power')}))<=cultCap(c))t.fx.push('power');t.name=cubName(t);const cb=cultCombo(t),d=cultDice(c,t),f=cultPart(form,'forms'),a=cultPart(aspect,'aspects'),a2=t.aspect2&&cultPart(t.aspect2,'aspects');
    out.push({n:t.name,asp:[aspect,t.aspect2||''].filter(Boolean),dice:d,dc:8+profBonus(L)+2,sum:[f&&f[1],[a&&a[1],a2&&a2[1]].filter(Boolean).join(' and '),d?'+'+d:'',cb?'combo '+cb[2]:'',t.shape?t.shape:'',t.fx.filter(x=>x!=='power').map(x=>(cultPart(x,'effects')||[,x])[1]).join(', ')].filter(Boolean).join(', '),text:cultText(c,t)})}
  return out}
function cbEnemyTechHTML(x){return `<details class="cb-cu"><summary><span class="b" title="Martial Cultivation">Techniques</span></summary><div class="cb-cub">${x.tech.map((t,i)=>`<button type="button" class="btn" title="${esc(t.text||t.sum)}" onclick="cbEnemyTech('${x.id}',${i})">${esc(t.n)}${t.dice?` <small>${esc(t.dice)}</small>`:''}</button>`).join('')}</div></details>`}
function cbEnemyTech(id,i){const x=cbFind(id),t=x&&(x.tech||[])[i];if(!t)return;cbClashNote('npc',x.name,t.n,t.asp||[]);saveCB();renderCombat();if(t.dice)rollShow(t.dice,x.name+': '+t.n);toast(`${x.name} uses ${t.n}: ${t.sum} · save DC ${t.dc}`)}
// ── technique cards (2026-12-04): one card a technique with its stat spread, to print or show ──
function murimCards(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const T=(c.cult.tech||[]).concat((c.cult.arts||[]).map(cultArtTech).filter(Boolean));
  openModal(`<div class="tc-head sh-noprint"><h3 style="margin:0;font-family:var(--serif)">${esc(c.name||'')}'s techniques</h3><button class="btn primary" type="button" onclick="murimPrintCards()">Print the cards</button></div>
    <div class="tc-grid">${T.map(t=>{const S=cultSpread(c,t),cb=cultCombo(t),mi=t.art?0:cultMastery(t),M=CU().mastery||[];return `<article class="tc-card"${t.col?` style="--qi:${esc(cultQi(t.col))}"`:''}><header><b>${esc(t.name)}</b><span>${S.cost} mana</span></header>
      <div class="tc-sub">${esc([(cultPart(t.form,'forms')||[])[1],[(cultPart(t.aspect,'aspects')||[])[1],t.aspect2&&(cultPart(t.aspect2,'aspects')||[])[1]].filter(Boolean).join(' + '),t.art?'Art':M[mi]&&mi?M[mi][1]:''].filter(Boolean).join(' · '))}${cb?` · ✦ ${esc(cb[2])}`:''}</div>
      <div class="tc-nums"><span><b>${esc(cultDice(c,t)||'—')}</b><small>dice</small></span><span><b>${S.dc}</b><small>save DC</small></span><span><b>${S.uses}</b><small>uses</small></span></div>
      <div class="tc-bars">${S.bars.map(([k,v])=>`<div><small>${k}</small><i style="--v:${v*10}%"></i></div>`).join('')}</div>
      <p>${esc(cultText(c,t))}</p>${t.look||t.cry?`<p class="tc-look">${t.look?esc(t.look):''}${t.cry?` <b>“${esc(t.cry)}”</b>`:''}</p>`:''}<footer>${esc(S.act)}</footer></article>`}).join('')}</div>`)}
function murimPrintCards(){document.body.classList.add('pcards');const off=()=>{document.body.classList.remove('pcards');window.removeEventListener('afterprint',off)};window.addEventListener('afterprint',off);window.print();setTimeout(off,60000)}
// ── the talisman maker (2026-12-04): design a talisman from parts (a purpose, an element, a delivery, a level), kept on its
// designer (c.talCustom) and inscribed like any talisman of the school; the numbers follow the school's written talismans ──
const TAL_PURPOSE=[['strike','Strike','one creature: a ranged spell attack',1,0],['blast','Blast','an area: a Dexterity save for half',1,1],['ward','Ward','temporary hit points',0,0],['mend','Mend','healing',0,1],['bind','Bind','restrains: a Strength save',0,1],['seal','Seal','no spells, mana or techniques: a Constitution save',0,3],['move','Move','teleports the one who tears it',0,1],['summon','Summon','paper soldiers',0,2],['sense','Sense','sees the hidden and the flow of qi',0,0]];
const TAL_ELEMENT=[['fire','Fire'],['lightning','Lightning'],['cold','Frost'],['thunder','Thunder'],['bludgeoning','Earth'],['radiant','Radiance'],['force','Void'],['necrotic','Blood']];
const TAL_DELIVERY=[['burst','a 20-foot-radius burst within 150 feet'],['line','a line 60 feet long'],['cone','a 30-foot cone']];
function talDesignMake(o){const lv=Math.max(0,Math.min(9,+o.lv||0)),P=TAL_PURPOSE.find(x=>x[0]===o.p)||TAL_PURPOSE[0],E=TAL_ELEMENT.find(x=>x[0]===o.el)||TAL_ELEMENT[0],lvx=Math.max(lv,P[4]),n=[1,3,4,6,7,9,11,12,14,16][lvx],ar=[2,2,3,5,6,8,10,12,14,16][lvx],dur=1+lvx;
  const D={strike:[`${n}d10 ${E[1]}`,`The paper flies at one creature within 60 feet: a ranged spell attack; on a hit it takes ${n}d10 ${lc(E[1])} damage.`],
    blast:[`${ar}d8 ${E[1]}`,`${(TAL_DELIVERY.find(x=>x[0]===o.dl)||TAL_DELIVERY[0])[1].replace(/^./,m=>m.toUpperCase())}: each creature there makes a Dexterity saving throw, taking ${ar}d8 ${lc(E[1])} damage on a failure or half on a success.`],
    ward:['',`Paste it on a creature: it gains ${lvx+1}d10 temporary hit points${lvx>=5?' and resistance to '+lc(E[1])+' damage for a minute':''}.`],
    mend:[`${lvx+1}d8 Healing`,`Paste it on a wound: the creature regains ${lvx+1}d8 hit points + the inscriber's spellcasting modifier.`],
    bind:['',`Red threads wrap a creature within 30 feet: a Strength saving throw or it is restrained for ${dur} rounds (it repeats the save at the end of each of its turns).`],
    seal:['',`Paste it on a creature (a melee spell attack): a Constitution saving throw or it can't cast spells, spend mana or use techniques for ${dur} rounds.`],
    move:['',`Whoever tears it is carried up to ${30*(lvx+1)} feet to a place they can see.`],
    summon:['',`The paper unfolds into ${Math.max(1,lvx-1)} paper soldier${lvx-1>1?'s':''} (AC 13, hit points 3 × the inscriber's level, a spear for 1d8 + 2) for an hour.`],
    sense:['',`For ${10*(lvx+1)} minutes the one who burns it sees invisible creatures and the flow of qi within ${30*(lvx+1)} feet.`]}[P[0]];
  return {n:String(o.n||'').trim().slice(0,60),sc:'Talisman',lv:lvx,dmg:D[0],desc:D[1],custom:true,parts:{p:P[0],el:E[0],dl:o.dl||'burst'}}}
function talDesignOpen(id){const c=PARTY.find(x=>x.id===id);if(!c)return;const tot=typeof slotTotals==='function'?slotTotals(c):{},mx=Math.max(0,...Object.keys(tot).map(Number));TALD={id,o:{n:'',p:'strike',el:'fire',dl:'burst',lv:Math.min(1,mx)},mx};talDesignRender()}
var TALD=null;
function talDesignRender(){const D=TALD;if(!D)return;const o=D.o,t=talDesignMake(o),P=TAL_PURPOSE.find(x=>x[0]===o.p),sel=(id,L,v)=>`<select class="sel" id="${id}">${L.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">Design a talisman</h3><p class="note" style="margin:0 0 8px">A talisman of your own, written to the school's rules. You inscribe it like any talisman: a spell slot of its level, which stays spent until it is torn.</p>
    <div class="cub-grid"><label class="cub-name">Name<input class="sel" id="td-n" maxlength="60" value="${esc(o.n)}" placeholder="e.g. Nine Dragons Fire Talisman"></label>
    <label class="cub-name">Purpose${sel('td-p',TAL_PURPOSE.map(x=>[x[0],x[1]+' ('+x[2]+')']),o.p)}</label>
    ${P[3]||o.p==='ward'?`<label class="cub-name">Element${sel('td-el',TAL_ELEMENT,o.el)}</label>`:''}
    ${o.p==='blast'?`<label class="cub-name">Delivery${sel('td-dl',TAL_DELIVERY.map(x=>[x[0],x[1]]),o.dl)}</label>`:''}
    <label class="cub-name">Level<select class="sel" id="td-lv">${Array.from({length:D.mx+1},(_,l)=>`<option value="${l}"${l===+o.lv?' selected':''}${l<P[4]?' disabled':''}>${l?ORDN(l):'Cantrip'}</option>`).join('')}</select></label></div>
    <div class="cub-sum"><b>${esc(t.n||'A talisman')}</b> · ${t.lv?ORDN(t.lv):'cantrip'}${t.dmg?` · ${esc(t.dmg)}`:''}<div class="cu-tx">${esc(t.desc)}</div>${t.lv>D.mx?`<div class="cub-err">Your highest slot is ${ORDN(D.mx)} level</div>`:''}</div>
    <div style="margin-top:10px"><button class="btn primary" type="button" id="td-save"${!t.n||t.lv>D.mx?' disabled':''}>Keep the design</button></div>`);
  ['td-n','td-p','td-el','td-dl','td-lv'].forEach(i=>{const e=$(i);if(!e)return;e.oninput=e.onchange=()=>{const k={'td-n':'n','td-p':'p','td-el':'el','td-dl':'dl','td-lv':'lv'}[i];TALD.o[k]=i==='td-lv'?+e.value:e.value;if(i!=='td-n')talDesignRender();else{const s=$('td-save'),tt=talDesignMake(TALD.o);if(s)s.disabled=!tt.n||tt.lv>TALD.mx}}});
  $('td-save').onclick=()=>{const c=PARTY.find(x=>x.id===TALD.id),t=talDesignMake(TALD.o);if(!c||!t.n)return;if(talByName(t.n)&&!(c.talCustom||[]).some(x=>x.n===t.n)){toast('A talisman of that name already exists');return}
    c.talCustom=(c.talCustom||[]).filter(x=>x.n!==t.n).concat(t);openModal();saveParty();if(TAB==='sheet')renderSheet();toast(t.n+' is designed: inscribe it from the Talismans box')}}

// ── a tournament's title and prize (2026-12-05): a bracket may carry a title (the Realms page's tournament sends one,
// "The House Baek's tournament") and the DM chooses the champion's prize before or after the draw. A party member who
// wins is awarded it here: a manual, a pill, a talisman or an old herb, an honour on the sheet (the cultivation
// journal), one more face, and, when a faction of the Jianghu hosted it, the party's standing with the host rises ──
const MURIM_PRIZES=[['manual','a manual of the champion\'s realm'],['pill','a Breakthrough Pill'],['talisman','a talisman of the Vermilion Ink Hall'],['herb','an old spirit herb'],['honour','honour alone (one more face)']];
function murimPrizeSet(k){MURIM=store.get('murim',{});if(MURIM.tour){MURIM.tour.prize=k;store.set('murim',MURIM)}}
const murimTourHost=T=>{const m=/^The (.+)'s tournament$/.exec((T&&T.title)||'');const h=(T&&T.host)||(m&&m[1]);return h&&typeof standAll==='function'&&standAll().some(a=>lc(a[1])===lc(h))?h:''};
function murimChampHTML(T){const c=PARTY.find(x=>x.name===T.champion),P=MURIM_PRIZES.find(p=>p[0]===(T.prize||'manual'));
  return `<div class="callout" style="border-color:var(--gold)"><b>${esc(T.champion)}</b> wins ${T.title?esc(T.title.replace(/^The /,'the ')):'the tournament'}.${T.awarded?` <span class="note" style="margin:0">Awarded: ${esc(T.awarded)}.</span>`:c&&cultOn(c)?` <button class="btn primary" type="button" onclick="murimPrize()">Award the prize: ${esc(T.prizeText||P[1])}</button>`:c?' <span class="note" style="margin:0">(not a cultivator: give the prize by hand)</span>':''}</div>`}
function murimPrizeGive(c,k,R){R=R||Math.random;const C=CU(),lv=+c.level||1,pk=a=>a[Math.floor(R()*a.length)];
  if(k==='manual'){const r=murimRealmFor(lv),pool=C.manuals.filter(m=>m[3]===r),M=pk(pool.length?pool:C.manuals.filter(m=>m[3]<=r));if(M){invAdd(c,'Manual: '+M[0],1,false,true);return 'the manual '+M[0]}}
  if(k==='pill'){const b=2+cultRealm(c);c.cult.pills=(c.cult.pills||[]).concat({t:'Breakthrough Pill',b});return 'a Breakthrough Pill +'+b}
  if(k==='talisman'){const cap=Math.min(9,1+Math.floor(lv/10)),L=SP.filter(x=>x.sc==='Talisman'&&x.lv>=1&&x.lv<=cap).map(x=>[x.n,x.lv]),T=pk(L.length?L:MURIM_TAL0.filter(x=>x[1]>=1&&x[1]<=cap)),K=typeof talCast==='function'&&talCast(c),dc=K?K.dc:13+Math.min(7,Math.floor(lv/10));
    c.tal=(c.tal||[]).concat({n:T[0],lv:T[1],dc,atk:K?K.atk:dc-8,by:'the tournament'});return 'the '+T[0]+' (level '+T[1]+', DC '+dc+')'}
  if(k==='herb'){const a=C.herbAges[Math.min(C.herbAges.length-1,murimAgeFor(lv)+1)],n=pk(C.herbs)[0]+' ('+a[0]+')';invAdd(c,n,1,false,true);return n}
  return 'honour alone'}
function murimPrize(){MURIM=store.get('murim',{});const T=MURIM.tour,c=T&&PARTY.find(x=>x.name===T.champion);if(!c||!cultOn(c)||T.awarded)return;
  const what=murimPrizeGive(c,T.prize||'manual'),title='Champion of '+(T.title?T.title.replace(/^The /,'the '):'a martial tournament');
  c.cult.face=Math.max(-3,Math.min(5,murimFace(c)+(T.prize==='honour'?2:1)));c.cult.honours=[{t:title,at:Date.now()}].concat(c.cult.honours||[]).slice(0,20);
  murimLog(c,'🏆',title+': '+what);T.awarded=c.name+', '+what;store.set('murim',MURIM);saveParty();
  const h=murimTourHost(T);if(h)standAdd(h,1,c.name+' won its tournament');murimSave();toast(`${c.name} is ${title}: ${what}`)}

// ── rival sects (2026-12-05): the party's standing with each of the ten sects lives beside its standing with the
// Jianghu's factions (c.jhStand.s, the Realms page's record: one −3..+3 scale), and moves with what the party does.
// A sect's rival moves the other way (the enemy of a friend), joining a sect makes it friendly and its rival wary, a sect
// quest done raises the sect, beating its disciple in a duel stings it, and a war makes it a blood enemy ──
const SECT_STAND_W=['Blood enemies','Hostile','Wary','Unknown','Friendly','Honoured','Sworn friends'];
const sectStandGet=n=>{const S=typeof mapNewest==='function'&&mapNewest('jhStand');return Math.max(-3,Math.min(3,+(S&&S.s&&S.s[n])||0))};
function sectStandAdd(n,d,why,ripple){const C=CU(),sec=C&&(C.sects||[]).find(x=>lc(x[0])===lc(n));if(!sec||!d||typeof mapToAll!=='function')return false;const S=mapNewest('jhStand'),o=Object.assign({},S&&S.s||{});
  o[sec[0]]=Math.max(-3,Math.min(3,(+o[sec[0]]||0)+d));const R=ripple!==false&&sec[5]&&C.sects.find(x=>x[0]===sec[5]);if(R)o[R[0]]=Math.max(-3,Math.min(3,(+o[R[0]]||0)-Math.sign(d)));
  mapToAll('jhStand',{t:Date.now(),s:o});const m=`Standing with the ${sec[0]}: ${SECT_STAND_W[o[sec[0]]+3].toLowerCase()} (${o[sec[0]]>0?'+':''}${o[sec[0]]})${R?`; its rival the ${R[0]}: ${SECT_STAND_W[o[R[0]]+3].toLowerCase()}`:''}${why?' · '+why:''}`;
  const L=store.get('questlog',[]);L.unshift({at:Date.now(),t:m});store.set('questlog',L.slice(0,100));toast(m);return true}
const sectReact=n=>{const v=sectStandGet(n);return v>=2?'They know the party as friends of the sect: a seat at the table and a guide on the road.':v===1?'They have heard well of the party and bow first.':v<=-2?'They know the party\'s faces: disciples draw on sight, and the sect sends hunters.':v===-1?'They have heard of the party, and nothing good: cold looks, and the elders are told.':''};
function sectStandHTML(dm){const C=CU();if(!C||!C.sects)return '';
  return `<details class="fold ms-stand"><summary class="note"><b>The party's standing with the sects</b> <small>a sect's rival moves the other way</small></summary><ul class="stand-l">${C.sects.map(x=>{const v=sectStandGet(x[0]);return `<li class="stand-r"><span>${esc(x[0])} <small class="note" style="margin:0">${esc(x[1])}</small></span><span class="b${v>0?' green':v<0?' red':''}">${SECT_STAND_W[v+3]}${v?` (${v>0?'+':''}${v})`:''}</span>${dm?`<span class="stand-b sh-noprint"><button class="btn" type="button" aria-label="Lower standing with ${esc(x[0])}" onclick="sectStandAdd(${esc(JSON.stringify(x[0]))},-1);murimRe()">−</button><button class="btn" type="button" aria-label="Raise standing with ${esc(x[0])}" onclick="sectStandAdd(${esc(JSON.stringify(x[0]))},1);murimRe()">+</button></span>`:''}</li>`}).join('')}</ul></details>`}
function murimRe(){if(TAB==='sheet')renderSheet();else if(TAB==='party')renderParty();else if(typeof murimSave==='function'&&TAB==='classes')murimSave()}

// ── the cultivation journal (2026-12-05): a timeline on the sheet of a cultivator's path: breakthroughs and
// tribulations, techniques made and manuals learned or written, duels, tournaments and honours, sect ranks ──
function murimLog(c,i,t){if(!c||!c.cult)return;c.cult.log=[{at:Date.now(),i,t:String(t).slice(0,200)}].concat(c.cult.log||[]).slice(0,80)}
function murimJournalHTML(c){const L=(c.cult&&c.cult.log)||[],H=(c.cult&&c.cult.honours)||[];if(!L.length&&!H.length)return '';
  return `<details class="fold cu-journal"><summary><b>Journal</b> <small class="note" style="margin:0">${L.length} entr${L.length===1?'y':'ies'}${H.length?' · '+H.map(h=>esc(h.t)).join(', '):''}</small></summary>
    <ol class="cu-tl">${L.map(e=>`<li><span class="cu-tl-i" aria-hidden="true">${esc(e.i||'•')}</span><span>${esc(e.t)}</span><small>${new Date(e.at).toISOString().slice(0,10)}</small></li>`).join('')}</ol></details>`}

// ── the pill furnace (2026-12-05): up to three herbs in one pill. The pill's bonus is its best herb's plus half the rest
// (no more than 3 + twice the realm, unless one herb alone is stronger); the check is d20 + Wisdom + realm against
// 8 + 2 a herb + 2 for each step a herb's age is beyond the alchemist's realm. Beat it by 5 and the pill is pure;
// make it and it carries 1 impurity; miss by less than 5 and it is a cloudy pill (bonus −2, 2 impurity); miss by 5 or
// more and the furnace bursts (the herbs are lost, fire for 1d6 a realm). Impurity is taken with the pill (c.cult.imp,
// the Jianghu's core impurity) ──
const furnPot=h=>{const i=CU().herbAges.findIndex(a=>a[0]===h.age);return i<0?1:i+1};
function furnCalc(c,names){const H=murimHerbsHeld(c),L=names.map(n=>H.find(h=>h.n===n)).filter(Boolean),r=cultRealm(c);if(!L.length)return null;
  const B=L.map(h=>h.b).sort((a,b)=>b-a),raw=B[0]+Math.floor(B.slice(1).reduce((a,b)=>a+b,0)/2),b=Math.max(B[0],Math.min(raw,3+2*r));
  const dc=8+2*L.length+2*L.reduce((a,h)=>a+Math.max(0,furnPot(h)-r),0),mod=abMod(c,'wis')+r;return {L,b,dc,mod,chance:Math.max(5,Math.min(95,(21-(dc-mod))*5))}}
function furnOpen(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const C=CU(),H=murimHerbsHeld(c);if(!H.length){toast('The furnace needs spirit herbs');return}
  const sel=k=>`<select class="sel" id="fu-h${k}" aria-label="Herb ${k+1}" onchange="furnShow('${id}')"><option value="">${k?'No more herbs':'A herb…'}</option>${H.map((h,j)=>`<option value="${esc(h.n)}"${!k&&!j?' selected':''}>${esc(h.n)} (+${h.b})</option>`).join('')}</select>`;
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">🔥 The pill furnace</h3><p class="note" style="margin:0 0 8px">Up to three herbs in one pill: the best herb's bonus and half the rest. Older herbs than your realm can tame make the furnace harder to hold.</p>
    <div class="cu-grid"><label class="note">Pill<select class="sel" id="fu-p">${C.pills.map(p=>`<option>${esc(p[0])}</option>`).join('')}</select></label>${[0,1,2].map(sel).join('')}</div>
    <div class="note" id="fu-x" style="margin:8px 0"></div><button class="btn primary" type="button" onclick="furnFire('${id}')">Light the furnace</button>`);furnShow(id)}
function furnPick(){return [0,1,2].map(k=>($('fu-h'+k)||{}).value).filter(Boolean)}
function furnShow(id){const c=PARTY.find(x=>x.id===id),el=$('fu-x');if(!c||!el)return;const F=furnCalc(c,furnPick());if(!F){el.textContent='Choose a herb.';return}
  const short=F.L.length<furnPick().length;el.innerHTML=`A pill of <b>+${F.b}</b>. Check: d20 ${F.mod>=0?'+':''}${F.mod} (Wisdom and realm) against <b>DC ${F.dc}</b>, about ${F.chance}% to hold the furnace.${short?' <b style="color:var(--red)">You hold fewer of those herbs than chosen.</b>':''}`}
function furnFire(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const N=furnPick(),cnt={};N.forEach(n=>{cnt[n]=(cnt[n]||0)+1});
  for(const n in cnt){const r=(c.inv||[]).find(z=>lc(z[0])===lc(n)||lc(z[0])==='herb: '+lc(n));if(!r||(+r[1]||1)<cnt[n]){toast('Not enough '+n);return}}
  const F=furnCalc(c,N),t=($('fu-p')||{}).value||'Breakthrough Pill';if(!F)return;const snap=JSON.stringify({cult:c.cult,inv:c.inv});N.forEach(n=>murimUse(c,n));
  const die=1+Math.floor(Math.random()*20),tot=die+F.mod,m=tot-F.dc,log=store.get('dicelog',[]);log.unshift({e:'Pill furnace ('+t+') · DC '+F.dc,t:tot,r:[die],mod:F.mod});store.set('dicelog',log.slice(0,50));openModal();
  if(m<=-5){const dmg=Array.from({length:cultRealm(c)},()=>1+Math.floor(Math.random()*6)).reduce((a,b)=>a+b,0);murimLog(c,'💥',`The furnace burst refining a ${t} (${tot} against DC ${F.dc})`);cultSave(c);undoToast(`${tot} against DC ${F.dc}: the furnace bursts! The herbs are lost and ${c.name||'they'} take${c.name?'s':''} ${dmg} fire damage.`,()=>{Object.assign(c,JSON.parse(snap));cultSave(c)});return}
  const p=m>=5?{t,b:F.b}:m>=0?{t,b:F.b,imp:1}:{t,b:Math.max(1,F.b-2),imp:2};c.cult.pills=(c.cult.pills||[]).concat(p);
  murimLog(c,'🔥',`Refined a ${p.imp>1?'cloudy ':p.imp?'':'pure '}${t} +${p.b} from ${N.length} herb${N.length>1?'s':''}`);cultSave(c);
  undoToast(`${tot} against DC ${F.dc}: a ${p.imp>1?'cloudy ':p.imp?'':'pure '}${t} +${p.b}${p.imp?` (${p.imp} impurity when taken)`:''}`,()=>{Object.assign(c,JSON.parse(snap));cultSave(c)})}

// ── talisman supplies (2026-12-05): a sheet of Talisman Paper for every talisman, and cinnabar ink strong enough for its
// level (data: talSupplies). Sold in the Murim continent's shops, found as loot, and the DM hands them out ──
const talInkFor=lv=>((CU().talSupplies||[]).find(t=>t[2]>=lv&&t[2]>0)||['Dragon-Blood Cinnabar Ink'])[0];
const talHas=(c,n)=>(c.inv||[]).some(z=>lc(z[0])===lc(n)&&(+z[1]||0)>0);
function talSupplyFor(c,lv){const S=CU().talSupplies||[];if(!S.length)return {paper:null,ink:null};const P=S.find(t=>t[2]===0);if(P&&!talHas(c,P[0]))return null;if(!lv)return {paper:P&&P[0],ink:null};
  const ink=S.filter(t=>t[2]>=lv&&t[2]>0).sort((a,b)=>a[2]-b[2]).find(t=>talHas(c,t[0]));return ink?{paper:P&&P[0],ink:ink[0]}:null}
const talSupplyCount=c=>(CU().talSupplies||[]).map(t=>[t[0],((c.inv||[]).find(z=>lc(z[0])===lc(t[0]))||[0,0])[1]]).filter(x=>+x[1]>0);
function talStock(c,L){const S=CU().talSupplies||[];if(!S.length)return;invAdd(c,S[0][0],10,true,true);const i=Math.max(1,Math.min(S.length-1,Math.ceil(Math.min(9,Math.ceil((L||1)/2))/3)));invAdd(c,S[i][0],5,true,true)}
function talGiveSupply(sel){const c=PARTY.find(x=>x.id===(($(sel)||{}).value));const n=(($('tal-sup-n')||{}).value)||'';if(!c||!n)return;const q=Math.max(1,+(($('tal-sup-q')||{}).value)||1);invAdd(c,n,q,false,true);saveParty();toast(`${q} × ${n} to ${c.name||'them'}`)}
// ready-made talismans: the school's spells (or the short list when the spell data is not on the page) and the ones the
// party's talisman masters designed, for shops and loot; a found talisman has a fixed DC by its level
function talReady(){const L=typeof SP!=='undefined'&&SP.some(x=>x.sc==='Talisman')?SP.filter(x=>x.sc==='Talisman').map(x=>({n:x.n,lv:x.lv})):MURIM_TAL0.map(([n,lv])=>({n,lv}));
  return L.concat(PARTY.reduce((a,x)=>a.concat((x.talCustom||[]).map(t=>({n:t.n,lv:+t.lv||1,custom:true,by:x.name||'a player'}))),[]))}
const talFoundDC=lv=>11+Math.max(1,+lv||0);
const talLoose=c=>(c.inv||[]).filter(z=>/^Talisman: /.test(z[0])&&(+z[1]||0)>0).map(z=>z[0].replace(/^Talisman: /,''));
function talCarry(id,n){const c=PARTY.find(x=>x.id===id);if(!c||!murimUse(c,'Talisman: '+n))return;const t=talReady().find(x=>x.n===n)||{lv:1},sp=talByName(n),dc=talFoundDC(t.lv);
  c.tal=(c.tal||[]).concat(Object.assign({n,lv:t.lv,dc,atk:dc-8,by:''},sp&&sp.custom?{def:{dmg:sp.dmg,desc:sp.desc}}:{}));talSave(c);toast(`${c.name||'They'} carr${c.name?'ies':'y'} the ${n}: tear it in play (DC ${dc})`)}

// ── clashing techniques (2026-12-05): the techniques used this round on each side are remembered (CB.tq); when the other
// side's technique this round has an aspect the new one beats (or is beaten by), the tracker shows the clash ──
const clashOf=(A,B)=>{const C=CU().clash||[];for(const a of A)for(const b of B){const k=C.find(x=>x[0]===a&&x[1]===b);if(k)return {win:0,k};const j=C.find(x=>x[0]===b&&x[1]===a);if(j)return {win:1,k:j}}return null};
function cbClashNote(side,who,name,asp){if(typeof CB==='undefined'||!CB||!asp||!asp.length)return;CB.tq=(CB.tq||[]).filter(u=>u.r===CB.round);const me={r:CB.round,side,who,name,asp};
  const foe=CB.tq.filter(u=>u.side!==side).reverse().find(u=>clashOf(asp,u.asp));CB.tq.push(me);if(!foe)return;const R=clashOf(asp,foe.asp),W=R.win?foe:me,L=R.win?me:foe,A=cultPart(R.k[0],'aspects'),B=cultPart(R.k[1],'aspects');
  CB.clash={r:CB.round,w:W.who,wn:W.name,l:L.who,ln:L.name,why:R.k[2],a:A?A[1]:R.k[0],b:B?B[1]:R.k[1]};saveCB();toast(`Clash! ${R.k[2]}: ${W.who}'s ${W.name} overpowers ${L.who}'s ${L.name}`)}
function cbClashHTML(){const K=CB&&CB.clash;if(!K||K.r!==CB.round)return '';
  return `<div class="panel cb-clash" style="margin-top:12px;border-color:var(--acc)"><b style="font-family:var(--serif)">⚡ Clash of techniques</b> <span class="note" style="margin:0">${esc(K.why)}: ${esc(K.w)}'s ${esc(K.wn)} (${esc(K.a)}) overpowers ${esc(K.l)}'s ${esc(K.ln)} (${esc(K.b)}). The ${esc(K.wn)} rolls one more power die; the ${esc(K.ln)}'s extra damage is halved.</span> <button class="btn" type="button" onclick="delete CB.clash;saveCB();renderCombat()">Done</button></div>`}

// ── a Murim starter adventure (2026-12-05): three acts rolled for the party: the road in (a fight of the continent's
// beasts and fighters), the herb and its guardian (a beast, and the herb to whoever takes it), and a tournament with a
// prize. Each act has its button: the fight to the combat tracker, the herb to a character, the bracket to the tracker ──
function murimAdventure(R){const C=CU(),A=C&&C.adventure;if(!A)return;R=R||Math.random;const pk=a=>a[Math.floor(R()*a.length)],L=PARTY.length?Math.round(PARTY.reduce((a,c)=>a+(+c.level||1),0)/PARTY.length):(+(($('ms-lv')||{}).value)||5),size=Math.max(1,PARTY.length||4);
  const sec=pk(C.sects.filter(x=>x[1]!=='Demonic')),rival=sec[5]||'the Crimson Heaven Cult',reg=pk(C.regions),town=pk(A.towns),age=C.herbAges[Math.min(C.herbAges.length-1,murimAgeFor(L)+1)],herb=pk(C.herbs)[0]+' ('+age[0]+')';
  const fill=t=>t.replace(/\{sect\}/g,sec[0]).replace(/\{rival\}/g,rival).replace(/\{region\}/g,reg[0]).replace(/\{herb\}/g,herb).replace(/\{town\}/g,town);
  const st={level:L,size,realm:'Human'},B=typeof encBudget==='function'?encBudget(st):[0,0,0,0],J=typeof MONSTERS!=='undefined'?MONSTERS.filter(m=>m.jh&&!m.master&&m.sb&&monXP(m)>0):[];
  const fight=(b,one)=>{const pool=J.filter(m=>monXP(m)<=b);if(!pool.length)return [];if(one){const s=pool.slice().sort((a,b2)=>monXP(b2)-monXP(a));return [s[Math.floor(R()*Math.min(4,s.length))].n]}return (encPick(pool,size,b,R)||[]).map(m=>m.n)};
  const NPC=(typeof JHD==='function'&&JHD()&&JHD().npcs||[]).map(n=>n[0]),names=PARTY.map(c=>c.name).filter(Boolean);while(names.length<8){const n=NPC.length?NPC.splice(Math.floor(R()*NPC.length),1)[0]:(typeof NPC_FIRST!=='undefined'?pk(NPC_FIRST)+' '+pk(NPC_LAST):'Fighter '+(names.length+1));if(n&&!names.includes(n))names.push(n)}
  MURIM.adv={L,sect:sec[0],rival,region:reg[0],town,herb,hook:fill(pk(A.hooks)),road:fight(B[1]),find:fill(pk(A.herbs)),guard:fight(B[2],true),twist:fill(pk(A.twists)),fin:fill(pk(A.finales)),names,title:`The ${sec[0]}'s tournament at ${town}`,done:{}};murimSave2()}
function murimAdvFight(k){const A=MURIM.adv;if(!A||!A[k]||!A[k].length)return;const C=store.get('combat',{round:1,turn:0,list:[]}),n={};A[k].forEach(nm=>{const m=MON_IDX.get(lc(nm));if(!m)return;n[nm]=(n[nm]||0)+1;C.list.push(monCombatant(m,A[k].filter(x=>x===nm).length>1?n[nm]:0))});store.set('combat',C);if(typeof CB!=='undefined')CB=C;A.done[k]=1;murimSave2();toast('The fight waits in the combat tracker')}
function murimAdvHerb(){const A=MURIM.adv,c=PARTY.find(x=>x.id===(($('ma-who')||{}).value));if(!A||!c)return;invAdd(c,A.herb,1,false,true);if(cultOn(c))murimLog(c,'🌿','Took the '+A.herb+' from '+A.region);A.done.herb=1;saveParty();murimSave2();toast(A.herb+' to '+(c.name||'them'))}
function murimAdvTour(){const A=MURIM.adv;if(!A)return;const sh=A.names.slice(),R0=[];for(let i=0;i<sh.length;i+=2)R0.push({a:sh[i],b:sh[i+1]||null,w:sh[i+1]?null:sh[i]});MURIM.tour={names:sh,rounds:[R0],title:A.title,prize:'manual'};murimAdvance();A.done.tour=1;murimSave();murimSave2();toast('The bracket is in the Tournament box above')}
function murimAdvHTML(){const A=MURIM.adv;if(!A)return '';const who=PARTY.length?`<select class="sel" id="ma-who" aria-label="Who takes it">${PARTY.map(c=>`<option value="${c.id}">${esc(c.name||'?')}</option>`).join('')}</select>`:'';const ok=k=>A.done&&A.done[k]?' <span class="b green">done</span>':'';
  const lst=L=>{const n={};L.forEach(x=>{n[x]=(n[x]||0)+1});return Object.entries(n).map(([k,v])=>(v>1?v+' × ':'')+k).join(', ')};
  return `<div class="ms-adv"><b>${esc(A.title.replace(/'s tournament at /,': the road to '))}</b> <small class="note" style="margin:0">for a party of level ${A.L}</small>
    <ol class="sh-ul"><li><b>The road in.</b> ${esc(A.hook)}${A.road.length?` On the road: ${esc(lst(A.road))}. <button class="btn" type="button" onclick="murimAdvFight('road')">Fight it</button>${ok('road')}`:''}</li>
    <li><b>The herb and its guardian.</b> ${esc(A.find)} ${A.guard.length?`It is guarded by: ${esc(lst(A.guard))}. <button class="btn" type="button" onclick="murimAdvFight('guard')">Fight it</button>${ok('guard')}`:''} <i>${esc(A.twist)}</i> <span style="display:inline-flex;gap:4px;flex-wrap:wrap">${who}<button class="btn" type="button" onclick="murimAdvHerb()">Give the ${esc(A.herb)}</button>${ok('herb')}</span></li>
    <li><b>The tournament.</b> ${esc(A.fin)} Fighters: ${esc(A.names.join(', '))}. <button class="btn primary" type="button" onclick="murimAdvTour()">Send the bracket</button>${ok('tour')}</li></ol></div>`}
