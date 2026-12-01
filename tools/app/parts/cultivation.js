// ── Martial Cultivation (CULTIVATION, tools/data/cultivation.js): mana for melee classes, spent on techniques the player
// designs from parts. The Classes page shows the rules; the sheet's FAND page has the path box, the mana pool and the
// technique builder; rests bring mana back. Stored on the character as c.cult = {on, realm, used, tech:[...]} ──
const CU=()=>typeof CULTIVATION!=='undefined'?CULTIVATION:null;
const cultMelee=c=>!!(CU()&&c&&(CU().classes.includes(c.cls)||CU().classes.includes(c.cls2)));
const cultOn=c=>!!(c&&c.cult&&c.cult.on&&cultMelee(c));
const abMod=(c,k)=>Math.floor(((+((c.abil||{})[k])||10)-10)/2);
// the highest realm a character's level allows, and the one they have broken through to
const cultReach=c=>{const L=+c.level||1;let r=1;CU().realms.forEach((x,i)=>{if(L>=x[1])r=i+1});return r};
const cultRealm=c=>Math.max(1,Math.min(cultReach(c),+((c.cult||{}).realm)||1));
const cultR=c=>CU().realms[cultRealm(c)-1];
function cultMax(c){const L=+c.level||1,r=cultRealm(c),f=cultFocus(c),K=c.cult||{};let m=L+abMod(c,'con')*r+(L>=91?L:0);m=Math.floor(m*(f==='inner'?1.25:f==='balanced'?1.1:1))+((K.arts||[]).includes('Basic Breathing Method')?2:0)+murimLinMana(c);if(K.dev)m=Math.floor(m/2);return Math.max(1,m)}
const cultLeft=c=>Math.max(0,cultMax(c)-(+((c.cult||{}).used)||0));
const cultDC=c=>8+profBonus(+c.level||1)+abMod(c,'con')-(typeof jhPen==='function'?jhPen(c):0);
const cultCap=c=>2*cultRealm(c)+2;
const cultPart=(k,list)=>(CU()[list]||[]).find(x=>x[0]===k);
// a technique's cost: form + aspect + each effect
function cultCost(t){const f=cultPart(t.form,'forms'),a=cultPart(t.aspect,'aspects');return (f?f[2]:0)+(a?a[2]:0)+(t.fx||[]).reduce((s,k)=>s+((cultPart(k,'effects')||[0,0,0])[2]),0)}
// the dice a technique rolls: one power die per Power effect, at the realm's die ("2d8" counts as two dice)
// Power by realm (campaign owner's choice, 2026-11-30): each Power effect rolls the realm's die once for every realm reached,
// so a technique keeps pace with the weapons of its level (a full-power Transcendence technique is about one hit)
function cultDice(c,t){const n=(t.fx||[]).filter(k=>k==='power').length;if(!n)return '';const d=cultR(c)[3],m=/^(\d*)d(\d+)$/.exec(d),k=(+m[1]||1)*n*cultRealm(c);return k+'d'+m[2]}
function cultText(c,t){const f=cultPart(t.form,'forms'),a=cultPart(t.aspect,'aspects'),dice=cultDice(c,t),counts={};(t.fx||[]).forEach(k=>counts[k]=(counts[k]||0)+1);
  const fx=Object.entries(counts).filter(([k])=>k!=='power').map(([k,n])=>{const e=cultPart(k,'effects');return e?`${e[1]}${n>1?' ×'+n:''}: ${e[3]}`:''}).filter(Boolean);
  return [f?f[3]:'',dice?`It deals ${dice} extra ${a?a[3]:''} damage.`:'',a&&a[4]?`${a[1]}: ${a[4]}`:''].concat(fx).filter(Boolean).join(' ')}
function cultCheck(c,t){const R=cultR(c),errs=[],fx=t.fx||[];if(!t.name||!t.name.trim())errs.push('Name it');if(!cultPart(t.form,'forms'))errs.push('Choose a form');if(!cultPart(t.aspect,'aspects'))errs.push('Choose an aspect');
  if(fx.length>R[4])errs.push(`${R[0]} allows ${R[4]} effects`);const counts={};fx.forEach(k=>counts[k]=(counts[k]||0)+1);Object.entries(counts).forEach(([k,n])=>{const e=cultPart(k,'effects');if(e&&n>e[4])errs.push(`${e[1]} at most ${e[4]}×`)});
  if(fx.includes('counter')&&t.form!=='guard')errs.push('Counter needs the Guard form');if(fx.includes('reach')&&!['sweep','palm'].includes(t.form))errs.push('Reach needs Sweep or Palm');if(fx.includes('aura')&&!['strike','lunge','sweep','step'].includes(t.form))errs.push('Sword Aura needs Strike, Lunge, Sweep or Light Step');
  if(cultCost(t)>cultCap(c))errs.push(`costs ${cultCost(t)}, more than ${cultCap(c)} (twice your realm + 2)`);return errs}
// ── the rules, on the Classes page ──
function cultRulesHTML(){const C=CU();if(!C)return '';const runeLink=n=>{const r=typeof RUNES!=='undefined'&&RUNES.find(x=>x.n===n);return r?refChip(r,esc(n)):esc(n)};
  return `<details class="panel fold cu-rules" id="cultivation" style="margin-bottom:14px"><summary><b style="font-family:var(--serif)">Martial Cultivation</b> <small style="color:var(--muted)">a mana path for ${esc(C.classes.join(', '))}: techniques you design yourself</small></summary>
    <p style="margin:8px 0">${esc(C.intro)}</p>
    <h4>Realms</h4><div class="tablewrap"><table class="t"><thead><tr><th>Realm</th><th>Levels</th><th>Power die <small>(× realm)</small></th><th class="num">Effects</th><th class="num">Techniques</th><th class="num">Breakthrough DC</th></tr></thead><tbody>${C.realms.map(r=>`<tr><td><b>${esc(r[0])}</b><br><small>${esc(r[7])}</small></td><td>${r[1]}–${r[2]}</td><td>${esc(r[3])}</td><td class="num">${r[4]}</td><td class="num">${r[5]}</td><td class="num">${r[6]||'—'}</td></tr>`).join('')}</tbody></table></div>
    <h4>Mana</h4><p>${esc(C.mana)}</p><p>${esc(C.dc)}</p>
    <h4>Breakthroughs</h4><p>${esc(C.breakthrough)}</p>
    <h4>Building a technique</h4><p>${esc(C.advice)}</p>
    <div class="cu-parts"><div><h5>Forms</h5><ul class="sh-ul">${C.forms.map(f=>`<li><b>${esc(f[1])}</b> (${f[2]} mana): ${esc(f[3])}</li>`).join('')}</ul></div>
      <div><h5>Aspects</h5><ul class="sh-ul">${C.aspects.map(a=>`<li><b>${esc(a[1])}</b> (${a[2]} mana, ${esc(a[3])}): ${esc(a[4])} <small>Rune: ${runeLink(a[5])}</small></li>`).join('')}</ul></div>
      <div><h5>Effects</h5><ul class="sh-ul">${C.effects.map(e=>`<li><b>${esc(e[1])}</b> (${e[2]} mana${e[4]>1?', up to '+e[4]+'×':''}): ${esc(e[3])}</li>`).join('')}</ul></div></div>
    <h4>Martial ranks</h4><p>The martial world ranks every fighter by level, on the same ladder as its beasts: ${typeof JIANGHU!=='undefined'?JIANGHU.ranks.map(r=>`<b>${esc(r[1])}</b> (${r[2]}–${r[3]})`).join(', '):C.ranks.map((k,i)=>`<b>${esc(k)}</b> (${esc(C.realms[i][0])})`).join(', ')}. Deeds earn an epithet, the name the world gives you.</p>
    <h4>Body tempering and focus</h4><ul class="sh-ul">${C.body.map(b=>`<li><b>Level ${b[0]}: ${esc(b[1])}</b>. ${esc(b[2])}</li>`).join('')}</ul><ul class="sh-ul">${C.focus.map(f=>`<li><b>${esc(f[1])}</b>: ${esc(f[2])}</li>`).join('')}</ul>
    <h4>Qi deviation and pills</h4><p>${esc(C.deviation)}</p><ul class="sh-ul">${C.pills.map(p=>`<li><b>${esc(p[0])}</b>: ${esc(p[1])}</li>`).join('')}</ul><p class="note">Pills are refined from an organ or an essence on the sheet; the bonus is 1 + half the material's realm tier (rounded up).</p>
    <h4>Manuals</h4><p>A manual teaches a named art: a ready-made technique that costs 1 mana less, with a gift that lasts while you know it. A cultivator knows one art for each realm reached, beside the techniques they design.</p>
    <div class="tablewrap"><table class="t"><thead><tr><th>Manual</th><th>Rank</th><th>Sect</th><th>Needs</th><th>While known</th></tr></thead><tbody>${C.manuals.map(m=>`<tr><td><b>${esc(m[0])}</b></td><td>${esc(m[1])}</td><td>${esc(m[2]||'—')}</td><td>${esc(C.realms[m[3]-1][0])}</td><td>${esc(m[7])}</td></tr>`).join('')}</tbody></table></div>
    <h4>Sects</h4><div class="tablewrap"><table class="t"><thead><tr><th>Sect</th><th>Side</th><th>Seat</th><th>Signature art</th><th>Entry trial</th><th>Rival</th></tr></thead><tbody>${C.sects.map(x=>`<tr><td><b>${esc(x[0])}</b><br><small>${esc(x[6])}</small></td><td>${esc(x[1])}</td><td>${esc(x[2])}</td><td>${esc(x[3])}</td><td>${esc(x[4])}</td><td>${esc(x[5])}</td></tr>`).join('')}</tbody></table></div>
    ${murimRulesHTML()}
    ${C.world?`<h4>What the Murim continent offers</h4><ul class="sh-ul">${C.world.map(o=>`<li><b>${esc(o[0])}</b>. ${esc(o[1])}</li>`).join('')}</ul>`:''}
    ${C.archives?`<p class="note">${esc(C.archives.text)} <a href="${pageUrl('library')}" data-go="library">Open the Central Archives</a>.</p>`:''}
    <h4>Features of the path</h4><ul class="sh-ul">${C.features.map(f=>`<li><b>Level ${f[0]}: ${esc(f[1])}</b>. ${esc(f[2])}</li>`).join('')}</ul>
    <p class="note">On a character sheet of one of these classes, the FAND page has a Martial Cultivation box: turn the path on there, build techniques, learn manuals, join a sect, refine pills and spend mana in play.</p>${murimDMHTML()}${murimDM2HTML()}</details>`}
// ── the box on the sheet ──
function cultBoxHTML(c){if(!cultMelee(c)||SHEET_BLANK)return '';const C=CU();
  if(!cultOn(c))return `<div class="sh-box cu-box sh-noprint"><div class="sh-row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>Martial Cultivation</b><span class="note" style="margin:0;flex:1">Gather mana in the body and spend it on techniques you design. Open to ${esc(C.classes.join(', '))}. Its books are in ${esc(C.archives?C.archives.name:'the Archives')}.</span><button class="btn" type="button" onclick="cultStart('${c.id}')">Walk the path</button><a class="btn" href="${pageUrl('classes')}#cultivation" onclick="store.set('clsfocus','cultivation')">Rules</a></div></div>`;
  const R=cultR(c),r=cultRealm(c),reach=cultReach(c),max=cultMax(c),left=cultLeft(c),T=(c.cult.tech||[]),next=C.realms[r];
  return `<div class="sh-box cu-box"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>Martial Cultivation</b><span class="b gold">${esc(R[0])}</span><span class="b">${esc(cultRank(c))}</span>${c.cult.title?`<i class="cu-ep">“${esc(c.cult.title)}”</i>`:''}<small class="note" style="margin:0">realm ${r} · power die ${esc(R[3])} × ${r} · up to ${R[4]} effects · ${T.length} of ${R[5]} techniques · save DC ${cultDC(c)}</small></div>
    <div class="cu-mana"><span>Mana <b>${left}</b> / ${max}${left>max?` <small>(+${left-max} from cultivating together)</small>`:''}</span><div class="cu-bar" role="meter" aria-label="Mana" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${left}"><i style="width:${max?Math.min(100,left/max*100):0}%"></i></div>
      <span class="sh-noprint"><button class="btn" type="button" aria-label="Spend 1 mana" onclick="cultSpend('${c.id}',1)">−1</button><button class="btn" type="button" aria-label="Regain 1 mana" onclick="cultSpend('${c.id}',-1)">+1</button><button class="btn" type="button" onclick="cultSpend('${c.id}',-999)" title="As after a long rest">Full</button></span></div>
    ${c.cult.dev?`<div class="cu-dev"><b>Qi deviation.</b> ${esc(CU().deviation)} <small>(${c.cult.dev} long rest${c.cult.dev>1?'s':''} to settle)</small></div>`:''}
    ${typeof jhBoxHTML==='function'?jhBoxHTML(c):''}
    ${murimTribBoxHTML(c)}
    ${reach>r&&next&&!c.cult.trib?`<div class="cu-break sh-noprint">You can attempt the breakthrough to <b>${esc(next[0])}</b>: a Constitution save, DC ${next[6]}, after a long rest spent meditating (seclusion or a mana crystal of the new realm's grade gives advantage, a master adds 1d6, a pill its bonus; fail by 5 or more and your qi deviates). <button class="btn primary" type="button" onclick="cultBreakOpen('${c.id}')">Attempt the breakthrough</button></div>`:''}
    <div class="cu-tech">${T.length?T.map((t,i)=>{const cost=cultCostFor(c,t),dice=cultDice(c,t);return `<div class="cu-t"><div class="cu-th"><b>${esc(t.name)}</b> <span class="b">${cost} mana</span>${dice?` <span class="b ghost">${esc(dice)}</span>`:''}<span class="sh-noprint cu-act"><button class="btn primary" type="button" onclick="cultUse('${c.id}',${i})"${left<cost?' disabled title="Not enough mana"':''}>Use</button><button class="btn" type="button" onclick="cultBuild('${c.id}',${i})" aria-label="Change ${esc(t.name)}">Edit</button></span></div><div class="cu-tx">${esc(cultText(c,t))}</div></div>`}).join(''):'<div class="note">No techniques yet: design your first one.</div>'}</div>
    ${cultMoreHTML(c)}
    <div class="sh-noprint" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${T.length<R[5]?`<button class="btn" type="button" onclick="cultBuild('${c.id}')">＋ New technique</button>`:`<span class="note" style="margin:0">${esc(R[0])} holds ${R[5]} techniques; swap one at the end of a long rest.</span>`}<button class="btn" type="button" onclick="cultStop('${c.id}')">Leave the path</button></div></div>`}
function cultSave(c){saveParty();if(TAB==='sheet')renderSheet()}
function cultStart(id){const c=PARTY.find(x=>x.id===id);if(!c||!clCanEdit(c))return;c.cult=Object.assign({realm:1,used:0,tech:[]},c.cult||{},{on:true});cultSave(c);toast(`${c.name||'They'} walk${c.name?'s':''} the path: ${cultMax(c)} mana. Design a first technique.`)}
function cultStop(id){const c=PARTY.find(x=>x.id===id);if(!c||!confirm(`Leave the path? ${c.name||'Their'} techniques are kept, in case they return.`))return;const was=JSON.stringify(c.cult);c.cult.on=false;cultSave(c);undoToast('Left the path',()=>{c.cult=JSON.parse(was);cultSave(c)})}
function cultSpend(id,n){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const u=+c.cult.used||0;c.cult.used=Math.max(Math.min(0,u),Math.min(cultMax(c),u+n));cultSave(c)}
function cultUse(id,i,art){const c=PARTY.find(x=>x.id===id),t=c&&c.cult&&(art?cultArtTech((c.cult.arts||[])[i]):c.cult.tech[i]);if(!t)return;const cost=cultCostFor(c,t);if(cultLeft(c)<cost){toast(`Not enough mana: ${t.name} costs ${cost}, ${cultLeft(c)} left`);return}
  const snap=JSON.stringify(c.cult);c.cult.used=(+c.cult.used||0)+cost;cultSave(c);const dice=cultDice(c,t),fx=t.fx||[],save=['sweep'].includes(t.form)||fx.some(k=>['prone','disarm','stun'].includes(k));
  if(dice)rollShow(dice,t.name);undoToast(`${t.name}: ${cost} mana spent, ${cultLeft(c)} left${save?` · save DC ${cultDC(c)}`:''}`,()=>{c.cult=JSON.parse(snap);cultSave(c)})}
// rests: half the pool back on a short rest, all of it on a long rest
function cultRest(c,kind){if(!cultOn(c))return;if(kind==='long'&&c.cult.dev){c.cult.dev--;if(c.cult.dev<=0)delete c.cult.dev}const max=cultMax(c);c.cult.used=kind==='long'?-murimDualExtra(c):Math.max(Math.min(0,+c.cult.used||0),(+c.cult.used||0)-Math.ceil(max/2))}
// ── the technique builder ──
var CUB=null;
function cultBuild(id,i){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const t=i!=null?c.cult.tech[i]:null;CUB={id,i:i!=null?i:null,t:JSON.parse(JSON.stringify(t||{name:'',form:'strike',aspect:'flame',fx:['power']}))};openModal('<div id="cub"></div>');cubRender()}
function cubRender(){const el=$('cub');if(!el||!CUB)return;const c=PARTY.find(x=>x.id===CUB.id),C=CU(),R=cultR(c),t=CUB.t,cost=cultCost(t),errs=cultCheck(c,t),counts={};(t.fx||[]).forEach(k=>counts[k]=(counts[k]||0)+1);
  el.innerHTML=`<h3 style="margin:0 0 4px;font-family:var(--serif)">${CUB.i!=null?'Change':'Design'} a technique</h3><div class="note" style="margin:0 0 10px">${esc(c.name||'They')}: ${esc(R[0])}, power die ${esc(R[3])}, up to ${R[4]} effects and ${cultCap(c)} mana a technique. Save DC ${cultDC(c)}.</div>
    <label class="cub-name">Name<input class="sel" id="cub-n" maxlength="60" value="${esc(t.name||'')}" placeholder="Crimson Lotus Palm"></label>
    <div class="cub-sec"><b>Form</b><div class="chips">${C.forms.map(f=>`<button type="button" class="chip${t.form===f[0]?' on':''}" aria-pressed="${t.form===f[0]}" data-cf="${f[0]}" title="${esc(f[3])}">${esc(f[1])} <small>${f[2]}</small></button>`).join('')}</div></div>
    <div class="cub-sec"><b>Aspect</b><div class="chips">${C.aspects.map(a=>`<button type="button" class="chip${t.aspect===a[0]?' on':''}" aria-pressed="${t.aspect===a[0]}" data-ca="${a[0]}" title="${esc(a[4])}">${esc(a[1])} <small>${a[2]}</small></button>`).join('')}</div></div>
    <div class="cub-sec"><b>Effects</b> <small class="note" style="margin:0">${(t.fx||[]).length} of ${R[4]}</small><div class="cub-fx">${C.effects.map(e=>`<div class="cub-e"><span title="${esc(e[3])}"><b>${esc(e[1])}</b> <small>${e[2]} mana</small></span><span class="cub-q"><button type="button" class="btn" aria-label="Remove ${esc(e[1])}" data-cx="${e[0]}" ${counts[e[0]]?'':'disabled'}>−</button><b>${counts[e[0]]||0}</b><button type="button" class="btn" aria-label="Add ${esc(e[1])}" data-cp="${e[0]}">+</button></span></div>`).join('')}</div></div>
    <div class="cub-sum"><div><b>${cost} mana</b>${cultDice(c,t)?` · ${esc(cultDice(c,t))} extra damage`:''}</div><div class="cu-tx">${esc(cultText(c,t))}</div>${errs.length?`<div class="cub-err">${errs.map(esc).join(' · ')}</div>`:''}</div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn primary" id="cub-save"${errs.length?' disabled':''}>Save technique</button>${CUB.i!=null?'<button type="button" class="btn" id="cub-del">Forget it</button>':''}</div>`;
  $('cub-n').oninput=e=>{CUB.t.name=e.target.value;const s=$('cub-save'),er=cultCheck(c,CUB.t);if(s)s.disabled=!!er.length;const box=el.querySelector('.cub-err');if(box)box.textContent=er.join(' · ');else if(er.length){}};
  $('cub-n').onchange=()=>cubRender();
  el.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{CUB.t.form=b.dataset.cf;cubRender()});el.querySelectorAll('[data-ca]').forEach(b=>b.onclick=()=>{CUB.t.aspect=b.dataset.ca;cubRender()});
  el.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{CUB.t.fx=(CUB.t.fx||[]).concat(b.dataset.cp);cubRender()});el.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{const L=CUB.t.fx||[],k=L.lastIndexOf(b.dataset.cx);if(k>=0)L.splice(k,1);cubRender()});
  $('cub-save').onclick=()=>{const c=PARTY.find(x=>x.id===CUB.id);CUB.t.name=CUB.t.name.trim();if(cultCheck(c,CUB.t).length)return;c.cult.tech=c.cult.tech||[];if(CUB.i!=null)c.cult.tech[CUB.i]=CUB.t;else c.cult.tech.push(CUB.t);openModal();cultSave(c);toast(`${CUB.t.name} is ready: ${cultCost(CUB.t)} mana`)};
  if($('cub-del'))$('cub-del').onclick=()=>{const c=PARTY.find(x=>x.id===CUB.id),was=JSON.stringify(c.cult);c.cult.tech.splice(CUB.i,1);openModal();cultSave(c);undoToast('Technique forgotten',()=>{c.cult=JSON.parse(was);cultSave(c)})}}

// ════════════════════════════════════════════════════════════════
//  Murim (campaign owner's request, 2026-11-30): martial ranks and epithets, body tempering and the inner/outer focus,
//  manuals (named arts that sit beside the techniques you design) and sects, cultivation pills and qi deviation,
//  qinggong, hidden needles, pressure points and sword aura, DM tools (sects, masters, tournaments) and enemy cultivators
// ════════════════════════════════════════════════════════════════
const cultRank=c=>{const r=typeof jhRank==='function'&&jhRank(+c.level||1);return r?r[1]:CU().ranks[cultRealm(c)-1]||''};
const cultFocus=c=>((c&&c.cult&&c.cult.focus)||'balanced');
function cultBody(c){const L=+c.level||1,B=CU().body,up=((c.cult&&c.cult.arts)||[]).includes('Diamond Body Scripture')?1:0;let i=-1;B.forEach((b,k)=>{if(L>=b[0])i=k});if(i<0)return null;i=Math.min(B.length-1,i+up);return {i,b:B[i]}}
// AC from the body: outer focus +1 at Iron Body, +2 at Diamond; balanced +1 at Diamond
function cultAC(c){if(!cultOn(c))return 0;const B=cultBody(c),f=cultFocus(c),L=murimLin(c),la=L&&L.ac||0;if(!B)return la;return la+(f==='outer'?(B.i>=3?2:B.i>=1?1:0):f==='balanced'?(B.i>=3?1:0):0)}
const cultManual=n=>(CU().manuals||[]).find(m=>m[0]===n);
const cultArtTech=n=>{const M=cultManual(n);return M?{name:M[0],form:M[4],aspect:M[5],fx:M[6].slice(),art:true}:null};
// a technique's mana: an art learnt from a manual costs 1 less, and so does everything for an inner focus from Jade Body
function cultCostFor(c,t){const B=cultBody(c),L=murimLin(c);return Math.max(1,cultCost(t)-(t.art?1:0)-(cultFocus(c)==='inner'&&B&&B.i>=2?1:0)-(L&&(L.aspect===t.aspect||L.aspect2===t.aspect)?1:0))}
const cultArtsMax=c=>cultRealm(c);
// the strongest round a technique adds (the Party check counts one a turn while there is mana)
function cultBest(c){if(!cultOn(c)||cultLeft(c)<1)return 0;const T=(c.cult.tech||[]).concat((c.cult.arts||[]).map(cultArtTech).filter(Boolean));let best=0;
  // per round over a three-round fight: a technique counts only as often as the mana pays for it
  const left=cultLeft(c);T.forEach(t=>{const d=cultDice(c,t),m=/^(\d+)d(\d+)$/.exec(d||''),k=Math.max(1,cultCostFor(c,t));if(m)best=Math.max(best,+m[1]*(+m[2]+1)/2*Math.min(3,Math.floor(left/k))/3)});return best}
function cultEpithet(){const E=CU().epithet,p=a=>a[Math.floor(Math.random()*a.length)];return (p(E.a)+' '+p(E.b)+' '+p(E.c)).trim()}
const cultManualsHeld=c=>(c.inv||[]).map(([n])=>String(n)).filter(n=>/^Manual: /.test(n)).map(n=>n.slice(8)).filter(cultManual);
function cultMoreHTML(c){const C=CU(),K=c.cult,B=cultBody(c),dm=dmUnlocked(),arts=(K.arts||[]).map(cultArtTech).filter(Boolean),left=cultLeft(c),held=cultManualsHeld(c).filter(n=>!(K.arts||[]).includes(n)),sect=(C.sects||[]).find(x=>x[0]===K.sect);
  const opt=(v,cur,l)=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(l||v)}</option>`;
  return `<div class="cu-more">
    <div class="cu-row"><b>Arts</b> <small class="note" style="margin:0">learnt from manuals · ${arts.length} of ${cultArtsMax(c)} (one for each realm) · each costs 1 mana less</small></div>
    ${arts.map((t,i)=>{const M=cultManual(t.name),cost=cultCostFor(c,t),dice=cultDice(c,t);return `<div class="cu-t cu-art"><div class="cu-th"><b>${esc(t.name)}</b> <span class="b gold">${esc(M[1])}</span> <span class="b">${cost} mana</span>${dice?` <span class="b ghost">${esc(dice)}</span>`:''}<span class="sh-noprint cu-act"><button class="btn primary" type="button" onclick="cultUse('${c.id}',${i},1)"${left<cost?' disabled':''}>Use</button></span></div><div class="cu-tx">${esc(cultText(c,t))}</div><div class="cu-tx"><i>While known:</i> ${esc(M[7])}${M[2]?` <small>(${esc(M[2])})</small>`:''}</div></div>`}).join('')}
    ${arts.length<cultArtsMax(c)&&(held.length||dm)?`<div class="sh-noprint cu-row"><select class="sel" aria-label="Study a manual" onchange="cultStudy('${c.id}',this.value)"><option value="">Study a manual${held.length?' from the pack':''}…</option>${(dm?C.manuals.map(m=>m[0]):held).filter(n=>!(K.arts||[]).includes(n)).map(n=>{const M=cultManual(n);return `<option value="${esc(n)}"${M[3]>cultRealm(c)?' disabled':''}>${esc(n)} · ${esc(M[1])}${M[3]>cultRealm(c)?' (needs '+esc(C.realms[M[3]-1][0])+')':''}${dm&&!held.includes(n)?' (DM)':''}</option>`}).join('')}</select></div>`:''}
    <div class="cu-grid">
      <label class="note">Focus<select class="sel" onchange="cultSet('${c.id}','focus',this.value)">${C.focus.map(f=>opt(f[0],cultFocus(c),f[1])).join('')}</select><small>${esc((C.focus.find(f=>f[0]===cultFocus(c))||[])[2]||'')}</small></label>
      <div class="note"><b>Body:</b> ${B?`${esc(B.b[1])}. ${esc(B.b[2])}`:'Tempering begins at level 5 (Bronze Body).'}${cultAC(c)?` <b>+${cultAC(c)} AC</b> (counted on the sheet).`:''}</div>
      <label class="note">Sect<select class="sel" onchange="cultSet('${c.id}','sect',this.value)"><option value="">No sect (a wandering cultivator)</option>${C.sects.map(x=>opt(x[0],K.sect,x[0]+' · '+x[1])).join('')}</select>${sect?`<small>${esc(sect[6])} Signature art: ${esc(sect[3])}. Rival: ${esc(sect[5])}.</small>`:''}</label>
      ${murimSectHTML(c)}
      <label class="note">Epithet<span style="display:flex;gap:4px"><input class="sel" maxlength="60" value="${esc(K.title||'')}" placeholder="What the world calls you" onchange="cultSet('${c.id}','title',this.value)"><button class="btn" type="button" onclick="cultSet('${c.id}','title',cultEpithet())" title="Suggest one">Suggest</button></span></label>
    </div>
    <div class="cu-row"><b>Pills</b> ${(K.pills||[]).map((x,i)=>`<button type="button" class="chip" onclick="cultPill('${c.id}',${i})" title="${esc((C.pills.find(p=>p[0]===x.t)||[])[1]||'')}">💊 ${esc(x.t)} +${x.b}</button>`).join('')||'<small class="note" style="margin:0">none</small>'}
      <span class="sh-noprint" style="display:inline-flex;gap:4px;flex-wrap:wrap"><select class="sel" aria-label="Pill" id="cu-pt-${c.id}">${C.pills.map(p=>opt(p[0],'',p[0])).join('')}</select><select class="sel" aria-label="Refine from" id="cu-pm-${c.id}"><option value="">Refine from an organ, essence or herb…</option>${murimHerbsHeld(c).map(h=>`<option value="${esc(h.n)}">${esc(h.n)} (+${h.b})</option>`).join('')}${(c.inv||[]).map(([n,q])=>({m:findMat(n),q})).filter(x=>x.m&&['L','E'].includes(matCode(x.m))).map(x=>`<option value="${esc(x.m.n)}">${esc(x.m.n)} · ${esc(x.m.realm)} (+${cultPillB(x.m)})</option>`).join('')}</select><button class="btn" type="button" onclick="cultRefine('${c.id}')">Refine</button></span></div>
    ${murimMoreHTML(c)}
  </div>`}
const cultPillB=m=>1+Math.ceil(((REALM[m.realm]||{tier:1}).tier)/2);
function cultSet(id,k,v){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;if(k==='standing'&&!dmUnlocked())return;if(v===''||v==null)delete c.cult[k];else c.cult[k]=k==='title'?String(v).slice(0,60):v;cultSave(c)}
function cultStudy(id,n){const c=PARTY.find(x=>x.id===id),M=cultManual(n);if(!c||!M||!cultOn(c))return;if(M[3]>cultRealm(c)){toast(n+' needs '+CU().realms[M[3]-1][0]);return}
  if(!cultManualsHeld(c).includes(n)&&!dmUnlocked()){toast('The manual must be in your pack');return}c.cult.arts=(c.cult.arts||[]).filter(x=>x!==n).concat(n);cultSave(c);toast(`${c.name||'They'} learn${c.name?'s':''} the ${n} (${M[1]})`)}
function cultRefine(id){const c=PARTY.find(x=>x.id===id);if(!c)return;const t=($('cu-pt-'+id)||{}).value,n=($('cu-pm-'+id)||{}).value,h=n&&murimHerbsHeld(c).find(x=>x.n===n);if(h){murimUse(c,n);c.cult.pills=(c.cult.pills||[]).concat({t,b:h.b});cultSave(c);toast(`${t} +${h.b} refined from the ${h.name}`);return}const m=n&&findMat(n);if(!m){toast('Choose an organ or essence to refine');return}
  const r=(c.inv||[]).find(z=>lc(z[0])===lc(n));if(r){r[1]=(+r[1]||0)-1;if(r[1]<=0)c.inv=c.inv.filter(z=>z!==r)}c.cult.pills=(c.cult.pills||[]).concat({t,b:cultPillB(m)});cultSave(c);toast(`${t} +${cultPillB(m)} refined from the ${n}`)}
function cultPill(id,i){const c=PARTY.find(x=>x.id===id),p=c&&(c.cult.pills||[])[i];if(!p)return;if(p.t==='Breakthrough Pill'){toast('A Breakthrough Pill is taken in the breakthrough window');return}
  if(p.t==='Calming Pill'){if(!c.cult.dev){toast('No qi deviation to settle');return}delete c.cult.dev}else if(p.t==='Restoring Pill'){c.cult.used=Math.max(0,(+c.cult.used||0)-p.b*cultRealm(c))}
  c.cult.pills.splice(i,1);cultSave(c);toast(p.t+' taken')}
// the breakthrough: seclusion or a crystal (advantage), a master (+1d6), a pill; failing by 5 or more deviates the qi
function cultBreakOpen(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const r=cultRealm(c),next=CU().realms[r];if(!next||cultReach(c)<=r)return;const P=(c.cult.pills||[]).map((p,i)=>({p,i})).filter(x=>x.p.t==='Breakthrough Pill').sort((a,b)=>b.p.b-a.p.b);
  openModal(`<h3 style="margin:0 0 6px;font-family:var(--serif)">Breakthrough to ${esc(next[0])}</h3><p class="note" style="margin:0 0 8px">A Constitution save against DC ${next[6]}${c.cult.dev?', with disadvantage (qi deviation)':''}. Fail by 5 or more and the qi deviates.</p>
    <label class="note" style="display:flex;gap:6px"><input type="checkbox" id="cbk-adv"${c.cult.chamber?' checked':''}> Closed-door seclusion, or a mana crystal of the new realm's grade (advantage)</label>
    <label class="note" style="display:flex;gap:6px"><input type="checkbox" id="cbk-m"> A master guides it (+1d6)</label>
    <label class="note" style="display:flex;gap:6px"><input type="checkbox" id="cbk-p"${P.length?'':' disabled'}> Take a Breakthrough Pill${P.length?` (+${P[0].p.b})`:' (none)'}</label>${murimBreakExtraHTML(c)}
    <div style="margin-top:10px"><button class="btn primary" type="button" onclick="cultBreak('${c.id}')">Meditate and break through</button></div>`)}
function cultBreak(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const r=cultRealm(c),next=CU().realms[r];if(!next||cultReach(c)<=r)return;
  const adv=!!($('cbk-adv')||{}).checked,mst=!!($('cbk-m')||{}).checked,usePill=!!($('cbk-p')||{}).checked,dis=!!c.cult.dev,P=(c.cult.pills||[]).map((p,i)=>({p,i})).filter(x=>x.p.t==='Breakthrough Pill').sort((a,b)=>b.p.b-a.p.b)[0];
  const d=()=>1+Math.floor(Math.random()*20),a=d(),b=d(),die=adv&&!dis?Math.max(a,b):dis&&!adv?Math.min(a,b):a,save=(+((c.saveB||{}).con)||abMod(c,'con')),m=mst?1+Math.floor(Math.random()*6):0,pb=usePill&&P?P.p.b:0,ex=murimBreakBonus(c),tot=die+save+m+pb+ex.b;delete c.cult.chamber;
  if(usePill&&P)c.cult.pills.splice(P.i,1);openModal();const log=store.get('dicelog',[]);log.unshift({e:'Breakthrough to '+next[0]+' · Con save'+(adv?' (advantage)':'')+(m?' + master '+m:'')+(pb?' + pill '+pb:'')+(ex.b?' + '+ex.why:''),t:tot,r:[die],mod:save+m+pb+ex.b});store.set('dicelog',log.slice(0,50));
  if(tot>=next[6]&&murimTribStart(c,r+1,next[6],tot))return;
  if(tot>=next[6]){c.cult.realm=r+1;cultSave(c);toast(`Breakthrough! ${tot} against DC ${next[6]}: ${c.name||'They'} reach${c.name?'es':''} ${next[0]}, a ${cultRank(c)} martial artist.`);if(typeof inboxPush==='function')inboxPush(`${c.name||'A character'} broke through to ${next[0]}`,'sheet');return}
  if(next[6]-tot>=5&&murimDev(c,next[6]-tot>=10?2:1)){cultSave(c);toast(`${tot} against DC ${next[6]}: the qi deviates. Mana halved and disadvantage on Constitution saves until it settles (${c.cult.dev} long rest${c.cult.dev>1?'s':''}).`);return}
  cultSave(c);toast(`${tot} against DC ${next[6]}: the breakthrough fails. Gain a level of exhaustion and try again after the next long rest.`)}
// an enemy cultivator's feature: rank, realm and two arts at its level (dice ×realm, like the characters')
function murimFeat(L,R){const C=CU();if(!C||L<5)return null;let r=1;C.realms.forEach((x,i)=>{if(L>=x[1])r=i+1});R=R||Math.random;const pool=C.manuals.filter(m=>m[3]<=r);if(!pool.length)return null;const pick=[];while(pick.length<Math.min(2,pool.length)){const m=pool[Math.floor(R()*pool.length)];if(!pick.includes(m))pick.push(m)}
  const die=C.realms[r-1][3],dm=/^(\d*)d(\d+)$/.exec(die),arts=pick.map(M=>{const n=M[6].filter(k=>k==='power').length,k=(+dm[1]||1)*n*r,f=C.forms.find(x=>x[0]===M[4]),a=C.aspects.find(x=>x[0]===M[5]);return `${M[0]} (${f?f[1]:M[4]}, ${a?a[1]:M[5]}${k?`: +${k}d${dm[2]} ${a?a[3]:''}`:''})`});
  return ['Martial Cultivation',`A ${typeof jhRank==='function'&&jhRank(L)?jhRank(L)[1]:C.ranks[r-1]} martial artist of ${C.realms[r-1][0]}, with about ${L+2*r} mana. Arts: ${arts.join('; ')}.`]}
// ── DM tools: a sect, a master, a tournament ──
function murimSect(){const C=CU(),p=a=>a[Math.floor(Math.random()*a.length)],E=C.epithet,side=p(['Orthodox','Orthodox','Unorthodox','Unorthodox','Demonic']);
  const name=p(['Azure','Crimson','Seven','Silent','Iron','Golden','Mist','Thousand','White','Black','Jade','Falling'])+' '+p(['Cloud','Lotus','Peak','River','Crane','Blade','Bell','Pine','Moon','Tiger','Valley','Gate'])+' '+p(side==='Demonic'?['Cult','Cult','Temple']:side==='Unorthodox'?['Clan','Union','Valley','Gang']:['Sect','Sect','Temple','School']);
  return {name,side,seat:p(['a cliff monastery','a river fortress','a bamboo valley','a walled mountain town','a hidden lake island','an old capital ward']),art:p(E.a)+' '+p(E.b)+' '+p(['Sword','Palm','Fist','Art','Steps','Spear']),trial:p(['Kneel in the snow for three days at the gate.','Defeat three disciples in a row.','Carry a sealed letter across enemy land.','Spend a month in silence in the library.','Bring back a beast core from the mountain.']),rival:p(C.sects)[0],secret:p(['The sect master learned a forbidden art.','Its founder was a demonic cultist.','Its treasury is empty.','An elder sells its manuals in secret.','Its heir is missing.'])}}
var MURIM=store.get('murim',{});
function murimSave(){store.set('murim',MURIM);const el=$('murim-dm');if(el)el.outerHTML=murimDMHTML()}
function murimDMHTML(){if(!dmUnlocked()||!CU())return '';const S=MURIM.sect,M=MURIM.master,T=MURIM.tour;
  return `<div class="panel" id="murim-dm" style="margin-top:12px;border-color:var(--acc)"><h4 style="margin:0 0 8px">🎲 Murim tools (DM)</h4>
    <div class="cu-grid"><div><button class="btn" type="button" onclick="MURIM.sect=murimSect();murimSave()">New sect</button>${S?`<div class="note" style="margin:6px 0 0"><b>${esc(S.name)}</b> (${esc(S.side)}), seated at ${esc(S.seat)}. Signature art: <i>${esc(S.art)}</i>. Entry trial: ${esc(S.trial)} Rival: ${esc(S.rival)}. <b>Secret:</b> ${esc(S.secret)}</div>`:''}</div>
    <div><span style="display:flex;gap:4px;flex-wrap:wrap"><select class="sel" id="mm-cls">${CU().classes.map(k=>`<option>${k}</option>`).join('')}</select><input class="sel" id="mm-lv" type="number" min="1" max="100" value="${(M&&M.lv)||25}" style="width:5em"><button class="btn" type="button" onclick="murimMaster()">New master</button></span>${M?`<div class="note" style="margin:6px 0 0"><b>${esc(M.name)}</b>, “${esc(M.title)}”: level ${M.lv} ${esc(M.cls)}${M.sect?' of the '+esc(M.sect):''}. ${esc(M.feat)}</div>`:''}</div></div>
    <div style="margin-top:10px"><b>Tournament</b> <small class="note" style="margin:0">one name a line; the party is filled in</small>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin-top:4px"><textarea class="sel" id="mt-names" rows="4" style="min-width:220px">${esc((T&&T.names||PARTY.map(c=>c.name).filter(Boolean)).join('\n'))}</textarea><button class="btn" type="button" onclick="murimTour()">Draw the bracket</button></div>
      ${T&&T.rounds?`<div class="cu-tour">${T.rounds.map((R,ri)=>`<div><b>${ri===T.rounds.length-1&&R.length===1&&R[0].w?'Final':'Round '+(ri+1)}</b>${R.map((m,mi)=>`<div class="cu-match">${[m.a,m.b].map(n=>n?`<button type="button" class="chip${m.w===n?' on':''}" onclick="murimWin(${ri},${mi},${esc(JSON.stringify(n))})">${esc(n)}</button>`:'<small>bye</small>').join(' vs ')}</div>`).join('')}</div>`).join('')}${T.champion?`<div class="callout" style="border-color:var(--gold)"><b>${esc(T.champion)}</b> wins the tournament.</div>`:''}</div>`:''}</div></div>`}
function murimMaster(){const cls=($('mm-cls')||{}).value||'Fighter',lv=Math.max(1,Math.min(100,+($('mm-lv')||{}).value||25)),C=CU(),f=murimFeat(lv),sect=C.sects[Math.floor(Math.random()*C.sects.length)][0];
  MURIM.master={name:(typeof NPC_FIRST!=='undefined'?NPC_FIRST[Math.floor(Math.random()*NPC_FIRST.length)]+' '+NPC_LAST[Math.floor(Math.random()*NPC_LAST.length)]:'A master'),title:cultEpithet(),cls,lv,sect,feat:f?f[1]:''};murimSave()}
function murimTour(){const names=String(($('mt-names')||{}).value||'').split('\n').map(x=>x.trim()).filter(Boolean);if(names.length<2){toast('Two fighters at least');return}const sh=names.slice().sort(()=>Math.random()-.5),R0=[];for(let i=0;i<sh.length;i+=2)R0.push({a:sh[i],b:sh[i+1]||null,w:sh[i+1]?null:sh[i]});
  MURIM.tour={names,rounds:[R0]};murimAdvance();murimSave()}
function murimAdvance(){const T=MURIM.tour,R=T.rounds[T.rounds.length-1];if(!R.every(m=>m.w))return;if(R.length===1){T.champion=R[0].w;return}const W=R.map(m=>m.w),N=[];for(let i=0;i<W.length;i+=2)N.push({a:W[i],b:W[i+1]||null,w:W[i+1]?null:W[i]});T.rounds.push(N);murimAdvance()}
function murimWin(ri,mi,n){const T=MURIM.tour;if(!T)return;T.rounds=T.rounds.slice(0,ri+1);delete T.champion;T.rounds[ri][mi].w=n;murimAdvance();murimSave()}
