(function(){
const root=document.getElementById("curriculum");if(!root)return;
const q=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==="kk"?b:a;
const topics=[
["Певческая осанка и свободное дыхание","Әншілік дене қалпы және еркін тыныс","Спокойный вдох, ровный выдох, короткие фразы","Тыныш дем алу, біркелкі дем шығару, қысқа фразалар"],
["Мягкое начало звука","Дыбысты жұмсақ бастау","Удобные ноты без форсирования","Күшенбей ыңғайлы ноталарды айту"],
["Интонация и слух","Интонация және есту","Повторение мотивов и интервалы","Әуендерді қайталау және интервалдар"],
["Дикция и артикуляция","Дикция және артикуляция","Гласные, согласные, текст в ритме","Дауысты, дауыссыз дыбыстар, мәтін ырғағы"],
["Ритм и фразировка","Ырғақ және фразалау","Пульс, дыхание по фразам","Пульс, фраза бойынша тыныс алу"],
["Резонанс и регистры","Резонанс және регистрлер","Плавные переходы в удобном диапазоне","Ыңғайлы диапазонда бірқалыпты ауысу"],
["Работа над репертуаром","Репертуармен жұмыс","Текст, интонация, музыкальный образ","Мәтін, интонация, музыкалық бейне"],
["Исполнительская выразительность","Орындаушылық мәнерлілік","Динамика, смысл, сценическое внимание","Динамика, мағына, сахналық назар"]
];
let rows=[];
function generate(){const weeks=Number(q("cpWeeks").value),hours=Number(q("cpHours").value),level=Number(q("cpLevel").value);rows=Array.from({length:weeks},(_,i)=>({week:i+1,hours,topic:i===0?-1:i===weeks-1?-2:Math.min(7,Math.floor((i-1)*8/Math.max(1,weeks-2))),level}));render()}
function data(r){if(r.topic===-1)return [tr("Начальная диагностика","Бастапқы диагностика"),tr("Наблюдение дыхания, слуха и удобного диапазона","Тыныс алу, есту және ыңғайлы диапазонды бақылау")];if(r.topic===-2)return [tr("Итоговое занятие","Қорытынды сабақ"),tr("Повторение исходных заданий и сравнение результатов","Бастапқы тапсырмаларды қайталау және нәтижелерді салыстыру")];const t=topics[r.topic];return [tr(t[0],t[1]),tr(t[2],t[3])+(r.level===0?tr(". Короткие задания по показу.",". Үлгі бойынша қысқа тапсырмалар."):r.level===1?tr(". Самостоятельное повторение и перенос в репертуар.",". Өздігінен қайталау және репертуарда қолдану."):tr(". Самостоятельный анализ и работа над нюансами.",". Өздігінен талдау және орындау реңктерімен жұмыс."))]}
function render(){const host=q("cpTable");host.replaceChildren();if(!rows.length)return;const table=document.createElement("table");table.style.width="100%";const head=table.createTHead().insertRow();[tr("Неделя","Апта"),tr("Часы","Сағат"),tr("Тема","Тақырып"),tr("Практическая задача","Практикалық міндет")].forEach(v=>{const th=document.createElement("th");th.textContent=v;head.append(th)});const body=table.createTBody();rows.forEach(r=>{const row=body.insertRow();[r.week,r.hours,...data(r)].forEach(v=>row.insertCell().textContent=v)});host.append(table);q("cpTotal").textContent=tr("Всего учебных часов: ","Жалпы оқу сағаты: ")+rows.reduce((a,r)=>a+r.hours,0)}
q("cpGenerate").onclick=generate;q("cpExport").onclick=()=>{if(!rows.length)return;const csv=[[tr("Неделя","Апта"),tr("Часы","Сағат"),tr("Тема","Тақырып"),tr("Практическая задача","Практикалық міндет")],...rows.map(r=>[r.week,r.hours,...data(r)])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(";")).join("\r\n");const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="voicelab-curriculum.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});generate();
})();