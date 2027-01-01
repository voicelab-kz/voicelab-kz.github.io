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
(function(){
const root=document.getElementById("notation");if(!root)return;
const tr=(a,b)=>document.documentElement.lang==="kk"?b:a;
const panel=document.createElement("div");panel.className="panel";root.append(panel);
const h=document.createElement("h3"),info=document.createElement("p"),key=document.createElement("select"),staff=document.createElement("div"),status=document.createElement("p"),result=document.createElement("p"),buttons=document.createElement("div");
const listen=document.createElement("button"),start=document.createElement("button"),stop=document.createElement("button"),next=document.createElement("button");
buttons.className="vl-actions";buttons.append(listen,start,stop,next);panel.append(h,info,key,staff,buttons,status,result);status.setAttribute("role","status");
[listen,start,stop,next].forEach(b=>b.type="button");
[["60","До первой октавы","Бірінші октава до"],["48","До малой октавы","Кіші октава до"]].forEach(v=>{const o=document.createElement("option");o.value=v[0];key.append(o)});
const patterns=[[0,1,2,1,0],[0,2,4,2,0],[2,1,0,1,2],[0,1,3,2,0],[4,3,2,1,0]],semi=[0,2,4,5,7],names=["До","Ре","Ми","Фа","Соль"];
let pattern=0,token=0,stream=null,source=null,frame=0,timer=0,active=-1,busy=false;
function draw(){const bass=key.value==="48";let svg='<svg viewBox="0 0 420 155" style="width:100%;max-width:600px" role="img" aria-label="'+tr("Мелодия","Әуен")+'">';for(let i=0;i<5;i++){let y=35+i*16;svg+='<path d="M15 '+y+'H405" stroke="currentColor"/>'}svg+='<text x="22" y="88" font-size="60" fill="currentColor">'+(bass?"𝄢":"𝄞")+'</text>';patterns[pattern].forEach((n,i)=>{const x=105+i*65,y=(bass?75:115)-n*8;if(y===115||y===19)svg+='<path d="M'+(x-15)+' '+y+'h30" stroke="currentColor"/>';if(i===active)svg+='<rect x="'+(x-25)+'" y="8" width="50" height="135" rx="8" fill="#258e9b" opacity=".2"/>';svg+='<ellipse cx="'+x+'" cy="'+y+'" rx="10" ry="6" fill="currentColor"/><path d="M'+(x+9)+' '+y+'v-30" stroke="currentColor" stroke-width="2"/>'});staff.innerHTML=svg+"</svg>";}
function labels(){h.textContent=tr("Пение с листа","Нотадан ән айту");info.textContent=tr("Пять нот, темп 60. Сначала прочитайте мелодию, при необходимости прослушайте её. Затем спойте по выделяемым нотам. Допуск ±50 центов.","Бес нота, екпін 60. Әуенді оқып, қажет болса тыңдаңыз. Содан кейін белгіленген ноталарды айтыңыз. Ауытқу ±50 цент.");key.options[0].textContent=tr("До первой октавы","Бірінші октава до");key.options[1].textContent=tr("До малой октавы","Кіші октава до");listen.textContent=tr("Прослушать мелодию","Әуенді тыңдау");start.textContent=tr("Петь с микрофоном","Микрофонмен ән айту");stop.textContent=tr("Стоп","Тоқтату");next.textContent=tr("Новая мелодия","Жаңа әуен");draw();}
function cleanup(){token++;clearTimeout(timer);cancelAnimationFrame(frame);if(source){source.disconnect();source=null}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}busy=false;active=-1;start.disabled=false;key.disabled=false;draw();}
function quiet(){["voiceStop","intStop","practiceStop","kidsStop","recStop","labBreathStop"].forEach(id=>document.getElementById(id)?.click());try{stopMetro();stopTones()}catch{}}
stop.onclick=()=>{cleanup();stopTones();status.textContent=tr("Остановлено","Тоқтатылды")};
next.onclick=()=>{stop.onclick();pattern=(pattern+1+Math.floor(Math.random()*(patterns.length-1)))%patterns.length;result.textContent="";draw()};
key.onchange=()=>{stop.onclick();result.textContent="";draw()};
listen.onclick=async()=>{cleanup();quiet();const t=token;try{const ctx=await getAudio();if(t!==token)return;patterns[pattern].forEach((n,i)=>tone(ctx,frequency(Number(key.value)+semi[n]),ctx.currentTime+.1+i,.8));status.textContent=tr("Эталонная мелодия","Үлгі әуен")}catch{status.textContent=tr("Звук недоступен","Дыбыс қолжетімсіз")}};
start.onclick=async()=>{cleanup();quiet();const t=token;busy=true;start.disabled=key.disabled=true;result.textContent="";status.textContent=tr("Разрешите доступ к микрофону","Микрофонға рұқсат беріңіз");try{const ctx=await getAudio();const media=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(t!==token){media.getTracks().forEach(x=>x.stop());return}stream=media;source=ctx.createMediaStreamSource(media);const a=ctx.createAnalyser();a.fftSize=4096;source.connect(a);const buf=new Float32Array(4096),counts=patterns[pattern].map(()=>[0,0,0]);const begin=performance.now()+3000;let last=0;function tick(now){if(t!==token)return;const elapsed=now-begin;if(elapsed<0){status.textContent=tr("Приготовьтесь: ","Дайындалыңыз: ")+Math.ceil(-elapsed/1000)}else if(elapsed>=5000){const summary=counts.map((c,i)=>names[patterns[pattern][i]]+": "+(c[1]?Math.round(100*c[2]/c[1])+"% ("+c[1]+"/"+c[0]+")":tr("нет сигнала","сигнал жоқ")));cleanup();status.textContent=tr("Попытка завершена","Әрекет аяқталды");result.textContent=tr("Точность среди распознанных отсчётов (распознано/всего): ","Танылған өлшемдердің дәлдігі (танылған/барлығы): ")+summary.join(" · ");return}else{const i=Math.floor(elapsed/1000);if(active!==i){active=i;draw()}status.textContent=tr("Пойте выделенную ноту","Белгіленген нотаны айтыңыз");if(now-last>=120){last=now;const c=counts[i];c[0]++;a.getFloatTimeDomainData(buf);const hz=pitchVL(buf,ctx.sampleRate);if(hz>0){c[1]++;const cents=1200*Math.log2(hz/frequency(Number(key.value)+semi[patterns[pattern][i]]));if(Math.abs(cents)<=50)c[2]++}}}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}catch{if(t===token){cleanup();status.textContent=tr("Микрофон недоступен","Микрофон қолжетімсіз")}}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop.onclick()});window.addEventListener("pagehide",()=>{cleanup();stopTones()});document.addEventListener("click",e=>{if(busy&&!panel.contains(e.target)&&e.target.closest("button"))stop.onclick()});new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});labels();
})();