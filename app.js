(function(){
'use strict';
const M=window.Mesa,C=window.Caso,byId=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
const tabNames={campaign:'Campañas',forms:'Formularios',contacts:'Contactos',companies:'Empresas',deals:'Negocios',tickets:'Tickets',orders:'Pedidos',tasks:'Tareas',notes:'Notas'};
const mapping={marketing:'campaign',inbox:'forms',qualify:'contacts',discover:'deals',follow:'tasks',pilot:'notes',contract:'deals',awaitContract:'deals',won:'deals',dispatch:'orders',ticket:'tickets',resolve:'tickets',receive:'orders',map:'companies',group:'deals',groupPresentation:'deals',groupContract:'deals',awaitGroup:'deals',groupClose:'deals'};
const hints={
 marketing:'El gancho tiene que interesar a quien gestiona consumos industriales. Piensa qué pregunta te permitirá separar curiosidad de un proyecto real.',
 inbox:'Responde a las cuatro solicitudes. Una buena pregunta puede separar una petición de tarifa de una decisión con fecha.',
 qualify:'No confundas silencio con desinterés. Mira quién respondió y qué sabes antes de abrir un negocio.',
 discover:'Aclara la base del 5 %, el volumen y qué vive el cliente en su línea. Cada concesión pesa cuando la cuenta se amplía.',
 follow:'Antes de insistir con el mismo correo, averigua quién tiene que dar el visto bueno y qué dato le falta.',
 pilot:'Un piloto comparable te permite separar ahorro en tarifa de coste por palé y detectar riesgos de servicio.',
 contract:'Acota por escrito el volumen, la fecha y lo que no se ha acordado aún.',
 ticket:'Vincula la incidencia al pedido para que el grupo vea qué se compró y qué sucedió.',
 resolve:'¿Qué necesita saber hoy el cliente para evitar que pare la línea? No prometas una alternativa sin verificarla.',
 receive:'No marques resuelto un ticket por haber despachado el material. La recepción y la confirmación no son lo mismo.',
 map:'Distingue quién decide por planta de quién negocia para el grupo. Confirma la asociación antes de registrarla.',
 group:'Usa lo que ya consta: experiencia de entrega, margen y notas del piloto. A cambio de cada mejora, pide un compromiso verificable.'
};
let s=M.create(C);
let previous=[];
let tab=mapping[s.step]||'campaign',focus=null,sel={},coach=null;
const records=b=>Object.values(s.records[b]||{});
function locate(id){
 for(const b of ['contacts','companies','deals','tickets','orders','tasks','notes'])if(s.records[b][id])return [b,s.records[b][id]];
 return null;
}
const relation=(id,alias)=>{const entry=locate(id);return entry?'<button type="button" class="tab-link" data-tab="'+entry[0]+'" data-record="'+esc(id)+'">'+esc(alias||entry[1].title)+'</button>':''};
const links=ids=>'<div class="relations">'+[...new Set(ids.filter(Boolean))].map(id=>relation(id)).join('')+'</div>';
const pill=(v,kind='')=>'<span class="pill '+kind+'">'+esc(v)+'</span>';
const day=n=>'Día '+String(n).padStart(2,'0');
function nav(){
 const section=(title,keys)=>'<section><h2>'+title+'</h2>'+keys.map(k=>{
 const count=k==='forms'?records('forms').filter(f=>f.status==='Pendiente de respuesta').length:k==='tasks'?records('tasks').filter(t=>t.status==='Pendiente').length:records(k).length;
 return '<button type="button" data-tab="'+k+'" '+(tab===k?'aria-current="page"':'')+'>'+tabNames[k]+(count?' <span>'+count+'</span>':'')+'</button>';
 }).join('')+'</section>';
 byId('nav').innerHTML=section('Marketing',['campaign','forms'])+section('CRM',['contacts','companies','deals','tickets','orders'])+section('Organización',['tasks','notes'])+'<button type="button" class="subtle" data-do="restart">Reiniciar partida</button>';
}
const field=(label,value)=>value!==null&&value!==undefined&&value!==''?'<li><b>'+esc(label)+':</b> '+esc(value)+'</li>':'';
function detail(b,r){
 let v='',related=[];
 if(b==='forms'){v='<p>'+esc(r.body)+'</p><ul>'+field('Respuesta',r.reply)+field('Registrada',r.day?day(r.day):'')+'</ul>';related=[r.contact];}
 if(b==='contacts'){v='<ul>'+field('Cargo',r.role)+field('Correo simulado',r.email)+'</ul>';related=[r.company,...records('deals').filter(q=>q.contact===r.id).map(q=>q.id)];}
 if(b==='companies'){v='<ul>'+field('Sede',r.place)+field('Relación',r.parent?'Empresa secundaria':r.children?'Empresa principal':'Grupo no confirmado')+'</ul>';related=[r.parent,...(r.children||[]),...(r.contacts||[]),...records('deals').filter(q=>q.company===r.id).map(q=>q.id)];}
 if(b==='deals'){v='<ul>'+field('Etapa',r.stage)+field('Importe',r.amount==null?'Por confirmar':money(r.amount))+field('Fecha de cierre',r.close?day(r.close):'Por confirmar')+field('Motivo de pérdida',r.reason)+'</ul>';related=[r.company,r.contact,...records('orders').filter(q=>q.deal===r.id).map(q=>q.id),...records('tickets').filter(q=>q.deal===r.id).map(q=>q.id)];}
 if(b==='tickets'){v='<p>'+esc(r.body)+'</p><ul>'+field('Pipeline','Soporte')+field('Prioridad',r.priority)+field('Origen',r.source)+field('Resolución',r.resolution)+'</ul>';related=[r.company,r.contact,r.deal,r.order];}
 if(b==='orders'){v='<ul>'+field('Cantidad',r.qty+' '+r.units)+field('Entregado',r.delivered+' / '+r.qty)+field('Fecha inicial',day(r.due))+field('Precio unitario',money(r.price))+field('Coste extraordinario',r.extra==null?'':money(r.extra))+field('Contribución tras incidencias',r.extra==null?'':money(r.qty*(r.price-r.cost)-r.extra))+'</ul>';related=[r.company,r.deal,...records('tickets').filter(q=>q.order===r.id).map(q=>q.id)];}
 if(b==='tasks'){v='<ul>'+field('Vencimiento',day(r.due))+field('Estado',r.status)+'</ul>';related=r.links||[];}
 if(b==='notes'){v='<p>'+esc(r.body)+'</p><ul>'+field('Fecha',day(r.day))+'</ul>';related=r.links||[];}
 return v+(related.length?links(related):'');
}
function list(b,items){
 return items.map(r=>{
 const status=r.status||r.stage,cls=/ganado|Respondido|Cerrado|Entregado|Completada/.test(status)?'good':/perdido|capacidad/.test(status)?'fail':/Pendiente|Incidencia|parcial/.test(status)?'warn':'';
 return '<details class="record" data-item="'+esc(r.id)+'" '+(r.id===focus||(items.length<=2&&!focus)?'open':'')+'><summary><strong>'+esc(r.title)+'</strong> '+(status?pill(status,cls):'')+'</summary>'+detail(b,r)+'</details>';
 }).join('');
}
function view(){
 let body, title=tabNames[tab],head=tab==='campaign'||tab==='forms'?'MARKETING':tab==='tasks'||tab==='notes'?'ÁREA DE TRABAJO':'CRM';
 const items=records(tab);
 if(tab==='campaign'){
 const launched=s.facts.hook, f=records('forms'), good=f.filter(x=>x.id!=='flood');
 body='<details class="record" open><summary><strong>Captación · Embalaje industrial</strong> '+pill(launched?'Lanzada':'Borrador',launched?'good':'')+'</summary><p>Audiencia: Compras y Operaciones en empresas industriales.</p><ul>'+field('Objetivo','Encontrar proyectos de mejora en film y fleje')+field('Gancho',launched?C.nodes.marketing.actions(s).find(a=>a.id===launched).move:'Pendiente de elegir')+field('Formularios',launched?(good.length?good.length:'Saturación; campaña detenida'):'Sin envíos')+'</ul></details>';
 }else{
 const none={forms:'Aún no hay solicitudes. Lanza primero la campaña.',contacts:'Todavía no hay contactos.',companies:'Todavía no hay empresas registradas.',deals:'Aún no hay oportunidades cualificadas.',tickets:'No hay incidencias abiertas ni cerradas.',orders:'Aún no hay pedidos confirmados.',tasks:'No hay tareas de seguimiento.',notes:'Las notas aparecerán al obtener información durante la partida.'};
 const pipeline=tab==='deals'&&items.length?'<div class="pipeline" aria-label="Pipeline de negocios">'+C.stages.map(name=>{
 const matches=items.filter(r=>r.stage===name);
 return '<div class="lane"><h3>'+esc(name)+'</h3><small>'+matches.length+' negocio(s)</small>'+matches.map(r=>relation(r.id,r.title.replace('Embalajes',''))).join('')+'</div>';
 }).join('')+'</div>':'';
 body=pipeline+(items.length?list(tab,items):'<p class="empty">'+none[tab]+'</p>');
 }
 byId('view').innerHTML='<div class="pane-head"><div class="eyebrow">'+head+'</div><h2>'+title+'</h2></div><div class="pane-body">'+body+'</div>';
 if(focus){
 const target=[...byId('view').querySelectorAll('[data-item]')].find(el=>el.dataset.item===focus);
 if(target){const pane=byId('view').querySelector('.pane-body');pane.scrollTop+=target.getBoundingClientRect().top-pane.getBoundingClientRect().top-5;}
 }
}
function timeline(){
 byId('timeline').innerHTML=s.log.length?[...s.log].reverse().map(e=>{
 const css=e.kind==='Cliente'?'incoming':e.kind==='Incidencia'||e.kind==='Ticket'?'issue':'';
 return '<article class="entry '+css+'"><div class="meta"><small>'+day(e.day)+'</small>'+pill(e.kind)+'</div><h3>'+esc(e.title)+'</h3><p>'+esc(e.message)+'</p>'+e.links.map(id=>relation(id)).join('')+'</article>';
 }).join(''):'<p class="empty">Sin actividad. Tu primer movimiento quedará registrado aquí.</p>';
}
function metrics(){
 const rows=[
 ['Formularios respondidos',s.records.forms.flood?'Saturado':records('forms').filter(f=>f.status==='Respondido').length+'/'+records('forms').length],
 ['Negocios abiertos',records('deals').filter(d=>!d.stage?.startsWith('Cierre')).length],
 ['Cierres ganados',records('deals').filter(d=>d.stage==='Cierre ganado').length],
 ['Tickets abiertos',records('tickets').filter(t=>t.status!=='Cerrado').length]
 ];
 byId('metrics').innerHTML=rows.map(([name,value])=>'<div class="metric"><span>'+name+'</span><strong>'+value+'</strong></div>').join('');
 const index=C.chapters.findIndex(c=>c.steps.includes(s.step));
 byId('chapters').innerHTML=C.chapters.map((c,i)=>'<span '+(index===i?'class="current" aria-current="step"':i<index?'class="past"':'')+'>'+esc(c.name)+'</span>').join('');
 byId('day').textContent=day(s.day);
}
const assignments={
 marketing:['Arranca la campaña de captación','Hoy te toca crear una campaña para alimentar nuestro pipeline con nuevos leads de embalaje industrial. Decide qué contenido ofrecer para atraer a empresas con una necesidad real. Cuando lleguen los formularios, responde a todos y valora cuáles pueden convertirse en oportunidades.'],
 discover:['Convierte una oportunidad en un primer pedido','Ya tenemos conversaciones en marcha. Elige qué oportunidad trabajar, averigua qué necesita Compras y decide cómo demostrar el valor de tu propuesta antes de comprometer precio, volumen o plazos. Tu objetivo es cerrar un primer pedido con condiciones claras.'],
 dispatch:['Cumple lo pactado en el primer pedido','El pedido está confirmado. Ahora toca coordinar la entrega y comprobar que el cliente recibe lo acordado. Si algo falla, registra la incidencia, decide qué comunicar a Compras y haz seguimiento hasta que la recepción esté confirmada.'],
 map:['Prepara la expansión al grupo','Ya tenemos experiencia con una planta. Averigua cómo se toman las decisiones en el grupo y qué puedes demostrar con lo aprendido. Decide qué alcance proponer y qué compromiso necesitas del cliente antes de ampliar el acuerdo.']
};
let mailKey=null;
function phaseMail(){
 const box=byId('phase-mail'), phase=C.chapters.find(c=>c.steps.includes(s.step)), key=phase?.steps[0];
 if(s.end||!assignments[key]){box.hidden=true;mailKey=null;return false;}
 if(key===mailKey)return false;
 const [subject,body]=assignments[key];
 box.innerHTML='<summary id="mail-subject"><span class="eyebrow">CORREO SIMULADO · '+esc(phase.name)+'</span> '+esc(subject)+'</summary>'+
 '<p class="sender"><strong>De:</strong> Dirección Comercial · <strong>Para:</strong> Delegado comercial</p>'+
 '<p class="assignment">'+esc(body)+'</p><a href="#turn-title" data-go="turn">Ir a la mesa de interlocución ↓</a>';
 box.hidden=false;box.open=true;mailKey=key;return true;
}
function focusTurn(newMail){
 const target=byId(newMail?'mail-subject':'turn-title');
 target.focus({preventScroll:!newMail});
}
function getOptions(){return M.options(s,C);}
function picks(a){
 return {channels:[...new Set(a.map(x=>x.channel))],targets:[...new Set(a.filter(x=>x.channel===sel.channel).map(x=>x.target))],moves:a.filter(x=>x.channel===sel.channel&&x.target===sel.target)};
}
function row(title,kind,values){
 if(!values.length)return '';
 return '<div class="chip-set"><b>'+title+'</b><div class="chip-list" role="group" aria-label="'+title+'">'+values.map(x=>'<button type="button" class="option" data-pick="'+kind+'" data-value="'+esc(x.id)+'" aria-pressed="'+(sel[kind]===x.id)+'">'+esc(x.label)+'</button>').join('')+'</div></div>';
}
const labels=a=>a.map(v=>({id:v,label:v}));
const markNames={marketing:'Captación',negociacion:'Negociación',precipitado:'Concesión precipitada',seguimiento:'Seguimiento',evidencia:'Validación',servicio:'Posventa',expansion:'Expansión'};
function desk(){
 const n=C.nodes[s.step],a=getOptions(), c=picks(a), selected=c.moves.find(x=>x.id===sel.move);
 const f=s.feedback, shown=coach!==null?coach:!!f, hm='<div class="coach" aria-live="polite"><strong>'+esc(f?.title||'Antes de decidir')+'</strong><p>'+esc(f?.body||hints[s.step]||'Comprueba el historial y los compromisos antes de ejecutar la siguiente acción.')+'</p>'+(f?.concept?'<small>'+esc(f.concept)+'</small>':'')+'</div>';
 const secondary='<button type="button" class="outline" data-do="coach">'+(shown?'Ocultar mentoría':'Mentoría')+'</button>'+(previous.length?'<button type="button" class="outline" data-do="undo">Rebobinar un turno</button>':'')+'<button type="button" class="outline" data-do="restart">Reiniciar</button>';
 const e=s.end;
 byId('desk').innerHTML='<div class="desk-head"><div><div class="eyebrow">'+(e?'FIN DE LA PARTIDA':'MESA DE INTERLOCUCIÓN')+'</div><h2 id="turn-title" tabindex="-1">'+esc(e?.title||n.title)+'</h2></div><span class="tag">'+esc(n.tag)+'</span></div><p>'+esc(e?.body||n.brief)+'</p>'+
 (e?'<div class="result">'+pill(e.result==='suspenso'?'Evaluación: suspenso':e.result==='aprobado'?'Evaluación: aprobado':'Evaluación: resultado parcial',e.result==='suspenso'?'fail':'good')+Object.entries(s.marks).map(([k,v])=>pill(markNames[k]+': '+(k==='precipitado'?'Suspenso':['Revisar','Parcial','Bien'][v]),v===0?'fail':v===2?'good':'warn')).join('')+'</div>':
 row('① Canal','channel',labels(c.channels))+row('② Destinatario','target',labels(c.targets))+row('③ Acción','move',c.moves.map(x=>({id:x.id,label:x.move}))))+
 '<div class="controls">'+(e?'':'<button type="button" class="primary" data-do="play" '+(selected?'':'disabled')+'>Ejecutar acción</button>')+secondary+
 (selected?'<small>'+esc(selected.channel+' · '+selected.target+' · '+selected.move)+'</small>':'')+'</div>'+(shown?hm:'');
}
function draw(){nav();metrics();view();timeline();desk();return phaseMail();}
function choose(kind,id){
 if(kind==='channel'){sel={channel:id};}
 else if(kind==='target'){sel.target=id;delete sel.move;}
 else sel.move=id;
 desk();
 [...byId('desk').querySelectorAll('[data-pick]')].find(b=>b.dataset.pick===kind&&b.dataset.value===id)?.focus({preventScroll:true});
}
function execute(){
 const action=picks(getOptions()).moves.find(a=>a.id===sel.move);
 if(!action)return;
 const next=M.play(s,C,action.id);if(!next)return;
 previous=[...previous,s].slice(-45);const changed=s.step!==next.step;
 s=next;sel={};coach=null;
 if(changed){tab=mapping[s.step]||tab;focus=null;}
 focusTurn(draw());
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-go="turn"]')){e.preventDefault();byId('turn-title').focus();byId('turn-title').scrollIntoView({block:'start'});return;}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pick){choose(b.dataset.pick,b.dataset.value);return;}
 if(b.dataset.tab){
 tab=b.dataset.tab;focus=b.dataset.record||null;nav();view();
 if(focus&&b.closest('.history')&&innerWidth<761)byId('view').scrollIntoView({block:'start'});
 return;
 }
 switch(b.dataset.do){
 case 'play':execute();break;
 case 'coach':coach=!(coach!==null?coach:!!s.feedback);desk();break;
 case 'undo':if(previous.length){s=previous.pop();tab=mapping[s.step]||'campaign';focus=null;sel={};coach=null;focusTurn(draw());}break;
 case 'help':byId('guide').showModal();break;
 case 'restart':byId('restart').showModal();break;
 case 'reset':byId('restart').close();s=M.create(C);previous=[];tab='campaign';focus=null;sel={};coach=null;mailKey=null;focusTurn(draw());break;
 }
});
draw();
})();
