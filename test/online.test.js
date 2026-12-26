'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('../server');
const {SUPPLY}=require('../engine');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const series={green:1,blue:1,red:1,yellow:1,purple:1};
async function setup(t,opts={}){
 const server=createServer({revealMs:5,pollMs:80,...opts});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.closeAllConnections();server.close()});
 const base='http://127.0.0.1:'+server.address().port;
 async function raw(path,session=null,body){
  const headers={};if(session)headers.Authorization='Bearer '+session.token;
  if(body!==undefined)headers['Content-Type']='application/json';
  const res=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)});
  return {status:res.status,data:await res.json()};
 }
 const checked=async(path,session,body,status=200)=>{const r=await raw(path,session,body);assert.equal(r.status,status,JSON.stringify(r.data));return r.data};
 const create=(name,count=2)=>checked('/api/rooms',null,{name,count,side:'B',series},201);
 const join=(code,name)=>checked('/api/rooms/'+code+'/join',null,{name},201);
 const state=(s,after=-1)=>checked('/api/rooms/'+s.code+'/state?after='+after,s);
 const start=(s,fillBots=false)=>checked('/api/rooms/'+s.code+'/start',s,{fillBots});
 const action=(s,type,id,value)=>checked('/api/rooms/'+s.code+'/action',s,{type,id,value});
 return {server,base,raw,checked,create,join,state,start,action};
}
function opt(q){
 if(q.kind==='buy')return [];
 if(q.kind==='rubies')return 'none';
 if(q.kind==='drop')return 'pot';
 if(q.kind==='peek')return 'none';
 if(q.kind==='restart'||q.kind==='stir'||q.kind==='yellow')return 'n';
 return q.options.find(o=>!o.disabled).id;
}
test('Huoneet, tunnukset, pitkä kysely ja hostin oikeudet',async t=>{
 const x=await setup(t);
 assert.equal((await fetch(x.base+'/')).status,200);
 assert.equal((await fetch(x.base+'/local.html')).status,200);
 assert.match(await (await fetch(x.base+'/engine.js')).text(),/function Game/);
 assert.equal((await x.raw('/healthz')).data.ok,true);
 const a=await x.create('Ihminen 1',4);
 const other=await x.create('Eri huone',2);assert.notEqual(a.session.code,other.session.code);
 const waiting=x.state(a.session,a.snapshot.rev);
 const b=await x.join(a.session.code,'Ihminen 2');
 assert.equal((await waiting).members.length,2);
 assert.equal((await x.raw('/api/rooms/'+a.session.code+'/state',other.session)).status,401);
 assert.equal((await x.raw('/api/rooms/'+a.session.code+'/start',b.session,{fillBots:true})).status,403);
 assert.equal((await x.raw('/api/rooms/'+a.session.code+'/start',a.session,{fillBots:false})).status,409);
 assert.equal((await x.raw('/api/rooms/'+a.session.code+'/join',null,{name:'Ihminen 2'})).status,409);
 await x.start(a.session,true);const s=await x.state(a.session);assert.equal(s.state.players.length,4);assert.equal(s.state.players.filter(p=>p.bot).length,2);assert.ok(!('deck' in s.state));
 assert.equal((await x.raw('/api/rooms/'+a.session.code+'/join',null,{name:'Myöhässä'})).status,409);
 assert.deepEqual((await x.state(a.session)).state.players.map(p=>p.name),s.state.players.map(p=>p.name));
});
test('Kaksi eri asiakasta pelaa yhdeksän kierrosta, valinnat salassa ja pisteet samat',async t=>{
 const x=await setup(t,{revealMs:100});
 const a=await x.create('Arto'),b=await x.join(a.session.code,'Kaveri');
 const sessions=[a.session,b.session];await x.start(a.session);
 let checkedSecret=false,seenReveal=false,checkedPrivate=false,finished=false,maxRev=0;
 for(let iterations=0;iterations<2500;iterations++){
  const states=await Promise.all(sessions.map(s=>x.state(s)));
  for(const s of states){assert.ok(!('deck' in s.state));assert.ok(s.rev>=0);maxRev=Math.max(maxRev,s.rev)}
  if(states.every(s=>s.phase==='finished')){
   const p=states[0].state.players;
   assert.deepEqual(states[0].state,states[1].state);
   for(const v of p){assert.equal(v.stats.rounds.length,9);assert.equal(Object.values(v.stats.points).reduce((a,b)=>a+b,0),v.score)}
   for(const [c,vals] of Object.entries(SUPPLY))for(const [v,total] of Object.entries(vals)){
    const count=p.flatMap(p=>[...p.bag,...p.pot,...p.aside]).filter(z=>z.c===c&&z.v===+v).length;
    assert.equal(count+states[0].state.supply[c][v],total)
   }
   finished=true;break;
  }
  assert.ok(states.every(s=>s.phase!=='error'),JSON.stringify(states.map(s=>s.error)));
  if(states[0].turn?.phase==='reveal')seenReveal=true;
  const readyTurn=states[0].turn;
  if(!checkedSecret&&readyTurn?.phase==='choose'&&readyTurn.list.every(e=>e.active&&!e.choice)){
   const turn=readyTurn.id;
   await x.action(sessions[0],'brew',turn,'stop');
   const peer=await x.state(sessions[1]);
   assert.equal(peer.turn.phase,'choose');assert.equal(peer.turn.list[0].choice,'ready');assert.equal(peer.turn.list[0].drawn,null);assert.equal(peer.turn.list[0].options.length,0);
   assert.ok(!peer.state.log.some(l=>l==='Arto jäi tähän.'));
   const invalid=await x.raw('/api/rooms/'+a.session.code+'/action',a.session,{type:'brew',id:turn,value:'draw'});assert.equal(invalid.status,409);
   await x.action(sessions[1],'brew',turn,'draw');
   const revealed=await x.state(sessions[1]);assert.ok(revealed.turn.phase==='reveal'||revealed.turn.phase==='place');assert.equal(revealed.turn.list[0].choice,'stop');
   checkedSecret=true;seenReveal=true;continue;
  }
  let acted=false;
  for(let i=0;i<2;i++){
   const s=states[i],session=sessions[i];
   if(s.barrier?.needsAck){await x.action(session,'ack',s.barrier.id,null);acted=true;continue}
   if(s.pending){
    if(!checkedPrivate){const other=states[1-i];assert.equal(other.pending,undefined);const wrong=await x.raw('/api/rooms/'+session.code+'/action',sessions[1-i],{type:'answer',id:s.pending.id,value:opt(s.pending.q)});assert.equal(wrong.status,409);checkedPrivate=true}
    await x.action(session,'answer',s.pending.id,opt(s.pending.q));acted=true;continue;
   }
   if(s.turn?.phase==='choose'){
    const e=s.turn.list.find(e=>e.i===i);
    if(e?.active&&!e.choice&&e.options.length){
     const count=s.state.players[i].pot.length;
     const value=count<5&&e.options.some(o=>o.id==='draw')?'draw':'stop';
     await x.action(session,'brew',s.turn.id,value);acted=true;
    }
   }
  }
  if(!acted)await sleep(8);
 }
 assert.ok(checkedSecret,'hidden brew decisions not tested');assert.ok(seenReveal);assert.ok(checkedPrivate,'private prompt not tested');assert.ok(finished,'full online game did not finish');assert.ok(maxRev>20);
});
test('Neljä erillistä ihmispelaajaa, yhteiset kuittaukset ja koko peli',async t=>{
 const x=await setup(t,{revealMs:5});
 const a=await x.create('P1',4);
 const sessions=[a.session];for(let i=2;i<=4;i++)sessions.push((await x.join(a.session.code,'P'+i)).session);
 await x.start(a.session);
 let finished=false,verifiedAll=false;
 for(let k=0;k<2000;k++){
  const states=await Promise.all(sessions.map(s=>x.state(s)));
  if(states.every(s=>s.phase==='finished')){assert.deepEqual(states[0].state,states[3].state);assert.equal(states[0].state.players.length,4);finished=true;break}
  assert.ok(states.every(s=>s.phase!=='error'));
  if(!verifiedAll&&states.every(s=>s.barrier?.needsAck&&s.barrier.kind==='card')){
   for(let i=0;i<3;i++)await x.action(sessions[i],'ack',states[i].barrier.id,null);
   const fourth=await x.state(sessions[3]);assert.equal(fourth.barrier.needsAck,true);assert.equal(fourth.state.round,1);
   await x.action(sessions[3],'ack',fourth.barrier.id,null);verifiedAll=true;continue;
  }
  let acted=false;
  for(let i=0;i<4;i++){
   const s=states[i];
   if(s.barrier?.needsAck){await x.action(sessions[i],'ack',s.barrier.id,null);acted=true}
   else if(s.pending){await x.action(sessions[i],'answer',s.pending.id,opt(s.pending.q));acted=true}
   else if(s.turn?.phase==='choose'){
    const e=s.turn.list.find(e=>e.i===i);
    if(e?.active&&!e.choice&&e.options.length){
     const choice=s.state.players[i].pot.length<2&&e.options.some(o=>o.id==='draw')?'draw':'stop';
     await x.action(sessions[i],'brew',s.turn.id,choice);acted=true;
    }
   }
  }
  if(!acted)await sleep(5);
 }
 assert.ok(verifiedAll);assert.ok(finished);
});
