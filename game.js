const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const countries = [
  ["🇮🇳","India"],["🇺🇸","USA"],["🇧🇷","Brazil"],["🇯🇵","Japan"],["🇬🇧","United Kingdom"],
  ["🇨🇦","Canada"],["🇲🇽","Mexico"],["🇦🇺","Australia"],["🇹🇭","Thailand"],["🇰🇷","South Korea"],["🇫🇷","France"],["🇩🇪","Germany"]
];
let selectedCountry="India", selectedMode="career", playerHP=100, cpuHP=100, seconds=180, timerId=null, paused=false, blocking=false, training=false;
const screens=$$(".screen");
function showScreen(id){screens.forEach(s=>s.classList.toggle("active",s.id===id)); if(id!=="fight") stopTimer();}
$$("[data-screen]").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));
$("#toModes").onclick=()=>showScreen("modes");
$$(".tile").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));
const countryGrid=$("#countryGrid");
countries.forEach(([flag,name])=>{const b=document.createElement("button");b.className="country"+(name===selectedCountry?" selected":"");b.innerHTML=`<span>${flag}</span><b>${name}</b>`;b.onclick=()=>{selectedCountry=name;$$(".country").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");};countryGrid.append(b);});
$("#confirmCountry").onclick=()=>{const item=countries.find(c=>c[1]===selectedCountry);$("#profileFlag").textContent=item[0];$("#countryLabel").textContent=selectedCountry;showScreen("lobby");};
$$(".mode-card").forEach(b=>b.onclick=()=>{selectedMode=b.dataset.mode;$$(".mode-card").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");});
$("#startFight").onclick=()=>startFight(false);
$("#trainingStart").onclick=()=>startFight(true);
function updateBars(){$("#playerHealth").style.width=playerHP+"%";$("#cpuHealth").style.width=cpuHP+"%";}
function startFight(isTraining){training=isTraining;playerHP=cpuHP=100;seconds=180;paused=false;$("#timer").textContent="03:00";$("#result").classList.add("hidden");$("#hitText").textContent="";updateBars();showScreen("fight");startTimer();}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function startTimer(){stopTimer();timerId=setInterval(()=>{if(paused)return;seconds--;$("#timer").textContent=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;if(seconds<=0)finishFight(playerHP>=cpuHP);},1000);}
function flash(text,target){$("#hitText").textContent=text;const el=$(target);el.classList.add("hit");setTimeout(()=>el.classList.remove("hit"),220);setTimeout(()=>{$("#hitText").textContent="";},550);}
function attack(type){if(!$("#fight").classList.contains("active")||paused||!$("#result").classList.contains("hidden"))return;
  const damage={punch:7,kick:11,heavy:16,block:0}[type];if(type==="block"){blocking=true;flash("GUARD UP",".player");setTimeout(()=>blocking=false,700);return;}
  cpuHP=Math.max(0,cpuHP-damage);updateBars();flash(type==="heavy"?"POWER HIT!":type.toUpperCase()," .cpu");
  if(cpuHP<=0){finishFight(true);return;}
  setTimeout(()=>{if(paused||!$("#result").classList.contains("hidden"))return;const hit=Math.floor(Math.random()*10)+(training?2:6);if(!blocking){playerHP=Math.max(0,playerHP-hit);updateBars();flash("CPU STRIKE!",".player");if(playerHP<=0)finishFight(false);}},650+Math.random()*450);
}
function finishFight(won){stopTimer();$("#resultTitle").textContent=won?"VICTORY!":"DEFEAT";$("#resultText").textContent=won?"You won the fight. Champion performance!":"The opponent won this round. Train and try again.";$("#result").classList.remove("hidden");}
$("#pauseBtn").onclick=()=>{paused=!paused;$("#pauseBtn").textContent=paused?"▶":"Ⅱ";};
$("#rematch").onclick=()=>startFight(training);
$$("[data-action]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();attack(b.dataset.action);}));
$$("[data-move]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();const p=$(".player");const dir=b.dataset.move;const dx=dir==="left"?-12:dir==="right"?12:0;const dy=dir==="up"?-5:dir==="down"?5:0;p.style.translate=`${dx}px ${dy}px`;setTimeout(()=>p.style.translate="0 0",160);}));
document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="j")attack("punch");if(k==="k")attack("kick");if(k==="l")attack("heavy");if(k===" ")attack("block");if(k==="arrowleft"||k==="arrowright"){$(".player").style.translate=(k==="arrowleft"?"-12px":"12px")+" 0";setTimeout(()=>$(".player").style.translate="0 0",150);}});
