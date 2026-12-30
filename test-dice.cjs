const assert=require('node:assert/strict'),O=require('./rules.js');
const oldRand=Math.random,oldNow=Date.now;let now=1000000;Date.now=()=>now;
try{
let r=O.makeRoom('123456');O.add(r,'a','A');O.add(r,'b','B');
O.action(r,'a',{type:'start'},true);Math.random=()=>0;O.action(r,'a',{type:'initial'});O.action(r,'b',{type:'initial'});
assert.deepEqual(r.players[0].initialDice,[1,1]);assert.equal(r.players[0].initial,2);assert.equal(O.active(r).id,'a');assert.equal(r.status,'playing');assert.equal(r.charge.target,.22);
O.action(r,'a',{type:'chargeStart'});const first=r.charge.startedAt;now+=100;O.action(r,'a',{type:'chargeStart'});assert.equal(r.charge.startedAt,first);
now=first+Math.round(r.charge.target*O.CHARGE_MS);O.action(r,'a',{type:'roll'});assert.equal(r.lastRoll.double,true);assert.equal(r.lastRoll.chance,75);assert.equal(r.players[0].pos,2);assert.equal(r.phase,'question');assert.equal(r.extraRoll,true);
O.action(r,'a',{type:'answer',choice:r.question.correct});assert.equal(O.active(r).id,'a');assert.equal(r.phase,'roll');assert.equal(r.extraRoll,false);assert.equal(r.charge.startedAt,null);
Math.random=()=>.99;O.action(r,'a',{type:'roll'});assert.equal(r.lastRoll.double,false);assert.equal(r.lastRoll.sum,11);assert.equal(r.players[0].pos,13);
if(r.phase==='question')O.action(r,'a',{type:'answer',choice:(r.question.correct+1)%4});if(r.phase==='decision')O.action(r,'a',{type:'decision',accept:false});assert.equal(O.active(r).id,'b');
assert(Math.abs(O.chargeChance(.5,.5)-.75)<.00001);assert(O.chargeChance(.1,.9)<.168);console.log('PASS: two dice order, charge timing, 75% maximum, double extra turn after landing, ordinary roll changes player, 2–12 moves');
}finally{Date.now=oldNow;Math.random=oldRand}
