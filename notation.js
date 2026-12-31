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
(function(){
const root=document.getElementById("notation");if(!root)return;
const tr=(a,b)=>document.documentElement.lang==="kk"?b:a;
const tasks=[
{ru:"Интервалы",kk:"Интервалдар",items:[[3,"Малая терция","Кіші терция"],[4,"Большая терция","Үлкен терция"],[5,"Чистая кварта","Таза кварта"],[7,"Чистая квинта","Таза квинта"],[12,"Октава","Октава"]]},
{ru:"Трезвучия",kk:"Үшдыбыстар",items:[[[0,4,7],"Мажорное","Мажорлық"],[[0,3,7],"Минорное","Минорлық"],[[0,3,6],"Уменьшённое","Кішірейтілген"],[[0,4,8],"Увеличенное","Ұлғайтылған"]]},
{ru:"Ритмические рисунки",kk:"Ырғақтық өрнектер",items:[[[0,1,2,3],"♩ ♩ ♩ ♩","♩ ♩ ♩ ♩"],[[0,.5,1,2,3],"♫ ♩ ♩ ♩","♫ ♩ ♩ ♩"],[[0,1,1.5,2,3],"♩ ♫ ♩ ♩","♩ ♫ ♩ ♩"],[[0,1,2,2.5,3],"♩ ♩ ♫ ♩","♩ ♩ ♫ ♩"]]}
];
const panel=document.createElement("div");panel.className="panel";root.append(panel);
const heading=document.createElement("h3"),mode=document.createElement("select"),label=document.createElement("label"),play=document.createElement("button"),next=document.createElement("button"),answers=document.createElement("div"),status=document.createElement("p"),score=document.createElement("p");
label.append(mode);panel.append(heading,label,play,next,answers,status,score);status.setAttribute("role","status");answers.style.cssText="display:flex;flex-wrap:wrap;gap:8px";play.type=next.type="button";
tasks.forEach((t,i)=>{const o=document.createElement("option");o.value=String(i);mode.append(o)});
let selected=0,base=60,done=false,heard=false,total=0,right=0,generation=0;
const task=()=>tasks[Number(mode.value)];
function render(){heading.textContent=tr("Слуховые задания","Есту тапсырмалары");tasks.forEach((t,i)=>{mode.options[i].textContent=tr(t.ru,t.kk)});play.textContent=tr("Прослушать задание","Тапсырманы тыңдау");next.textContent=tr("Новое задание","Жаңа тапсырма");answers.replaceChildren();task().items.forEach((item,i)=>{const b=document.createElement("button");b.type="button";b.textContent=tr(item[1],item[2]);b.disabled=done||!heard;b.onclick=()=>{if(done||!heard)return;done=true;total++;if(i===selected)right++;status.textContent=i===selected?tr("Верно!","Дұрыс!"):tr("Правильный ответ: ","Дұрыс жауап: ")+tr(task().items[selected][1],task().items[selected][2]);render()};answers.append(b)});score.textContent=tr("Правильные ответы: ","Дұрыс жауаптар: ")+right+" / "+total;}
function reset(){generation++;try{stopTones()}catch{}selected=Math.floor(Math.random()*task().items.length);base=55+Math.floor(Math.random()*10);done=heard=false;status.textContent="";render();}
play.onclick=async()=>{const token=++generation;heard=false;render();try{const ctx=await getAudio();if(token!==generation)return;stopTones();const t=ctx.currentTime+.08,item=task().items[selected][0],m=Number(mode.value);let duration;if(m===0){tone(ctx,frequency(base),t,.55);tone(ctx,frequency(base+item),t+.65,.55);duration=1300;}else if(m===1){item.forEach(n=>tone(ctx,frequency(base+n),t,.85,.045));duration=1000;}else{item.forEach(n=>tone(ctx,frequency(72),t+n*.5,.14,.07,"click"));duration=2100;}setTimeout(()=>{if(token===generation){heard=true;render()}},duration)}catch{status.textContent=tr("Звук недоступен.","Дыбыс қолжетімсіз.")}};
next.onclick=reset;mode.onchange=()=>{total=right=0;reset()};new MutationObserver(()=>{status.textContent="";render()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});reset();
})();