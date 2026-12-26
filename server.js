'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {newGame,Game} = require('./engine');
const PUBLIC = path.join(__dirname,'public');
const COLORS = ['green','blue','red','yellow','purple'];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const HOUR = 60*60*1000;
const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
const CLOSED = Symbol('room-closed');
class ApiError extends Error {constructor(status,message){super(message);this.status=status;}}
const bad=(message,status=400)=>{throw new ApiError(status,message)};
const nameOf = value => {
 if(typeof value!=='string')bad('Anna pelaajan nimi.');
 const name=value.trim().replace(/\s+/g,' ');
 if(!name||name.length>18||/[\x00-\x1f\x7f]/.test(name))bad('Nimen pitää olla 1–18 merkkiä.');
 return name;
};
function json(res,status,body){
 if(res.destroyed||res.writableEnded)return;
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 res.end(JSON.stringify(body));
}
async function bodyOf(req){
 if(!(req.headers['content-type']||'').includes('application/json'))bad('JSON-pyyntö vaaditaan.',415);
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>8192)bad('Pyyntö liian suuri.',413);chunks.push(chunk)}
 try{const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!b||typeof b!=='object'||Array.isArray(b))throw 0;return b}catch{bad('Virheellinen pyyntö.')}
}
function createServer({revealMs=1250, pollMs=18000, maxRooms=100, idleMs=6*HOUR}={}){
 const rooms=new Map();
 let serial=0;
 const newCode=()=>{let code;do{code=Array.from({length:6},()=>ALPHABET[crypto.randomInt(ALPHABET.length)]).join('')}while(rooms.has(code));return code};
 const newMember=(name,host=false)=>({name,host,token:crypto.randomBytes(24).toString('base64url'),i:null});
 function bump(r){r.rev++;r.touched=Date.now();for(const send of [...r.waiters])send()}
 const safeRoom=r=>{if(r.closed)throw CLOSED};
 function snapshot(r,m){
  const out={rev:r.rev,code:r.code,host:m.host,phase:r.phase,you:m.i,settings:r.settings,
    members:r.members.map(x=>({name:x.name,host:x.host})),yourName:m.name,
    error:r.error||null};
  if(!r.S)return out;
  // No future card deck, random order, tokens, or other players' unrevealed options.
  const {deck,...state}=r.S;
  out.state=state;
  if(r.turn){
   const t=r.turn, hidden=t.phase==='choose';
   out.turn={id:t.id,phase:t.phase,fresh:t.fresh||[],list:t.list.map(e=>({i:e.p.i,active:e.active,
     choice:hidden?(e.choice?'ready':null):e.choice,drawn:hidden?null:e.drawn,
     options:hidden&&e.p.i===m.i&&e.active&&!e.choice?e.options:[]}))};
  }
  if(r.pending){
   if(r.pending.p.i===m.i)out.pending={id:r.pending.id,i:m.i,q:r.pending.q};
   else out.waiting=r.pending.p.name+' tekee valintaa.';
  }
  if(r.barrier){
   const b=r.barrier,needsAck=b.required.has(m.i)&&!b.acked.has(m.i);
   out.barrier={id:b.id,kind:b.kind,data:b.data,needsAck};
   if(!needsAck)out.waiting='Odotetaan: '+[...b.required].filter(i=>!b.acked.has(i)).map(i=>state.players[i].name).join(', ');
  }
  return out;
 }
 function closeRoom(r){
  if(r.closed)return;
  r.closed=true;rooms.delete(r.code);
  for(const send of [...r.waiters])send();
  for(const x of [r.pending,r.barrier,r.turn])if(x?.resolve){x.resolve();x.resolve=null}
 }
 function hooks(r){
  const barrier=(kind,data,only=null)=>{
   safeRoom(r);
   const required=new Set(r.S.players.filter(p=>!p.bot&&(only===null||p.i===only)).map(p=>p.i));
   if(!required.size)return Promise.resolve();
   return new Promise(resolve=>{r.barrier={id:++serial,kind,data,required,acked:new Set(),resolve:()=>{r.barrier=null;resolve()}};bump(r)}).then(()=>safeRoom(r));
  };
  return {
   roundStart(){safeRoom(r)},
   card(id){return barrier('card',{id,round:r.S.round})},
   report(title,lines){return barrier('report',{title,lines})},
   focus(){safeRoom(r)},
   choose(p,q){
    safeRoom(r);
    return new Promise(resolve=>{r.pending={id:++serial,p,q,resolve:value=>{r.pending=null;resolve(value)}};bump(r)}).then(value=>{safeRoom(r);return value});
   },
   update(){safeRoom(r);bump(r)},
   collect(list){
    safeRoom(r);
    return new Promise(resolve=>{
     r.turn={id:++serial,list,phase:'choose',fresh:[],resolve};
     bump(r);
     if(list.every(e=>!e.active||e.choice)){r.turn.resolve=null;setImmediate(resolve)}
    }).then(()=>safeRoom(r));
   },
   async reveal(list){safeRoom(r);r.turn.phase='reveal';r.turn.resolve=null;bump(r);await delay(revealMs);safeRoom(r);r.turn.phase='place';bump(r)},
   drawn(p){safeRoom(r);r.turn.fresh=[p.i]},
   async stopped(p){safeRoom(r);bump(r);if(!p.bot&&p.exploded)await barrier('exploded',{i:p.i,chip:p.pot.at(-1)},p.i)},
   async brewEnd(){safeRoom(r);r.turn=null;bump(r);await delay(Math.min(250,revealMs));safeRoom(r)},
   end(){safeRoom(r);r.turn=null;r.phase='finished';bump(r)}
  };
 }
 function configOf(b){
  const count=Number(b.count);if(![2,3,4].includes(count))bad('Pelaajamäärä on 2–4.');
  const side=b.side;if(!['A','B'].includes(side))bad('Valitse padan puoli.');
  const series={};
  for(const c of COLORS){const n=Number(b.series?.[c]);if(![1,2,3,4].includes(n))bad('Valitse kaikki kirjasarjat.');series[c]=n}
  return {count,side,series};
 }
 function getRoom(code){
  const r=rooms.get(code);if(!r||r.closed)bad('Huonetta ei löydy. Se on voinut sulkeutua tai palvelin käynnistyä uudelleen.',404);return r;
 }
 function auth(r,req){
  const token=(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
  const m=r.members.find(x=>x.token===token);
  if(!m)bad('Istunto ei kelpaa. Liity huoneeseen uudelleen.',401);
  r.touched=Date.now();return m;
 }
 const hostOnly=m=>{if(!m.host)bad('Vain huoneen luoja voi tehdä tämän.',403)};
 function start(r,m,b){
  hostOnly(m);
  if(r.phase!=='lobby')bad('Peli on jo alkanut.',409);
  if(r.members.length<r.settings.count&&b.fillBots!==true)bad('Odota muita pelaajia tai täydennä vapaat paikat boteilla.',409);
  const players=r.members.map((x,i)=>{x.i=i;return {name:x.name,bot:false}});
  while(players.length<r.settings.count){let name='Botti '+(players.length+1);while(players.some(p=>p.name.toLowerCase()===name.toLowerCase()))name+='*';players.push({name,bot:true})}
  r.S=newGame({...r.settings,players});r.phase='playing';r.G=Game(r.S,hooks(r));bump(r);
  r.G.run().catch(error=>{
   if(error===CLOSED||r.closed)return;
   console.error('Game engine failure',error);r.error='Pelissä tapahtui palvelinvirhe. Luo uusi huone.';r.phase='error';r.turn=null;r.pending=null;r.barrier=null;bump(r)
  });
 }
 function handleAction(r,m,b){
  if(r.phase!=='playing')bad('Peli ei ole käynnissä.',409);
  if(b.type==='brew'){
   const t=r.turn;
   if(!t||t.phase!=='choose'||b.id!==t.id)bad('Vuoro on jo vaihtunut.',409);
   const e=t.list.find(x=>x.p.i===m.i);
   if(!e||!e.active||e.p.bot||e.choice)bad('Olet jo tehnyt valinnan tai et ole vuorossa.',409);
   if(typeof b.value!=='string'||!e.options.some(o=>o.id===b.value&&!o.disabled))bad('Valinta ei ole mahdollinen.');
   e.choice=b.value;bump(r);
   if(t.list.every(x=>!x.active||x.choice)&&t.resolve){const done=t.resolve;t.resolve=null;done()}
   return;
  }
  if(b.type==='answer'){
   const p=r.pending;
   if(!p||p.id!==b.id||p.p.i!==m.i)bad('Tämä valinta ei kuulu sinulle tai on jo käsitelty.',409);
   const q=p.q;
   let v=b.value;
   if(q.kind==='buy'){
    if(!Array.isArray(v)||v.length>2)bad('Osta enintään kaksi eriväristä ainesosaa.');
    const colors=new Set();let cost=0;
    for(const it of v){
     const x=q.items.find(x=>x.c===it?.c&&x.v===it?.v);
     if(!x||!x.left||colors.has(x.c))bad('Ostos ei ole mahdollinen.');
     colors.add(x.c);cost+=x.price;
    }
    if(cost>q.money)bad('Ostoraha ei riitä.');
    v=v.map(it=>({c:it.c,v:it.v}));
   }else if(typeof v!=='string'||!q.options?.some(o=>o.id===v&&!o.disabled))bad('Valinta ei ole mahdollinen.');
   p.resolve(v);bump(r);return;
  }
  if(b.type==='ack'){
   const a=r.barrier;if(!a||a.id!==b.id||!a.required.has(m.i))bad('Ikkuna on jo käsitelty.',409);
   if(!a.acked.has(m.i)){a.acked.add(m.i);bump(r)}
   if(a.acked.size===a.required.size){a.resolve();bump(r)}
   return;
  }
  bad('Tuntematon toiminto.');
 }
 function waitState(r,m,req,res,after){
  if(r.rev!==after){json(res,200,snapshot(r,m));return}
  let timer;
  const finish=()=>{clearTimeout(timer);r.waiters.delete(finish);if(r.closed)json(res,404,{error:'Huone suljettiin.'});else if(!r.members.includes(m))json(res,401,{error:'Istunto on päättynyt.'});else json(res,200,snapshot(r,m))};
  r.waiters.add(finish);timer=setTimeout(finish,pollMs);
  res.on('close',()=>{clearTimeout(timer);r.waiters.delete(finish)});
 }
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost'),pathname=url.pathname;
   if(req.method==='GET'&&pathname==='/healthz'){json(res,200,{ok:true});return}
   if(req.method==='GET'&&pathname==='/engine.js'){
    res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(fs.readFileSync(path.join(__dirname,'engine.js')));return
   }
   if(req.method==='GET'&&(pathname==='/'||pathname==='/index.html'||pathname==='/local.html')){
    const filename=pathname==='/local.html'?'local.html':'index.html';
    const html=fs.readFileSync(path.join(PUBLIC,filename));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(html);return
   }
   if(req.method==='POST'&&pathname==='/api/rooms'){
    const b=await bodyOf(req);if(rooms.size>=maxRooms)bad('Palvelin on täynnä. Yritä myöhemmin.',503);
    const settings=configOf(b),member=newMember(nameOf(b.name),true),code=newCode();
    const r={code,settings,members:[member],phase:'lobby',rev:1,touched:Date.now(),closed:false,waiters:new Set(),S:null,G:null,turn:null,pending:null,barrier:null};
    rooms.set(code,r);json(res,201,{session:{code,token:member.token},snapshot:snapshot(r,member)});return
   }
   const match=pathname.match(/^\/api\/rooms\/([A-Z2-9]{6})\/(join|state|start|action|leave)$/);
   if(!match)bad('Sivua ei löydy.',404);
   const r=getRoom(match[1]),op=match[2];
   if(req.method==='POST'&&op==='join'){
    const b=await bodyOf(req);if(r.closed)bad('Huone suljettiin.',404);
    if(r.phase!=='lobby')bad('Peli on jo alkanut. Aiempi pelaaja voi jatkaa omalla istunnollaan.',409);
    if(r.members.length>=r.settings.count)bad('Huone on täynnä.',409);
    const name=nameOf(b.name);if(r.members.some(x=>x.name.toLowerCase()===name.toLowerCase()))bad('Nimi on jo käytössä.',409);
    const m=newMember(name);r.members.push(m);bump(r);json(res,201,{session:{code:r.code,token:m.token},snapshot:snapshot(r,m)});return
   }
   const m=auth(r,req);
   if(req.method==='GET'&&op==='state'){const after=Number(url.searchParams.get('after')??-1);waitState(r,m,req,res,after);return}
   if(req.method!=='POST')bad('Menetelmä ei ole sallittu.',405);
   const b=await bodyOf(req);if(r.closed||!r.members.includes(m))bad('Huone suljettiin.',404);
   if(op==='start'){start(r,m,b);json(res,200,snapshot(r,m));return}
   if(op==='action'){handleAction(r,m,b);json(res,200,snapshot(r,m));return}
   if(op==='leave'){
    if(r.phase!=='lobby')bad('Pelin aikana voit poistua näkymästä ja palata samaan istuntoon.',409);
    if(m.host)closeRoom(r);else{r.members=r.members.filter(x=>x!==m);bump(r)}
    json(res,200,{ok:true});return
   }
   bad('Tuntematon toiminto.',404)
  }catch(error){if(error instanceof ApiError)json(res,error.status,{error:error.message});else{console.error(error);json(res,500,{error:'Palvelinvirhe.'})}}
 });
 const cleanup=setInterval(()=>{const now=Date.now();for(const r of rooms.values())if(now-r.touched>idleMs)closeRoom(r)},60000);cleanup.unref();
 server.on('close',()=>{clearInterval(cleanup);for(const r of rooms.values())closeRoom(r)});
 return server;
}
if(require.main===module){
 const port=Number(process.env.PORT)||3000;
 createServer().listen(port,'0.0.0.0',()=>console.log('Puoskarin pata kuuntelee portissa '+port));
}
module.exports={createServer};
