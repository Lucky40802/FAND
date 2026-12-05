// The Murim continent's herbs and beasts as real things of the vault and the Bestiary, the Talisman school (learned only
// there; inscribed with a slot, torn by anyone), the sect's notice board, and an Action Surge that doesn't repeat a technique
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const v=await p.evaluate(()=>{const C=CU(),H=MATS.filter(m=>m.herb),h=findMat('Frostvein Lotus (1,000-year)'),q=MON_IDX.get('frost qilin'),J=MONSTERS.filter(m=>m.jh);
  return {herbs:H.length,names:C.herbs.length,h:h&&[h.realm,h.g,h.price>0,h.herb.b,/Murim continent/.test(h.where)],jh:J.length,qilin:q&&[!!q.sb,MATS.filter(m=>m.gen&&m.n.startsWith('Frost Qilin ')).length,typeof monCoreHTML==='function'&&/Rank/.test(monCoreHTML(q))]}});
ok(v.herbs===v.names*4&&v.names>=40,'every spirit herb is a material in four ages: '+v.herbs+' ('+v.names+' herbs)');
ok(v.h&&v.h[0]==='Human'&&v.h[1]===7&&v.h[2]&&v.h[3]===5&&v.h[4],'Frostvein Lotus (1,000-year): Human Realm, grade 7, priced, refines a +5 pill, found on the Murim continent');
ok(v.jh>=75&&v.qilin&&v.qilin[0]&&v.qilin[1]>=4&&v.qilin[2],'the Bestiary holds '+v.jh+' beasts of the Murim continent; the Frost Qilin has a stat block, '+(v.qilin&&v.qilin[1])+' harvest parts and a core');
// refining from a herb of the vault, and the shop's herbs as real items
const rf=await p.evaluate(()=>{PARTY.length=0;const c={id:'a',name:'Yun',cls:'Fighter',level:45,abil:{con:16},gear:[],inv:[['Frostvein Lotus (1,000-year)',1]],cult:{on:true,realm:4,used:0,tech:[]}};PARTY.push(c);saveParty();SHEET_ID='a';SHEET_TAB='fand';renderSheet();
  document.getElementById('cu-pt-a').value='Breakthrough Pill';document.getElementById('cu-pm-a').value='Frostvein Lotus (1,000-year)';cultRefine('a');const S=murimShop('Human','alch',3,rng32(7));
  return {pill:(c.cult.pills||[]).map(x=>x.t+' +'+x.b).join(),left:(c.inv||[]).length,shop:S.map(x=>!!findMat(x.n))}});
ok(rf.pill==='Breakthrough Pill +5'&&rf.left===0,'a 1,000-year herb from the vault refines a +5 Breakthrough Pill and is used up');
ok(rf.shop.length&&rf.shop.every(Boolean),'an alchemist\'s spirit herbs are the vault\'s own materials');
// the Talisman school
const t=await p.evaluate(()=>{const out={};out.n=SP.filter(x=>x.sc==='Talisman').length;out.lv=[...new Set(SP.filter(x=>x.sc==='Talisman').map(x=>x.lv))].sort((a,b)=>a-b).join('');out.cls=SP.filter(x=>x.sc==='Talisman').every(x=>!(x.cls||[]).length);
  out.info=!!SCHOOL_INFO.Talisman&&MAGIC_TOWERS.Talisman[1]==='Human'&&/Murim continent/.test(MAGIC_TOWERS.Talisman[2]);
  PARTY.length=0;const w={id:'w',name:'Lin',cls:'Wizard',level:9,abil:{int:18},gear:[],inv:[['Talisman Paper',5],['Cinnabar Ink',5]],schools:[{n:'Evocation',m:1}],spells:{0:[],1:[],3:[]}},f={id:'f',name:'Bo',cls:'Fighter',level:9,abil:{},gear:[],inv:[]};PARTY.push(w,f);saveParty();
  out.before=schoolsAllowed(w).set.has('Talisman');w.talisman=true;f.talisman=true;out.after=schoolsAllowed(w).set.has('Talisman');out.fighter=schoolsAllowed(f).set.has('Talisman');delete w.talisman;
  SHEET_ID='w';SHEET_TAB='fand';renderSheet();out.gate=/taught only on the Murim continent/.test((document.querySelector('.tal-box')||{}).textContent||'');
  HC=HC||[];talLearn('w');talOpen('w');out.open=talHasSchool(w);w.spells[3]=['Five Thunders Talisman'];w.spells[1]=['Healing Talisman'];renderSheet();
  document.getElementById('tal-pick-w').value='Five Thunders Talisman';talInscribe('w');out.slot=JSON.stringify(w.slotUsed);out.held=(w.tal||[]).map(x=>x.n+' '+x.lv+' DC'+x.dc).join();
  talGive('w',0,'f');out.given=[(w.tal||[]).length,(f.tal||[]).map(x=>x.n).join()];SHEET_ID='f';renderSheet();out.fbox=!!document.querySelector('.tal-box');talTear('f',0);out.torn=(f.tal||[]).length;
  return out});
ok(t.n>=40&&t.lv==='0123456789'&&t.cls,'the Talisman school: '+t.n+' spells from cantrips to 9th level, cast by no class on its own');
ok(t.info,'its school page and its hall (the Vermilion Ink Hall, on the Murim continent)');
ok(!t.before&&t.after&&!t.fighter,'a caster can open it only after studying on the continent; a Fighter can\'t cast it');
ok(t.gate&&t.open,'the sheet says where it is taught; the DM marks the study and opens the school');
ok(/"3":\{"0":true\}/.test(t.slot)&&/Five Thunders Talisman 3 DC16/.test(t.held),'inscribing the Five Thunders Talisman spends a 3rd-level slot: '+t.held);
ok(t.given[0]===0&&t.given[1]==='Five Thunders Talisman'&&t.fbox&&t.torn===0,'a talisman is given to a Fighter, who carries it and tears it');
// the sect's notice board
await p.goto('file://'+path.resolve(process.argv[2],'classes.html'));await p.waitForTimeout(2000);
const nb=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;const m=(id,name)=>({id,name,cls:'Monk',level:30,abil:{},inv:[],cult:{on:true,realm:3,sect:'Stone Bell Temple',contrib:0,tech:[]}});PARTY.push(m('a','Lan'),m('b','Su'));saveParty();renderClasses();
  MURIM={};murimQuest();murimSave2();document.getElementById('mq-sect').value='Stone Bell Temple';murimBoardPost();const out={copies:PARTY.map(c=>(c.cult.board||[]).length)};const qid=PARTY[0].cult.board[0].id,pts=PARTY[0].cult.board[0].pts;
  murimBoardTake('b',qid);out.taken=PARTY.map(c=>c.cult.board[0].st+':'+c.cult.board[0].by.join());murimBoardDone('a',qid);out.after=PARTY.map(c=>(c.cult.board||[]).length);out.paid=[PARTY[0].cult.contrib||0,PARTY[1].cult.contrib===pts];return out});
ok(String(nb.copies)==='1,1','a sect quest posted on the board reaches every member of the sect');
ok(nb.taken.every(x=>x==='taken:Su'),'taking it shows on every copy: '+nb.taken.join(' | '));
ok(String(nb.after)==='0,0'&&nb.paid[0]===0&&nb.paid[1],'done: the one who took it is paid, and it leaves the board');
// an Action Surge repeats the round but not the technique
await p.goto('file://'+path.resolve(process.argv[2],'encounter.html'));await p.waitForTimeout(2500);
const su=await p.evaluate(()=>{const c=genFill({cls:'Fighter',level:45}).c;c.cult={on:false};const off=charRound(c,'Abyss',12);c.cult={on:true,realm:4,used:0,tech:[{name:'T',form:'strike',aspect:'flame',fx:['power','power','power','power','power']}]};const on=charRound(c,'Abyss',12);return {off:[Math.round(off.v),Math.round(off.burst)],on:[Math.round(on.v),Math.round(on.burst)]}});
ok(su.on[0]>su.off[0]&&su.on[1]===su.off[1],'with a technique the round grows ('+su.off[0]+' to '+su.on[0]+') but the Action Surge burst stays '+su.off[1]+' ('+su.on[1]+')');
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
