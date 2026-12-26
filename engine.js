
/* ===== Säännöt ja botit (ei näkymää) ===== */
const COLORS=['white','orange','green','blue','red','yellow','purple','black'];
const FI={white:'valkoinen',orange:'oranssi',green:'vihreä',blue:'sininen',red:'punainen',yellow:'keltainen',purple:'violetti',black:'musta'};
const SUPPLY={white:{1:20,2:8,3:4},orange:{1:20},green:{1:15,2:10,4:13},blue:{1:14,2:10,4:10},red:{1:12,2:8,4:10},yellow:{1:13,2:6,4:10},purple:{1:15},black:{1:18}};
const PRICE={green:[[4,8,14],[6,11,18],[6,11,21],[4,8,14]],blue:[[5,10,19],[5,10,19],[4,8,14],[5,10,19]],red:[[6,10,16],[4,8,14],[5,9,15],[7,11,17]],yellow:[[8,12,18],[9,13,19],[8,12,18],[8,12,18]],purple:[[9],[12],[10],[11]],orange:[[3]],black:[[10]]};
const BOOK={
 green:['Rubiini jokaisesta vihreästä, joka on viimeinen tai toiseksi viimeinen merkki.','Viimeinen/toiseksi viimeinen vihreä antaa merkin pussiin: 1 → oranssi, 2 → sininen tai punainen, 4 → keltainen tai violetti (1-merkki).','Jos valkoisten summa on tasan 7, viimeinen merkki liikkuu vihreiden arvojen summan verran eteenpäin.','Jokaisesta viimeisestä/toiseksi viimeisestä vihreästä voit maksaa rubiinin ja siirtää pisaraa 1.'],
 blue:['Nosta 1/2/4 merkkiä, voit laittaa yhden niistä pataan.','Jos pata räjähtää seuraavan 1/2/4 merkin aikana, saat sekä pisteet että ostorahan (ei noppaa).','Rubiiniruutuun asetettu sininen antaa heti 1 rubiinin.','Rubiiniruutuun asetettu sininen antaa heti 1/2/4 voittopistettä.'],
 red:['Padassa 1–2 oranssia: +1 ruutu. Vähintään 3 oranssia: +2 ruutua.','Punainen odottaa padan vieressä. Lopetettuasi voit laittaa sen pataan tai säästää.','Jos edellinen merkki on valkoinen, punainen liikkuu lisäksi sen arvon verran.','Kun padassa on punainen, myöhemmät valkoiset 1-merkit liikkuvat 2 ruutua.'],
 yellow:['Heti valkoisen jälkeen: voit palauttaa sen valkoisen pussiin.','Seuraava merkki liikkuu kaksi kertaa arvonsa verran.','1. keltainen nostaa räjähdysrajan 8:aan, 3. keltainen 9:ään.','1./2./3. keltainen liikkuu 1/2/3 lisäruutua.'],
 purple:['1 violetti: 1 p. 2: 1 p + rubiini. 3+: 2 p + pisara 1.','Vaihda 1/2/3 violettia palkintoon (merkkejä, pisteitä, rubiineja, pisaraa).','Jokainen violetti antaa ruutunsa mukaan: 10+ = 1 p, 20+ = 2 p, 30+ = 3 p.','Vaihda padan merkki arvokkaampaan: 1 violetti 1→2, 2 violettia 2→4, 3+ violettia 1→4.']
};
const CARDS=[null,
 ['P','Heitä noppaa','Jokainen heittää bonusnoppaa kerran.'],
 ['B','Toinen mahdollisuus','Viiden ensimmäisen merkin jälkeen voit aloittaa kierroksen alusta (kerran).'],
 ['B','Kurpitsajuhlat','Jokainen oranssi liikkuu 1 lisäruudun.'],
 ['P','Valitse vain yksi','Musta merkki, mikä tahansa 2-merkki tai 3 rubiinia.'],
 ['P','Valitse viisaasti','Siirrä pisaraa 2 ruutua tai ota violetti merkki.'],
 ['P','Tilaisuuden hetki','Nosta 4 merkkiä, voit vaihtaa yhden seuraavaksi suurempaan. Jos mikään ei käy, saat vihreän 1.'],
 ['P','Vähemmän on enemmän','Kaikki nostavat 5 merkkiä. Pienin summa saa sinisen 2, muut rubiinin.'],
 ['B','Erityisen kirkas','Rubiinipisteytysruudusta saat yhden lisärubiinin.'],
 ['B','Voimakas ainesosa','Ilman räjähdystä lopettaneet nostavat 5 merkkiä ja voivat laittaa yhden pataan.'],
 ['B','Onnenpekka','Rubiinipisteytysruudusta +2 voittopistettä, räjähtäneellekin.'],
 ['B','Pata on täynnä','Bonusnoppaa heittävä heittää kahdesti.'],
 ['B','Ylellistä elämää','Valkoisten raja on 9.'],
 ['P','Pata täyttyy','Jokaisen pisara siirtyy 1 ruudun.'],
 ['P','Aloittelijan bonus','Vähiten pisteitä kerännyt saa vihreän 1.'],
 ['P','Rotat ovat ystäviäsi','Ota 4-merkki tai 1 piste jokaisesta tämän kierroksen rotanhännästä.'],
 ['P','Juuri ajoissa','4 voittopistettä tai poista pussista yksi valkoinen 1 pysyvästi.'],
 ['P','Hyväntekeväisyys','Vähiten rubiineja omistava saa rubiinin.'],
 ['B','Hyvin sekoitettu','Voit palauttaa ensimmäisen nostamasi valkoisen pussiin.']
];
/* Padan ruudut: [ostoraha, pisteet, rubiini] spiraalin järjestyksessä */
const SPACES=("0 0|1 0|2 0|3 0|4 0|5 0r|6 1|7 1|8 1|9 1r|10 2|11 2|12 2|13 2r|14 3|15 3|15 3r|16 3|16 4|17 4|17 4r|18 4|18 5|19 5|19 5r|20 5|20 6|21 6|21 6r|22 7|22 7r|23 7|23 8|24 8|24 8r|25 9|25 9r|26 9|26 10|27 10|27 10r|28 11|28 11r|29 11|29 12|30 12|30 12r|31 12|31 13|32 13|32 13r|33 14|33 14r|35 15").split('|').map(s=>{const[m,v]=s.split(' ');return[+m,parseInt(v),v.endsWith('r')]});
const LAST=SPACES.length-1, MAXCHIP=LAST-1;
const TAILS=[1,4,7,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48];
const TUBES=[null,['ruby'],['vp',1],['chip','blue',1],['vp',2],['chip','black',1],['vp',2],['chip','red',2],['vp',3],['chip','purple',1],['vp',3],['chip','yellow',4],['vp',4]];
const DIE=['vp1','vp1','vp2','ruby','orange','drop'];

const chip=(c,v)=>({c,v});
const cname=ch=>FI[ch.c]+' '+ch.v;
const rnd=n=>Math.floor(Math.random()*n);
const takeRandom=bag=>bag.splice(rnd(bag.length),1)[0];
const DIE_LABELS={vp1:'1 voittopiste',vp2:'2 voittopistettä',ruby:'Rubiini',orange:'Oranssi 1',drop:'Pisara eteenpäin'};
const SCORE_LABELS={pot:'Padan pisteet',die:'Nopan pisteet',ingredient:'Ainesosien pistebonukset',fortune:'Tapahtumien pistebonukset',tube:'Koeputkiradan pisteet',money:'Viimeisen kierroksen ostoraha',rubies:'Lopun rubiinimuunnos',previous:'Aiemman tallennuksen pisteet'};
function newStats(previousScore=0,fromRound=1){
 return {draws:{},explosions:0,dice:{vp1:0,vp2:0,ruby:0,orange:0,drop:0},flaskUses:0,flaskRefills:0,bought:0,spent:0,rounds:[],points:{previous:previousScore},fromRound};
}
const tally=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
function recordDraw(p){const ch=takeRandom(p.bag);tally(p.stats.draws,ch.c+':'+ch.v);return ch}
function award(p,n,source){p.score+=n;tally(p.stats.points,source,n)}

function tailsBetween(a,b){let n=0;for(let x=a;x<b;x++)if(TAILS.includes(x%50))n++;return n}

function newGame(cfg){
 const S={series:{...cfg.series},side:cfg.side,round:1,start:rnd(cfg.players.length),supply:JSON.parse(JSON.stringify(SUPPLY)),deck:[],card:0,over:false,log:[],
  players:cfg.players.map((p,i)=>({i,name:p.name,bot:p.bot,risk:[.2,.26,.32,.23][i],score:0,rubies:1,flask:true,droplet:0,tube:0,rats:0,bag:[],pot:[],aside:[],exploded:false,shield:false,lastPos:0,stats:newStats()}))};
 S.deck=Array.from({length:18},(_, i)=>i+1).sort(()=>Math.random()-.5);
 for(const p of S.players)for(const [c,v,n] of [['white',1,4],['white',2,2],['white',3,1],['orange',1,1],['green',1,1]])for(let k=0;k<n;k++)give(S,p,c,v);
 return S;
}
function inUse(S,c){return !(c==='yellow'&&S.round<2)&&!(c==='purple'&&S.round<3)}
function left(S,c,v){return (S.supply[c]&&S.supply[c][v])||0}
function give(S,p,c,v){if(!left(S,c,v))return false;S.supply[c][v]--;p.bag.push(chip(c,v));return true}
function toSupply(S,ch){S.supply[ch.c][ch.v]++}
function price(S,c,v){const t=PRICE[c][(S.series[c]||1)-1];return t[v===1?0:v===2?1:2]}
const order=S=>S.players.map((_,k)=>S.players[(S.start+k)%S.players.length]);
// Kiinteä istumajärjestys: edellinen ja seuraava paikka; aloitusvuoro ei muuta naapureita.
const neighborIndices=(S,p)=>{
 const n=S.players.length;
 return n===2?[1-p.i]:[(p.i+n-1)%n,(p.i+1)%n];
};

function Game(S,H){
 const G={S};
 for(const p of S.players)if(!p.stats)p.stats=newStats(p.score,S.round);
 const log=t=>{S.log.unshift(t);S.log.length=Math.min(S.log.length,80)};
 const ask=(p,q)=>p.bot?Promise.resolve(botChoose(S,p,q)):H.choose(p,q);
 const yesno=async(p,title,yes,no,kind,extra)=>(await ask(p,{kind,title,options:[{id:'y',label:yes},{id:'n',label:no}],...extra}))==='y';
 const pick=(p,title,options,kind,extra)=>options.length===1&&!(extra&&extra.force)?Promise.resolve(options[0].id):ask(p,{kind,title,options,...extra});
 function gain(p,c,v){if(give(S,p,c,v)){log(`${p.name} saa: ${cname(chip(c,v))}.`);return true}log(`${FI[c]} ${v} on loppunut varastosta.`);return false}

 async function moveDrop(p,n){
  for(let k=0;k<n;k++){
   let which='pot';
   if(S.side==='B'&&p.tube<TUBES.length-1){
    which=await ask(p,{kind:'drop',title:'Kumpaa pisaraa siirrät?',options:[{id:'pot',label:`Padan pisara (nyt ${p.droplet})`},{id:'tube',label:`Koeputki (seuraava: ${tubeText(p.tube+1)})`}]});
   }
   if(which==='tube'){
    p.tube++;const b=TUBES[p.tube];
    if(b[0]==='ruby')p.rubies++;else if(b[0]==='vp')award(p,b[1],'tube');else gain(p,b[1],b[2]);
    log(`${p.name}: koeputki → ${tubeText(p.tube)}.`);
   }else p.droplet=Math.min(MAXCHIP-1,p.droplet+1);
  }
 }
 async function rollDie(p){
  const f=DIE[rnd(6)];
  const txt=DIE_LABELS[f];tally(p.stats.dice,f);
  log(`🎲 ${p.name}: ${txt}.`);
  if(f==='vp1')award(p,1,'die');else if(f==='vp2')award(p,2,'die');else if(f==='ruby')p.rubies++;else if(f==='orange')gain(p,'orange',1);else await moveDrop(p,1);
  return `${p.name} heitti noppaa: ${txt}`;
 }

 /* ----- keittäminen ----- */
 const startPos=p=>p.droplet+p.rats;
 const lastPos=p=>p.pot.length?p.pot[p.pot.length-1].pos:startPos(p);
 const whites=p=>p.pot.reduce((a,x)=>a+(x.c==='white'?x.v:0),0);
 function limit(p){let l=S.card===12?9:7;if(S.series.yellow===3){const y=p.pot.filter(x=>x.c==='yellow').length;l+=y>=3?2:y>=1?1:0}return l}
 G.whites=whites;G.limit=limit;G.startPos=startPos;G.scorePos=p=>Math.min(LAST,lastPos(p)+1);

 async function place(p,ch){
  const s=S.series, prev=p.pot[p.pot.length-1];
  if(ch.c==='red'&&s.red===2&&!p.ending){p.aside.push(ch);log(`${p.name} laittaa punaisen sivuun.`);return}
  let move=ch.v;
  if(prev&&prev.c==='yellow'&&s.yellow===2)move=ch.v*2;
  if(ch.c==='red'){
   if(s.red===1){const o=p.pot.filter(x=>x.c==='orange').length;move+=o>=3?2:o>=1?1:0}
   if(s.red===3&&prev&&prev.c==='white')move+=prev.v;
  }
  if(ch.c==='white'&&ch.v===1&&s.red===4&&p.pot.some(x=>x.c==='red'))move+=1;
  if(ch.c==='orange'&&S.card===3)move+=1;
  if(ch.c==='yellow'&&s.yellow===4){const n=p.pot.filter(x=>x.c==='yellow').length+1;if(n<=3)move+=n}
  const pos=Math.min(MAXCHIP,lastPos(p)+move);
  const entry={c:ch.c,v:ch.v,pos};p.pot.push(entry);
  const covered=p.protect>0;if(covered)p.protect--;
  if(ch.c==='white'&&whites(p)>limit(p)){if(!p.exploded)p.stats.explosions++;p.exploded=true;if(covered)p.shield=true;log(`💥 ${p.name} räjäytti padan!`)}
  H.update(p);
  if(ch.c==='blue'){
   if(s.blue===2)p.protect=Math.max(p.protect,ch.v);
   if(SPACES[pos][2]&&s.blue===3){p.rubies++;log(`${p.name} saa rubiinin sinisestä.`)}
   if(SPACES[pos][2]&&s.blue===4){award(p,ch.v,'ingredient');log(`${p.name} saa ${ch.v} p sinisestä.`)}
   if(s.blue===1&&!p.exploded&&p.bag.length&&pos<MAXCHIP)await peek(p,ch.v,'Sininen merkki: valitse yksi pataan');
  }
  if(ch.c==='yellow'&&s.yellow===1&&prev&&prev.c==='white'){
   const at=p.pot.indexOf(prev);
   if(at>=0&&await yesno(p,`Keltainen: palautatko merkin ${cname(prev)} pussiin?`,'Palauta','Jätä pataan','yellow')){p.pot.splice(at,1);p.bag.push(chip(prev.c,prev.v));H.update(p)}
  }
 }
 /* nosta n merkkiä, valitse enintään yksi pataan */
 async function peek(p,n,title,safe){
  const got=[];for(let k=0;k<n&&p.bag.length;k++)got.push(recordDraw(p));
  if(!got.length)return;
  const opts=got.map((c,k)=>({id:String(k),label:cname(c),chip:c,disabled:safe&&c.c==='white'&&whites(p)+c.v>limit(p)}));
  opts.push({id:'none',label:'En laita mitään'});
  const a=await ask(p,{kind:'peek',title,options:opts});
  const chosen=a==='none'?null:got.splice(+a,1)[0];
  p.bag.push(...got);
  if(chosen)await place(p,chosen);
 }
 function resetPot(p){p.pot=[];p.exploded=false;p.shield=false;p.protect=0;p.ending=false}

 /* Kaikki keittävät yhtä aikaa: ensin jokainen päättää, sitten nostot paljastetaan yhdessä. */
 async function brewAll(){
  const L=order(S).map(p=>{resetPot(p);return{p,had:[...p.aside],active:true,restartUsed:false,stirUsed:false,flaskUsed:false,justWhite:false,options:[],choice:null,drawn:null}})
   .sort((a,b)=>a.p.i-b.p.i);
  const inOrder=()=>order(S).map(p=>L.find(e=>e.p===p));
  function optionsFor(e){
   const p=e.p,last=p.pot[p.pot.length-1];
   const canDraw=p.bag.length>0&&lastPos(p)<MAXCHIP;
   const canFlask=e.justWhite&&p.flask&&!e.flaskUsed&&last&&last.c==='white';
   const o=[];
   if(canDraw)o.push({id:'draw',label:'Hämmennä',primary:true});
   if(canFlask)o.push({id:'flask',label:`Käytä pullo (palauta ${cname(last)})`});
   if(o.length)o.push({id:'stop',label:'Jää tähän'});
   return o;
  }
  function useFlask(e){
   const p=e.p,last=p.pot.pop();p.bag.push(chip(last.c,last.v));p.flask=false;p.stats.flaskUses++;e.flaskUsed=true;e.justWhite=false;
   log(`${p.name} käyttää pullon ja palauttaa merkin pussiin.`);H.update(p);
  }
  async function finish(e){
   const p=e.p;e.active=false;p.ending=true;
   for(const r of [...p.aside]){
    const a=await ask(p,{kind:'red',title:`${p.name}: sivussa ${cname(r)}`,options:[{id:'use',label:'Laita pataan nyt'},{id:'keep',label:'Säästä myöhemmäksi'},{id:'bag',label:'Palauta pussiin'}]});
    if(a==='keep')continue;
    p.aside.splice(p.aside.indexOf(r),1);
    if(a==='use')await place(p,r);else p.bag.push(r);
   }
   await H.stopped(p);
  }
  async function resolve(e){
   const p=e.p,ch=e.drawn;e.drawn=null;
   e.justWhite=ch.c==='white';
   await H.drawn(p,ch);
   await place(p,ch);
   if(!p.exploded&&ch.c==='white'&&S.card===18&&!e.stirUsed){
    e.stirUsed=true;
    if(await yesno(p,`${p.name} – Hyvin sekoitettu: palautatko merkin ${cname(ch)} pussiin?`,'Palauta','Jätä pataan','stir',{v:ch.v})){p.pot.pop();p.bag.push(ch);e.justWhite=false;H.update(p)}
   }
   if(!p.exploded&&S.card===2&&!e.restartUsed&&p.pot.length>=5){
    e.restartUsed=true;
    if(await yesno(p,`${p.name} – Toinen mahdollisuus: aloitatko kierroksen alusta?`,'Aloita alusta','Jatka','restart',{whites:whites(p)})){
     p.bag.push(...p.pot.map(x=>chip(x.c,x.v)),...p.aside.filter(x=>!e.had.includes(x)));p.aside=[...e.had];resetPot(p);e.justWhite=false;H.update(p)}
   }
   if(p.exploded)await finish(e);
  }
  while(L.some(e=>e.active)){
   for(const e of inOrder()){if(!e.active)continue;e.options=optionsFor(e);e.choice=null;if(!e.options.length)await finish(e)}
   const act=L.filter(e=>e.active);if(!act.length)break;
   for(const e of act)if(e.p.bot){
    e.choice=botChoose(S,e.p,{kind:'brew',options:e.options});
   }
   await H.collect(L);
   for(const e of act){
    if(e.choice==='draw'&&e.p.bag.length)e.drawn=recordDraw(e.p);
    else if(e.choice!=='flask')e.choice='stop';
   }
   for(const e of act)if(e.choice==='stop')log(`${e.p.name} jäi tähän.`);
   await H.reveal(L);
   for(const e of inOrder()){
    if(!e.active)continue;
    if(e.choice==='draw')await resolve(e);else if(e.choice==='flask')useFlask(e);else await finish(e);
   }
  }
  await H.brewEnd();
 }

 /* ----- ennustajakortit ----- */
 async function fortune(id){
  const out=[];
  const min=k=>{const m=Math.min(...S.players.map(p=>p[k]));return S.players.filter(p=>p[k]===m)};
  const draw=(p,n)=>{const a=[];for(let i=0;i<n&&p.bag.length;i++)a.push(recordDraw(p));return a};
  if(id===7){
   const res=order(S).map(p=>{const d=draw(p,5);const sum=d.reduce((a,c)=>a+c.v,0);p.bag.push(...d);return{p,sum}});
   const low=Math.min(...res.map(r=>r.sum));
   for(const r of res){out.push(`${r.p.name}: summa ${r.sum}`);if(r.sum===low)gain(r.p,'blue',2);else r.p.rubies++}
   return out;
  }
  if(id===14){for(const p of min('score'))gain(p,'green',1);return out}
  if(id===17){for(const p of min('rubies'))p.rubies++;return out}
  for(const p of order(S)){
   H.focus(p);
   if(id===1)out.push(await rollDie(p));
   if(id===13)await moveDrop(p,1);
   if(id===4){
    const o=[{id:'black:1',label:'Musta 1'}];
    for(const c of ['green','blue','red','yellow'])if(inUse(S,c)&&left(S,c,2))o.push({id:c+':2',label:cname(chip(c,2))});
    o.push({id:'rubies',label:'3 rubiinia'});
    const a=await pick(p,`${p.name}: valitse yksi`,o,'card4');
    if(a==='rubies')p.rubies+=3;else{const[c,v]=a.split(':');gain(p,c,+v)}
   }
   if(id===5){
    const o=[{id:'drop',label:'Pisara +2'}];if(inUse(S,'purple'))o.push({id:'purple',label:'Violetti 1'});
    if(await pick(p,`${p.name}: valitse`,o,'card5')==='drop')await moveDrop(p,2);else gain(p,'purple',1);
   }
   if(id===6){
    const d=draw(p,4);const up={1:2,2:4};
    const o=d.map((c,k)=>({c,k})).filter(({c})=>c.c!=='white'&&SUPPLY[c.c][up[c.v]]&&left(S,c.c,up[c.v])).map(({c,k})=>({id:String(k),label:`${cname(c)} → ${up[c.v]}`,to:up[c.v],c:c.c}));
    if(!o.length){p.bag.push(...d);gain(p,'green',1);continue}
    o.push({id:'none',label:'En vaihda'});
    const a=await ask(p,{kind:'card6',title:`${p.name}: nostit ${d.map(cname).join(', ')}`,options:o});
    if(a!=='none'){const old=d[+a];if(give(S,p,old.c,up[old.v])){d.splice(+a,1);toSupply(S,old)}}
    p.bag.push(...d);
   }
   if(id===15){
    const t=tailsBetween(p.score,Math.max(...S.players.map(x=>x.score)));
    const o=['green','blue','red','yellow'].filter(c=>inUse(S,c)&&left(S,c,4)).map(c=>({id:c,label:cname(chip(c,4))}));
    o.push({id:'vp',label:`${t} voittopistettä (rotanhännät)`});
    const a=await pick(p,`${p.name}: valitse`,o,'card15',{tails:t});
    if(a==='vp')award(p,t,'fortune');else gain(p,a,4);
   }
   if(id===16){
    const k=p.bag.findIndex(c=>c.c==='white'&&c.v===1);
    const o=[{id:'vp',label:'4 voittopistettä'}];if(k>=0)o.push({id:'rm',label:'Poista valkoinen 1'});
    if(await pick(p,`${p.name}: valitse`,o,'card16')==='vp')award(p,4,'fortune');else toSupply(S,p.bag.splice(k,1)[0]);
   }
  }
  return out;
 }

 /* ----- ainesosavaikutukset, vaihe B ----- */
 async function black(p,counts){
  const n=S.players.length,me=counts[p.i];if(!me)return;
  const neighbors=neighborIndices(S,p);
  if(n===2){const o=counts[neighbors[0]];if(me>=o){await moveDrop(p,1);if(me>o)p.rubies++;log(`${p.name}: musta → pisara${me>o?' ja rubiini':''}.`)}return}
  const beat=neighbors.filter(j=>me>counts[j]).length;
  if(beat){await moveDrop(p,1);if(beat===2)p.rubies++;log(`${p.name}: musta → pisara${beat===2?' ja rubiini':''}.`)}
 }
 async function green(p){
  const s=S.series.green, lastTwo=p.pot.slice(-2).filter(x=>x.c==='green');
  if(s===1&&lastTwo.length){p.rubies+=lastTwo.length;log(`${p.name}: vihreä → ${lastTwo.length} rubiini(a).`)}
  if(s===2)for(const g of lastTwo){
   const cols=g.v===1?['orange']:g.v===2?['blue','red']:['yellow','purple'];
   const o=cols.filter(c=>inUse(S,c)&&left(S,c,1)).map(c=>({id:c,label:FI[c]+' 1'}));
   if(o.length)gain(p,await pick(p,`${p.name}: vihreän palkinto`,o,'green2'),1);
  }
  if(s===3&&whites(p)===7){
   const sum=p.pot.filter(x=>x.c==='green').reduce((a,x)=>a+x.v,0);
   if(sum){const l=p.pot[p.pot.length-1];l.pos=Math.min(MAXCHIP,l.pos+sum);log(`${p.name}: vihreä → viimeinen merkki +${sum}.`)}
  }
  if(s===4)for(const g of lastTwo){
   if(p.rubies>0&&await yesno(p,`${p.name}: maksatko rubiinin pisarasta?`,'Maksa 1 rubiini','En','green4')){p.rubies--;await moveDrop(p,1)}
  }
 }
 async function purple(p){
  const s=S.series.purple, pp=p.pot.filter(x=>x.c==='purple'), n=pp.length;if(!n)return;
  if(s===1){
   const o=[{id:'1',label:'1 piste'},{id:'2',label:'1 piste + rubiini'},{id:'3',label:'2 pistettä + pisara'}].slice(0,Math.min(3,n)).reverse();
   const a=await pick(p,`${p.name}: violetin bonus`,o,'purple1');
   if(a==='1')award(p,1,'ingredient');if(a==='2'){award(p,1,'ingredient');p.rubies++}if(a==='3'){award(p,2,'ingredient');await moveDrop(p,1)}
  }
  if(s===2){
   const o=[{id:'1',label:'1 violetti → musta 1, 1 p, 1 rubiini'},{id:'2',label:'2 violettia → vihreä 1, sininen 2, 3 p, pisara +1'},{id:'3',label:'3 violettia → keltainen 4, 6 p, 1 rubiini, pisara +2'}].slice(0,Math.min(3,n));
   o.push({id:'none',label:'En vaihda'});
   const a=await ask(p,{kind:'purple2',title:`${p.name}: vaihdatko violetit?`,options:o});
   if(a==='none')return;
   for(let k=0;k<+a;k++){const i=p.pot.findIndex(x=>x.c==='purple');toSupply(S,p.pot.splice(i,1)[0])}
   if(a==='1'){gain(p,'black',1);award(p,1,'ingredient');p.rubies++}
   if(a==='2'){gain(p,'green',1);gain(p,'blue',2);award(p,3,'ingredient');await moveDrop(p,1)}
   if(a==='3'){gain(p,'yellow',4);award(p,6,'ingredient');p.rubies++;await moveDrop(p,2)}
  }
  if(s===3){const v=pp.reduce((a,x)=>{const m=SPACES[x.pos][0];return a+(m>=30?3:m>=20?2:m>=10?1:0)},0);award(p,v,'ingredient');if(v)log(`${p.name}: violetti → ${v} p.`)}
  if(s===4){
   const kinds=[[1,2]];if(n>=2)kinds.push([2,4]);if(n>=3)kinds.push([1,4]);
   const o=[];
   p.pot.forEach((x,i)=>{for(const[a,b]of kinds)if(x.v===a&&['green','blue','red','yellow'].includes(x.c)&&left(S,x.c,b)){const id=i+':'+b;if(!o.some(q=>q.key===x.c+a+b))o.push({id,key:x.c+a+b,label:`${FI[x.c]} ${a} → ${b}`,to:b,c:x.c,from:a})}});
   if(!o.length)return;o.push({id:'none',label:'En vaihda'});
   const a=await ask(p,{kind:'purple4',title:`${p.name}: vaihda merkki arvokkaampaan`,options:o});
   if(a==='none')return;const[i,b]=a.split(':').map(Number);const old=p.pot.splice(i,1)[0];toSupply(S,old);gain(p,old.c,b);
  }
 }

 /* ----- ostot ja rubiinit ----- */
 G.shop=()=>['orange','green','blue','red','yellow','black','purple'].filter(c=>inUse(S,c)).flatMap(c=>(c==='orange'||c==='black'||c==='purple'?[1]:[1,2,4]).map(v=>({c,v,price:price(S,c,v),left:left(S,c,v)})));
 async function buy(p,money){
  const items=G.shop();
  if(!items.some(x=>x.left&&x.price<=money))return;
  const res=await ask(p,{kind:'buy',title:`${p.name}: ostorahaa ${money}`,money,items});
  let m=money;const used=[];
  for(const it of res.slice(0,2)){
   const pr=price(S,it.c,it.v);
   if(pr<=m&&!used.includes(it.c)&&inUse(S,it.c)&&give(S,p,it.c,it.v)){m-=pr;p.stats.bought++;p.stats.spent+=pr;used.push(it.c);log(`${p.name} ostaa: ${cname(it)}.`)}
  }
 }
 async function spendRubies(p){
  while(p.rubies>=2){
   const o=[];
   if(p.droplet<MAXCHIP-1||(S.side==='B'&&p.tube<TUBES.length-1))o.push({id:'drop',label:'Siirrä pisaraa (2 rubiinia)'});
   if(!p.flask)o.push({id:'flask',label:'Täytä pullo (2 rubiinia)'});
   if(!o.length)break;o.push({id:'none',label:'Säästä rubiinit'});
   const a=await ask(p,{kind:'rubies',title:`${p.name}: sinulla on ${p.rubies} rubiinia`,options:o});
   if(a==='none')break;p.rubies-=2;
   if(a==='flask'){p.flask=true;p.stats.flaskRefills++;log(`${p.name} täyttää pullon.`)}else await moveDrop(p,1);
  }
 }

 async function evaluate(){
  const rep=[],P=order(S),final=S.round===9;
  const before=S.players.map(p=>({s:p.score,r:p.rubies}));
  if(S.card===9)for(const p of P)if(!p.exploded&&p.bag.length&&G.scorePos(p)<LAST){H.focus(p);await peek(p,5,`${p.name}: Voimakas ainesosa, voit laittaa yhden`,true)}
  /* A */
  const ok=S.players.filter(p=>!p.exploded);
  if(ok.length){
   const best=Math.max(...ok.map(G.scorePos));
   for(const p of ok.filter(p=>G.scorePos(p)===best)){rep.push(await rollDie(p));if(S.card===11)rep.push(await rollDie(p))}
  }
  /* B */
  const counts=S.players.map(p=>p.pot.filter(x=>x.c==='black').length);
  for(const p of P){H.focus(p);await black(p,counts)}
  for(const p of P){H.focus(p);await green(p)}
  for(const p of P){H.focus(p);await purple(p)}
  /* C */
  for(const p of P){
   const sp=SPACES[G.scorePos(p)];
   if(sp[2]){p.rubies++;if(S.card===8)p.rubies++;if(S.card===10)award(p,2,'fortune')}
  }
  /* D + E */
  for(const p of P){
   H.focus(p);
   const[money,vp]=SPACES[G.scorePos(p)];
   let doVP=true,doBuy=true;
   if(p.exploded&&!p.shield){
    const a=await ask(p,{kind:'boom',title:`${p.name}: pata räjähti. Kumman otat?`,money,vp,options:[{id:'vp',label:`${vp} voittopistettä`},{id:'buy',label:final?`${money} ostorahaa (= ${Math.floor(money/5)} p)`:`${money} ostorahaa`}]});
    doVP=a==='vp';doBuy=!doVP;
   }
   if(doVP)award(p,vp,'pot');
   if(doBuy){if(final)award(p,Math.floor(money/5),'money');else await buy(p,money)}
   if(final)p.stats.final={money,vp,doVP,doBuy,exploded:p.exploded,shield:p.shield,rubiesBefore:0};
  }
  /* F */
  for(const p of P){H.focus(p);if(final){p.stats.final.rubiesBefore=p.rubies;const n=Math.floor(p.rubies/2);award(p,n,'rubies');p.rubies-=2*n}else await spendRubies(p)}
  for(const p of P)rep.push(`${p.name}: ${p.exploded?'💥 ':''}ruutu ${SPACES[G.scorePos(p)][0]}, pisteet +${p.score-before[p.i].s} (yht. ${p.score}), ♦ ${p.rubies}`);
  return rep;
 }

 G.run=async function(){
  while(!S.over){
   await H.roundStart();
   const startPoints=S.players.map(p=>({total:p.score,sources:{...p.stats.points}}));
   if(S.round===6)for(const p of S.players)give(S,p,'white',1);
   for(const p of S.players){resetPot(p);p.rats=0}
   S.card=S.deck.shift();
   log(`— Kierros ${S.round}: ${CARDS[S.card][1]} —`);
   await H.card(S.card);
   if(CARDS[S.card][0]==='P'){const out=await fortune(S.card);if(out.length)await H.report('Ennustajakortti: '+CARDS[S.card][1],out)}
   if(S.round>1){const top=Math.max(...S.players.map(p=>p.score));for(const p of S.players){p.rats=Math.min(tailsBetween(p.score,top),MAXCHIP-1-p.droplet);if(p.rats)log(`🐀 ${p.name}: ${p.rats} rotanhäntää.`)}}
   await brewAll();
   const rep=await evaluate();
   for(const p of S.players){
    const base=startPoints[p.i],sources={};
    for(const k of Object.keys(SCORE_LABELS))sources[k]=(p.stats.points[k]||0)-(base.sources[k]||0);
    const pos=G.scorePos(p);
    p.stats.rounds.push({round:S.round,start:base.total,total:p.score,points:p.score-base.total,sources,pos,money:SPACES[pos][0],exploded:p.exploded});
   }
   await H.report(`Kierroksen ${S.round} tulokset`,rep);
   for(const p of S.players){
    p.finalPos=G.scorePos(p);
    if(S.round===9)continue;
    p.bag.push(...p.pot.map(x=>chip(x.c,x.v)));p.pot=[];p.rats=0;p.exploded=false;
   }
   if(S.round===9){S.over=true;break}
   S.round++;S.start=(S.start+1)%S.players.length;S.card=0;
  }
  await H.end(G.standings());
 };
 G.standings=()=>[...S.players].sort((a,b)=>b.score-a.score||b.finalPos-a.finalPos);
 return G;
}
function tubeText(i){const b=TUBES[i];return b[0]==='ruby'?'rubiini':b[0]==='vp'?b[1]+' p':cname(chip(b[1],b[2]))}

/* ----- botit ----- */
function botChoose(S,p,q){
 const has=id=>q.options.some(o=>o.id===id&&!o.disabled);
 const whites=p.pot.reduce((a,x)=>a+(x.c==='white'?x.v:0),0);
 let lim=S.card===12?9:7;if(S.series.yellow===3){const y=p.pot.filter(x=>x.c==='yellow').length;lim+=y>=3?2:y?1:0}
 const risk=p.bag.length?p.bag.filter(c=>c.c==='white'&&whites+c.v>lim).length/p.bag.length:0;
 switch(q.kind){
  case'brew':
   if(has('flask')&&(risk>p.risk||(whites>=6&&p.pot.at(-1).v>=2))&&S.round>1)return'flask';
   if(has('draw')&&(risk<=p.risk||p.protect>0))return'draw';
   return'stop';
  case'peek':{
   const w={black:6,purple:6,red:5,yellow:5,blue:5,green:4,orange:3};
   let best='none',b=0;for(const o of q.options){if(!o.chip||o.disabled)continue;const c=o.chip;
    const s=c.c==='white'?(whites+c.v<=lim-3?c.v:-1):w[c.c]+c.v*2;if(s>b){b=s;best=o.id}}
   return best}
  case'yellow':return'y';
  case'stir':return q.v>=2?'y':'n';
  case'restart':return q.whites>=5?'y':'n';
  case'red':return'use';
  case'drop':return p.tube<8&&S.round<6?'tube':'pot';
  case'card4':return S.round<5&&has('black:1')?'black:1':q.options.filter(o=>o.id.endsWith(':2')).at(-1)?.id||'rubies';
  case'card5':return S.round<6?'drop':'purple';
  case'card6':return q.options[0].id;
  case'card15':return q.tails>=6?'vp':q.options[0].id;
  case'card16':return has('rm')&&S.round<6?'rm':'vp';
  case'green2':return q.options.at(-1).id;
  case'green4':return S.round<8?'y':'n';
  case'purple1':return q.options[0].id;
  case'purple2':return q.options.at(-2).id;
  case'purple4':return q.options.filter(o=>o.id!=='none').at(-1).id;
  case'boom':return S.round>=7||(q.money<10&&q.vp>0)?'vp':'buy';
  case'rubies':return !p.flask&&has('flask')&&(S.round>=6||p.droplet>2)?'flask':has('drop')?'drop':'flask';
  case'buy':{
   const w={blue:1.15,red:1.05,yellow:1.05,green:.95,black:S.round<6?1:.7,purple:1.05,orange:.6};
   const val=it=>(it.price+3)*w[it.c]*(.9+Math.random()*.2);
   const can=q.items.filter(x=>x.left);let best=[],bv=0;
   for(const a of can){if(a.price>q.money)continue;const va=val(a);if(va>bv){bv=va;best=[a]}
    for(const b of can)if(b.c!==a.c&&a.price+b.price<=q.money){const v=va+val(b);if(v>bv){bv=v;best=[a,b]}}}
   return best.map(x=>({c:x.c,v:x.v}))}
 }
 return q.options.find(o=>!o.disabled).id;
}
if(typeof module!=='undefined')module.exports={newGame,Game,SPACES,SUPPLY,COLORS,tailsBetween};
