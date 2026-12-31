(function(){
"use strict";
const root=document.getElementById("notation");
if(!root)return;
const q=id=>document.getElementById(id);
const names=["До","Ре","Ми","Фа","Соль","Ля","Си"];
const offsets=[0,2,4,5,7,9,11];
const tr=(ru,kk)=>document.documentElement.lang==="kk"?kk:ru;
let step=-1,answered=false,total=0,right=0;
function pitch(clef,step){const i=step+(clef==="treble"?2:4);return {name:i%7,midi:(clef==="treble"?60:36)+12*Math.floor(i/7)+offsets[i%7]};}
function score(){q("ntScore").textContent=tr("Правильные ответы: ","Дұрыс жауаптар: ")+right+" / "+total;}
function next(){let old=step;do{step=Math.floor(Math.random()*9);}while(step===old);answered=false;const treble=q("ntClef").value==="treble";q("ntTreble").style.display=treble?"":"none";q("ntBass").style.display=treble?"none":"";q("ntNote").setAttribute("transform","translate(0 "+(100-step*8)+")");q("ntFeedback").textContent="";q("ntAnswers").querySelectorAll("button").forEach(b=>{b.disabled=false;});}
names.forEach((name,i)=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=()=>{if(answered)return;answered=true;total++;const correct=pitch(q("ntClef").value,step).name;if(i===correct)right++;q("ntFeedback").textContent=i===correct?tr("Верно!","Дұрыс!"):tr("Правильный ответ: ","Дұрыс жауап: ")+names[correct];q("ntAnswers").querySelectorAll("button").forEach(b=>{b.disabled=true;});score();};q("ntAnswers").append(b);});
q("ntNext").onclick=next;q("ntClef").onchange=next;
q("ntHear").onclick=async()=>{try{const ctx=await getAudio();stopTones();tone(ctx,frequency(pitch(q("ntClef").value,step).midi),ctx.currentTime,.7);}catch(e){q("ntFeedback").textContent=tr("Звук недоступен.","Дыбыс қолжетімсіз.");}};
q("ntReset").onclick=()=>{total=right=0;next();score();};
new MutationObserver(()=>{score();q("ntFeedback").textContent="";}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
next();score();
})();