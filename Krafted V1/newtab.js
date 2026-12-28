const $=id=>document.getElementById(id),G=20;
const load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}};
const save=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const bar=(n,v)=>`${n} ${v}%<progress max="100" value="${v}"></progress>`;
const W={ // width, height, content
"Clock":[220,100,'<div class="big" data-z=""></div>'],
"Tokyo time":[220,100,'<div class="big" data-z="Asia/Tokyo"></div>'],
"Weather":[200,120,'<div id="wx">Loading…</div>'],
"London weather":[200,120,'<div id="wx2">Loading…</div>'],
"Moon phase":[200,100,'<div id="moon"></div>'],
"System":[220,160,'<div id="sys">Loading…</div>'],
"To-do":[240,220,'<input id="add" placeholder="Add a task, press Enter" style="width:100%"><div id="todos"></div>'],
"Notes":[240,200,'<textarea id="note" placeholder="Type here"></textarea>'],
"Calculator":[220,300,'<div class="big" id="out" style="text-align:right">0</div><div class="keys" id="keys"></div>'],
"Timer":[220,140,'<div class="big" id="sw">0.0</div><button id="go">Start / stop</button> <button id="zero">Clear</button>'],
"Whiteboard":[360,240,'<canvas width="360" height="190"></canvas>'],
"Bookmarks":[240,220,'<div id="marks"></div>'],
"Top websites":[240,220,'<div id="tops"></div>']};
const fresh=()=>({acc:"#6c8cff",txt:"#f2f4f8",url:"",pos:{}});
let S,past=[],future=[],el={};
const snap=v=>Math.round(v/G)*G;
function place(n){const[w,h]=W[n],s=$("search").getBoundingClientRect();
 const used=Object.entries(S.pos).filter(([k,p])=>p[4]&&k!=n).map(e=>e[1]).concat([[s.left,s.top,s.width,s.height]]);
 for(let y=20;y+h<=innerHeight-60;y+=G)for(let x=20;x+w<=innerWidth-20;x+=G)
  if(!used.some(([a,b,c,d])=>x<a+c+10&&x+w+10>a&&y<b+d+10&&y+h+10>b))return[x,y,w,h,1];
 return[20,20,w,h,1]}
function render(){
 for(const n in W){const p=S.pos[n],on=p&&p[4];el[n].style.display=on?"":"none";el[n].box.checked=!!on;
  if(on)Object.assign(el[n].style,{left:Math.max(0,Math.min(p[0],innerWidth-p[2]))+"px",top:Math.max(0,Math.min(p[1],innerHeight-p[3]))+"px",width:p[2]+"px",height:p[3]+"px"})}
 const r=document.documentElement.style;r.setProperty("--a",S.acc);r.setProperty("--t",S.txt);
 $("acc").value=S.acc;$("txt").value=S.txt;$("url").value=S.url;
 if(!$("bg").firstChild)$("bg").style.backgroundImage=S.url?`url("${encodeURI(S.url)}")`:"";
 save("v2_"+$("prof").value,S)}
const keep=before=>{past.push(before);future=[]};
function change(fn){keep(JSON.stringify(S));fn();render()}
function step(a,b){if(a.length){b.push(JSON.stringify(S));S=JSON.parse(a.pop());render()}}
function drag(h,n,i){h.onpointerdown=e=>{
 if($("lock").checked||e.target.tagName=="BUTTON")return;
 const before=JSON.stringify(S),p=S.pos[n],sx=e.clientX,sy=e.clientY,a=p[i],b=p[i+1];
 h.setPointerCapture(e.pointerId);
 h.onpointermove=m=>{const min=i?100:0;p[i]=Math.max(min,snap(a+m.clientX-sx));p[i+1]=Math.max(min,snap(b+m.clientY-sy));render()};
 h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;if(before!=JSON.stringify(S))keep(before)}}}
const toggle=(n,on)=>change(()=>{if(on)S.pos[n]=place(n);else S.pos[n][4]=0});
for(const n in W){
 const d=document.createElement("section");d.className="w";
 d.innerHTML=`<div class="h">${n}<button aria-label="Hide ${n}">✕</button></div><div class="b">${W[n][2]}</div><i class="r"></i>`;
 $("board").append(d);el[n]=d;
 d.querySelector("button").onclick=()=>toggle(n,false);
 drag(d.querySelector(".h"),n,0);drag(d.querySelector(".r"),n,2);
 const l=document.createElement("label");l.className="row";l.innerHTML=`${n}<input type="checkbox">`;
 d.box=l.querySelector("input");d.box.onchange=e=>toggle(n,e.target.checked);$("list").append(l)}
const open_=()=>{S=load("v2_"+$("prof").value,null)||fresh();past=[];future=[];render()};
$("gear").onclick=e=>{e.stopPropagation();$("menu").hidden=!$("menu").hidden};
addEventListener("pointerdown",e=>{if(!e.target.closest("#menu,#gear"))$("menu").hidden=true});
addEventListener("keydown",e=>{if(e.key=="Escape")$("menu").hidden=true});
$("prof").onchange=open_;addEventListener("resize",render);
$("undo").onclick=()=>step(past,future);$("redo").onclick=()=>step(future,past);
$("reset").onclick=()=>change(()=>{S=fresh();$("file").value="";$("bg").replaceChildren();media("readwrite",s=>s.delete("bg"))});
$("lock").onchange=e=>$("board").classList.toggle("locked",e.target.checked);
$("dot").onchange=e=>$("grid").classList.toggle("dots",e.target.checked);
for(const[id,k]of[["acc","acc"],["txt","txt"],["url","url"]])$(id).onchange=e=>change(()=>S[k]=e.target.value);
function show(f){const m=document.createElement(f.type.startsWith("video")?"video":"img");
 m.src=URL.createObjectURL(f);m.autoplay=m.muted=m.loop=true;$("bg").style.backgroundImage="";$("bg").replaceChildren(m)}
function media(mode,fn){const o=indexedDB.open("krafted",1);o.onupgradeneeded=()=>o.result.createObjectStore("m");
 o.onsuccess=()=>fn(o.result.transaction("m",mode).objectStore("m"))}
media("readonly",s=>{const r=s.get("bg");r.onsuccess=()=>r.result&&show(r.result)});
$("file").onchange=e=>{const f=e.target.files[0];if(f){show(f);media("readwrite",s=>s.put(f,"bg"))}};
$("search").onsubmit=e=>{e.preventDefault();if($("q").value)chrome.search.query({text:$("q").value,disposition:"CURRENT_TAB"})};
let todos=load("todos",[]);
function list(){save("todos",todos);$("todos").replaceChildren(...todos.map((t,i)=>{
 const d=document.createElement("div");d.className="todo";d.innerHTML='<input type="checkbox"><span></span><button class="x" aria-label="Delete task">✕</button>';
 const[c,s,x]=d.children;c.checked=t.done;s.textContent=t.text;c.onchange=()=>{t.done=c.checked;list()};x.onclick=()=>{todos.splice(i,1);list()};return d}))}
$("add").onkeydown=e=>{if(e.key=="Enter"&&e.target.value.trim()){todos.push({text:e.target.value.trim(),done:false});e.target.value="";list()}};
list();
$("note").value=load("note","");$("note").oninput=e=>save("note",e.target.value);
let ex="";
function calc(s){const t=s.match(/\d*\.?\d+\.?|[-+*/]/g)||[];let i=0;
 const f=()=>t[i]=="-"?(i++,-f()):Number(t[i++]);
 const tm=()=>{let v=f();while(t[i]=="*"||t[i]=="/")v=t[i++]=="*"?v*f():v/f();return v};
 let v=tm();while(t[i]=="+"||t[i]=="-")v=t[i++]=="+"?v+tm():v-tm();
 return t.join("")==s&&isFinite(v)?String(+v.toFixed(8)):"Error"}
for(const k of "C ⌫ / * 7 8 9 - 4 5 6 + 1 2 3 = 0 .".split(" ")){
 const b=document.createElement("button");b.textContent={"/":"÷","*":"×","-":"−"}[k]||k;
 b.onclick=()=>{if(ex=="Error")ex="";ex=k=="C"?"":k=="⌫"?ex.slice(0,-1):k=="="?(ex?calc(ex):""):ex+k;$("out").textContent=ex.replace(/\*/g,"×").replace(/\//g,"÷")||"0"};
 $("keys").append(b)}
let run=0,total=0;
$("go").onclick=()=>{if(run){total+=Date.now()-run;run=0}else run=Date.now()};
$("zero").onclick=()=>{run=total=0};
setInterval(()=>$("sw").textContent=((total+(run?Date.now()-run:0))/1000).toFixed(1),100);
const tick=()=>document.querySelectorAll("[data-z]").forEach(d=>d.textContent=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit",timeZone:d.dataset.z||undefined}));tick();setInterval(tick,1000);
const k=Math.round(((Date.now()-Date.UTC(2000,0,6,18,14))/864e5%29.530588)/29.530588*8)%8;
$("moon").textContent=["🌑 New","🌒 Waxing crescent","🌓 First quarter","🌔 Waxing gibbous","🌕 Full","🌖 Waning gibbous","🌗 Last quarter","🌘 Waning crescent"][k];
const c=document.querySelector("canvas"),x=c.getContext("2d");x.lineWidth=3;x.lineCap="round";
const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e))};
c.onpointermove=e=>{if(e.buttons){x.lineTo(...at(e));x.stroke()}};
open_();

function links(id,a){$(id).replaceChildren(...a.filter(b=>b.url).map(b=>{const l=document.createElement("a");l.href=b.url;l.textContent=b.title||b.url;return l}))}
chrome.bookmarks.getTree(t=>links("marks",t[0].children[0].children||[]));
chrome.topSites.get(a=>links("tops",a));
let last;
async function sys(){
 const cpu=await chrome.system.cpu.getInfo(),mem=await chrome.system.memory.getInfo();
 const now=cpu.processors.reduce((a,p)=>[a[0]+p.usage.idle,a[1]+p.usage.total],[0,0]);
 let out="";
 if(last)out+=bar("CPU",Math.round(100*(1-(now[0]-last[0])/(now[1]-last[1]||1))));
 last=now;
 out+=bar("RAM",Math.round(100*(1-mem.availableCapacity/mem.capacity)));
 if(navigator.getBattery)out+=bar("Battery",Math.round((await navigator.getBattery()).level*100));
 $("sys").innerHTML=out}
sys();setInterval(sys,2000);
async function weather(id,lat,lon){try{
 const d=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=fahrenheit`)).json();
 $(id).innerHTML=`<div class="big">${Math.round(d.current.temperature_2m)}°F</div><a href="https://open-meteo.com/">Open-Meteo</a>`}
 catch{$(id).textContent="Weather unavailable"}}
weather("wx2",51.51,-0.13);
let asked=false;
function local(){if(asked||!el["Weather"].box.checked)return;asked=true;
 navigator.geolocation.getCurrentPosition(p=>weather("wx",p.coords.latitude.toFixed(2),p.coords.longitude.toFixed(2)),()=>$("wx").textContent="Allow location to see weather")}
el["Weather"].box.addEventListener("change",local);local();
setInterval(local,1000);
