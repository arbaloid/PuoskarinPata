const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),test=require('node:test');
test('Selainmallin tilapäivitykset ja padan asettelu',()=>{
const root=path.join(__dirname,'..');
const elems={};const listeners={};const mem={};const storage={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v},removeItem:k=>{delete mem[k]}};
const el=s=>elems[s]??={innerHTML:'',hidden:true,scrollTop:0,style:{},focus(){},querySelector:el,textContent:''};
const ctx={console,assert,document:{querySelector:el,addEventListener:(ev,cb)=>((listeners[ev]??=[]).push(cb))},addEventListener(){},setTimeout,clearTimeout,localStorage:storage,sessionStorage:storage,innerWidth:1000,innerHeight:900,elems,listeners,el,location:{search:'',origin:'http://localhost:3000',pathname:'/'},URLSearchParams,AbortController,navigator:{}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'engine.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(root,'public/index.html'),'utf8').split('<script>')[1].split('</script>',1)[0],ctx);
vm.runInContext(`
assert.match(el('#app').innerHTML,/Verkkopeli/);
onlineMenu('ABC234');assert.match(el('#app').innerHTML,/ABC234/);assert.match(el('#app').innerHTML,/Luo huone/);
const ss=newGame({series:{green:1,blue:1,red:1,yellow:1,purple:1},side:'B',players:[{name:'Minä',bot:false},{name:'Kaveri',bot:false}]});
delete ss.deck;
const snapshot={code:'ABC234',phase:'lobby',host:true,you:null,settings:{count:2,side:'B',series:ss.series},members:[{name:'Minä',host:true},{name:'Kaveri',host:false}],yourName:'Minä',rev:1};
net={session:{code:'ABC234',token:'test'},rev:-1,alive:true,sending:false,inGame:false};applyNet(snapshot);
assert.match(el('#app').innerHTML,/Odotushuone/);assert.match(el('#app').innerHTML,/Aloita peli/);assert.match(el('#app').innerHTML,/ABC234/);
const playing={...snapshot,phase:'playing',state:ss,you:0,rev:2,turn:{id:5,phase:'choose',fresh:[],list:[{i:0,active:true,choice:null,drawn:null,options:[{id:'draw',label:'Hämmennä',primary:true},{id:'stop',label:'Jää tähän'}]},{i:1,active:true,choice:null,drawn:null,options:[]}]}};
applyNet(playing);assert.match(el('#app').innerHTML,/data-brew="0:draw"/);assert.doesNotMatch(el('#app').innerHTML,/data-brew="1:/);
assert.match(el('#app').innerHTML,/Huone ABC234/);assert.match(el('#app').innerHTML,/potstage/);
ss.players[0].rubies=2;assert.match(potCard(ss.players[0]),/class="potstage "/);assert.equal((potCard(ss.players[0]).match(/class="ruby-gem"/g)||[]).length,2);
ss.players[0].rubies=10;assert.match(potCard(ss.players[0]),/potextra rubyoverflow/);
applyNet({...playing,rev:3,turn:null,barrier:{id:8,kind:'card',data:{id:1,round:1},needsAck:true}});
assert.equal(modal.netBarrier,8);assert.match(el('#modal').innerHTML,/Aloita kierros/);
applyNet({...playing,rev:4,turn:null,barrier:{id:8,kind:'card',data:{id:1,round:1},needsAck:false},waiting:'Odotetaan: Kaveri'});
assert.equal(modal,null);assert.match(el('#app').innerHTML,/Odotetaan: Kaveri/);
applyNet({...playing,rev:5,turn:null,pending:{id:11,i:0,q:{kind:'buy',title:'Osta',money:9,items:[{c:'orange',v:1,price:3,left:3}]}}});
assert.match(el('#app').innerHTML,/data-buy="0"/);buySel=[pending.q.items[0]];
applyNet({...playing,rev:6,turn:null,pending:{id:11,i:0,q:{kind:'buy',title:'Osta',money:9,items:[{c:'orange',v:1,price:3,left:3}]}}});assert.equal(buySel.length,1);
applyNet({...playing,rev:4});assert.equal(net.rev,6);
console.log('Client: setup, join/lobby, own-player buttons, square pot markup, all-player card barrier, waiting state, buying and old snapshot rejection OK.');
`,ctx);
const html=fs.readFileSync(path.join(root,'public/local.html'),'utf8');
assert.match(html,/\.potstage\{position:relative;min-width:0;width:100%/);
assert.match(html,/\.potstage>\.pothead,\.potstage>\.potscore,\.potstage>\.flaskrail,\.potstage>\.potfoot\{position:absolute/);
assert.match(html,/\.potstage>\.flaskrail\{bottom:0;right:0\}/);
console.log('Board circle uses full square canvas; corner widgets do not set stage height.');

});
