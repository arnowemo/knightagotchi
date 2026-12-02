const $=id=>document.getElementById(id);
const base={health:100,hunger:76,energy:82,bond:20,xp:0,gold:24,potions:2,rations:3,enemyHp:30,combat:false,lastTick:Date.now(),day:1,dayProgress:0,hungerProgress:0,energyProgress:0,sleepUntil:0,sleepProgress:0,healthProgress:0,ownedGear:["starter"],equippedGear:{helmet:"starter",weapon:"starter",cape:"starter",charm:"starter",offhand:"starter"}};
let saved={};try{saved=JSON.parse(localStorage.getItem("knightagotchi-save")||"{}")||{}}catch(e){}
const RESET_VERSION=4;
if(saved._resetVersion!==RESET_VERSION){
 saved.gold=24;
 saved.ownedGear=["starter"];
 saved.equippedGear={helmet:"starter",weapon:"starter",cape:"starter"};
 saved._resetVersion=RESET_VERSION;
 localStorage.setItem("knightagotchi-save",JSON.stringify(saved));
}
const state={...base,...saved,_resetVersion:RESET_VERSION};let bubbleTimer;let visualSprite=null;let visualUntil=0;let animationFrame=0;let roomTimer;
function clamp(n){return Math.max(0,Math.min(100,Math.round(n)))}
function level(){return 1+Math.floor(state.xp/35)}
function say(text,bubble="…"){ $("message").textContent=text;$("bubble").textContent=bubble;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>$("bubble").textContent="…",4500)}
function petFrames(){
 if(visualSprite&&Date.now()<visualUntil){
  if(visualSprite==="sleep")return ["sleep_1","sleep_2"];
  if(visualSprite==="happy")return ["happy_1","happy_2","happy_3"];
  if(visualSprite==="feed")return ["affection"];
  if(visualSprite==="train")return ["idle_2","idle_3","idle_4"];
  if(visualSprite==="play")return ["happy_1","happy_2","happy_3"];
 }
 if(state.energy<20)return ["tired"];
 if(state.hunger<25)return ["hungry"];
 if(state.bond<20)return ["sad"];
 return ["idle_1","idle_2","idle_3","idle_4"];
}
let wanderTimer=null;
function moveAldric(place){const stage=$("petStage"),scene=$("scene");if(!stage||!scene)return;const distance=Math.max(72,Math.min(150,scene.clientWidth*.31));const offset=place==="hearth"||place==="left"?-distance:place==="bed"||place==="right"?distance:0;stage.dataset.place=place;stage.style.left="50%";stage.style.setProperty("transform",`translateX(calc(-50% + ${offset}px))`,"important");stage.classList.toggle("walking",place!=="center");const label=$("placeLabel");if(label)label.textContent=place==="hearth"||place==="left"?"PRÈS DE LA CHEMINÉE":place==="bed"||place==="right"?"COIN REPOS":"TON PETIT REFUGE";}
function updatePet(){
 const pet=$("pet");if(!pet)return;
 const frames=petFrames();const frame=frames[animationFrame%frames.length];
 pet.style.backgroundImage="url('./assets/"+frame+".png')";
 pet.classList.toggle("pet-sleeping",frame.startsWith("sleep"));
 pet.classList.toggle("pet-happy",frame.startsWith("happy")||frame==="affection");
 pet.classList.toggle("pet-needs",["tired","hungry","sad"].includes(frame));
}

const realm={
 refuge:{name:"Château des Cendres",short:"Coin repos",image:"./assets/file_0000000046e881f495e9796edcb62f36.png",level:1,enemyHp:30,xp:15,gold:6,icon:"🏰",encounter:"Une ombre rôde dans la cour.",arrival:"Aldric retrouve la chaleur du Château des Cendres."},
 forest:{name:"Forêt des Murmures",short:"Sous les vieux arbres",image:"./assets/foret-des-murmures.svg",level:2,enemyHp:38,xp:22,gold:9,icon:"🌲",encounter:"Un loup de brume surgit entre les arbres.",arrival:"Les branches murmurent autour d’Aldric. La forêt l’accueille."},
 cemetery:{name:"Cimetière des Rois",short:"Nécropole oubliée",image:"./assets/cimetiere-des-rois.svg",level:4,enemyHp:48,xp:32,gold:14,icon:"⚰️",encounter:"Un chevalier sans visage se relève de sa tombe.",arrival:"Les pierres tombales s’ouvrent sous la lune. Aldric avance."},
 catacombs:{name:"Catacombes du Serment",short:"Sous Astréval",image:"./assets/catacombes-du-serment.svg",level:6,enemyHp:60,xp:45,gold:20,icon:"🕯️",encounter:"Un gardien des serments bloque le passage.",arrival:"Les torches bleues s’allument une à une dans les catacombes."}
};

function render(){
 updatePet();
 const region=realm[state.region]||realm.refuge;const scene=$("scene");if(scene)scene.style.backgroundImage=`url("${region.image}")`;const caption=scene?.querySelector(".scene-caption");if(caption)caption.textContent=region.name.toUpperCase();
 renderGear();
 const sleeping=Date.now()<(state.sleepUntil||0);const hint=$("energyHint");if(hint)hint.textContent=sleeping?"Aldric dort — récupération progressive":`Prochaine baisse dans ${Math.max(1,Math.ceil(28-(state.energyProgress||0)))} min`;
 for(const k of ["health","hunger","energy","bond"]){$(k+"Val").textContent=state[k]+"%";$(k+"Bar").style.width=state[k]+"%"}
 $("level").textContent=level();$("gold").textContent=state.gold;$("potions").textContent=state.potions;$("rations").textContent=state.rations;
 $("dayLabel").textContent="JOUR "+state.day;$("className").textContent=level()<2?"ÉCUYER":level()<4?"CHEVALIER":"VÉTÉRAN";
 $("forestStatus").textContent=level()>=2?"Les sentiers s’ouvrent à toi.":"À découvrir au niveau 2";
 $("forestBtn").disabled=level()<2;document.querySelectorAll("[data-region]").forEach(b=>{const r=realm[b.dataset.region];b.disabled=!r||level()<r.level;});$("questBtn").disabled=state.combat||state.energy<18||state.health<20;
 $("combat").classList.toggle("hidden",!state.combat);$("enemyHpText").textContent=state.enemyHp+" / 30";$("enemyBar").style.width=(state.enemyHp/30*100)+"%";
 const mood=state.health<30?"Il ne se sent pas très bien…":state.hunger<25?"Son ventre gargouille.":state.energy<20?"Il pique du nez.":state.bond>65?"Il est heureux de te retrouver !":state.bond>35?"Il semble apprécier ta présence.":"Il attend un peu d'attention.";
 $("mood").textContent=mood;
}
function persist(){localStorage.setItem("knightagotchi-save",JSON.stringify(state));render()}
function act(type){
 visualSprite=type==="sleep"?"sleep":type==="play"?"happy":type==="feed"?"feed":type==="train"?"train":null;
 visualUntil=Date.now()+6500;
 clearTimeout(roomTimer);
 moveAldric(type==="sleep"?"bed":type==="feed"?"hearth":"center");
 if(type==="feed"){roomTimer=setTimeout(()=>moveAldric("center"),9500)}
 if(type==="feed"){if(!state.rations){say("La sacoche est vide. Il faudra trouver des rations.","?");return}if(state.hunger>=96){say("Il n'a pas très faim pour le moment.","☺");return}state.rations--;state.hunger=clamp(state.hunger+32);state.health=clamp(state.health+3);state.bond=clamp(state.bond+3);say("Aldric dévore sa ration avec appétit !","♥")}
 if(type==="sleep"){if(state.energy>=95){say("Aldric est déjà en pleine forme.","Zz");return}state.sleepUntil=Date.now()+30*60000;state.sleepProgress=state.sleepProgress||0;visualSprite="sleep";visualUntil=state.sleepUntil;moveAldric("bed");say("Aldric s'installe dans son lit. Il récupère doucement pendant son sommeil.","Z z")}
 if(type==="play"){if(state.energy<12){say("Il est trop fatigué pour jouer. Laisse-le se reposer.","Zz");return}state.bond=clamp(state.bond+14);state.energy=clamp(state.energy-8);state.hunger=clamp(state.hunger-5);say("Vous passez un bon moment ensemble !","♥")}
 if(type==="train"){if(state.energy<18){say("Aldric manque d'énergie pour s'entraîner.","Zz");return}state.energy=clamp(state.energy-17);state.hunger=clamp(state.hunger-8);state.xp+=7;state.bond=clamp(state.bond+2);say("Un petit entraînement réussi : +7 expérience.","⚔")}
 persist();
}
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>act(b.dataset.action)));
$("pet").addEventListener("click",()=>{state.bond=clamp(state.bond+2);visualSprite="happy";visualUntil=Date.now()+2600;say("Aldric est content que tu viennes le voir.","♥");persist();});
document.querySelectorAll("[data-room]").forEach(b=>b.addEventListener("click",()=>visitRoom(b.dataset.room)));
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));["home","quest","bag","world"].forEach(t=>{const panel=$("panel-"+t);if(panel)panel.classList.toggle("hidden",t!==b.dataset.tab)});document.querySelector(".needs").classList.toggle("hidden",b.dataset.tab!=="home");document.querySelector(".care").classList.toggle("hidden",b.dataset.tab!=="home");document.querySelector(".pet-card").classList.toggle("hidden",b.dataset.tab!=="home")}));
$("questBtn").addEventListener("click",()=>{if(state.energy<18||state.health<20){say("Aldric doit d'abord reprendre des forces.","Zz");return}state.energy=clamp(state.energy-18);state.hunger=clamp(state.hunger-10);state.combat=true;const r=realm[state.region]||realm.refuge;state.enemyHp=r.enemyHp;say(r.encounter+" Aide Aldric !","!");persist()});
$("attackBtn").addEventListener("click",()=>{if(!state.combat)return;state.enemyHp=Math.max(0,state.enemyHp-12);if(state.enemyHp===0){state.combat=false;const r=realm[state.region]||realm.refuge;state.xp+=r.xp;state.gold+=r.gold;state.rations++;state.bond=clamp(state.bond+5);say("Victoire ! +"+r.xp+" XP, +"+r.gold+" pièces et une ration.","★")}else{state.health=clamp(state.health-8);say("Le squelette riposte. Encourage Aldric !","!");if(state.health===0){state.combat=false;state.health=35;say("Aldric est rentré au refuge, épuisé. Repose-le.","Zz")}}persist()});
$("forestBtn").addEventListener("click",()=>visitRegion("forest"));
document.querySelectorAll("[data-region]").forEach(b=>b.addEventListener("click",()=>visitRegion(b.dataset.region)));
function visitRegion(id){const r=realm[id];if(!r||level()<r.level){say("Ce lieu est encore trop dangereux pour Aldric.","🔒");return;}state.region=id;visualSprite="happy";visualUntil=Date.now()+2200;moveAldric("center");say(r.arrival,r.icon);persist();document.querySelector("[data-tab=home]").click();}


const gearCatalog=[
 {id:"bronze_helm",slot:"helmet",name:"Heaume de bronze",icon:"🪖",cost:8,desc:"Un casque ancien, solide et patiné."},
 {id:"steel_blade",slot:"weapon",name:"Lame d’acier",icon:"⚔️",cost:12,desc:"Une épée mieux équilibrée."},
 {id:"crimson_cape",slot:"cape",name:"Cape cramoisie",icon:"🧣",cost:10,desc:"Une cape rouge aux reflets grenat."},
 {id:"ranger_hood",slot:"helmet",name:"Capuche du veilleur",icon:"🏹",cost:22,desc:"Une capuche sombre brodée de runes forestières."},
 {id:"moonblade",slot:"weapon",name:"Lame lunaire",icon:"🌙",cost:38,desc:"Une lame pâle qui luit dans la Brume."},
 {id:"night_cloak",slot:"cape",name:"Manteau des ombres",icon:"🦇",cost:28,desc:"Un manteau tissé dans les fils de la nuit."},
 {id:"royal_circlet",slot:"helmet",name:"Diadème des anciens rois",icon:"👑",cost:55,desc:"Un insigne oublié de la maison d’Astréval."},
 {id:"ember_charm",slot:"charm",name:"Pendentif de braise",icon:"🔥",cost:18,desc:"Une petite flamme veille sur son porteur."},
 {id:"moss_shield",slot:"offhand",name:"Bouclier de ronce",icon:"🛡️",cost:32,desc:"Du bois ancien renforcé de fer noir."}
];
function renderGear(){
 const list=$("gearList");if(!list)return;
 list.innerHTML=gearCatalog.map(g=>{
  const owned=(state.ownedGear||[]).includes(g.id),equipped=state.equippedGear?.[g.slot]===g.id;
  return `<div class="gear-item"><span class="gear-icon">${g.icon}</span><div class="gear-copy"><b>${g.name}</b><small>${g.desc}</small><em>${equipped?"ÉQUIPÉ":owned?"DANS LA SACOCHE":g.cost+" pièces"}</em></div><button type="button" data-gear="${g.id}" ${equipped?"disabled":!owned&&state.gold<g.cost?"disabled":""}>${equipped?"Porté":owned?"Équiper":"Acheter"}</button></div>`;
 }).join("");
 const pet=$("pet");if(pet){for(const slot of ["helmet","weapon","cape","charm","offhand"]){pet.classList.toggle("gear-"+slot,(state.equippedGear?.[slot]||"starter")!=="starter");pet.dataset[slot]=state.equippedGear?.[slot]||"starter";}let overlay=pet.querySelector(".helmet-overlay");if(!overlay){overlay=document.createElement("img");overlay.className="helmet-overlay";overlay.alt="";overlay.draggable=false;pet.appendChild(overlay);}overlay.src=pet.dataset.helmet==="bronze_helm"?"./assets/aldric/aldric-bronze-helmet.png":"";overlay.hidden=pet.dataset.helmet!=="bronze_helm";let charm=pet.querySelector(".charm-overlay");if(!charm){charm=document.createElement("span");charm.className="charm-overlay";pet.appendChild(charm);}charm.textContent=pet.dataset.charm==="ember_charm"?"✦":"";}
}
$("gearList")?.addEventListener("click",e=>{
 const button=e.target.closest("[data-gear]");if(!button)return;
 const item=gearCatalog.find(g=>g.id===button.dataset.gear);if(!item)return;
 state.ownedGear=state.ownedGear||["starter"];state.equippedGear=state.equippedGear||{helmet:"starter",weapon:"starter",cape:"starter"};
 if(!state.ownedGear.includes(item.id)){if(state.gold<item.cost){say("Il manque quelques pièces à Aldric.","🪙");return;}state.gold-=item.cost;state.ownedGear.push(item.id);say(item.name+" ajouté à la sacoche !","★");}
 state.equippedGear[item.slot]=item.id;say(item.name+" équipé !","⚔");persist();
});

function applyElapsed(now=Date.now()){
 const elapsed=Math.max(0,Math.min(7*24*60*60*1000,now-(state.lastTick||now)));
 if(elapsed<1000)return;
 const minutes=elapsed/60000;const previousTick=state.lastTick||now;const sleepMinutes=Math.max(0,Math.min(minutes,((state.sleepUntil||0)-previousTick)/60000));const awakeMinutes=minutes-sleepMinutes;
 state.hungerProgress=(state.hungerProgress||0)+minutes;
 state.energyProgress=(state.energyProgress||0)+awakeMinutes;state.sleepProgress=(state.sleepProgress||0)+sleepMinutes;const recovery=Math.floor(state.sleepProgress/4);state.sleepProgress%=4;state.energy=clamp(state.energy+recovery);
 state.dayProgress=(state.dayProgress||0)+minutes;
 const hungerLoss=Math.floor(state.hungerProgress/18);state.hungerProgress%=18;
 const energyLoss=Math.floor(state.energyProgress/28);state.energyProgress%=28;
 state.hunger=clamp(state.hunger-hungerLoss);
 state.energy=clamp(state.energy-energyLoss);if(now>=(state.sleepUntil||0)){state.sleepUntil=0;visualSprite=null;}
 const days=Math.floor(state.dayProgress/1440);state.dayProgress%=1440;state.day+=days;
 if(state.hunger<12||state.energy<10){state.healthProgress=(state.healthProgress||0)+minutes;const loss=Math.floor(state.healthProgress/180);state.healthProgress%=180;state.health=clamp(state.health-loss)}else{state.healthProgress=0}
 state.lastTick=now;
 if(minutes>=30){$("message").textContent="Pendant ton absence, Aldric a attendu près du feu."}
 localStorage.setItem("knightagotchi-save",JSON.stringify(state));
}
function updateClock(){
 const hour=new Date().getHours();
 $("weather").textContent=hour<6?"☾ NUIT CALME":hour<11?"☀ AUBE PAISIBLE":hour<18?"✦ JOUR TRANQUILLE":hour<21?"☀ CRÉPUSCULE":"☾ NUIT CALME";
}

applyElapsed();updateClock();render();persist();
setInterval(()=>{applyElapsed();updateClock();render();},60000);
setInterval(()=>{animationFrame++;if(Date.now()>=visualUntil)visualSprite=null;updatePet();},520);
const idleLines=[["Aldric observe les flammes danser.","✦"],["Un petit courant d’air traverse la chambre.","…"],["Aldric vérifie que son épée est toujours là.","⚔"],["Il regarde la lune par la fenêtre.","☾"]];
setInterval(()=>{if(!visualSprite||Date.now()>=visualUntil){const line=idleLines[Math.floor(Math.random()*idleLines.length)];$("bubble").textContent=line[1];$("message").textContent=line[0];}},19000);
function startWandering(){clearInterval(wanderTimer);let destination=0;const stops=["hearth","bed","center"];const wander=()=>{if(visualSprite&&Date.now()<visualUntil)return;moveAldric(stops[destination]);destination=(destination+1)%stops.length;};setTimeout(wander,1800);wanderTimer=setInterval(wander,7200);}
function visitRoom(place){clearTimeout(roomTimer);visualSprite=null;moveAldric(place);say(place==="bed"?"Aldric rejoint son coin repos.":"Aldric vient se réchauffer près du feu.",place==="bed"?"Zz":"♥");}
startWandering();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));