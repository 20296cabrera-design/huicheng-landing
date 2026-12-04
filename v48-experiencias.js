/* HUICHENG V4.8 — mapa conceptual, hitos del manual y visor fotográfico en profundidad. */
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

  function initGlobal(){
    const region=document.querySelector('.hc48-global-experience');if(!region)return;
    const data={
      china:{kicker:'01 / ORIGEN INDUSTRIAL',name:'CHINA',info:'Vínculo con fabricantes y manufactura de origen dentro del modelo de abastecimiento de HUICHENG.'},
      ecuador:{kicker:'02 / MERCADO CLAVE',name:'ECUADOR',info:'Mercado mencionado en la consolidación y expansión de las operaciones desde 2017.'},
      mexico:{kicker:'03 / MERCADO CLAVE',name:'MÉXICO',info:'Mercado citado junto con Ecuador en la evolución y expansión internacional del grupo.'}
    };
    function select(country){const item=data[country];if(!item)return;
      region.querySelectorAll('[data-hc48-country-btn]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hc48CountryBtn===country)));
      region.querySelectorAll('[data-hc48-pin]').forEach(g=>g.classList.toggle('hc48-pin-on',g.dataset.hc48Pin===country));
      region.querySelectorAll('[data-hc48-arc]').forEach(p=>p.classList.toggle('is-active',country==='china'||p.dataset.hc48Arc===country));
      const set=(sel,v)=>{const el=region.querySelector(sel);if(el)el.textContent=v};
      set('[data-hc48-kicker]',item.kicker);set('[data-hc48-name]',item.name);set('[data-hc48-info]',item.info);
    }
    region.querySelectorAll('[data-hc48-country-btn]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.hc48CountryBtn)));
    region.querySelectorAll('[data-hc48-pin]').forEach(p=>{const action=()=>select(p.dataset.hc48Pin);p.addEventListener('click',action);p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}})});
    select('china');
  }

  function initHistory(){
    const section=document.querySelector('.hc48-history');if(!section)return;
    const tabs=[...section.querySelectorAll('[data-hc48-milestone]')],panel=section.querySelector('#hc48-history-panel'),nav=section.querySelector('.hc48-history-nav');
    const stages=[
      {year:'2017',kicker:'GÉNESIS OPERATIVO',heading:'CRECIMIENTO DESDE EL ORIGEN.',description:'HUICHENG surge del crecimiento de las operaciones en mercados como Ecuador y México, respaldado por el posicionamiento de XURI.'},
      {year:'2026',kicker:'EL EJE DE LA CADENA DE COMPRA',heading:'CONTROL DE LA CADENA DE SUMINISTRO.',description:'HUICHENG se consolida como una estructura corporativa que integra la manufactura, las auditorías de mercancía y la relación directa con fábricas.'},
      {year:'FUTURO',kicker:'PLATAFORMA INTEGRAL',heading:'UNA CONEXIÓN MÁS INTELIGENTE.',description:'El manual proyecta una plataforma integral y tecnológica para conectar de forma directa fábricas y mercados a través de redes de valor globales.'}
    ];
    let selected=-1,lastManual=-Infinity;const write=(sel,val)=>{const el=panel.querySelector(sel);if(el)el.textContent=val};
    function choose(index,focus=false,manual=false){if(!stages[index]||!panel)return;if(manual)lastManual=performance.now();
      if(selected!==index){selected=index;panel.classList.add('is-switching');const d=stages[index];
       write('[data-hc48-history-year]',d.year);write('[data-hc48-history-kicker]',d.kicker);write('[data-hc48-history-heading]',d.heading);write('[data-hc48-history-description]',d.description);write('[data-hc48-history-counter]',String(index+1).padStart(2,'0')+' / 03');
       panel.setAttribute('aria-labelledby',tabs[index].id);requestAnimationFrame(()=>panel.classList.remove('is-switching'));
      }
      tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});if(focus)tabs[index].focus();
    }
    tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>choose(i,false,true));tab.addEventListener('keydown',e=>{
       let k=null;if(e.key==='ArrowDown'||e.key==='ArrowRight')k=(i+1)%tabs.length;
       if(e.key==='ArrowUp'||e.key==='ArrowLeft')k=(i+tabs.length-1)%tabs.length;
       if(e.key==='Home')k=0;if(e.key==='End')k=tabs.length-1;
       if(k!==null){e.preventDefault();choose(k,true,true)}
    });});
    let scheduled=false;
    const update=()=>{scheduled=false;const box=section.getBoundingClientRect(),available=box.height-innerHeight;
      const progress=available>1?clamp((-box.top+innerHeight*.44)/Math.max(1,available),0,1):clamp((innerHeight*.8-box.top)/Math.max(1,box.height),0,1);
      nav.style.setProperty('--hc48-history-progress',(progress*100).toFixed(1)+'%');
      if(reduceMotion.matches)return;
      if(box.bottom<0||box.top>innerHeight||performance.now()-lastManual<1500)return;
      const idx=progress<.36?0:progress<.73?1:2;choose(idx);
    };
    const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}};
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});choose(0);schedule();
  }

  function initViewer(){
    const stage=document.getElementById('hc48-product-stage');if(!stage)return;
    const image=stage.querySelector('[data-hc48-viewer-image]'),dialog=document.getElementById('hc48-viewer-dialog'),modal=dialog?.querySelector('[data-hc48-modal-image]');
    const zoom=document.getElementById('hc48-viewer-zoom'),zoomValue=document.getElementById('hc48-zoom-value');
    const views=[
      {src:'assets/xuri-products.webp',alt:'Presentación del portafolio de componentes XURI MOTOS'},
      {src:'assets/xuri-detalle-2.webp',alt:'Detalle gráfico de repuestos XURI MOTOS'},
      {src:'assets/xuri-detalle-3.webp',alt:'Imagen de componentes mecánicos de XURI MOTOS'}
    ];
    let x=0,y=0,scale=1;
    const render=()=>{stage.style.setProperty('--hc48-x',x.toFixed(1)+'deg');stage.style.setProperty('--hc48-y',y.toFixed(1)+'deg');stage.style.setProperty('--hc48-z',scale.toFixed(2));if(zoomValue)zoomValue.textContent=Math.round(scale*100)+'%'};
    const changeView=(n)=>{const v=views[n];if(!v)return;image.src=v.src;image.alt=v.alt;if(modal){modal.src=v.src;modal.alt=v.alt}
       document.querySelectorAll('[data-hc48-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.hc48View)===n)));
       x=0;y=0;scale=1;if(zoom)zoom.value=100;render();
    };
    document.querySelectorAll('[data-hc48-view]').forEach(btn=>btn.addEventListener('click',()=>changeView(Number(btn.dataset.hc48View))));
    zoom?.addEventListener('input',()=>{scale=clamp(Number(zoom.value)/100,1,1.6);render()});
    document.querySelectorAll('[data-hc48-rotate]').forEach(b=>b.addEventListener('click',()=>{y=clamp(y+Number(b.dataset.hc48Rotate)*7,-22,22);render()}));
    document.querySelector('[data-hc48-reset]')?.addEventListener('click',()=>{x=0;y=0;scale=1;if(zoom)zoom.value=100;render()});
    if(finePointer.matches&&!reduceMotion.matches){let raf=0,px=0,py=0;
      stage.addEventListener('pointermove',e=>{const box=stage.getBoundingClientRect();px=(e.clientX-box.left)/box.width;py=(e.clientY-box.top)/box.height;
        if(!raf)raf=requestAnimationFrame(()=>{raf=0;x=clamp((.5-py)*13,-9,9);y=clamp((px-.5)*18,-13,13);stage.style.setProperty('--hc48-glow-x',(px*100).toFixed(1)+'%');stage.style.setProperty('--hc48-glow-y',(py*100).toFixed(1)+'%');render()});
      },{passive:true});stage.addEventListener('pointerleave',()=>{x=0;y=0;stage.style.removeProperty('--hc48-glow-x');stage.style.removeProperty('--hc48-glow-y');render()},{passive:true});
    }
    document.getElementById('hc48-viewer-open')?.addEventListener('click',()=>{if(modal){modal.src=image.src;modal.alt=image.alt}if(dialog?.showModal)dialog.showModal()});
    dialog?.querySelector('[data-hc48-close]')?.addEventListener('click',()=>dialog.close());
    dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    render();
  }
  const init=()=>{initGlobal();initHistory() /* visor actualizado en hc49-visor.js */};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
