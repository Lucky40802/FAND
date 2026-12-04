// The level-up window past level 20: the class change's, subclass change's and hidden classes' features of the level are
// on the checklist, and Coming up lists what the next 10 levels bring
const {chromium}=require('../pw.js');const path=require('path');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
const p=await (await b.newContext({serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(process.argv[2],'party.html'));await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{PARTY.length=0;const c={id:'f',name:'Bram',cls:'Fighter',level:46,abil:{con:14},
  hcls:[{n:'Ashen Tester',tier:'Epic',lv0:1,track:[[1,'Skill: Ember Step','Teleport 30 ft.'],[7,'Skill: Cinder Ward','Gain 2d6 temporary hit points.'],[14,'Ultimate: Pyre','4d10 fire.']]}]};PARTY.push(c);saveParty();
  levelUp(c,'test');const T=document.getElementById('lvlHost').textContent;const I=lvlItems(c).map(x=>x.t);
  const c2={id:'g',name:'Ida',cls:'Fighter',level:26,abil:{},hcls:c.hcls};PARTY.push(c2);const I2=lvlItems(Object.assign({},c2,{level:27})).map(x=>x.t);
  const N=lvlNext(c,47,10).map(([l,f])=>l+': '+f.join('; '));return {T,I,I2,N}});
ok(r.I.some(t=>/Fighter III: Action Surge \(three uses\)/.test(t)),'level 47: the class change\'s Action Surge (three uses) is on the checklist '+JSON.stringify(r.I));
ok(!/No new class features at this level/.test(r.T),'the window no longer says there is nothing new at level 47');
ok(r.I2.some(t=>/Ashen Tester: Skill: Cinder Ward II/.test(t))&&r.I2.some(t=>/Indomitable \(four uses\)/.test(t)),'level 27: the hidden class\'s evolved feature and the class change\'s are both there '+JSON.stringify(r.I2));
ok(/Coming up/.test(r.T)&&r.N.some(x=>/^54: .*Second Wind \(two uses\)/.test(x))&&r.N.some(x=>/^54: .*Ultimate: Pyre III \(Ashen Tester\)/.test(x)),'Coming up lists the next 10 levels, hidden class included: '+r.N.join(' | '));
const r20=await p.evaluate(()=>lvlNext({cls:'Wizard',level:15},15,10).map(([l,f])=>l+': '+f.join('; ')).join(' | '));ok(/^16: Ability Score Improvement/.test(r20)&&/21: becomes Wizard II/.test(r20),'below 20 it lists the published features and the coming class change: '+r20.slice(0,160));
ok(!errs.length,'no errors '+errs.join('|'));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close()})();
