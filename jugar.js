(function(){
  'use strict';
  const M=window.Mesa, R=window.MesaModoReto;
  const pages={renovacion:'/retos/renueva-artea/',cartera:'/retos/semana-de-cartera/',distribuidor:'/retos/distribuidor/',subida:'/retos/subida-de-tarifa/',competidor:'/retos/oferta-del-competidor/',condiciones:'/retos/condiciones-de-ultima-hora/',artatza:'/retos/primera-reunion-artatza/',arm:'/retos/arm-reposicion-artea/'};
  const key=new URLSearchParams(location.search).get('reto');
  if(!M||!R||!Object.hasOwn(pages,key)||!window.MesaRetos||!Object.hasOwn(window.MesaRetos,key)) return;
  const def=window.MesaRetos[key], scenario=R.scenarioFor(def);
  const el=id=>document.getElementById(id);
  const text=(id,value)=>{el(id).textContent=value;};
  function node(tag,value,cls){
    const n=document.createElement(tag);
    if(value!=null) n.textContent=value;
    if(cls) n.className=cls;
    return n;
  }
  let state=R.start(def,scenario);
  let opened=new Set(['companies']);
  document.title=def.title+' | Mesa de cuentas';
  text('titulo',def.title);
  text('descripcion',def.intro||def.description);
  el('leer-ficha').href=pages[key];
  el('reto').hidden=false;

  function signals(element){
    element.replaceChildren(...def.metrics.map(m=>{
      const item=node('div',null,'signal');
      const value=state.marks[m.id];
      item.append(node('dt',m.label),node('dd',value+' / 10','signal-value'));
      if(m.detail) item.append(node('dd',m.detail,'signal-detail'));
      return item;
    }));
  }
  function recordsList(records){
    const list=node('ul',null,'records');
    for(const record of records){
      const item=node('li');
      item.append(node('strong',record.title));
      if(record.detail) item.append(node('p',record.detail));
      list.append(item);
    }
    return list;
  }
  function showRecords(){
    const dest=el('registros');
    dest.replaceChildren();
    for(const [bucket,label] of Object.entries(R.labels)){
      const records=Object.values(state.records[bucket]);
      if(!records.length) continue;
      const group=node('details');
      group.open=opened.has(bucket);
      group.addEventListener('toggle',()=>{if(group.isConnected){if(group.open) opened.add(bucket);else opened.delete(bucket);}});
      group.append(node('summary',label+' · '+records.length),recordsList(records));
      dest.append(group);
    }
  }
  function log(){
    el('historial-vacio').hidden=state.log.length>0;
    const entries=state.log.filter(row=>row.kind!=='Resultado');
    el('historial').replaceChildren(...entries.map(row=>{
      const item=node('li');
      item.append(node('span',row.kind,'log-channel'),node('strong',row.title),node('p',row.message));
      return item;
    }));
  }
  function report(){
    text('nombre-plan','Plan de cuenta · '+def.title);
    text('resultado',state.end.title);
    text('conclusion',state.end.body);
    signals(el('puntuacion'));
    if(def.mentoring){
      const lesson=def.mentoring;
      text('titulo-mentoria',lesson.heading);
      text('leccion-mentoria',lesson.lesson);
      text('repaso-mentoria',lesson.review(R.context(state)));
      el('fuente-mentoria').href=lesson.source.url;
      text('fuente-mentoria',lesson.source.label);
      el('mentoria-reto').hidden=false;
    }
    const sections=['tasks','contacts','deals','tickets','notes'].flatMap(bucket=>{
      const rows=Object.values(state.records[bucket]);
      if(!rows.length) return [];
      const section=node('section');
      section.append(node('h3',bucket==='tasks'?'Próximos pasos':R.labels[bucket]),recordsList(rows));
      return [section];
    });
    el('plan').replaceChildren(...sections);
  }
  function render(focus){
    const model=R.context(state);
    const current=def.nodes[state.step];
    const end=Boolean(state.end);
    text('agenda',model.remaining+' de '+def.agenda+' huecos');
    text('turno',end?'Reto terminado':current.title);
    text('encargo',end?'Revisa el resultado y los compromisos que quedan en tu CRM.':current.text);
    const event=state.log.findLast(row=>row.kind==='ARM');
    el('actividad-arm').hidden=!event;
    if(event){
      text('ultimo-arm',event.title);
      text('detalle-arm',event.message);
    }
    const feedback=state.feedback;
    el('respuesta').hidden=!feedback||!feedback.body;
    if(feedback){
      text('voz',feedback.title);
      text('mensaje',feedback.body);
    }
    el('fichas').replaceChildren(...M.options(state,scenario).map(opt=>{
      const cost=opt.cost??1;
      const button=node('button',null,'card-choice');
      button.type='button';
      button.dataset.ficha=opt.id;
      const details=[opt.channel,opt.target,cost>0?cost+' '+(cost===1?'hueco':'huecos'):null].filter(Boolean).join(' · ');
      button.append(node('span',details,'choice-meta'),node('strong',opt.label));
      button.addEventListener('click',()=>{
        const next=M.play(state,scenario,opt.id);
        if(next){state=next;render(true);}
      });
      return button;
    }));
    signals(el('indicadores'));
    showRecords();
    log();
    el('cierre').hidden=!end;
    if(end) report();
    else el('mentoria-reto').hidden=true;
    if(focus) el(end?'resultado':'turno').focus();
  }
  el('imprimir').addEventListener('click',()=>window.print());
  el('repetir').addEventListener('click',()=>{state=R.start(def,scenario);opened=new Set(['companies']);render(true);});
  render(false);
})();
