// Murim at the table, part three: a Murim campaign in one click, foraging for herbs by region, the Encounter builder's
// "Murim continent only", enemy casters with talismans, a tournament match fought in the combat tracker, a talisman's slot
// that stays spent until it is torn, the two Guide tutorials, and the offline worker's smaller first download
const {chromium}=require('../pw.js');const path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+path.resolve(process.argv[2],'classes.html'));await p.waitForTimeout(2000);
const st=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;saveParty();renderClasses();MURIM={};murimSave2();document.getElementById('ms-lv').value='12';murimStarter();
  const cs=PARTY.map(c=>({n:c.name,cls:c.cls,lv:c.level,cult:!!(c.cult&&c.cult.on),tech:c.cult&&c.cult.tech&&c.cult.tech.length,board:c.cult&&(c.cult.board||[]).length,tal:!!c.talisman,ts:Object.values(c.spells||{}).flat().filter(n=>/ Talisman$/.test(n)).length}));
  const out={cs,sect:MURIM.starter&&MURIM.starter.sect,ev:!!MURIM.ev};
  // foraging
  document.getElementById('mf-reg').value='The Northern Steppe';document.getElementById('mf-who').value=PARTY[0].id;const R0=Math.random;Math.random=()=>0.9;murimForage();Math.random=R0;out.forage=MURIM.forage&&MURIM.forage.msg;out.inv=(PARTY[0].inv||[]).map(z=>z[0]).filter(n=>/-year\)$/.test(n));
  return out});
ok(st.cs.length===4&&st.cs.filter(c=>c.cult&&c.tech===1&&c.board===1).length===3&&st.cs.some(c=>c.cls==='Wizard'&&c.tal&&c.ts>=3)&&st.cs.every(c=>c.lv===12),'a Murim campaign in one click: three cultivators with a technique and a quest on their board, and a talisman Wizard '+JSON.stringify(st.cs));
ok(st.sect&&st.ev,'all of the '+st.sect+', with a rumour of the martial world');
ok(st.inv.length===1&&/(Frostvein Lotus|Snow Silkworm Cocoon|Wolfsbane of the Steppe|Seven-Star Moss|Iron Bone Root)/.test(st.inv[0])&&/-year\)/.test(st.forage),'foraging on the Northern Steppe finds a herb of the north: '+st.forage);
// the Encounter builder, and enemy casters
await p.goto('file://'+path.resolve(process.argv[2],'encounter.html'));await p.waitForTimeout(2500);
const en=await p.evaluate(()=>{store.set('enc',{size:4,level:10,realm:'Human',diff:'Medium',jh:true,hb:false,champ:false,aim:false});renderEncounter();const box=!!document.getElementById('en-jh');rollEncounter();const st=store.get('enc');
  const L=(st.list||[]).map(([n])=>MON_IDX.get(lc(n)));const T=sbMake({kind:'npc',cls:'Wizard',level:20,realm:'Human',seed:5,jh:true}).m.sb.tr.find(t=>t[0]==='Talismans');
  return {box,n:L.length,jh:L.every(m=>m&&m.jh),tal:T&&T[1]}});
ok(en.box&&en.n>0&&en.jh,'"Murim continent only" builds a fight from the Jianghu\'s beasts and fighters ('+en.n+' kinds)');
ok(/tears one as an action/.test(en.tal||''),'an enemy caster of the continent carries talismans: '+(en.tal||'').slice(0,120));
// a tournament match in the combat tracker
await p.goto('file://'+path.resolve(process.argv[2],'combat.html'));await p.waitForTimeout(2000);
const tm=await p.evaluate(()=>{PARTY.length=0;const f=(id,name,lv)=>({id,name,cls:'Fighter',level:lv,abil:{con:14},hpMax:100,hp:100,gear:[],inv:[],cult:{on:true,realm:3,used:0,tech:[]}});PARTY.push(f('a','Yun',30),f('b','Mei',30));saveParty();
  MURIM={tour:{names:['Yun','Mei'],rounds:[[{a:'Yun',b:'Mei',w:null}]]}};store.set('murim',MURIM);const href=location.href;try{murimFight(0,0)}catch(e){}CB=store.get('combat');renderCombat();
  const out={list:CB.list.map(x=>x.name),panel:!!document.querySelector('.cb-duel')};CB.list.find(x=>x.name==='Mei').hp=0;saveCB();renderCombat();out.standing=/Yun is the last one standing/.test(document.querySelector('.cb-duel').textContent);
  cbDuelWin('Yun');const M=store.get('murim');out.champ=M.tour.champion;out.face=[PARTY[0].cult.face||0,PARTY[1].cult.face||0];out.gone=!CB.duel;return out});
ok(String(tm.list)==='Yun,Mei'&&tm.panel&&tm.standing,'a match goes to the combat tracker; the last one standing is named');
ok(tm.champ==='Yun'&&tm.face[0]===1&&tm.face[1]===-1&&tm.gone,'the win goes to the bracket, and each fighter\'s face moves (equal ranks: +1 and -1)');
// the talisman's slot
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const ts=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;const w={id:'w',name:'Lin',cls:'Wizard',level:9,abil:{int:18},gear:[],inv:[['Talisman Paper',5],['Cinnabar Ink',5]],talisman:true,schools:[{n:'Talisman',m:1}],spells:{3:['Five Thunders Talisman']}},f={id:'f',name:'Bo',cls:'Fighter',level:9,gear:[],inv:[]};PARTY.push(w,f);saveParty();
  SHEET_ID='w';SHEET_TAB='fand';renderSheet();document.getElementById('tal-pick-w').value='Five Thunders Talisman';talInscribe('w');talGive('w',0,'f');charRest(w,'long');const held=JSON.stringify(w.slotUsed);talTear('f',0);charRest(w,'long');return {held,after:JSON.stringify(w.slotUsed)}});
ok(/"3":\{"0":true\}/.test(ts.held)&&ts.after==='{}','a slot spent on a talisman stays spent through a long rest while the Fighter carries it, and comes back once it is torn');
// the Guide
await p.goto('file://'+path.resolve(process.argv[2],'guide.html'));await p.waitForTimeout(2000);
const gd=await p.evaluate(()=>({t:Object.keys(TOURS).filter(k=>k==='cultivator'||k==='talisman'),txt:/Your first cultivator/.test(document.body.textContent)&&/Your first talisman/.test(document.body.textContent)}));
ok(gd.t.length===2&&gd.txt,'the Guide has the tutorials Your first cultivator and Your first talisman');
// the offline worker
const sw=fs.readFileSync(path.resolve(process.argv[2],'sw.js'),'utf8'),F=JSON.parse(/const FILES=(\[[^\]]*\])/.exec(sw)[1]),A=JSON.parse(/,ALL=(\[[^\]]*\])/.exec(sw)[1]),sz=f=>{try{return fs.statSync(path.resolve(process.argv[2],f.split('?')[0])).size}catch(e){return 0}};
const mb=L=>(L.reduce((a,f)=>a+sz(f),0)/1048576).toFixed(1);
ok(F.length<A.length&&!F.some(f=>/\.html$/.test(f)&&f!=='index.html'),'a first visit saves '+F.length+' files ('+mb(F)+' MB raw) instead of '+A.length+' ('+mb(A)+' MB); the rest when opened, or from Settings');
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
