// Murim, part six (2026-12-05): the sheet draws only the page on screen (printing fills in the rest), a tournament's
// title and the champion's prize, the party's standing with the sects (a rival moves the other way), the cultivation
// journal, the pill furnace (several herbs, a check, impurity), talisman paper and ink (used up when inscribing, sold,
// found, carried), clashing techniques in the combat tracker, and a starter adventure in three acts
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const mk=()=>{PARTY.length=0;const f=(id,name,sect)=>({id,name,cls:'Monk',level:30,abil:{con:16,wis:16},hpMax:200,hp:100,gear:[],inv:[],cult:{on:true,realm:3,used:0,sect,contrib:0,tech:[{name:'Frost Palm',form:'palm',aspect:'frost',fx:['power']}]}});
  PARTY.push(f('a','Yun','Plum Peak Sect'),f('b','Mei','Plum Peak Sect'));PARTY.forEach(c=>delete c.jhStand);saveParty()};
// the sheet: one page drawn, all of them to print
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const sh=await p.evaluate(mk).then(()=>p.evaluate(()=>{HC=HC||[];SHEET_ID='a';SHEET_TAB='core';renderSheet();const pg=()=>[...document.querySelectorAll('.sh-page')].map(x=>x.dataset.pg+':'+(x.childElementCount?1:0)).join();
  const out={one:pg()};sheetFillAll();out.all=pg();out.bound=!!document.querySelector('.sh-page[data-pg="details"] [data-s]');SHEET_TAB='fand';renderSheet();out.fand=pg();return out}));
ok(sh.one==='core:1,details:0,spells:0,gear:0,fand:0'&&sh.all==='core:1,details:1,spells:1,gear:1,fand:1'&&sh.bound&&sh.fand==='core:0,details:0,spells:0,gear:0,fand:1','the sheet draws only the page on screen ('+sh.one+'); printing fills in every page, its boxes working');
// the journal, the furnace, the sect standing
const j=await p.evaluate(()=>{const c=PARTY[0],R0=Math.random;const out={};
  // joining a sect: friendly, its rival wary
  cultSet('a','sect','Soft Water Sect');out.join=[sectStandGet('Soft Water Sect'),sectStandGet('Northern Wolf Clan')];
  // a duel won against a disciple of the Northern Wolf Clan stings it (no ripple)
  murimDuelOpen('a');document.getElementById('md-o').value='Batu';document.getElementById('md-s').value='Northern Wolf Clan';document.getElementById('md-x').value='won';murimDuel('a');out.duel=sectStandGet('Northern Wolf Clan');
  // the furnace: three herbs, a check
  c.inv=[['Frostvein Lotus (100-year)',2],['Snow Silkworm Cocoon (1,000-year)',1]];const F=furnCalc(c,['Frostvein Lotus (100-year)','Frostvein Lotus (100-year)','Snow Silkworm Cocoon (1,000-year)']);out.calc=[F.b,F.dc,F.mod];
  furnOpen('a');document.getElementById('fu-p').value='Marrow Cleansing Pill';['Frostvein Lotus (100-year)','Frostvein Lotus (100-year)','Snow Silkworm Cocoon (1,000-year)'].forEach((n,k)=>{document.getElementById('fu-h'+k).value=n});
  Math.random=()=>0.99;furnFire('a');Math.random=R0;out.pill=JSON.stringify(c.cult.pills);out.left=(c.inv||[]).length;
  // a cloudy pill carries impurity into the body when taken
  c.cult.pills=[{t:'Vitality Pill',b:4,imp:2}];c.hp=100;cultPill('a',0);out.imp=[c.cult.imp,c.hp];
  c.cult.pills=[{t:'Marrow Cleansing Pill',b:4}];cultPill('a',0);out.cleansed=c.cult.imp;
  // a burst furnace: the herbs are gone
  c.inv=[['Frostvein Lotus (10,000-year)',1]];furnOpen('a');Math.random=()=>0;furnFire('a');Math.random=R0;out.burst=[(c.inv||[]).length,c.cult.pills.length];
  SHEET_TAB='fand';renderSheet();out.journal=(document.querySelector('.cu-journal')||{}).textContent||'';out.log=c.cult.log.map(e=>e.i).join('');return out});
ok(j.join[0]===1&&j.join[1]===-1,'joining the Soft Water Sect makes it friendly, and its rival the Northern Wolf Clan wary ('+j.join+')');
ok(j.duel===-2,'beating a Northern Wolf disciple in a duel lowers the clan again: '+j.duel);
ok(j.calc[0]===8&&j.calc[1]===14&&j.calc[2]===6,'the furnace: two 100-year herbs and a 1,000-year one make a +'+j.calc[0]+' pill (5 and half of 3+3) at DC '+j.calc[1]+', d20 +'+j.calc[2]+' (Wisdom and realm)');
ok(/"Marrow Cleansing Pill","b":8\}/.test(j.pill)&&j.left===0,'a roll of 20: a pure pill, and the three herbs are used up '+j.pill);
ok(j.imp[0]===2&&j.imp[1]===120&&j.cleansed===0,'a cloudy Vitality Pill heals 20 and leaves 2 impurity; a Marrow Cleansing Pill +4 purges it');
ok(j.burst[0]===0&&j.burst[1]===0,'a roll of 1 with a 10,000-year herb at Core Formation: the furnace bursts, the herb is lost');
ok(/Journal/.test(j.journal)&&/Joined the Soft Water Sect/.test(j.journal)&&/Won a duel against Batu of the Northern Wolf Clan/.test(j.journal)&&/pure Marrow Cleansing Pill/.test(j.journal)&&/furnace burst/.test(j.journal),'the journal on the sheet: '+j.log);
// talisman paper and ink
const t=await p.evaluate(()=>{const w={id:'w',name:'Lin',cls:'Wizard',level:9,abil:{int:18},gear:[],inv:[],talisman:true,schools:[{n:'Talisman',m:1}],spells:{0:['Spark Talisman'],3:['Five Thunders Talisman']}};PARTY.push(w);saveParty();SHEET_ID='w';SHEET_TAB='fand';renderSheet();const out={};
  document.getElementById('tal-pick-w').value='Five Thunders Talisman';talInscribe('w');out.none=(w.tal||[]).length;
  w.inv=[['Talisman Paper',2],['Cinnabar Ink',1]];talInscribe('w');out.one=[(w.tal||[]).length,JSON.stringify(w.inv)];
  renderSheet();document.getElementById('tal-pick-w').value='Five Thunders Talisman';talInscribe('w');out.noInk=(w.tal||[]).length;
  renderSheet();document.getElementById('tal-pick-w').value='Spark Talisman';talInscribe('w');out.cantrip=[(w.tal||[]).length,JSON.stringify(w.inv)];
  w.inv=[['Talisman: Five Thunders Talisman',1]];renderSheet();out.loose=/Carry it/.test(document.querySelector('.tal-box').textContent);talCarry('w','Five Thunders Talisman');out.carried=w.tal.map(x=>x.n+' DC'+x.dc).join();
  const S=murimShop('Human','arcane',4,rng32(3));out.shop=S.map(x=>x.n).filter(n=>/Talisman/.test(n));let L=[];for(let s=1;s<60&&!L.some(n=>/Talisman/.test(n));s++)L=murimLoot('Human',30,2,rng32(s));out.loot=L.filter(n=>/Talisman/.test(n));return out});
ok(t.none===0&&t.one[0]===1&&t.one[1]==='[["Talisman Paper",1]]','no paper, no talisman; with paper and Cinnabar Ink the Five Thunders Talisman is inscribed and both are used '+t.one[1]);
ok(t.noInk===1&&t.cantrip[0]===2&&t.cantrip[1]==='[]','without ink a 3rd-level talisman waits; a cantrip needs the paper alone');
ok(t.loose&&/Five Thunders Talisman DC14/.test(t.carried),'a ready talisman in the pack is carried, to tear at DC 11 + its level: '+t.carried);
ok(t.shop.some(n=>/Paper/.test(n))&&t.shop.some(n=>/^Talisman: /.test(n))&&t.loot.length,'a shop of the continent sells '+t.shop.join(', ')+'; loot: '+t.loot.join(', '));
// a tournament with a title and a prize, on the Classes page
await p.goto('file://'+path.resolve(process.argv[2],'classes.html'));await p.waitForTimeout(2000);
const tr=await p.evaluate(mk).then(()=>p.evaluate(()=>{HC=HC||[];renderClasses();MURIM={tour:{names:['Yun','Mei'],rounds:[[{a:'Yun',b:'Mei',w:null}]],title:"The House Baek's tournament",prize:'pill'}};murimSave();
  const out={title:/House Baek's tournament/.test(document.getElementById('murim-dm').textContent)};murimWin(0,0,'Yun');out.btn=/Award the prize: a Breakthrough Pill/.test(document.getElementById('murim-dm').textContent);
  murimPrize();const c=PARTY[0];out.got=[JSON.stringify(c.cult.pills),c.cult.face,(c.cult.honours||[])[0]&&c.cult.honours[0].t,MURIM.tour.awarded];murimPrize();out.once=c.cult.pills.length;
  out.host=typeof standGet==='function'?standGet('House Baek'):'n/a';
  // the starter adventure
  murimAdventure(rng32(9));const A=MURIM.adv;out.adv=A&&[A.road.length,A.guard.length,A.names.length,A.herb];const box=document.getElementById('murim-dm2').textContent;out.box=/The road in/.test(box)&&/The herb and its guardian/.test(box)&&/The tournament/.test(box);
  murimAdvTour();out.tour=[MURIM.tour.title,MURIM.tour.names.length];document.getElementById('ma-who').value='b';murimAdvHerb();out.herb=(PARTY[1].inv||[]).some(z=>z[0]===A.herb);
  murimAdvFight('road');out.fight=store.get('combat').list.length;return out}));
ok(tr.title&&tr.btn,'the bracket carries its title; the champion\'s prize waits to be awarded');
ok(tr.got[0]==='[{"t":"Breakthrough Pill","b":5}]'&&tr.got[1]===1&&/Champion of the House Baek's tournament/.test(tr.got[2])&&tr.once===1,'the prize: a Breakthrough Pill +5, a point of face, the honour on the journal (once) '+JSON.stringify(tr.got));
ok(tr.host===1,'the host faction thinks better of the party: '+tr.host);
ok(tr.adv&&tr.adv[0]>0&&tr.adv[1]===1&&tr.adv[2]===8&&tr.box,'a starter adventure: a fight on the road ('+(tr.adv&&tr.adv[0])+' monsters), a guardian beast, eight fighters, the herb '+(tr.adv&&tr.adv[3]));
ok(/tournament at/.test(tr.tour[0])&&tr.tour[1]===8&&tr.herb&&tr.fight>0,'its buttons: the bracket ('+tr.tour[0]+'), the herb to Mei, the road\'s fight to the tracker');
// clashing techniques in the combat tracker
await p.goto('file://'+path.resolve(process.argv[2],'combat.html'));await p.waitForTimeout(2000);
const cl=await p.evaluate(mk).then(()=>p.evaluate(()=>{CB.list=[];CB.round=3;cbAddParty();const T=murimEnemyTech(30,rng32(1));T[0].asp=['flame'];CB.list.push({id:'e1',name:'Crimson Disciple',init:0,dex:0,hp:80,max:80,ac:0,dodge:2,cond:[],tech:T});saveCB();renderCombat();
  cbEnemyTech('e1',0);const out={a:!CB.clash};cbCultUse('a',0,0);out.k=CB.clash&&[CB.clash.w,CB.clash.l,CB.clash.why].join(' | ');out.panel=(document.querySelector('.cb-clash')||{}).textContent||'';CB.round=4;saveCB();renderCombat();out.gone=!document.querySelector('.cb-clash');return out}));
ok(cl.a&&/Yun \| Crimson Disciple \| Cold quenches fire/.test(cl.k||'')&&/rolls one more power die/.test(cl.panel)&&cl.gone,'frost meets flame in the same round: '+cl.k+'; the panel goes with the round');
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
