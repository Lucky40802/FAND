// Murim, part two: lineages (mana, AC, cheaper aspects, breakthrough help), sect contribution, ranks and the pavilion,
// spirit herbs refined into pills and beast cores absorbed, duels and face, sworn siblings and dual cultivation, the
// heavenly tribulation, the DM's inheritance, quest, spirit beast and rumour, and the new Central Archives books
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;
  const mk=(id,name,lv)=>({id,name,cls:'Fighter',level:lv,abil:{con:16,str:18},saveB:{con:6},hpMax:400,hp:400,gear:[],inv:[],cult:{on:true,realm:3,used:0,tech:[{name:'Thunder Palm',form:'palm',aspect:'thunder',fx:['power','power']}]}});
  const a=mk('a','Yun',40),s=mk('s','Mei',40);PARTY.push(a,s);saveParty();const out={};
  // lineage
  const m0=cultMax(a),c0=cultCostFor(a,a.cult.tech[0]),ac0=cultAC(a);a.cult.lineage='vessel';out.vessel=cultMax(a)-m0;a.cult.lineage='storm';out.storm=c0-cultCostFor(a,a.cult.tech[0]);a.cult.lineage='stone';out.stone=cultAC(a)-ac0;
  // sect: contribution, rank, the pavilion
  a.cult.sect='Plum Peak Sect';a.cult.contrib=320;out.rank=CU().sectRanks[murimSectRank(a)][0];SHEET_ID='a';SHEET_TAB='fand';renderSheet();
  const pv=document.getElementById('cu-pv-a');pv.value=String(CU().pavilion.findIndex(x=>x[0]==='A First-rate manual'));murimPavilion('a');out.manual=cultManualsHeld(a)[0]||'';out.left=a.cult.contrib;
  document.getElementById('cu-pv-a').value=String(CU().pavilion.findIndex(x=>x[0]==='A Peak manual'));a.cult.contrib=600;murimPavilion('a');out.peakBlocked=a.cult.contrib===600;
  // herbs and cores
  invAdd(a,'Herb: Frostvein Lotus (1,000-year)',1,true,true);invAdd(a,'Core: Flame-Crest Peacock',1,true,true);invAdd(a,'Core: Iron-Hide Boar',1,true,true);
  out.herbs=murimHerbsHeld(a).map(h=>h.b);renderSheet();document.getElementById('cu-pt-a').value='Breakthrough Pill';document.getElementById('cu-pm-a').value='Herb: Frostvein Lotus (1,000-year)';cultRefine('a');
  out.pill=(a.cult.pills||[]).map(x=>x.t+' +'+x.b).join(', ');murimCore('a','Flame-Crest Peacock');out.core=(a.cult.pills||[]).some(x=>x.b===5);a.cult.used=10;murimCore('a','Iron-Hide Boar');out.boar=a.cult.used;
  // duels and face
  out.faces=[murimDuelFace(2,3,'won'),murimDuelFace(2,2,'won'),murimDuelFace(2,0,'won'),murimDuelFace(2,3,'lost'),murimDuelFace(2,1,'lost'),murimDuelFace(2,2,'refused')];
  murimDuelOpen('a');document.getElementById('md-o').value='Baek';document.getElementById('md-r').value='5';murimDuel('a');out.face=a.cult.face;out.duels=(a.cult.duels||[]).length;
  // bonds
  renderSheet();document.getElementById('cu-bp-a').value='s';document.getElementById('cu-bk-a').value='sworn';murimBond('a');out.sworn=(s.cult.bonds||[]).some(x=>x.id==='a'&&x.k==='sworn');
  s.cult.used=5;a.cult.used=0;murimGive('a','s');out.give=[a.cult.used,s.cult.used];
  renderSheet();document.getElementById('cu-bk-a')&&0;murimUnbond('a','s');PARTY.find(x=>x.id==='a').cult.bonds=[{id:'s',k:'dual'}];s.cult.bonds=[{id:'a',k:'dual'}];charRest(a,'long');out.dual=cultLeft(a)-cultMax(a);
  out.box=document.querySelector('.cu-box').textContent;return out});
ok(r.vessel===6&&r.storm===1&&r.stone===1,`lineages: Ninefold Vessel +${r.vessel} mana at realm 3, Storm-Born Blood thunder -${r.storm} mana, Mountain Root +${r.stone} AC`);
ok(r.rank==='Core disciple'&&/^(Hundred Needle Rain|Falling Plum Sword|Soft Water Sword|Centipede Palm)$/.test(r.manual)&&r.left===100,'a Core disciple (320) buys a First-rate manual from the pavilion ('+r.manual+', '+r.left+' left)');
ok(r.peakBlocked,'a Peak manual waits for a True disciple');
ok(String(r.herbs)==='5'&&/Breakthrough Pill \+5/.test(r.pill)&&r.core&&r.boar===4,'a 1,000-year herb refines a +5 pill; a peacock core gives a +5 Breakthrough Pill; a boar core restores 2 × realm mana');
ok(JSON.stringify(r.faces)==='[2,1,-1,0,-2,-1]'&&r.face===2&&r.duels===1,'face from duels: '+r.faces+'; beating a Profound master as a Transcendent (level 40) gains 2');
ok(r.sworn&&r.give[0]===3&&r.give[1]===2,'sworn siblings: a bond on both sheets, and 3 mana (the realm) passed across');
ok(r.dual===3,'dual cultivation: a long rest together gives the realm in extra mana ('+r.dual+')');
ok(/Lineage/.test(r.box)&&/Face/.test(r.box)&&/Bonds/.test(r.box)&&/Sect rank/.test(r.box),'the sheet box shows lineage, face, bonds and sect rank');
await p.evaluate(()=>{openModal();renderSheet()});await p.locator('.cu-box').screenshot({path:path.resolve(__dirname,'../out/murim2-sheet.png')});
// the tribulation: breaking through to Flowing River (realm 4) calls 2 waves; to Heaven's Gate 3
const t=await p.evaluate(()=>{const a=PARTY.find(x=>x.id==='a');a.level=45;a.cult.realm=3;a.cult.lineage='clear';delete a.cult.dev;a.hp=400;Math.random=()=>0.99;cultBreakOpen('a');cultBreak('a');
  const T=JSON.parse(JSON.stringify(a.cult.trib||null)),open=!!document.getElementById('cu-wave');murimTribWave('a');const mid=a.hp;murimTribWave('a');const out={T,open,mid,realm:a.cult.realm,hp:a.hp,gone:!a.cult.trib};
  // a failing tribulation: a weak body drops and the qi deviates (a Clear Heart only softens two rests to one)
  const b=PARTY.find(x=>x.id==='s');b.level=65;b.cult.realm=4;b.hp=30;b.hpMax=400;Math.random=()=>0.0;b.cult.trib={to:5,dc:22,wave:0,waves:3,log:[]};murimTribWave('s');out.fail=[b.cult.realm,b.hp,b.cult.dev||0,!b.cult.trib];
  return out});
ok(t.T&&t.T.waves===2&&t.open,'a breakthrough to Flowing River calls a tribulation of 2 waves, in its own window');
ok(t.mid===350&&t.realm===4&&t.gone&&t.hp===300,'two halved waves of 50 (a quarter of 400): '+t.mid+' then '+t.hp+' hit points, and the realm is reached ('+t.realm+')');
ok(t.fail[0]===4&&t.fail[1]===0&&t.fail[2]===1&&t.fail[3],'dropping to 0 in a tribulation fails the breakthrough and deviates the qi (realm, hp, deviation, over): '+t.fail);
// the Classes page: rules and DM tools
await p.goto('file://'+path.resolve(process.argv[2],'classes.html'));await p.waitForTimeout(2000);
const d=await p.evaluate(()=>{HC=HC||[];renderClasses();const el=document.getElementById('cultivation');const txt=el.textContent;PARTY.length=0;
  PARTY.push({id:'q',name:'Lan',cls:'Monk',level:45,abil:{},inv:[],cult:{on:true,realm:4,sect:'Stone Bell Temple',contrib:0,tech:[]}});saveParty();
  murimInherit();murimQuest();murimBeast();murimEvent();const box=document.getElementById('murim-dm2').textContent;murimQuestAward();const pts=PARTY[0].cult.contrib;
  document.getElementById('mi-who').value='q';murimGiveItem('mi-who','Manual: '+MURIM.inh.manual);
  return {rules:['Lineages and inheritances','Sect life','Spirit herbs and beasts','Duels and face','Sworn siblings and dual cultivation','Heavenly tribulations','The Murim continent'].filter(h=>!txt.includes(h)),
    box,pts,quest:MURIM.quest.pts,manual:(PARTY[0].inv||[]).some(z=>/^Manual: /.test(z[0])),beastMon:MURIM.beast.mon,realm:murimPartyRealm()}});
ok(!d.rules.length,'the Classes page has the new rules '+d.rules.join(', '));
ok(/inheritance|legacy/i.test(d.box)&&/Reward/.test(d.box)&&/Its core/.test(d.box)&&/:/.test(d.box),'the DM rolls an inheritance, a sect quest, a spirit beast and a rumour');
ok(d.pts===d.quest&&d.pts>0&&d.manual,'the quest\'s contribution goes to the sect member ('+d.pts+'), and the inheritance\'s manual into a pack');
console.log('       spirit beast stat block: '+(d.beastMon||'none found')+' · party realm '+d.realm);
// the Central Archives books
await p.goto('file://'+path.resolve(process.argv[2],'library.html'));await p.waitForTimeout(2500);
const lb=await p.evaluate(()=>{const W=libShelves().find(s=>s.k==='central');return W.books.map(b=>b.n+':'+libBookEntries(b).length)});
ok(lb.length===15&&lb.every(x=>!/:0$/.test(x)),'the Central Archives hold 15 books: '+lb.join(', '));
// the balance check: a full-power technique (as many Power effects as the realm allows) adds to a melee character's round
// in the Party check, counted only as often as the mana pays for it over three rounds, against each realm's median monster
// armour (as the class-balance dashboard). Measured 2026-12-01: +10% to +35% on average by level (top +42%), highest at Open
// Meridians (levels 11-20) and Transcendence. A Fighter's Action Surge repeats the technique, so a Fighter's whole fight is
// shorter still (up to about +90% on the dashboard), which this per-round check leaves out. Hold it between +8% and +55% on average,
// and no class above +75% at any level, the Ninefold Vessel lineage included. The Vessel fills only from Open Meridians: at level 5 its
// extra mana bought a second technique in three rounds (+80%).
await p.goto('file://'+path.resolve(process.argv[2],'encounter.html'));await p.waitForTimeout(2500);
const bal=await p.evaluate(()=>{const rows=[];for(const L of [5,15,25,35,45,55,65,75,85,95]){const tier=Math.max(1,Math.min(10,Math.ceil(L/10))),rn=(REALMS.find(r=>r.tier===tier)||REALMS[0]).n,ACs=MONSTERS.filter(m=>m.sb&&(REALM[m.realm]||{}).tier===tier).map(m=>+m.sb.ac).sort((x,y)=>x-y),ac=ACs[Math.floor(ACs.length/2)]||10;let sum=0,top=0;
  for(const cls of ['Fighter','Rogue','Monk','Barbarian']){let off=0,on=0,lin=0;for(let i=0;i<3;i++){const c=genFill({cls,level:L}).c;c.cult={on:false};off+=charRound(c,rn,ac).v;const r=cultReach(c),R=CU().realms[r-1];
    const t={name:'T',form:'strike',aspect:'flame',fx:[]};c.cult={on:true,realm:r,used:0,tech:[t]};while(t.fx.length<R[4]&&cultCost({...t,fx:t.fx.concat('power')})<=cultCap(c))t.fx.push('power');on+=charRound(c,rn,ac).v;c.cult.lineage='vessel';lin+=charRound(c,rn,ac).v}
    const g=on/off-1;sum+=g;top=Math.max(top,g,lin/off-1)}rows.push([L,sum/4,top])}return rows});
ok(bal.every(([L,avg,top])=>avg>=0.08&&avg<=0.55&&top<=0.75),'cultivation adds to a melee round, by level: '+bal.map(([L,a,t])=>L+': +'+Math.round(a*100)+'% (top +'+Math.round(t*100)+'%)').join(', '));
// a fully built technique (2026-12-04): a combo second aspect from Core Formation, a bound mana core and Perfected mastery;
// measured +20% to +44% on average by level (the most at level 5, where flat extra dice weigh most): held under +60%
const full=await p.evaluate(()=>{const rows=[];for(const L of [5,25,45,65,85]){const tier=Math.max(1,Math.min(10,Math.ceil(L/10))),rn=(REALMS.find(r=>r.tier===tier)||REALMS[0]).n,ACs=MONSTERS.filter(m=>m.sb&&(REALM[m.realm]||{}).tier===tier).map(m=>+m.sb.ac).sort((x,y)=>x-y),ac=ACs[Math.floor(ACs.length/2)]||10;let g=0;
  for(const cls of ['Fighter','Rogue','Monk','Barbarian']){const c=genFill({cls,level:L}).c;c.cult={on:false};const off=charRound(c,rn,ac).v,r=cultReach(c),R=CU().realms[r-1],u={name:'U',form:'strike',aspect:'flame',fx:[],cat:{k:'core',n:'core'},uses:75};if(r>=3)u.aspect2='wind';
    c.cult={on:true,realm:r,used:0,tech:[u]};while(u.fx.length<R[4]&&cultCost({...u,fx:u.fx.concat('power')})<=cultCap(c))u.fx.push('power');g+=charRound(c,rn,ac).v/off-1}rows.push([L,g/4])}return rows});
ok(full.every(([L,a])=>a<=0.60),'a fully built technique (combo, mana core, Perfected) stays in band: '+full.map(([L,a])=>L+': +'+Math.round(a*100)+'%').join(', '));
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
