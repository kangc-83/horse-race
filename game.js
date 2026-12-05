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
 $("results").classList.add("hidden");$("results").innerHTML="";$("track").classList.remove("race-winner","camera-finish");$("track").classList.add("race-active");
 $("race-message").textContent="출발선으로! 기수들이 자세를 잡습니다.";$("race-title").textContent="출발 준비";
 ponies.forEach((p,i)=>{const el=$("runner-"+i);el.style.left="0%";el.classList.remove("winner","sprinting");el.classList.remove("gallop")});
 await countdown();
 $("race-title").textContent="두근두근 대질주";$("race-message").textContent="출발! 포니들이 힘차게 달려 나갑니다!";$("room-status").textContent="경주 진행 중";
 ponies.forEach((p,i)=>$("runner-"+i).classList.add("gallop"));
 const positions=ponies.map(()=>0),speeds=ponies.map(()=>0.72+Math.random()*0.55),surges=ponies.map(()=>Math.random()*0.35),start=performance.now();
 let lastMessage=0;
 const frame=now=>{
  const elapsed=now-start;
  positions.forEach((v,i)=>{
   const lateBoost=elapsed>6500?1+surges[i]:1;
   const wobble=0.88+Math.sin(elapsed/380+i*1.7)*0.10+Math.random()*0.10;
   positions[i]=Math.min(1.03,v+(speeds[i]*lateBoost*wobble/100));
   const el=$("runner-"+i);if(el)el.style.left=(Math.min(positions[i],1)*78)+"%";
  });
  const leader=Math.max(...positions);
  if(elapsed>2200&&elapsed<6500&&Math.floor(elapsed/1600)!==lastMessage){lastMessage=Math.floor(elapsed/1600);$("race-message").textContent=lastMessage%2?"중반 승부! 순위가 요동칩니다!":"선두 그룹이 치열하게 맞붙습니다!"}
  if(elapsed>3300&&elapsed<7200&&Math.floor(elapsed/3300)===1){setCamera("camera-mid","CHASE CAM · FRONT RUNNERS");$("track").classList.add("camera-mid")}
  if(leader>=1||elapsed>14000){
   positions.forEach((v,i)=>{if(v<0.91)positions[i]=0.91+Math.random()*0.035});
   finishRace(positions);return;
  }
  requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);
}
function prepareNextRace(){if(racing)return;selected=null;betPlaced=false;hasRun=false;$("track").classList.remove("race-active","race-winner","camera-mid","camera-finish");setCamera(null,"TRACK VIEW · 1000M");$("race-title").textContent="오늘의 레이스";$("race-message").textContent="새로운 경기가 준비되었습니다. 포니를 선택하고 배팅해 주세요.";$("room-status").textContent="다음 경기 배팅 대기";$("results").classList.add("hidden");$("results").innerHTML="";$("bet-panel").classList.remove("hidden");$("host-controls").classList.add("hidden");$("place-bet").disabled=false;$("place-bet").textContent="배팅 확정";$("bet-amount").value=Math.min(10,Math.max(1,wallet));$("bet-amount").max=wallet;$("bet-note").textContent="새 경기를 위한 포니를 선택해 주세요.";renderPonyGrid();renderLanes();saveWallet();toast("다음 경기가 준비됐습니다!");}
function finishRace(positions){
 racing=false;$("track").classList.remove("race-active","camera-mid");$("track").classList.add("camera-finish","race-winner");
 setCamera("camera-finish","PHOTO FINISH · WINNER!");
 const order=ponies.map((p,i)=>({p,i,score:positions[i]})).sort((a,b)=>b.score-a.score);
 const winner=order[0].i;$("runner-"+winner).classList.add("winner");$("runner-"+winner).classList.remove("gallop");
 let message="🏆 우승은 "+ponies[winner].name+" 포니!";
 if(selected===winner){const winnings=Math.floor(Number($("bet-amount").value)*2);wallet+=winnings;message+=" 적중! "+winnings+" 코인을 받았습니다."}
 else message+=" 아쉽지만 다음 레이스를 노려보세요.";
 saveWallet();$("race-message").textContent=message;$("results").classList.remove("hidden");
 $("results").innerHTML=order.map((x,i)=>`<div class="result-row"><span>${i===0?"🏆 우승":(i+1)+"위"}　${x.p.name} 포니</span><span>${i===0?"WINNER":"FINISH"}</span></div>`).join("")+`<button id="next-race" class="btn primary next-race-btn">다음 경기 하기　↻</button>`;$("next-race").addEventListener("click",prepareNextRace);
 $("room-status").textContent="레이스 종료";toast(message);
}
$("create-room").addEventListener("click",()=>showRoom(String(Math.floor(100000+Math.random()*900000))));
$("join-toggle").addEventListener("click",()=>$("join-form").classList.toggle("hidden"));
$("join-form").addEventListener("submit",e=>{e.preventDefault();const code=$("room-code-input").value.trim();if(!/^\d{6}$/.test(code)){toast("6자리 숫자 코드를 입력해 주세요.");return}showRoom(code);toast("방 화면을 열었습니다. 현재는 로컬 미리보기 모드입니다.")});
$("leave-room").addEventListener("click",()=>{$("room").classList.add("hidden");$("lobby").classList.remove("hidden");history.replaceState({}, "",location.pathname)});
$("copy-code").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(roomCode);toast("초대 코드를 복사했습니다.")}catch(e){toast("초대 코드: "+roomCode)}});
$("place-bet").addEventListener("click",()=>{if(selected===null){toast("먼저 포니를 선택해 주세요.");return}const amount=Math.floor(Number($("bet-amount").value));if(!Number.isFinite(amount)||amount<1||amount>wallet){toast("배팅 코인을 확인해 주세요.");return}wallet-=amount;saveWallet();$("bet-amount").max=wallet;betPlaced=true;$("place-bet").disabled=true;$("place-bet").textContent="배팅 완료";$("bet-note").textContent=ponies[selected].name+" 포니에 "+amount+" 코인을 배팅했습니다.";$("host-controls").classList.remove("hidden");$("room-status").textContent="경주 시작 준비 완료";toast("배팅이 확정되었습니다.")});
$("start-race").addEventListener("click",startRace);
$("bet-amount").addEventListener("change",()=>{$("bet-amount").value=Math.max(1,Math.min(wallet,Math.floor(Number($("bet-amount").value)||1)))});
saveWallet();const requested=new URLSearchParams(location.search).get("room");if(requested&&/^\d{6}$/.test(requested))showRoom(requested);
