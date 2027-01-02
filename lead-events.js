window.dataLayer = window.dataLayer || [];

window.trackOpora = function(event, channel, placement = 'form') {
  const page = location.pathname;
  const goal = event === 'lead_success' ? 'lead_success' : 'lead_' + channel;
  window.dataLayer.push({event, lead_channel: channel, lead_page: page, lead_placement: placement});
  if (typeof window.ym === 'function') {
    window.ym(116323064, 'reachGoal', goal, {lead_page: page, lead_placement: placement});
  }
};

document.addEventListener('click', function(event) {
  const link = event.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const placement = link.closest('.dock,.article-actions') ? 'mobile'
    : link.closest('header') ? 'header'
    : link.closest('.opening') ? 'hero'
    : link.closest('footer') ? 'footer'
    : link.closest('#contact, .cta') ? 'contact' : 'content';
  if (href.startsWith('tel:')) window.trackOpora('lead_click', 'phone', placement);
  if (href.startsWith('https://t.me/')) window.trackOpora('lead_click', 'telegram', placement);
});

document.addEventListener('DOMContentLoaded',()=>{
  const header=document.querySelector('header.mast');
  if (header){
    const cta=document.querySelector('.cta')||document.querySelector('footer');
    const actions=document.createElement('div');
    actions.className='article-actions';
    actions.innerHTML='<a href="tel:+79503092238">Позвонить</a><a href="/#callback">Заказать звонок ↗</a>';
    document.body.append(actions);
    const update=()=>{actions.hidden=header.getBoundingClientRect().bottom>=0||cta.getBoundingClientRect().top<=innerHeight};
    const io=new IntersectionObserver(update);io.observe(header);io.observe(cta);update();
    const intro=document.querySelector('.hero .intro');
    if(intro&&/^\/(uslugi|resheniya|zadachi|proekty)\//.test(location.pathname)){
      const links=document.createElement('div');
      links.className='quote-options';
      links.innerHTML='<a href="tel:+79503092238">Позвонить в ОПОРУ ↗</a><a href="/#callback">Заказать звонок</a>';
      intro.after(links);
    }
  }
  const quick=document.querySelector('#callback-form');
  if(!quick)return;
  const number=quick.elements.contact, consent=quick.elements.agreement, send=quick.querySelector('button'), status=quick.querySelector('[role=status]');
  document.querySelectorAll('a[href="#callback"]').forEach(link=>link.addEventListener('click',()=>{
    if(!quick.classList.contains('sent'))number.focus({preventScroll:true});
  }));
  number.addEventListener('input',()=>{number.setCustomValidity('');status.textContent=''});
  quick.addEventListener('submit',async e=>{
    e.preventDefault();
    if(send.disabled||!quick.reportValidity())return;
    let tel=number.value.trim().replace(/[\s()-]/g,'');
    if(/^\d{10}$/.test(tel))tel='+7'+tel;
    if(/^[78]\d{10}$/.test(tel))tel='+7'+tel.slice(1);
    if(!/^\+7\d{10}$/.test(tel)){
      number.setCustomValidity('Укажите российский номер из 10 цифр после +7.');
      number.reportValidity();return;
    }
    const source=document.referrer.split(/[?#]/)[0];
    const payload={name:'Обратный звонок',contact:tel,need:'Просьба перезвонить и обсудить задачу. '+(source.startsWith(location.origin+'/')?'Переход со страницы '+source:''),company:'',website:quick.elements.website.value,websitePage:location.origin+location.pathname,websiteReferrer:source,consent:consent.checked};
    send.disabled=true;status.textContent='Отправляем…';
    try{
      const answer=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result=await answer.json();
      if(!answer.ok||result.ok!==true||result.telegram!==true)throw Error();
      quick.reset();quick.classList.add('sent');status.textContent='Заявка отправлена. Перезвоним на указанный номер.';
      window.trackOpora?.('lead_success','callback','hero');
    }catch{
      status.innerHTML='Не удалось подтвердить отправку. <a href="tel:+79503092238">Позвонить +7 950 309-22-38</a>';
    }finally{send.disabled=false}
  });
});
