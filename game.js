const ponies=[
 {name:"초코",emoji:"🐴",color:"#a66b45"},{name:"구름",emoji:"🦄",color:"#d6b7e8"},{name:"당근",emoji:"🐎",color:"#e8a15f"},{name:"밤하늘",emoji:"🌙",color:"#6375a8"},{name:"민트",emoji:"🐴",color:"#7bb9a0"},
 {name:"복숭아",emoji:"🐎",color:"#e9a3a3"},{name:"번개",emoji:"⚡",color:"#d9bd55"},{name:"별빛",emoji:"✨",color:"#9c8acb"},{name:"바람",emoji:"🐴",color:"#9ca9a0"},{name:"코코",emoji:"🐎",color:"#8b624c"}
];
let wallet=Number(localStorage.getItem("prc-wallet")||50),roomCode="",selected=null,betPlaced=false,racing=false,hasRun=false;
const maneColors=["#56352d","#a77ac2","#f3a34e","#29395e","#3e8c79","#c76d83","#8c6b27","#6d5da7","#526e68","#4c3027"];
function ponyArt(p,i){const m=maneColors[i],c=p.color;return `<svg class="pony-art" viewBox="0 0 120 86" aria-label="${p.name} 포니"><ellipse cx="57" cy="76" rx="39" ry="5" fill="#314b3b" opacity=".15"/><path d="M28 48Q17 41 15 29L9 25Q17 35 11 42L29 53" fill="none" stroke="${m}" stroke-width="6" stroke-linecap="round"/><path d="M30 43Q20 29 27 17L38 17 48 29Q66 20 82 31L88 51 78 58 38 59Z" fill="${c}" stroke="#684c3b" stroke-width="1.5"/><path d="M77 34Q84 19 96 22Q107 25 105 39L99 49 86 49Z" fill="${c}" stroke="#684c3b" stroke-width="1.5"/><path d="M83 26Q88 11 99 14L103 22Q95 18 91 31M90 21Q91 10 98 9L100 22" fill="${m}"/><path d="M35 56L33 72M47 57L48 73M73 55L70 72M82 52L85 70" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M29 73h9M43 74h9M65 73h9M80 71h9" stroke="#594333" stroke-width="4" stroke-linecap="round"/><path d="M38 31Q55 20 73 32L69 43Q51 37 39 42Z" fill="${m}"/><path d="M47 30L64 31 67 42 49 40Z" fill="#f5e8c9"/><circle cx="98" cy="33" r="2.3" fill="#26352d"/><circle cx="${i%2?55:70}" cy="49" r="3.5" fill="#f7e4bd"/></svg>`}

const $=id=>document.getElementById(id);
function saveWallet(){localStorage.setItem("prc-wallet",String(wallet));$("wallet").textContent=wallet;$("bet-wallet").textContent=wallet}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2100)}
function showRoom(code){roomCode=code;$("lobby").classList.add("hidden");$("room").classList.remove("hidden");$("room-code").textContent=code;$("players").innerHTML='<span class="player-chip">🙂 나 (방장)</span>';$("player-count").textContent="참가자 1명";$("room-status").textContent="참가자를 기다리는 중";renderPonyGrid();renderLanes();saveWallet();const url=new URL(location.href);url.searchParams.set("room",code);history.replaceState({}, "",url)}
function renderPonyGrid(){$("pony-grid").innerHTML=ponies.map((p,i)=>'<button class="pony-choice" data-pony="'+i+'">'+ponyArt(p,i)+'<b>'+p.name+'</b></button>').join("");document.querySelectorAll(".pony-choice").forEach(el=>el.addEventListener("click",()=>{if(betPlaced||racing)return;selected=Number(el.dataset.pony);document.querySelectorAll(".pony-choice").forEach(x=>x.classList.toggle("selected",x===el));$("bet-note").textContent=ponies[selected].name+" 포니를 선택했습니다."}))}
function renderLanes(){$("track-lanes").innerHTML=ponies.map((p,i)=>'<div class="lane"><span class="lane-number">'+(i+1)+'</span><span class="lane-pony" id="runner-'+i+'">'+ponyArt(p,i)+'<i class="pony-dust"></i></span></div>').join("")}
function setCamera(mode,label){$("track").classList.remove("camera-mid","camera-finish");if(mode)$("track").classList.add(mode);$("camera-label").textContent=label}
function countdown(){return new Promise(resolve=>{const overlay=$("race-overlay"),number=$("countdown-number"),label=$("countdown-label");overlay.classList.add("active");let n=3;number.textContent=n;label.textContent="RIDERS READY?";const tick=()=>{if(n>1){n--;number.textContent=n;number.style.animation="none";void number.offsetWidth;number.style.animation="";setTimeout(tick,750)}else{number.textContent="GO!";label.textContent="LET THE RACE BEGIN";number.style.animation="none";void number.offsetWidth;number.style.animation="";setTimeout(()=>{overlay.classList.remove("active");resolve()},650)}};setTimeout(tick,750)})}
async function startRace(){
 if(!betPlaced){toast("먼저 포니를 선택하고 배팅해 주세요.");return}
 if(racing||hasRun)return;
 racing=true;hasRun=true;$("bet-panel").classList.add("hidden");$("host-controls").classList.add("hidden");
 $("results").classList.add("hidden");$("results").innerHTML="";
 $("track").classList.remove("race-winner","camera-finish","camera-mid","camera-backstretch","camera-final","gate-open");
 $("track").classList.add("race-active","race-starting");
 $("race-message").textContent="출발 게이트에 입장합니다. 기수들이 출발 자세를 잡습니다.";
 $("race-title").textContent="출발 준비";$("room-status").textContent="출발 준비 중";
 ponies.forEach((p,i)=>{const el=$("runner-"+i);el.style.left="0%";el.classList.remove("winner","sprinting","gallop")});
 setCamera(null,"START GATE · READY");await countdown();
 $("track").classList.remove("race-starting");$("track").classList.add("gate-open");
 $("race-title").textContent="출발!";$("race-message").textContent="게이트가 열렸습니다! 포니들이 일제히 뛰쳐나갑니다!";
 $("room-status").textContent="경주 진행 중";ponies.forEach((p,i)=>$("runner-"+i).classList.add("gallop"));
 const duration=38000,start=performance.now(),base=ponies.map(()=>.94+Math.random()*.12),phase=ponies.map(()=>Math.random()*Math.PI*2),surgeAt=ponies.map(()=>9000+Math.random()*19000);
 let cameraPhase=-1,lastCall=-1;
 const frame=now=>{
  const elapsed=Math.min(now-start,duration),t=elapsed/duration;
  const positions=ponies.map((p,i)=>{
   const wave=.012*Math.sin(t*8+phase[i])+.006*Math.sin(t*19+phase[i]*2);
   const surge=elapsed>surgeAt[i]&&elapsed<surgeAt[i]+4200?0.012:0;
   const finalBoost=elapsed>28500?0.012*Math.max(0,(t-.75))*4:0;
   return Math.max(0,Math.min(1,t*base[i]+wave*t+surge+finalBoost));
  });
  positions.forEach((v,i)=>{const el=$("runner-"+i);if(!el)return;el.style.left=(Math.min(v,1)*78)+"%";if(elapsed>28500&&i%3===Math.floor(elapsed/1100)%3)el.classList.add("sprinting");else el.classList.remove("sprinting")});
  const shot=elapsed<4500?0:elapsed<12500?1:elapsed<22500?2:elapsed<31000?3:4;
  if(shot!==cameraPhase){
   cameraPhase=shot;
   const labels=[["START GATE · BREAK","출발! 초반부터 치열한 선두 다툼입니다."],["TRACK SIDE · PACK","포니들이 무리를 이루며 첫 코너를 통과합니다."],["BACKSTRETCH · CHASE CAM","중반 승부! 선두권을 향한 추격이 시작됩니다."],["FINAL TURN · CLOSE UP","마지막 코너! 바깥쪽 포니들이 속도를 올립니다."],["HOME STRAIGHT · SPRINT","결승 직선주로! 마지막 스퍼트입니다!"]];
   $("camera-label").textContent=labels[shot][0];$("race-message").textContent=labels[shot][1];
   $("track").classList.remove("camera-mid","camera-backstretch","camera-final");
   if(shot===2)$("track").classList.add("camera-backstretch");
   if(shot===3)$("track").classList.add("camera-mid");
   if(shot===4){$("track").classList.add("camera-final");ponies.forEach((p,i)=>$("runner-"+i).classList.add("sprinting"))}
   $("race-title").textContent=["출발!","초반 레이스","중반 추격전","마지막 코너","결승 직선주로"][shot];
  }
  const call=Math.floor(elapsed/7000);
  if(call!==lastCall){lastCall=call;const leader=positions.indexOf(Math.max(...positions));$("room-status").textContent="경주 진행 중 · 선두 "+ponies[leader].name}
  if(elapsed>=duration){finishRace(positions);return}
  requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);
}
function prepareNextRace(){if(racing)return;selected=null;betPlaced=false;hasRun=false;$("track").classList.remove("race-active","race-winner","camera-mid","camera-finish");setCamera(null,"TRACK VIEW · 1000M");$("race-title").textContent="오늘의 레이스";$("race-message").textContent="새로운 경기가 준비되었습니다. 포니를 선택하고 배팅해 주세요.";$("room-status").textContent="다음 경기 배팅 대기";$("results").classList.add("hidden");$("results").innerHTML="";$("bet-panel").classList.remove("hidden");$("host-controls").classList.add("hidden");$("place-bet").disabled=false;$("place-bet").textContent="배팅 확정";$("bet-amount").value=Math.min(10,Math.max(1,wallet));$("bet-amount").max=wallet;$("bet-note").textContent="새 경기를 위한 포니를 선택해 주세요.";renderPonyGrid();renderLanes();saveWallet();toast("다음 경기가 준비됐습니다!");}
function finishRace(positions){
 racing=false;$("track").classList.remove("race-active","camera-mid","camera-backstretch","camera-final");$("track").classList.add("camera-finish","race-winner");
 setCamera("camera-finish","PHOTO FINISH · WINNER!");
 const order=ponies.map((p,i)=>({p,i,score:positions[i]})).sort((a,b)=>b.score-a.score);
 const winner=order[0].i;$("runner-"+winner).classList.add("winner");$("runner-"+winner).classList.remove("gallop");
 let message="🏆 우승은 "+ponies[winner].name+" 포니!";
 if(selected===winner){const winnings=Math.floor(Number($("bet-amount").value)*2);wallet+=winnings;message+=" 적중! "+winnings+" 코인을 받았습니다."}
 else message+=" 아쉽지만 다음 레이스를 노려보세요.";
 saveWallet();$("race-message").textContent=message;$("results").classList.remove("hidden");
 $("results").innerHTML='<div class="podium-celebration"><div class="podium-confetti">✦　✧　✦　✧　✦</div><div class="podium-title">🏆 VICTORY CEREMONY 🏆</div><div class="podium-steps"><div class="podium-place second"><span class="podium-pony">'+ponyArt(order[1].p,order[1].i)+'</span><b>2위</b><small>'+order[1].p.name+'</small><strong>Ⅱ</strong></div><div class="podium-place first"><span class="podium-pony">'+ponyArt(order[0].p,order[0].i)+'</span><b>우승</b><small>'+order[0].p.name+'</small><strong>Ⅰ</strong></div><div class="podium-place third"><span class="podium-pony">'+ponyArt(order[2].p,order[2].i)+'</span><b>3위</b><small>'+order[2].p.name+'</small><strong>Ⅲ</strong></div></div></div>'+order.map((x,i)=>'<div class="result-row"><span>'+(i===0?"🏆 우승":(i+1)+"위")+"　"+x.p.name+" 포니</span><span>"+(i===0?"WINNER":"FINISH")+"</span></div>").join("")+'<button id="next-race" class="btn primary next-race-btn">다음 경기 하기　↻</button>';
 $("next-race").addEventListener("click",prepareNextRace);
 $("room-status").textContent="레이스 종료";toast(message);
}
$("create-room").addEventListener("click",()=>showRoom(String(Math.floor(100000+Math.random()*900000))));
$("join-toggle").addEventListener("click",()=>$("join-form").classList.toggle("hidden"));
$("join-form").addEventListener("submit",e=>{e.preventDefault();const code=$("room-code-input").value.trim();if(!/^\\d{6}$/.test(code)){toast("6자리 숫자 코드를 입력해 주세요.");return}showRoom(code);toast("방 화면을 열었습니다. 현재는 로컬 미리보기 모드입니다.")});
$("leave-room").addEventListener("click",()=>{$("room").classList.add("hidden");$("lobby").classList.remove("hidden");history.replaceState({}, "",location.pathname)});
$("copy-code").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(roomCode);toast("초대 코드를 복사했습니다.")}catch(e){toast("초대 코드: "+roomCode)}});
$("place-bet").addEventListener("click",()=>{if(selected===null){toast("먼저 포니를 선택해 주세요.");return}const amount=Math.floor(Number($("bet-amount").value));if(!Number.isFinite(amount)||amount<1||amount>wallet){toast("배팅 코인을 확인해 주세요.");return}wallet-=amount;saveWallet();$("bet-amount").max=wallet;betPlaced=true;$("place-bet").disabled=true;$("place-bet").textContent="배팅 완료";$("bet-note").textContent=ponies[selected].name+" 포니에 "+amount+" 코인을 배팅했습니다.";$("host-controls").classList.remove("hidden");$("room-status").textContent="경주 시작 준비 완료";toast("배팅이 확정되었습니다.")});
$("start-race").addEventListener("click",startRace);
$("bet-amount").addEventListener("change",()=>{$("bet-amount").value=Math.max(1,Math.min(wallet,Math.floor(Number($("bet-amount").value)||1)))});
saveWallet();const requested=new URLSearchParams(location.search).get("room");if(requested&&/^\\d{6}$/.test(requested))showRoom(requested);
