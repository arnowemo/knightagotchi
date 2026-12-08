import test from "node:test";import assert from "node:assert/strict";import {readFileSync,existsSync} from "node:fs";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
test("l’application référence ses fichiers essentiels",()=>{for(const path of ["style.css","app.js","manifest.webmanifest","sw.js","assets/knight.svg","assets/corvin.svg","assets/refuge-bg.webp","assets/ruins.svg","assets/crest.svg"])assert.ok(existsSync(new URL("../"+path,import.meta.url)),path+" manquant")});
test("la page expose les vues et commandes principales",()=>{for(const token of ["view-refuge","view-journal","view-sac","view-monde","data-action=\"feed\"","data-action=\"rest\"","data-action=\"pet\"","data-action=\"train\""])assert.ok(html.includes(token),token+" absent")});
test("les animations utilisent le sprite-sheet original de Corvin",()=>{const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");assert.ok(js.includes("spriteFrames"));assert.ok(js.includes("updateSprite"));assert.ok(css.includes("assets/corvin-sprites.webp"))});
test("les fonctions de progression et de forge sont présentes",()=>{const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");for(const token of ["dailyClaimed","weaponLevel","function buy","guarded","claimDaily"])assert.ok(js.includes(token),token+" absent")});
test("les vues de jeu disposent de décors par région",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");for(const token of ["foret-des-murmures.svg","cimetiere-des-rois.svg","chateau-des-cendres.svg"])assert.ok(css.includes(token),token+" absent")});
test("le manifeste décrit une application française installable",()=>{const manifest=JSON.parse(readFileSync(new URL("../manifest.webmanifest",import.meta.url),"utf8"));assert.equal(manifest.lang,"fr");assert.equal(manifest.display,"standalone")});
test("les fonctions avancées sont présentes",()=>{const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");for(const token of ["forgeArmor","exportSave","importSave","skill","dailyStartKills","achievementText"])assert.ok(js.includes(token),token+" absent")});
test("le service worker met en cache les sprites et les décors",()=>{const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");for(const token of ["idle_1.png","happy_1.png","foret-des-murmures.svg","cimetiere-des-rois.svg"])assert.ok(sw.includes(token),token+" absent")});

test("la carte propose les catacombes comme région de haut niveau",()=>{assert.ok(html.includes('data-place="crypt"'));const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(js.includes("crypt:6"));assert.ok(js.includes("LES CATACOMBES DU SERMENT"))});

test("le journal relie les chroniques et le boss final",()=>{assert.ok(html.includes('id="achievementText"'));assert.ok(html.includes('id="bossQuest"'));const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");for(const token of ["Le Seigneur des Catacombes","bossDefeated","enemyBoss","bossQuest"])assert.ok(js.includes(token),token+" absent")});
test("toutes les ressources précachées existent",()=>{const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");const matches=[...sw.matchAll(/"\.\/([^\"]+)"/g)];for(const m of matches)assert.ok(existsSync(new URL("../"+m[1],import.meta.url)),m[1]+" absent du cache")});

test("les conditions météo ont leurs effets visuels",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");assert.ok(html.includes("weather-fx"));const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(js.includes("dataset.weather=mode"));const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");for(const token of ["data-weather=\"pluie\"","data-weather=\"brume\"","data-weather=\"cendres\""])assert.ok(css.includes(token),token+" absent")});

test("les améliorations de lame augmentent les dégâts normaux",()=>{const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(js.includes("state.enemy-((guarded?17:12)+(state.weaponLevel*4))"))});

test("la progression affiche l’expérience vers le prochain niveau",()=>{assert.ok(html.includes('id="xpBar"'));assert.ok(html.includes('id="xpText"'));const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(js.includes("state.xp%40/40*100"))});

test("Corvin utilise le nouveau sprite original dans tous ses états",()=>{const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(js.includes("spriteFrames"));assert.ok(js.includes("fight:[[3,2],[3,3]]"));const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");assert.ok(html.includes('id="petSprite"'))});

test("les trois territoires maudits remplacent le décor du refuge",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");for(const token of ['.scene[data-place="forest"]:before','.scene[data-place="grave"]:before','.scene[data-place="crypt"]:before'])assert.ok(css.includes(token),token+" absent")});

test("l’interface Tamagotchi affiche humeur et raccourcis des régions",()=>{assert.ok(html.includes("mood-strip"));assert.ok(html.includes("region-strip"))});
test("le service worker précache le sprite-sheet original de Corvin",()=>{const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");assert.ok(sw.includes("corvin-sprites.webp"))});

test("le chevalier conserve le ratio pixel art et des animations distinctes",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");assert.ok(css.includes("background-size:400% 400%"));assert.ok(css.includes("image-rendering:pixelated"));assert.ok(css.includes(".pet.walk"));assert.ok(css.includes(".pet.sleep"))});

test("les quatre régions utilisent leurs décors dédiés",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");for(const place of ["refuge","forest","grave","crypt"])assert.ok(css.includes('.scene[data-place="'+place+'"]'));assert.ok(app.includes('dataset.place=state.place'))});
test("les poses de Corvin correspondent aux lignes du sprite-sheet",()=>{const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(app.includes('happy:[[2,0],[2,1]]'));assert.ok(app.includes('sleep:[[2,2],[2,3]]'));assert.ok(app.includes('fight:[[3,2],[3,3]]'))});


test("les quatre lieux utilisent des fonds raster illustrés présents dans le projet",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");for(const asset of ["refuge-illustrated.webp","forest-scene-192.webp","graveyard-scene-192.webp","crypt-scene-192.webp"]){assert.ok(existsSync(new URL("../assets/"+asset,import.meta.url)),asset+" manquant");assert.ok(css.includes(asset),asset+" absent du style");assert.ok(sw.includes(asset),asset+" absent du cache") }});

test("Corvin est directement interactif comme compagnon virtuel",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");const js=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(html.includes('id="petWrap" role="button"'));assert.ok(js.includes('function comfortCorvin()'));assert.ok(js.includes('action("pet")'));assert.ok(js.includes('addEventListener("keydown"'))});
test("les quatre décors sont des images indépendantes du sprite animé",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");for(const token of ['url("assets/refuge-illustrated.webp")','url("assets/forest-scene-192.webp")','url("assets/graveyard-scene-192.webp")','url("assets/crypt-scene-192.webp")'])assert.ok(css.includes(token),token+" absent");assert.ok(css.includes(".scene .pet-wrap{z-index:2"))});

test("les décors illustrés sont lissés indépendamment du rendu pixel-art du chevalier",()=>{const css=readFileSync(new URL("../style.css",import.meta.url),"utf8");assert.ok(css.includes(".scene:before{background-size:cover;image-rendering:auto;"));assert.ok(css.includes(".scene .pet .sprite-frame{image-rendering:pixelated"))});
