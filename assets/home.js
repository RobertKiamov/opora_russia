'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const leadForm=$('#oporaLeadForm');
if(leadForm){
 const leadStatus=$('#leadStatus'),leadSubmit=$('#leadSubmit');
 leadForm.addEventListener('submit',async e=>{
  e.preventDefault();
  if(leadSubmit.disabled||!leadForm.reportValidity())return;
  if(!$('#leadConsent').checked){leadStatus.textContent='Подтвердите согласие на обработку персональных данных.';leadStatus.className='lead-status error';return}
  const payload={name:$('#leadName').value.trim(),contact:$('#leadContact').value.trim(),company:$('#leadCompany').value.trim(),need:$('#leadNeed').value.trim()||'Запрос на демо ERP и CRM.',consent:true,website:leadForm.elements.website.value,websitePage:location.origin+location.pathname,websiteReferrer:document.referrer.split(/[?#]/)[0]||''};
  if(!payload.name||!payload.contact){leadStatus.textContent='Заполните имя и контакт для связи.';leadStatus.className='lead-status error';return}
  leadSubmit.disabled=true;leadSubmit.textContent='Отправляем…';leadStatus.textContent='';leadStatus.className='lead-status';
  try{
   const response=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   let result={};try{result=await response.json()}catch(_){ }
   if(!response.ok||result.ok!==true||result.telegram!==true)throw new Error(result.message||'Сервер не принял заявку. Попробуйте ещё раз или напишите в Telegram.');
   leadForm.reset();leadStatus.textContent='Заявка отправлена. Спасибо! Мы свяжемся с вами по указанному контакту.';leadStatus.className='lead-status success';
   window.trackOpora?.('lead_success','form');
  }catch(err){leadStatus.textContent=err.message||'Не удалось отправить заявку. Попробуйте ещё раз или напишите в Telegram.';leadStatus.className='lead-status error'}
  finally{leadSubmit.disabled=false;leadSubmit.textContent='Запросить демо ↗'}
 });
}

const D={
'Обзор':{k:[['Выручка за месяц','4,82 млн ₽','+8% к прошлому'],['Заказы','312','+24'],['Остатки','1 248 поз.','12 на исходе','n'],['Дебиторка','640 тыс. ₽','3 просрочено','n']],c:'Продажи по месяцам',b:[38,44,41,52,49,58,55,63,60,71,68,80],h:['Заказ','Клиент','Сумма','Статус'],r:[['№1042','Кафе «Лето»','86 400 ₽',['В цехе','w2']],['№1041','Клиент Б','214 000 ₽',['Оплачен','']],['№1040','Клиент В','39 900 ₽',['Отгрузка','w2']],['№1039','Клиент Г','128 500 ₽',['Оплачен','']]]},
'Продажи':{k:[['Новые заявки','87','за неделю'],['В работе','34','сделки'],['Выиграно','21','за неделю'],['Средний чек','46 300 ₽','']],c:'Заявки по неделям',b:[30,42,36,50,47,61,58,74],h:['Сделка','Менеджер','Сумма','Этап'],r:[['№1042, 24 стула','Алина','86 400 ₽',['В цехе','w2']],['Замер, кухня','Иван','95 000 ₽',['Замер','w2']],['Партия 200 шт.','Алина','540 000 ₽',['Оплата','']],['Сервис-контракт','Ольга','72 000 ₽',['Новая','']]]},
'Производство':{k:[['Заказ №1042','24 стула','Кафе «Лето»'],['Готово','16 шт.','можно отгрузить'],['В работе','8 шт.','сборка и упаковка'],['Срок отгрузки','18 мая','по плану']],c:'Выпуск по сменам',b:[4,3,5,4],h:['Этап','План','Факт','Статус'],r:[['Раскрой','24','24',['Готово','']],['Покраска','24','24',['Готово','']],['Сборка','24','20',['В работе','w2']],['Упаковка','24','16',['В работе','w2']]]},
'Склад':{k:[['Позиций','1 248',''],['Резерв','214','под заказы'],['Ниже минимума','12','нужна закупка','n'],['Расхождения','2','при инвентаризации','n']],c:'Движение за 12 дней',b:[55,48,62,40,58,66,45,52,70,60,49,64],h:['Товар','Остаток','Мин.','Статус'],r:[['Фурнитура A-12','340','100',['В норме','']],['Плита 18 мм','48','60',['Заказать','r']],['Кромка белая','120','80',['В норме','']],['Крепёж К-5','22','50',['Заказать','r']]]},
'Финансы':{k:[['Поступления','3,9 млн ₽','месяц'],['Расходы','2,7 млн ₽','месяц'],['Дебиторка','640 тыс. ₽','3 просрочено','n'],['Кредиторка','410 тыс. ₽','к оплате']],c:'Движение денег',b:[46,52,40,58,63,50,68,60,72,66,78,70],h:['Документ','Контрагент','Сумма','Статус'],r:[['Счёт 218','Клиент А','86 400 ₽',['Ожидает','w2']],['Счёт 217','Клиент Б','214 000 ₽',['Оплачен','']],['Счёт 211','Клиент Д','54 000 ₽',['Просрочен','r']],['Поставщик 9','Поставщик 1','120 000 ₽',['К оплате','w2']]]},
'Закупки':{k:[['Заказов поставщикам','9','активных'],['В пути','4','поставки'],['Ожидают','3','просрочка','n'],['Потребность','18 поз.','по минимумам']],c:'Закупки по неделям',b:[35,50,44,60,52,48,66,58],h:['Заказ','Поставщик','Сумма','Статус'],r:[['П-31','Поставщик 1','240 000 ₽',['В пути','w2']],['П-30','Поставщик 2','88 000 ₽',['Получен','']],['П-29','Поставщик 3','156 000 ₽',['Задержка','r']],['П-28','Поставщик 1','64 000 ₽',['Получен','']]]},
'Аналитика':{k:[['Валовая прибыль','1,4 млн ₽','месяц'],['Маржа','29%','по всем заказам'],['Топ-клиентов','5','дают 41% выручки'],['Оборот склада','18 дн.','средний']],c:'Маржа по месяцам',b:[24,26,25,28,27,30,29,31,28,30,32,29],h:['Направление','Выручка','Маржа','Тренд'],r:[['Направление 1','2,1 млн ₽','31%',['Растёт','']],['Направление 2','1,6 млн ₽','27%',['Стабильно','w2']],['Направление 3','0,9 млн ₽','22%',['Снижается','r']],['Направление 4','0,2 млн ₽','35%',['Растёт','']]]}};
const R=(n,el)=>{const d=D[n],mx=Math.max(...d.b);el.innerHTML=`<div class="kp">${d.k.map((k,i)=>`<div class="kc" style="--i:${i}"><small>${k[0]}</small><strong>${k[1]}</strong><span class="${k[3]||''}">${k[2]}</span></div>`).join('')}</div><div class="pn"><div class="bx"><h4>${d.c}</h4><div class="ch" role="img" aria-label="${d.c}">${d.b.map((v,i)=>`<i style="height:${v/mx*100}%;--i:${i}"></i>`).join('')}</div></div><div class="bx"><h4>Последние записи</h4><div class="tw"><table><tr>${d.h.map(x=>`<th>${x}</th>`).join('')}</tr>${d.r.map(r=>`<tr>${r.map(c=>Array.isArray(c)?`<td><span class="st ${c[1]}">${c[0]}</span></td>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div></div></div><p class="note">Данные и названия в демо вымышлены.</p>`;if(n==='Производство')el.querySelectorAll('.ch i').forEach((a,i)=>{a.textContent=d.b[i];a.title='Смена '+(i+1)+' · '+d.b[i]+' шт.'})};

Object.keys(D).forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('role','tab');b.setAttribute('aria-controls','demoUI');b.setAttribute('aria-selected',!i);b.onclick=()=>{$$('#tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));R(n,$('#demoUI'))};$('#tabs').append(b)});
R('Обзор',$('#demoUI'));

const menu = document.getElementById('sections');
const toggle = document.querySelector('.toggle');
function setOpen(value) {
  toggle.setAttribute('aria-expanded',String(value));
  menu.hidden=!value;
}
toggle.addEventListener('click',()=>setOpen(menu.hidden));
document.addEventListener('click',event=>{
  if(!toggle.contains(event.target)) setOpen(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !menu.hidden){setOpen(false);toggle.focus()}
});
