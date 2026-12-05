// The ability score spread, written manuals (learned by others, kept by the sect's pavilion), enemy techniques (on stat
// blocks and in the combat tracker), the talisman maker, and technique cards to print
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
// the spread on the generator's card
await p.goto('file://'+path.resolve(process.argv[2],'chargen.html'));await p.waitForTimeout(2000);
const sp=await p.evaluate(()=>{const g=genFill({cls:'Wizard',level:3});CGEN=g;renderCharGen();const f=document.querySelector('#gen-card .ab-spread');return f&&{poly:!!f.querySelector('.ab-poly'),key:f.querySelectorAll('.ab-lab.key').length,cap:f.textContent}});
ok(sp&&sp.poly&&sp.key===2&&/Wizard/.test(sp.cap)&&/Strongest/.test(sp.cap),'the generator\'s card shows the ability spread, the Wizard\'s two key abilities in gold: '+(sp&&sp.cap));
// written manuals
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const wm=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;const a={id:'a',name:'Yun',cls:'Fighter',level:25,abil:{con:16},gear:[],inv:[],cult:{on:true,realm:3,used:0,sect:'Plum Peak Sect',contrib:0,tech:[{name:'Wildfire Palm',form:'palm',aspect:'flame',aspect2:'wind',fx:['power','power','reach'],shape:'cone'}]}},m={id:'m',name:'Mei',cls:'Monk',level:25,abil:{},gear:[],inv:[],cult:{on:true,realm:3,used:0,sect:'Plum Peak Sect',contrib:300,tech:[]}};PARTY.push(a,m);saveParty();
  murimWrite('a',0);const M=cultManual('Wildfire Palm'),out={M:M&&[M[1],M[3],M[8].aspect2,M[8].by].join(),inv:(a.inv||[]).map(z=>z[0]).join(),contrib:a.cult.contrib};
  // the book goes to Mei, who studies it
  a.inv=a.inv.filter(z=>z[0]!=='Manual: Wildfire Palm');m.inv=[['Manual: Wildfire Palm',1]];saveParty();cultStudy('m','Wildfire Palm');const t=cultArtTech('Wildfire Palm');out.art=(m.cult.arts||[]).join();out.tech=t&&[t.form,t.aspect,t.aspect2,t.shape].join();
  out.dup=(()=>{const n=a.cult.written.length;murimWrite('a',0);return a.cult.written.length===n})();return out});
ok(/^First-rate,3,wind,Yun$/.test(wm.M||'')&&/Manual: Wildfire Palm/.test(wm.inv)&&wm.contrib===30,'a technique written as a manual: '+wm.M+'; the book in the pack, and the sect pays 30 contribution');
ok(wm.art==='Wildfire Palm'&&wm.tech==='palm,flame,wind,cone'&&wm.dup,'another cultivator learns it from the book, second aspect and shape included; no two manuals of one name');
// enemy techniques
const et=await p.evaluate(()=>{const R=rng32(9),T=murimEnemyTech(45,R),f=murimFeat(45,rng32(3));return {n:T.length,t:T[0],f:f&&f[1]}});
ok(et.n===2&&et.t.dice&&et.t.sum&&/Techniques: /.test(et.f),'an enemy cultivator of level 45 designs two techniques: '+et.t.n+' ('+et.t.sum+')');
await p.goto('file://'+path.resolve(process.argv[2],'combat.html'));await p.waitForTimeout(2000);
const tr=await p.evaluate(()=>{CB.list=[{id:'e1',name:'Masked Swordsman',init:0,dex:0,hp:100,max:100,ac:5,dodge:3,cond:[],tech:murimEnemyTech(30,rng32(4))}];saveCB();renderCombat();const d=document.querySelector('.cb-cu');d.open=true;const btn=d.querySelector('button');store.set('dicelog',[]);btn.click();return {btns:d.querySelectorAll('button').length,log:(store.get('dicelog')[0]||{}).e||''}});
ok(tr.btns>=1&&/Masked Swordsman/.test(tr.log),'in the combat tracker an enemy\'s techniques are buttons that roll: '+tr.log);
// the talisman maker
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
const tm=await p.evaluate(()=>{HC=HC||[];PARTY.length=0;const w={id:'w',name:'Lin',cls:'Wizard',level:9,abil:{int:18},gear:[],inv:[['Talisman Paper',5],['Cinnabar Ink',5]],talisman:true,schools:[{n:'Talisman',m:1}],spells:{}},f={id:'f',name:'Bo',cls:'Fighter',level:9,gear:[],inv:[]};PARTY.push(w,f);saveParty();SHEET_ID='w';SHEET_TAB='fand';renderSheet();
  const out={btn:!!document.querySelector('.tal-box button[onclick^="talDesignOpen"]')};talDesignOpen('w');const n=document.getElementById('td-n');n.value='Nine Dragons Fire';n.dispatchEvent(new Event('input'));document.getElementById('td-p').value='blast';document.getElementById('td-p').dispatchEvent(new Event('change'));
  document.getElementById('td-lv').value='3';document.getElementById('td-lv').dispatchEvent(new Event('change'));document.getElementById('td-save').click();const d=(w.talCustom||[])[0];out.d=d&&[d.n,d.lv,d.dmg].join(' | ');
  out.lv9=talDesignMake({n:'x',p:'strike',el:'lightning',lv:9}).dmg;out.seal=talDesignMake({n:'x',p:'seal',lv:1}).lv;
  renderSheet();document.getElementById('tal-pick-w').value='Nine Dragons Fire';talInscribe('w');talGive('w',0,'f');store.set('dicelog',[]);talTear('f',0);out.torn=(store.get('dicelog')[0]||{}).e||'';return out});
ok(tm.btn&&tm.d==='Nine Dragons Fire | 3 | 5d8 Fire','the talisman maker: a 3rd-level fire Blast, 5d8 like the school\'s own ('+tm.d+')');
ok(tm.lv9==='16d10 Lightning'&&tm.seal===3,'a 9th-level Strike is 16d10; a Seal can\'t be made below 3rd level');
ok(/Nine Dragons Fire/.test(tm.torn),'the design is inscribed, given to the Fighter and torn: its dice roll ('+tm.torn+')');
// technique cards
const tc=await p.evaluate(()=>{PARTY.length=0;const a={id:'a',name:'Yun',cls:'Fighter',level:25,abil:{con:16},gear:[],inv:[],cult:{on:true,realm:3,used:0,tech:[{name:'Wildfire Palm',form:'palm',aspect:'flame',aspect2:'wind',fx:['power','power','reach'],shape:'cone',col:'Crimson',cry:'Bloom!',uses:12}]}};PARTY.push(a);saveParty();SHEET_ID='a';SHEET_TAB='fand';renderSheet();
  const b=[...document.querySelectorAll('.cu-box button')].find(x=>/Technique cards/.test(x.textContent));b.click();const card=document.querySelector('.tc-card');const out={card:!!card,txt:card&&card.textContent,bars:card&&card.querySelectorAll('.tc-bars i').length};
  const pr=window.print;window.print=()=>{out.printing=document.body.classList.contains('pcards')};murimPrintCards();window.print=pr;window.dispatchEvent(new Event('afterprint'));out.after=document.body.classList.contains('pcards');return out});
ok(tc.card&&/Wildfire Palm/.test(tc.txt)&&/Wildfire/.test(tc.txt)&&/Practised/.test(tc.txt)&&/Bloom!/.test(tc.txt)&&tc.bars===6,'technique cards: name, combo, mastery, cry and the six-bar spread');
ok(tc.printing===true&&tc.after===false,'printing shows only the cards, and the page comes back after');
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
