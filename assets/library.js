'use strict';
const search = document.querySelector('#find');
if(search){
  const count = document.querySelector('#count');
  const groups = [...document.querySelectorAll('.group')];
  const clean = s => s.toLowerCase().replaceAll('ё','е').replace(/1c/g,'1с').replaceAll('срм','crm');
  const entries = [...document.querySelectorAll('.group .entry')].map(a=>[a,clean(a.textContent+' '+a.closest('.group').querySelector('h2').textContent)]);
  function filter(){
    const words = clean(search.value).trim().split(/\s+/);
    let shown=0;
    for(const [a,s] of entries){
      a.hidden=!words.every(w=>s.includes(w));
      if(!a.hidden) shown++;
    }
    for(const group of groups){
      group.hidden=!group.querySelector('.entry:not([hidden])');
      const link=document.querySelector('.sections a[href="#'+group.id+'"]');
      if(link) link.hidden=group.hidden;
    }
    count.textContent=shown ? 'Найдено '+shown+' из '+entries.length : 'Совпадений нет. Попробуйте другое слово.';
  }
  search.closest('.tools').hidden=false;
  search.addEventListener('input',filter);
  window.addEventListener('pageshow',filter);
  filter();
}
const checklist = document.querySelector('.check');
if(checklist){
  const checks = [...checklist.querySelectorAll('input')];
  const state = document.querySelector('#progress');
  const update=()=>{state.textContent='Готово '+checks.filter(c=>c.checked).length+' из '+checks.length};
  checklist.addEventListener('change',update);
  document.querySelector('#download').addEventListener('click',()=>{
    const article = document.querySelector('article');
    const parts = [document.querySelector('h1').textContent, document.querySelector('.intro').textContent];
    for(const el of article.querySelectorAll('h2,p:not(.meta),label')){
      parts.push((el.matches('label')?(el.querySelector('input').checked?'[x] ':'[ ] '):'')+el.textContent.trim());
    }
    parts.push('ОПОРА · '+document.querySelector('link[rel=canonical]').href);
    const url = URL.createObjectURL(new Blob(['\ufeff'+parts.join('\r\n\r\n')],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='opora-'+location.pathname.split('/').filter(Boolean).pop()+'.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
  document.querySelector('#save').hidden=false;
  update();
}
const calculator = document.querySelector('[data-calc]');
if (calculator) {
  const format = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2});
  const number = value => format.format(value);
  const rules = {
    'tochka-zakaza': ([daily, days, buffer]) => number(Math.ceil(daily*days+buffer))+' шт.',
    'komplekty-na-sklade': ([stands, shelves, mounts]) => 'Готовых комплектов — '+number(Math.floor(Math.min(stands/2,shelves/4,mounts/8))),
    'sravnenie-postavshchikov': ([qty, first, shippingA, second, shippingB]) => 'Первое предложение — '+number(qty*first+shippingA)+' ₽. Второе — '+number(qty*second+shippingB)+' ₽.',
    'minimalnaya-partiya': ([qty, minimum, pack]) => pack>0 ? 'Коробок — '+Math.ceil(Math.max(qty,minimum)/pack)+'. Всего — '+number(Math.ceil(Math.max(qty,minimum)/pack)*pack)+' шт.' : 'Укажите размер коробки больше нуля.',
    'konversiya-voronki': ([total, sales]) => total>0 && sales<=total ? number(100*sales/total)+' %' : 'Проверьте размер группы и число заявок с продажей.',
    'stoimost-ruchnoy-raboty': ([qty, before, after, fixes, time]) => 'До внедрения — '+number(qty*before+fixes*time)+' мин. После — '+number(qty*after+fixes*time)+' мин.',
    'effekt-ii-pilota': ([qty, manual, generation, review]) => 'Вручную — '+number(qty*manual)+' мин. С ИИ — '+number(qty*(generation+review))+' мин. Разница — '+number(qty*(manual-generation-review))+' мин.',
    'sebestoimost-zakaza': ([qty, price, realQty, realPrice]) => 'Отклонение — '+number(realQty*realPrice-qty*price)+' ₽. Влияние количества — '+number((realQty-qty)*price)+' ₽. Влияние цены — '+number(realQty*(realPrice-price))+' ₽.',
    'soglasovanie-skidki': ([price, first, second]) => 'Итоговая цена — '+number(price*(1-first/100)*(1-second/100))+' ₽.',
    'zagruzka-ceha': ([shift, service, first, second, setup]) => service>shift ? 'Проверьте длительность обслуживания.' : 'Доступно — '+number(shift-service)+' ч. Требуется — '+number(first+second+setup)+' ч. Остаток времени — '+number(shift-service-first-second-setup)+' ч.'
  };
  const fields = [...calculator.querySelectorAll('input')];
  function recalculate() {
    calculator.querySelector('output').textContent = fields.every(f=>f.validity.valid)
      ? rules[calculator.dataset.calc](fields.map(f=>f.valueAsNumber)) : 'Проверьте введённые значения.';
  }
  calculator.addEventListener('input',recalculate);
  calculator.querySelector('button').addEventListener('click',()=>{
    for (const field of fields) field.value=field.defaultValue;
    recalculate();
  });
  recalculate();
  calculator.hidden=false;
}
