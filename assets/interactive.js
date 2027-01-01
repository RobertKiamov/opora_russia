(()=>{
  const view=document.querySelector('#machine');
  const canvas=view.querySelector('canvas'),stage=view.closest('.stage');
  const motion=document.querySelector('#motion'),rotate=document.querySelector('#rotate');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const steps=[...document.querySelectorAll('.steps button')];
  const scenes=[
    {angle:-.27,time:10.46,zoom:.99,state:'Подтверждён'},
    {angle:.86,time:.22,zoom:.955,state:'В резерве'},
    {angle:0,time:2.61,zoom:1,state:'В производстве'}
  ];
  const emit=(type,detail)=>view.dispatchEvent(new CustomEvent(type,{detail}));
  let loaded,selected=2;
  const start=()=>loaded??=(async()=>{
    try {
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      if(!gl)throw Error('WebGL2');
      const {mount}=await import('./cell.js');
      mount(view,canvas,gl);
      canvas.tabIndex=0;
      if(selected!==2)emit('viewchange',scenes[selected]);
      return true;
    } catch {stage.classList.add('unavailable');return false}
  })();
  function setMotion(value){
    view.dataset.play=value?'on':'off';
    motion.classList.toggle('off',!value);
    motion.setAttribute('aria-label',value?'Приостановить движение':'Запустить движение');
    emit('motion');
  }
  setMotion(!reduce.matches&&!navigator.connection?.saveData);
  reduce.addEventListener('change',()=>setMotion(!reduce.matches));
  motion.addEventListener('click',()=>{setMotion(view.dataset.play!=='on');start()});
  rotate.addEventListener('click',async()=>{if(await start())emit('turn',Math.PI/3)});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();emit('turn',e.key==='ArrowRight'?.36:-.36);
  });
  const select=i=>{
    selected=i;
    const b=steps[i];
    steps.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
    document.querySelector('#orderState').textContent=scenes[i].state;
  };
  view.addEventListener('progress',e=>{if(e.detail!==selected)select(e.detail)});
  steps.forEach((b,i)=>b.addEventListener('click',async()=>{
    select(i);
    setMotion(false);
    if(await start())emit('viewchange',scenes[selected]);
  }));
  function auto(){
    if(reduce.matches||navigator.connection?.saveData)return;
    if(!window.WebGL2RenderingContext){stage.classList.add('unavailable');return}
    const onIdle=window.requestIdleCallback||((fn)=>setTimeout(fn,200));
    onIdle(()=>{if(view.getBoundingClientRect().bottom>0&&!document.hidden)start()},{timeout:1300});
  }
  if(document.readyState==='complete')auto();else window.addEventListener('load',auto,{once:true});
  stage.addEventListener('pointerenter',start,{once:true});
  canvas.addEventListener('webglcontextlost',()=>stage.classList.add('unavailable'));
  const dock=document.querySelector('.dock');
  const first=document.querySelector('.actions'),last=document.querySelector('.last');
  const update=()=>{dock.hidden=first.getBoundingClientRect().bottom>=0||last.getBoundingClientRect().top<=innerHeight};
  const observe=new IntersectionObserver(update);observe.observe(first);observe.observe(last);update();
  const form=document.querySelector('#oporaLeadForm'),host=form.parentNode;
  const modal=document.createElement('dialog');
  if(typeof modal.showModal==='function'){
    modal.setAttribute('aria-labelledby','offer-title');
    modal.innerHTML='<button type="button" class="close" aria-label="Закрыть">×</button><h2 id="offer-title">Бесплатное демо</h2><p>Оставьте контакт. Обсудим ваш процесс и покажем, как он будет работать в системе.</p><div class="direct"></div>';
    const links=modal.querySelector('.direct');
    document.querySelectorAll('header .hotline,header .telegram').forEach(el=>links.append(el.cloneNode(true)));
    document.body.append(modal);
    modal.querySelector('.close').onclick=()=>modal.close();
    modal.addEventListener('click',e=>{
      const r=modal.getBoundingClientRect();
      if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
    });
    modal.addEventListener('close',()=>{
      host.append(form);
      const note=form.querySelector('.lead-status');
      if(note.classList.contains('success')){note.textContent='';note.className='lead-status'}
    });
    document.querySelectorAll('main a[href="#contact"]').forEach(link=>link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      modal.insertBefore(form,links);modal.showModal();
      if(matchMedia('(pointer:fine)').matches)form.elements.name.focus({preventScroll:true});
      const placement=link.closest('header')?'header':link.closest('#demo')?'demo':link.closest('.dock')?'mobile':'hero';
      window.trackOpora?.('demo_open','demo',placement);
    }));
  }
})();
