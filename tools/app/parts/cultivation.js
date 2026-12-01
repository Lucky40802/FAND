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
function cultMax(c){const L=+c.level||1,r=cultRealm(c);return Math.max(1,L+abMod(c,'con')*r+(L>=91?L:0))}
const cultLeft=c=>Math.max(0,cultMax(c)-(+((c.cult||{}).used)||0));
const cultDC=c=>8+profBonus(+c.level||1)+abMod(c,'con')-(typeof jhPen==='function'?jhPen(c):0);
const cultCap=c=>2*cultRealm(c)+2;
const cultPart=(k,list)=>(CU()[list]||[]).find(x=>x[0]===k);
// a technique's cost: form + aspect + each effect
function cultCost(t){const f=cultPart(t.form,'forms'),a=cultPart(t.aspect,'aspects');return (f?f[2]:0)+(a?a[2]:0)+(t.fx||[]).reduce((s,k)=>s+((cultPart(k,'effects')||[0,0,0])[2]),0)}
// the dice a technique rolls: one power die per Power effect, at the realm's die ("2d8" counts as two dice)
function cultDice(c,t){const n=(t.fx||[]).filter(k=>k==='power').length;if(!n)return '';const d=cultR(c)[3],m=/^(\d*)d(\d+)$/.exec(d),k=(+m[1]||1)*n;return k+'d'+m[2]}
function cultText(c,t){const f=cultPart(t.form,'forms'),a=cultPart(t.aspect,'aspects'),dice=cultDice(c,t),counts={};(t.fx||[]).forEach(k=>counts[k]=(counts[k]||0)+1);
  const fx=Object.entries(counts).filter(([k])=>k!=='power').map(([k,n])=>{const e=cultPart(k,'effects');return e?`${e[1]}${n>1?' ×'+n:''}: ${e[3]}`:''}).filter(Boolean);
  return [f?f[3]:'',dice?`It deals ${dice} extra ${a?a[3]:''} damage.`:'',a&&a[4]?`${a[1]}: ${a[4]}`:''].concat(fx).filter(Boolean).join(' ')}
function cultCheck(c,t){const R=cultR(c),errs=[],fx=t.fx||[];if(!t.name||!t.name.trim())errs.push('Name it');if(!cultPart(t.form,'forms'))errs.push('Choose a form');if(!cultPart(t.aspect,'aspects'))errs.push('Choose an aspect');
  if(fx.length>R[4])errs.push(`${R[0]} allows ${R[4]} effects`);const counts={};fx.forEach(k=>counts[k]=(counts[k]||0)+1);Object.entries(counts).forEach(([k,n])=>{const e=cultPart(k,'effects');if(e&&n>e[4])errs.push(`${e[1]} at most ${e[4]}×`)});
  if(fx.includes('counter')&&t.form!=='guard')errs.push('Counter needs the Guard form');if(fx.includes('reach')&&!['sweep','palm'].includes(t.form))errs.push('Reach needs Sweep or Palm');
  if(cultCost(t)>cultCap(c))errs.push(`costs ${cultCost(t)}, more than ${cultCap(c)} (twice your realm + 2)`);return errs}
// ── the rules, on the Classes page ──
function cultRulesHTML(){const C=CU();if(!C)return '';const runeLink=n=>{const r=typeof RUNES!=='undefined'&&RUNES.find(x=>x.n===n);return r?refChip(r,esc(n)):esc(n)};
  return `<details class="panel fold cu-rules" id="cultivation" style="margin-bottom:14px"><summary><b style="font-family:var(--serif)">Martial Cultivation</b> <small style="color:var(--muted)">a mana path for ${esc(C.classes.join(', '))}: techniques you design yourself</small></summary>
    <p style="margin:8px 0">${esc(C.intro)}</p>
    <h4>Realms</h4><div class="tablewrap"><table class="t"><thead><tr><th>Realm</th><th>Levels</th><th>Power die</th><th class="num">Effects</th><th class="num">Techniques</th><th class="num">Breakthrough DC</th></tr></thead><tbody>${C.realms.map(r=>`<tr><td><b>${esc(r[0])}</b><br><small>${esc(r[7])}</small></td><td>${r[1]}–${r[2]}</td><td>${esc(r[3])}</td><td class="num">${r[4]}</td><td class="num">${r[5]}</td><td class="num">${r[6]||'—'}</td></tr>`).join('')}</tbody></table></div>
    <h4>Mana</h4><p>${esc(C.mana)}</p><p>${esc(C.dc)}</p>
    <h4>Breakthroughs</h4><p>${esc(C.breakthrough)}</p>
    <h4>Building a technique</h4><p>${esc(C.advice)}</p>
    <div class="cu-parts"><div><h5>Forms</h5><ul class="sh-ul">${C.forms.map(f=>`<li><b>${esc(f[1])}</b> (${f[2]} mana): ${esc(f[3])}</li>`).join('')}</ul></div>
      <div><h5>Aspects</h5><ul class="sh-ul">${C.aspects.map(a=>`<li><b>${esc(a[1])}</b> (${a[2]} mana, ${esc(a[3])}): ${esc(a[4])} <small>Rune: ${runeLink(a[5])}</small></li>`).join('')}</ul></div>
      <div><h5>Effects</h5><ul class="sh-ul">${C.effects.map(e=>`<li><b>${esc(e[1])}</b> (${e[2]} mana${e[4]>1?', up to '+e[4]+'×':''}): ${esc(e[3])}</li>`).join('')}</ul></div></div>
    ${C.archives?`<h4 id="central-archives">${esc(C.archives.name)}</h4><p><b>Where:</b> ${esc(C.archives.where)}</p><p>${esc(C.archives.text)}</p><ul class="sh-ul">${C.archives.offers.map(o=>`<li><b>${esc(o[0])}</b>. ${esc(o[1])}</li>`).join('')}</ul>`:''}
    <h4>Features of the path</h4><ul class="sh-ul">${C.features.map(f=>`<li><b>Level ${f[0]}: ${esc(f[1])}</b>. ${esc(f[2])}</li>`).join('')}</ul>
    <p class="note">On a character sheet of one of these classes, the FAND page has a Martial Cultivation box: turn the path on there, build techniques, and spend mana in play.</p></details>`}
// ── the box on the sheet ──
function cultBoxHTML(c){if(!cultMelee(c)||SHEET_BLANK)return '';const C=CU();
  if(!cultOn(c))return `<div class="sh-box cu-box sh-noprint"><div class="sh-row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>Martial Cultivation</b><span class="note" style="margin:0;flex:1">Gather mana in the body and spend it on techniques you design. Open to ${esc(C.classes.join(', '))}. Its teachings are kept at ${esc(C.archives?C.archives.name:'the Archives')}, on the new continent.</span><button class="btn" type="button" onclick="cultStart('${c.id}')">Walk the path</button><a class="btn" href="${pageUrl('classes')}#cultivation" onclick="store.set('clsfocus','cultivation')">Rules</a></div></div>`;
  const R=cultR(c),r=cultRealm(c),reach=cultReach(c),max=cultMax(c),left=cultLeft(c),T=(c.cult.tech||[]),next=C.realms[r];
  return `<div class="sh-box cu-box"><div class="sh-row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b>Martial Cultivation</b><span class="b gold">${esc(R[0])}</span><small class="note" style="margin:0">realm ${r} · power die ${esc(R[3])} · up to ${R[4]} effects · ${T.length} of ${R[5]} techniques · save DC ${cultDC(c)}</small></div>
    <div class="cu-mana"><span>Mana <b>${left}</b> / ${max}</span><div class="cu-bar" role="meter" aria-label="Mana" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${left}"><i style="width:${max?left/max*100:0}%"></i></div>
      <span class="sh-noprint"><button class="btn" type="button" aria-label="Spend 1 mana" onclick="cultSpend('${c.id}',1)">−1</button><button class="btn" type="button" aria-label="Regain 1 mana" onclick="cultSpend('${c.id}',-1)">+1</button><button class="btn" type="button" onclick="cultSpend('${c.id}',-999)" title="As after a long rest">Full</button></span></div>
    ${typeof jhBoxHTML==='function'?jhBoxHTML(c):''}
    ${reach>r&&next?`<div class="cu-break sh-noprint">You can attempt the breakthrough to <b>${esc(next[0])}</b>: a Constitution save, DC ${next[6]}, after a long rest spent meditating (a mana crystal of the new realm's grade gives advantage). <button class="btn primary" type="button" onclick="cultBreak('${c.id}')">Attempt the breakthrough</button></div>`:''}
    <div class="cu-tech">${T.length?T.map((t,i)=>{const cost=cultCost(t),dice=cultDice(c,t);return `<div class="cu-t"><div class="cu-th"><b>${esc(t.name)}</b> <span class="b">${cost} mana</span>${dice?` <span class="b ghost">${esc(dice)}</span>`:''}<span class="sh-noprint cu-act"><button class="btn primary" type="button" onclick="cultUse('${c.id}',${i})"${left<cost?' disabled title="Not enough mana"':''}>Use</button><button class="btn" type="button" onclick="cultBuild('${c.id}',${i})" aria-label="Change ${esc(t.name)}">Edit</button></span></div><div class="cu-tx">${esc(cultText(c,t))}</div></div>`}).join(''):'<div class="note">No techniques yet: design your first one.</div>'}</div>
    <div class="sh-noprint" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${T.length<R[5]?`<button class="btn" type="button" onclick="cultBuild('${c.id}')">＋ New technique</button>`:`<span class="note" style="margin:0">${esc(R[0])} holds ${R[5]} techniques; swap one at the end of a long rest.</span>`}<button class="btn" type="button" onclick="cultStop('${c.id}')">Leave the path</button></div></div>`}
function cultSave(c){saveParty();if(TAB==='sheet')renderSheet()}
function cultStart(id){const c=PARTY.find(x=>x.id===id);if(!c||!clCanEdit(c))return;c.cult=Object.assign({realm:1,used:0,tech:[]},c.cult||{},{on:true});cultSave(c);toast(`${c.name||'They'} walk${c.name?'s':''} the path: ${cultMax(c)} mana. Design a first technique.`)}
function cultStop(id){const c=PARTY.find(x=>x.id===id);if(!c||!confirm(`Leave the path? ${c.name||'Their'} techniques are kept, in case they return.`))return;const was=JSON.stringify(c.cult);c.cult.on=false;cultSave(c);undoToast('Left the path',()=>{c.cult=JSON.parse(was);cultSave(c)})}
function cultSpend(id,n){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;c.cult.used=Math.max(0,Math.min(cultMax(c),(+c.cult.used||0)+n));cultSave(c)}
function cultUse(id,i){const c=PARTY.find(x=>x.id===id),t=c&&c.cult&&c.cult.tech[i];if(!t)return;const cost=cultCost(t);if(cultLeft(c)<cost){toast(`Not enough mana: ${t.name} costs ${cost}, ${cultLeft(c)} left`);return}
  const snap=JSON.stringify(c.cult);c.cult.used=(+c.cult.used||0)+cost;cultSave(c);const dice=cultDice(c,t),fx=t.fx||[],save=['sweep'].includes(t.form)||fx.some(k=>['prone','disarm','stun'].includes(k));
  if(dice)rollShow(dice,t.name);undoToast(`${t.name}: ${cost} mana spent, ${cultLeft(c)} left${save?` · save DC ${cultDC(c)}`:''}`,()=>{c.cult=JSON.parse(snap);cultSave(c)})}
function cultBreak(id){const c=PARTY.find(x=>x.id===id);if(!c||!cultOn(c))return;const r=cultRealm(c),next=CU().realms[r];if(!next||cultReach(c)<=r)return;
  const bonus=(+((c.saveB||{}).con)||abMod(c,'con')),dis=typeof jhOver==='function'&&jhOver(c)>0,R1=rollMulti('1d20'+(bonus>=0?'+':'')+bonus),R2=dis?rollMulti('1d20'+(bonus>=0?'+':'')+bonus):null,R=R2&&R2.t<R1.t?R2:R1;if(!R)return;
  // too much impurity: the save is made with disadvantage (the lower of two rolls)const log=store.get('dicelog',[]);log.unshift({e:'Breakthrough to '+next[0]+' · Con save',t:R.t,r:R.r,mod:R.mod});store.set('dicelog',log.slice(0,50));
  if(R.t>=next[6]){c.cult.realm=r+1;cultSave(c);toast(`Breakthrough! ${R.t} against DC ${next[6]}: ${c.name||'They'} reach${c.name?'es':''} ${next[0]}. Power die ${next[3]}, ${next[4]} effects, ${next[5]} techniques.`);inboxPush(`${c.name||'A character'} broke through to ${next[0]}`,'sheet')}
  else toast(`${R.t} against DC ${next[6]}: the breakthrough fails. Gain a level of exhaustion (mark it on the sheet) and try again after the next long rest. A mana crystal of the new realm's grade gives advantage.`)}
// rests: half the pool back on a short rest, all of it on a long rest
function cultRest(c,kind){if(!cultOn(c))return;const max=cultMax(c);c.cult.used=kind==='long'?0:Math.max(0,(+c.cult.used||0)-Math.ceil(max/2))}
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
