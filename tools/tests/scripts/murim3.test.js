// Murim in play: a cultivator's mana and techniques in the combat tracker, a tribulation as a hazard in the turn order,
// herbs and manuals as loot and in shops, enemy cultivators with a sect and an epithet, a spirit beast sent to the
// tracker, the party's own sect (found, recruit, train, war), and a technique designed from a description
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const mk=()=>{PARTY.length=0;const f=(id,name)=>({id,name,cls:'Fighter',level:45,abil:{con:16,str:18},saveB:{con:6},hpMax:400,hp:400,gear:[],inv:[],cult:{on:true,realm:4,used:0,sect:'Plum Peak Sect',contrib:1600,face:2,tech:[{name:'Thunder Palm',form:'palm',aspect:'thunder',fx:['power','power']}]}});PARTY.push(f('a','Yun'),f('s','Mei'));saveParty()};
// the combat tracker
await p.goto('file://'+path.resolve(process.argv[2],'combat.html'));await p.waitForTimeout(2000);
await p.evaluate(mk);const cb=await p.evaluate(()=>{HC=HC||[];CB.list=[];cbAddParty();renderCombat();const out={};const row=document.querySelector('.cb-cu');out.row=row&&row.textContent;
  const before=cultLeft(PARTY[0]);cbCultUse('a',0,0);out.spent=before-cultLeft(PARTY[0]);
  PARTY[0].cult.trib={to:5,dc:22,wave:0,waves:3,log:[]};saveParty();renderCombat();out.offer=/Bring down the tribulation/.test(document.querySelector('.cb-cu').textContent);
  cbTribAdd('a');const H=CB.list.find(x=>x.trib==='a');out.haz=H&&[H.name,H.hp,H.max];Math.random=()=>0.99;cbTribStrike(H.id);const H2=CB.list.find(x=>x.trib==='a');out.after=[H2&&H2.hp,PARTY[0].cult.trib&&PARTY[0].cult.trib.wave,PARTY[0].hp];
  return out});
ok(/mana/.test(cb.row||'')&&/Thunder Palm/.test(cb.row||''),'a cultivator\'s row in the tracker shows mana and techniques');
ok(cb.spent===5,'using a technique from the tracker spends its mana (Palm 2 + Thunder 1 + two Power = '+cb.spent+')');
ok(cb.offer&&cb.haz&&cb.haz[0]==='Heavenly Tribulation'&&cb.haz[1]===3,'a pending tribulation joins the turn order as a hazard with its waves as HP: '+JSON.stringify(cb.haz));
ok(cb.after[0]===2&&cb.after[1]===1&&cb.after[2]===350,'its lightning strikes on its turn: '+JSON.stringify(cb.after)+' (waves left, waves survived, hit points)');
// loot and shops
const lt=await p.evaluate(()=>{const seq=[0.1,0.1,0.5,0.1,0.5];let i=0;const R=()=>seq[i++%seq.length];const L=murimLoot('Human',30,2,R);
  const far=(()=>{const keep=PARTY.slice();PARTY.length=0;const x=murimLoot('Hell',30,2,()=>0.01);PARTY.push(...keep);return x})();
  const T=rollTreasure('Human',30,2,()=>0.05),shopA=murimShop('Human','alch',3,rng32(7)),shopB=murimShop('Human','arcane',4,rng32(9)),shopC=murimShop('Hell','arcane',4,rng32(9));
  const SUP=new Set((CU().talSupplies||[]).map(t=>t[0])),tal=x=>SUP.has(x.n)||/^Talisman: /.test(x.n);return {L,vault:L.filter(n=>!!findMat(n)),far,tm:T.murim,shopA:shopA.filter(x=>!tal(x)).map(x=>x.n+' '+x.price),shopB:shopB.filter(x=>!tal(x)).map(x=>x.n),shopC:shopC.length,talA:shopA.filter(tal).map(x=>x.n),talB:shopB.filter(tal).map(x=>x.n)}});
ok(lt.L.some(n=>/^[^:]+ \((100|1,000)-year\)$/.test(n)&&lt.vault.includes(n))&&lt.L.some(n=>/^Manual: /.test(n)),'a hoard at level 30 holds a 100-year herb (a hoard may hold one an age older) and a manual: '+lt.L.join(', '));
ok(!lt.far.length&&Array.isArray(lt.tm),'outside the Human Realm, only a cultivating party finds them; the treasure roll carries them ('+lt.tm.join(', ')+')');
ok(lt.shopA.length===3&&lt.shopA.every(x=>/-year\)/.test(x))&&lt.shopB.length===2&&lt.shopB.every(x=>/^Manual: /.test(x))&&lt.shopC===0&&lt.talA.includes('Talisman Paper')&&lt.talB.some(n=>/^Talisman: /.test(n)),'an alchemist sells spirit herbs and talisman paper; the Human Realm\'s curio shops sell manuals and ready talismans: '+lt.shopA.concat(lt.shopB,lt.talA,lt.talB).join(' | '));
// enemies and beasts
const en=await p.evaluate(()=>{let i=0;const seq=[0.2,0.6,0.3,0.1,0.9,0.5,0.4,0.1,0.7,0.2];const R=()=>seq[i++%seq.length];const f=murimFeat(45,R);
  MURIM={};murimBeast();const B=MURIM.beast,m=MON_IDX.get(lc(B.mon||''));store.set('combat',{round:1,turn:0,list:[]});murimBeastFight();const C=store.get('combat');return {f:f&&f[1],B,jh:!!(m&&m.jh),fight:C.list.map(x=>x.name)}});
ok(/Known as the /.test(en.f)&&/(of the |a wandering cultivator)/.test(en.f),'an enemy cultivator has an epithet and a sect: '+en.f.slice(0,140));
ok(en.B&&en.B.mon&&en.fight.length===1&&en.fight[0].includes(en.B.n),'a spirit beast takes a stat block'+(en.jh?' of the Jianghu':'')+' and goes to the combat tracker: '+en.fight[0]);
// the party's sect
await p.goto('file://'+path.resolve(process.argv[2],'party.html'));await p.waitForTimeout(2000);
await p.evaluate(mk);const ps=await p.evaluate(()=>{HC=HC||[];SHEET_ID='a';const out={};murimFoundOpen('a');document.getElementById('mf-n').value='Azure Pine Sect';murimFound('a');const a=PARTY[0];out.founded=a.cult.founded&&a.cult.founded.name;out.sect=a.cult.sect;
  PARTY[1].cult.sect='Azure Pine Sect';saveParty();renderParty();out.panel=!!document.querySelector('.ms-panel')&&/Members:\s*Yun, Mei/.test(document.querySelector('.ms-panel').textContent);
  Math.random=()=>0.5;murimSRecruit('a');out.outer=a.cult.founded.disc.outer;a.cult.founded.gp=1000;murimSSeason('a');out.gp=a.cult.founded.gp;murimSTrain('a','inner');out.inner=[a.cult.founded.disc.outer,a.cult.founded.disc.inner,a.cult.founded.gp];
  renderParty();document.getElementById('ms-w-a').value='Lin Needle Clan';murimSWar('a');let flip=0;Math.random=()=>(flip++%2?0.0:0.99);for(let k=0;k<5&&a.cult.founded.war;k++)murimSBattle('a');out.won=!a.cult.founded.war&&a.cult.founded.gp>out.inner[2];out.face=a.cult.face;
  out.dup=(()=>{murimFoundOpen('s');document.getElementById('mf-n').value='azure pine sect';murimFound('s');return !PARTY[1].cult.founded})();
  return out});
ok(ps.founded==='Azure Pine Sect'&&ps.sect==='Azure Pine Sect'&&ps.panel,'an Elder founds a sect: it shows on the Party page with its members');
ok(ps.outer===3+3+2&&ps.gp===1000+8*5,'recruiting adds 1d4 + face outer disciples ('+ps.outer+'); a season brings in their income ('+ps.gp+' gp)');
ok(JSON.stringify(ps.inner)===JSON.stringify([5,1,940]),'three outer disciples train into an inner one for 100 gp: '+ps.inner);
ok(ps.won&&ps.face===3,'winning a sect war pays reparations and gives each member 1 face');
ok(ps.dup,'no second sect of the same name');
// a technique from a description
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
await p.evaluate(mk);const tk=await p.evaluate(()=>{const c=PARTY[0],r=x=>{const t=murimReadTech(c,x);return t&&{n:t.name,f:t.form,a:t.aspect,fx:t.fx.join(','),ok:!cultCheck(c,t).length}};
  SHEET_ID='a';SHEET_TAB='fand';renderSheet();cultBuild('a');document.getElementById('cub-desc').value='A sweeping blade of fire that knocks them down';document.getElementById('cub-desc').dispatchEvent(new Event('input'));document.getElementById('cub-read').click();
  return {palm:r('A palm strike that freezes the target and knocks it back'),guard:r('I parry with an iron guard and counter'),none:r(''),ui:CUB&&CUB.t&&[CUB.t.form,CUB.t.aspect,CUB.t.fx.includes('prone')]}});
ok(tk.palm&&tk.palm.f==='palm'&&tk.palm.a==='frost'&&/push/.test(tk.palm.fx)&&tk.palm.ok,'"a palm strike that freezes and knocks back": '+JSON.stringify(tk.palm));
ok(tk.guard&&tk.guard.f==='guard'&&tk.guard.a==='iron'&&/counter/.test(tk.guard.fx)&&tk.guard.ok,'"parry with an iron guard and counter": '+JSON.stringify(tk.guard));
ok(!tk.none&&tk.ui&&tk.ui[0]==='sweep'&&tk.ui[1]==='flame'&&tk.ui[2],'the builder reads a description into its parts: '+JSON.stringify(tk.ui));
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
