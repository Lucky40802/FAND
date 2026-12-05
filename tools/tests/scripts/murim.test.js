// Murim cultivation: power dice by realm, ranks and epithets, body tempering and focus (mana, AC), manuals (arts) and
// sects, pills and qi deviation, the new parts, techniques in the Party check, enemy cultivators, DM tools, and the
// Central Archives' Martial Cultivation bookcase (the Archives is the site's archive, not a place in the world)
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{PARTY.length=0;const org=MATS.find(m=>m.realm==='Hell'&&!m.gen&&['L','E'].includes(matCode(m))).n;
  const c={id:'m',name:'Yun',cls:'Monk',level:45,abil:{con:16,dex:18},gear:[],inv:[['Manual: Light Body Art',1],[org,2]],cult:{on:true,realm:4,used:0,tech:[{name:'Iron Palm',form:'palm',aspect:'iron',fx:['power','power']}]}};PARTY.push(c);saveParty();
  const out={};out.dice=cultDice(c,c.cult.tech[0]);out.rank=cultRank(c);
  const m0=cultMax(c);c.cult.focus='inner';out.inner=cultMax(c)>m0;c.cult.focus='outer';out.acOuter=cultAC(c);c.cult.focus='balanced';out.acBal=cultAC(c);
  cultStudy('m','Light Body Art');out.arts=c.cult.arts;out.artCost=cultCostFor(c,cultArtTech('Light Body Art'))<cultCost(cultArtTech('Light Body Art'));
  out.best=cultBest(c);const before=charRound(c,'Abyss',10).v;c.cult.on=false;const without=charRound(c,'Abyss',10).v;c.cult.on=true;out.round=[Math.round(before),Math.round(without)];
  out.aura=cultCheck(c,{name:'x',form:'palm',aspect:'iron',fx:['aura']}).some(e=>/Sword Aura/.test(e));
  SHEET_ID='m';SHEET_TAB='fand';renderSheet();const box=document.querySelector('.cu-box');out.box=box&&box.textContent;
  document.getElementById('cu-pt-m').value='Calming Pill';document.getElementById('cu-pm-m').value=org;cultRefine('m');out.pills=c.cult.pills.length;
  c.cult.dev=1;const half=cultMax(c);delete c.cult.dev;out.devHalves=half<cultMax(c);c.cult.dev=2;charRest(c,'long');out.devLeft=c.cult.dev;cultPill('m',0);out.calmed=!c.cult.dev;
  c.cult.title='';cultSet('m','title',cultEpithet());out.title=c.cult.title;
  const npc=sbMake({kind:'npc',cls:'Fighter',level:45,realm:'Abyss',seed:3}).m.sb,mf=npc.tr.find(t=>t[0]==='Martial Cultivation');out.npc=mf&&mf[1].slice(0,240);
  return out});
ok(r.dice==='8d12'&&r.rank==='Profound','power dice ×realm: two Power effects at Flowing River (realm 4) roll '+r.dice+'; rank by level (41): '+r.rank);
ok(r.inner&&r.acOuter===1&&r.acBal===0,'inner focus grows the mana pool; outer focus gives +1 AC at Jade Body, balanced none yet');
ok(JSON.stringify(r.arts)==='["Light Body Art"]'&&r.artCost,'a manual in the pack is studied as an art that costs 1 mana less');
ok(r.best>0&&r.round[0]>r.round[1],'the best technique counts in the Party check: '+r.round.join(' vs '));
ok(r.aura,'Sword Aura needs a weapon form');
ok(/Profound/.test(r.box)&&/Light Body Art/.test(r.box)&&/Sect/.test(r.box)&&/Epithet/.test(r.box)&&/Pills/.test(r.box),'the sheet box shows rank, arts, sect, epithet and pills');
ok(r.pills===1&&r.devHalves&&r.devLeft===1&&r.calmed,'pills are refined from an organ; qi deviation halves mana, eases on long rests, and a Calming Pill settles it');
ok(r.title&&r.title.length>3,'a suggested epithet: '+r.title);ok(/Profound martial artist of Flowing River/.test(r.npc||''),'an enemy Fighter cultivates: '+r.npc);
// the breakthrough window
const br=await p.evaluate(()=>{const c=PARTY[0];c.level=61;c.cult.realm=4;c.cult.pills=[{t:'Breakthrough Pill',b:6}];cultBreakOpen('m');const has=!!document.getElementById('cbk-adv');document.getElementById('cbk-p').checked=true;cultBreak('m');return {has,realm:c.cult.realm,dev:c.cult.dev||0,pills:c.cult.pills.length}});
ok(br.has&&br.pills===0&&(br.realm===5||br.dev>=0),'the breakthrough window takes a pill and rolls: realm '+br.realm+', deviation '+br.dev);
// Classes page and DM tools
await p.goto('file://'+path.resolve(process.argv[2],'classes.html'));await p.waitForTimeout(2000);
const cl=await p.evaluate(()=>{HC=HC||[];renderClasses&&renderClasses();const d=document.getElementById('cultivation');const t=d?d.textContent:'';const out={manuals:/Manuals/.test(t)&&/Falling Plum Sword/.test(t),sects:/Crimson Heaven Cult/.test(t),dm:!!document.getElementById('murim-dm'),noPlace:!/heart of the new continent/.test(document.body.textContent)};
  MURIM={};murimSave();document.querySelector('#murim-dm button').click();out.sect=!!MURIM.sect;document.getElementById('mt-names').value='A\nB\nC\nD\nE';murimTour();const T=MURIM.tour;murimWin(0,0,T.rounds[0][0].a);out.rounds=MURIM.tour.rounds.length;return out}).catch(e=>({err:e.message}));
ok(cl.manuals&&cl.sects&&!cl.err,'the Classes page lists manuals and sects '+(cl.err||''));ok(cl.dm&&cl.sect&&cl.rounds>=1,'the DM makes a sect and draws a tournament bracket');ok(cl.noPlace,'nothing places the Central Archives on the continent');
// the Archives bookcase
await p.goto('file://'+path.resolve(process.argv[2],'library.html'));await p.waitForTimeout(2500);
const lb=await p.evaluate(()=>{const S=libShelves(),M=S.find(s=>s.k==='central');return {books:M&&M.books.map(b=>b.n),classes:S.find(s=>s.k==='classes').books.some(b=>b.k==='cultivation'),hall:document.querySelector('.lib-arch').textContent}});
ok(lb.books&&lb.books.length===15&&lb.books.includes('Manuals')&&lb.books.includes('Mana Cores')&&!lb.classes,'the Central Archives wing holds Martial Cultivation in 15 books (with the ranks and the mana cores): '+lb.books);ok(!/new continent/i.test(lb.hall),'the hall no longer gives the Archives a place in the world');
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
