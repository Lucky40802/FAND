// The technique builder, Forge-style (2026-12-04): the chosen parts stand out, effects stop at the realm's limits with a
// reason, templates and manuals to start from, a second aspect with combos (from Core Formation), shapes for Sweep and
// Palm, a bound catalyst (a herb or a mana core, used up), the weapon it rides on, its colour, look and cry, mastery that
// grows with use, and the stat spread
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
for(const phone of [false,true]){
const p=await (await b.newContext(Object.assign({serviceWorkers:'block'},phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:900}}))).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+path.resolve(process.argv[2],'sheet.html'));await p.waitForSelector('#sh-who');await p.waitForTimeout(800);
if(phone){const w=await p.evaluate(()=>{PARTY.length=0;PARTY.push({id:'a',name:'Yun',cls:'Fighter',level:25,abil:{con:16},gear:[],inv:[],cult:{on:true,realm:3,used:0,tech:[]}});saveParty();SHEET_ID='a';SHEET_TAB='fand';renderSheet();cultBuild('a');document.querySelector('.cub-more').open=true;return {sw:document.documentElement.scrollWidth,W:innerWidth,m:document.getElementById('cub').scrollWidth<=document.getElementById('cub').clientWidth+1}});
  ok(w.sw<=w.W&&w.m,'on a phone the builder fits the screen ('+w.sw+' of '+w.W+')');ok(!errs.length,'no errors on a phone '+errs.join('|'));await p.context().close();continue}
const r=await p.evaluate(()=>{PARTY.length=0;const c={id:'a',name:'Yun',cls:'Fighter',level:25,abil:{con:16,str:18},gear:[],inv:[['Phoenix Tail Fern (100-year)',1],['Snow Silkworm Cocoon (10-year)',1],['Clear mana core',1]],cult:{on:true,realm:3,used:0,tech:[]}};PARTY.push(c);saveParty();SHEET_ID='a';SHEET_TAB='fand';renderSheet();cultBuild('a');
  const out={},on=document.querySelector('#cub [data-cf=strike]'),off=document.querySelector('#cub [data-cf=lunge]');out.hl=getComputedStyle(on).backgroundColor!==getComputedStyle(off).backgroundColor;out.noErr=!document.querySelector('.cub-err');
  // limits: a 4-effect realm stops at 4, and Counter needs a Guard
  for(let i=0;i<6;i++){const x=document.querySelector('#cub [data-cp=power]');if(!x.disabled)x.click()}out.fx=CUB.t.fx.length;out.why=document.querySelector('#cub [data-cp=power]').title;out.counter=document.querySelector('#cub [data-cp=counter]').title;
  // a template, its combo and shape, a catalyst
  cubStart(c,'t:Wildfire Palm');out.tpl=[CUB.t.form,CUB.t.aspect,CUB.t.aspect2,CUB.t.shape].join();out.combo=(cultCombo(CUB.t)||[])[2];out.comboBox=!!document.querySelector('.cub-combo');
  const k0=cultCostFor(c,CUB.t);CUB.t.cat={k:'herb',n:'Phoenix Tail Fern (100-year)',use:'Breakthrough Pills; flame arts.'};out.herb=[k0,cultCostFor(c,CUB.t)];
  const d0=cultDice(c,CUB.t);CUB.t.cat={k:'herb',n:'Snow Silkworm Cocoon (10-year)',use:'Calming Pills; frost arts.'};out.offHerb=[cultTDC(c,CUB.t)-cultDC(c),cultCostFor(c,CUB.t)];
  CUB.t.cat={k:'core',n:'Clear mana core'};out.core=[d0,cultDice(c,CUB.t)];CUB.t.col='Jade';CUB.t.cry='Bloom!';cubRender();
  out.spread=cultSpread(c,CUB.t).bars.map(x=>x[0]).join(',');out.spreadUI=document.querySelectorAll('.cub-bar').length;
  document.getElementById('cub-save').click();out.saved=c.cult.tech.map(t=>t.name).join();out.coreGone=!(c.inv||[]).some(z=>z[0]==='Clear mana core');out.herbKept=(c.inv||[]).some(z=>/Phoenix/.test(z[0]));
  out.tags=document.querySelector('.cu-t').textContent;out.qi=document.querySelector('.cu-t').getAttribute('style')||'';
  // a second aspect needs Core Formation; a shape needs Sweep or Palm
  const lo={id:'b',name:'Mei',cls:'Monk',level:5,abil:{},inv:[],cult:{on:true,realm:1,used:0,tech:[]}};PARTY.push(lo);out.lo=cultCheck(lo,{name:'x',form:'strike',aspect:'flame',aspect2:'wind',fx:['power']}).join();out.shape=cultCheck(c,{name:'x',form:'strike',aspect:'flame',shape:'cone',fx:['power']}).join();
  // mastery: practised at 10 uses (+1 DC), mastered at 30 (+1 power die)
  const t=c.cult.tech[0];delete t.cat;const dc0=cultTDC(c,t),dz=cultDice(c,t);t.uses=9;cultUse('a',0);const m1=[cultMastery(t),cultTDC(c,t)-dc0];t.uses=30;const m2=cultDice(c,t);out.mastery=[m1.join('/'),dz+'→'+m2];
  out.name=cubName({form:'palm',aspect:'frost',col:'Azure'});return out});
ok(r.hl&&r.noErr,'the chosen form and aspect stand out, and no error shows before anything is typed');
ok(r.fx===4&&/holds 4 effects/.test(r.why)&&/needs the Guard form/.test(r.counter),'effects stop at the realm\'s 4 ("'+r.why+'"); Counter says it needs a Guard');
ok(r.tpl==='palm,flame,wind,cone'&&r.combo==='Wildfire'&&r.comboBox,'a template (Wildfire Palm): Palm, Flame and Wind, a Cone, and the Wildfire combo');
ok(r.herb[1]===r.herb[0]-1&&r.offHerb[0]===1&&r.core[1]!==r.core[0],'a herb of its element makes it 1 mana cheaper ('+r.herb.join('→')+'); another herb +1 DC; a mana core adds a die ('+r.core.join('→')+')');
ok(r.spread==='Damage,Control,Mobility,Defence,Reach,Efficiency'&&r.spreadUI===6,'the stat spread: six bars');
ok(r.saved==='Wildfire Palm'&&r.coreGone&&r.herbKept,'saving binds the mana core: it leaves the pack (the herb it replaced stays)');
ok(/Wildfire/.test(r.tags)&&/Bloom!/.test(r.tags)&&/--qi/.test(r.qi),'on the sheet: the combo, the cry, and the colour of its qi');
ok(/Core Formation/.test(r.lo)&&/Sweep or Palm/.test(r.shape),'a second aspect waits for Core Formation; a shape needs Sweep or Palm');
ok(r.mastery[0]==='1/1'&&/^(\d+)d\d+→(\d+)d/.test(r.mastery[1])&&+r.mastery[1].split('→')[1].split('d')[0]>+r.mastery[1].split('d')[0],'mastery: the 10th use makes it Practised (+1 DC); at 30 Mastered adds a die ('+r.mastery[1]+')');
ok(/^Azure .+ Palm$/.test(r.name),'a suggested name from its parts: '+r.name);
ok(!errs.length,'no errors '+errs.join('|'));await p.context().close()}
console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
