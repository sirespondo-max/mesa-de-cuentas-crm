(function(){
'use strict';
const M=window.Mesa,C=window.Caso,byId=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
const tabNames={campaign:'Campañas',forms:'Formularios',contacts:'Contactos',companies:'Empresas',deals:'Negocios',tickets:'Tickets',orders:'Pedidos',tasks:'Tareas',notes:'Notas'};
const mapping={marketing:'campaign',inbox:'forms',qualify:'contacts',discover:'deals',follow:'tasks',pilot:'notes',rebate:'deals',contract:'deals',awaitContract:'deals',won:'deals',dispatch:'orders',ticket:'tickets',resolve:'tickets',receive:'orders',map:'companies',group:'deals',groupPresentation:'deals',groupContract:'deals',awaitGroup:'deals',groupClose:'deals'};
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
const durango=new URLSearchParams(location.search).get('reto')==='durango'&&typeof C.startDurango==='function';
const initial=()=>durango?C.startDurango():M.create(C);
let s=initial();
if(durango){
 document.title='Reto Durango: negocia el 5 % | Mesa de cuentas';
 byId('game-mode').textContent='RETO RÁPIDO / EMBALAJE INDUSTRIAL';
 byId('game-title').textContent='Durango: Compras pide un 5 %';
 byId('subtitle').textContent='Aclara qué quiere ahorrar Compras y negocia un primer pedido sin confundir previsión con compromiso.';
 byId('open-challenge').hidden=true;byId('back-campaign').hidden=false;
}
let previous=[],decisions=[],branch=null;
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
 byId('nav').innerHTML=section('Marketing',['campaign','forms'])+section('CRM',['contacts','companies','deals','tickets','orders'])+section('Organización',['tasks','notes'])+(branch?'':'<button type="button" class="subtle" data-do="restart">Reiniciar partida</button>');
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
 map:['Prepara la expansión al grupo','Ya tenemos experiencia con una planta. Si el primer pedido sigue pendiente, puedes hablar con el grupo y volver a verificar la recepción desde esta fase. Averigua cómo se toman las decisiones en el grupo y qué puedes demostrar con lo aprendido. Decide qué alcance proponer y qué compromiso necesitas del cliente antes de ampliar el acuerdo.']
};
let mailKey=null;
function phaseMail(){
 const box=byId('phase-mail'), phase=C.chapters.find(c=>c.steps.includes(s.step)), key=phase?.steps[0];
 if(s.end||!assignments[key]){box.hidden=true;mailKey=null;return false;}
 if(key===mailKey)return false;
 const [subject,body]=durango?['Tu encargo: el 5 % de Durango','Compras pide un 5 %. Aclara si habla de tarifa o de coste por palé. Verifica qué puedes demostrar y qué volumen cuenta antes de presentar condiciones para el primer pedido. El reto termina cuando registras el lote.']:assignments[key];
 box.innerHTML='<summary id="mail-subject"><span class="eyebrow">CORREO SIMULADO · '+esc(phase.name)+'</span> '+esc(subject)+'</summary>'+
 '<p class="sender"><strong>De:</strong> Dirección Comercial · <strong>Para:</strong> Delegado comercial</p>'+
 '<p class="assignment">'+esc(body)+'</p><a href="#turn-title" data-go="turn">Ir a la mesa de interlocución ↓</a>';
 box.hidden=false;box.open=s.turn>0;mailKey=key;return true;
}
function focusTurn(newMail){
 const target=byId(newMail?'mail-subject':'turn-title');
 target.focus({preventScroll:!newMail});
}

const chapterIndex=state=>C.chapters.findIndex(c=>c.steps.includes(state.step));
const lessonNames=['Captación: interés no es intención','Primera venta: precio, coste y volumen','Posventa: vender no es entregar','Expansión: crece a partir de resultados'];
const cents=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
function lesson(i){
 if(i===0)return ['Un formulario señala interés, no una oportunidad. Responder a todos no significa invertir el mismo tiempo en todos: prioriza necesidad, encaje y momento de compra.',s.records.forms.flood?'Tu gancho desbordó el equipo: cuando regalas el producto, mucha gente responde por el regalo, no porque quiera comprar.':'Un buen gancho atrae a quien tiene un problema concreto. La cualificación decide qué conversación pasa al pipeline.'];
 if(i===1){
  const choice=s.facts.rebateChoice,base=s.facts.rebateBase||100;
  const sample=C.rebateTerms(800,base),lower=C.rebateTerms(500,base);
  const own=choice==='tiers'?'Pactaste un abono condicionado a las compras reales. El lote inicial se factura a '+cents(base)+' por bobina; todavía no corresponde liquidar ningún abono.':choice==='direct'?'Diste el 5 % desde la primera bobina. En el lote de 40, cedes 200 € de contribución antes de incidencias, incluso si nunca se alcanza el volumen previsto.':choice==='review'?'Dejaste el volumen anual abierto. Conservas el precio ya acordado y ganas una ocasión de revisar la propuesta con datos reales.':'En esta ruta no negociaste el rappel de Durango. Puedes comparar el ejemplo con el precio de tu lote.';
  return ['Un 5 % de mejora en coste por palé no equivale a un 5 % de descuento en tarifa. Consumo, daños y entregas también afectan al coste.', 'El descuento directo baja la factura desde la primera unidad. El rappel es un abono posterior que depende de compras efectivas. En este acuerdo el porcentaje alcanzado se aplica al volumen elegible del año; no solo a las unidades que superan el umbral.', 'Ejemplo con una base de '+cents(base)+': a 499 bobinas no hay abono; a 500 el neto queda en '+cents(lower.unit)+' por bobina. Con 800, se aplica primero el 2 % y luego el 3 % sobre el neto: 1 − (0,98 × 0,97) = 4,94 %, no 5 %. Quedan '+cents(sample.unit)+' por bobina y un abono de '+cents(sample.credit)+'.',own,'El pronto pago remunera pagar antes; no es un descuento por volumen. Deja por escrito la base, los umbrales, las devoluciones y la fecha de liquidación.'];
 }
 if(i===2){
 const route=s.facts.groupBeforeClose;
 return [
 'Un ticket abierto exige distinguir qué se ha prometido, qué ha salido de almacén y qué ha recibido el cliente. No cierres el ticket antes de confirmar la solución.',
 route==='pitch'?'Proponer más suministro con la entrega pendiente hizo que Compras limitara la negociación a un piloto. Un descuento no resuelve esa duda.':route==='listen'?'Abriste la conversación con transparencia sin pedir un compromiso. Puedes preparar la ampliación, pero todavía tienes que confirmar la entrega antes de presentar la oferta.':'Cerraste el ticket después de confirmar la recepción. Has separado el compromiso de entregar de la oportunidad de vender más.',
 'El transporte urgente y las entregas partidas tienen coste. Valora la contribución final del pedido y la confianza que conservas, no solo el importe vendido.'
 ];
 }
 return ['Ampliar una cuenta tiene sentido cuando el cliente ya obtiene valor. Usa resultados comparables, comprueba los riesgos de servicio y confirma quién puede decidir por cada planta.', s.facts.earlyPitch?'Compras conservó la duda que dejó la oferta prematura. Incluso después de resolver el ticket, solo abrió la puerta a un piloto: es el momento de demostrar fiabilidad, no de bajar más el precio.':'Cierra por alcance real: un piloto no es un acuerdo marco. No extiendas automáticamente un precio o rappel de una planta a todo el grupo.'];
}
let afterTheory=null;
function showTheory(i,after=null){
 const box=byId('theory');afterTheory=after;
 byId('theory-title').textContent=lessonNames[i];
 byId('theory-body').innerHTML=lesson(i).map(p=>'<p>'+esc(p)+'</p>').join('');
 box.showModal();byId('theory-title').focus();
}
byId('theory').addEventListener('close',()=>{if(afterTheory!==null){focusTurn(afterTheory);afterTheory=null;}});

const T=window.Teoria;
const studyDialog=byId('study');
let studyTrigger=null;
const money2=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
function calculator(){
 return '<details class="study-calc" open><summary>Comparador: tarifa, descuento directo y rápel</summary>'+
 '<p>Son tres ofertas alternativas, no acumulables. El rápel del ejemplo se calcula sobre todas las bobinas elegibles: las facturadas a Durango y no devueltas. No es un descuento solo para las unidades que superan el umbral.</p>'+
 '<div class="study-form"><label>Tarifa base (€/bobina)<input id="study-base" type="number" min="0.01" max="100000" step="0.01" value="100" inputmode="decimal"></label>'+
 '<label>Coste directo (€/bobina)<input id="study-cost" type="number" min="0" max="100000" step="0.01" value="75" inputmode="decimal"></label>'+
 '<label>Volumen a simular<input id="study-qty" type="number" min="1" max="1000000" step="1" value="800" inputmode="numeric"></label></div>'+
 '<p class="study-small">Ejemplo sin IVA ni costes extraordinarios. Si ya pactaste 95 €/bobina, puedes usar 95 € como base del rápel; la columna de descuento seguirá mostrando un 5 % hipotético sobre la base introducida, no una rebaja adicional disponible en la partida.</p>'+
 '<div id="study-results"></div><p class="study-small"><b>Desde 800:</b> primero se descuenta el 2 % y luego el 3 % sobre ese neto: 1 − (0,98 × 0,97) = <b>4,94 %</b>. El abono se liquida aparte; el coste directo no cambia. El pronto pago, en cambio, remunera pagar antes.</p></details>';
}
function studyResults(){
 const inputs=['base','cost','qty'].map(k=>byId('study-'+k));
 const result=byId('study-results');
 if(!result)return;
 if(inputs.some(el=>!el.value||!el.validity.valid)){
  result.innerHTML='<p role="status">Introduce importes válidos y un volumen entero positivo.</p>';return;
 }
 const [base,cost,qty]=inputs.map(el=>el.valueAsNumber);
 const estimate=n=>T.comparison(n,base,cost,C.rebateTerms);
 const q=estimate(qty);
 const cell=o=>'<td>'+money2(o.net)+'<small>'+money2(o.unit)+'/ud.</small></td>';
 const tab=(label,headers,rows)=>'<div class="study-scroll" tabindex="0" role="region" aria-label="'+label+'"><table><caption>'+label+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 result.innerHTML=tab('Volúmenes alrededor de los umbrales',['Bobinas','Tarifa sin rebaja','5 % directo','Rápel al cierre'],
 [499,500,799,800].map(n=>{const x=estimate(n);return '<tr><th scope="row">'+n+'</th>'+cell(x.standard)+cell(x.direct)+cell(x.rebate)+'</tr>'}).join(''))+
 tab('Tu escenario: '+qty.toLocaleString('es-ES')+' bobinas',['Oferta','Neto','Abono posterior','Contribución'],
 [['Sin rebaja',q.standard,0],['5 % directo',q.direct,0],['Rápel',q.rebate,q.credit]].map(([label,v,credit])=>'<tr><th scope="row">'+label+'</th><td>'+money2(v.net)+'</td><td>'+money2(credit)+'</td><td>'+money2(v.contribution)+'</td></tr>').join(''))+
 '<p class="study-small"><b>Contribución</b> = importe neto − volumen × coste directo. Para elegir, compara también el compromiso real de compra y cuándo se aplica la mejora.</p>';
}
function showStudy(trigger){
 const i=chapterIndex(s);
 if(i<0||studyDialog.open)return;
 const [name,title,overview,question]=T.phases[i];
 const topic=T.steps[s.step];
 const renderCards=cards=>cards.map(([label,body])=>'<div class="study-card"><h4>'+esc(label)+'</h4><p>'+esc(body)+'</p></div>').join('');
 byId('study-title').textContent='Teoría · '+name;
 byId('study-body').innerHTML='<h3>'+esc(title)+'</h3><p>'+esc(overview)+'</p>'+
 '<section aria-label="Decisión actual"><h3>'+esc(topic[0])+'</h3><div class="study-grid">'+renderCards(topic.slice(1))+'</div></section>'+
 (i===1?calculator():'')+
 '<p class="study-question"><b>Antes de decidir:</b> '+esc(question)+'</p>';
 if(i===1)studyResults();
 studyTrigger=trigger;
 studyDialog.showModal();byId('study-title').focus();
}
studyDialog.addEventListener('input',e=>{if(e.target.matches('.study-form input'))studyResults();});
studyDialog.addEventListener('close',()=>studyTrigger?.focus({preventScroll:true}));

function getOptions(){return M.options(s,C);}
function picks(a){
 return {channels:[...new Set(a.map(x=>x.channel))],targets:[...new Set(a.filter(x=>x.channel===sel.channel).map(x=>x.target))],moves:a.filter(x=>x.channel===sel.channel&&x.target===sel.target)};
}
function row(title,kind,values){
 if(!values.length)return '';
 return '<div class="chip-set"><b>'+title+'</b><div class="chip-list" role="group" aria-label="'+title+'">'+values.map(x=>'<button type="button" class="option" data-pick="'+kind+'" data-value="'+esc(x.id)+'" aria-pressed="'+(sel[kind]===x.id)+'">'+esc(x.label)+'</button>').join('')+'</div></div>';
}
const labels=a=>a.map(v=>({id:v,label:v}));
const markNames={marketing:'Captación',negociacion:'Negociación',precipitado:'Concesión precipitada',seguimiento:'Seguimiento',evidencia:'Validación',servicio:'Posventa',expansion:'Expansión',rappel:'Rappel',prioridad:'Prioridad de servicio'};
const reviewWeight={marketing:8,inbox:2,qualify:3,discover:7,follow:3,pilot:6,rebate:7,resolve:8,receive:5,group:9};
const assessment=end=>end?({aprobado:'Aprobado',parcial:'Resultado parcial',suspenso:'Suspenso'}[end.result]||end.result):'En curso';
function logDecision(before,next,action){
 if(action.id==='wait'&&before.step===next.step)return;
 const choices=M.options(before,C).filter(o=>o.id!==action.id);
 if(!choices.length)return;
 const priority=reviewWeight[before.step]??1;
 const logs=next.log.slice(before.log.length);
 const consequence=logs.find(l=>['Cliente','Incidencia','Entrega','Resultado'].includes(l.kind))?.message
   ||next.feedback?.body||logs.find(l=>l.kind==='Nota')?.message||'La decisión quedó registrada en el CRM.';
 let rank=priority+((before.step==='group'&&action.id.startsWith('group-')&&action.id!=='group-ask')?3:0);
 if(next.marks.precipitado===0&&before.marks.precipitado!==0)rank+=6;
 if(next.facts.earlyPitch&&!before.facts.earlyPitch)rank+=10;
 if(next.end?.result==='suspenso')rank+=5;
 const preferred=before.step==='group'&&before.records.tickets.t1?.status!=='Cerrado'?
  ['verify-in-group','wait','group-ask']:before.step==='discover'?['criterion','volumes','pilot']:before.step==='resolve'?['split','backup']:before.step==='receive'?['early-listen','close-ticket','wait']:[]; 
 const offer=preferred.map(id=>choices.find(o=>o.id===id)).find(Boolean)||choices[0];
 decisions.push({before,id:action.id,choice:action.move,alternative:offer.move,consequence,rank});
}
function rankedDecisions(){
 const best=new Map();
 decisions.forEach((v,i)=>{const prev=best.get(v.before.step);if(!prev||v.rank>prev.rank)best.set(v.before.step,{...v,i});});
 return [...best.values()].sort((a,b)=>b.rank-a.rank||a.i-b.i).slice(0,3).sort((a,b)=>a.i-b.i);
}
function report(v){
 const deals=Object.values(v.records.deals).filter(d=>d.stage==='Cierre ganado');
 const total=deals.reduce((n,d)=>n+(Number(d.amount)||0),0);
 const order=v.records.orders.order1,ticket=v.records.tickets.t1,scope=v.records.deals['deal-g'];
 return '<p><b>'+esc(assessment(v.end))+'</b></p><p>Cierres ganados: '+deals.length+' · '+esc(money(total))+' de importe registrado</p>'+
 (order?'<p>Primer pedido: '+esc(order.qty)+' bobinas a '+money2(order.price)+'/ud.'+(order.extra==null?'':' · Coste de incidencia: '+money2(order.extra))+'</p>':'')+
 (scope?'<p>Acuerdo marco: '+esc(scope.stage||'Sin etapa')+(v.records.deals['deal-g-pilot']?.stage==='Cierre ganado'?' · Piloto limitado ganado':'')+'</p>':'')+
 (ticket?'<p>Ticket de la primera entrega: '+esc(ticket.status)+'</p>':'');
}
function decisionReview(){
 if(branch){
  if(!s.end)return '<section class="review-panel" aria-label="Ruta alternativa"><h3>Ruta alternativa</h3><p>En la partida original elegiste «'+esc(branch.checkpoint.choice)+'». Juega desde este punto hasta el final para comparar. El resultado original sigue intacto.</p><button type="button" class="outline" data-do="review-back">Volver a la partida original</button></section>';
  return '<section class="review-panel" aria-labelledby="review-title"><h3 id="review-title" tabindex="-1">Compara las dos rutas</h3><div class="review-grid"><article><h4>Partida original</h4>'+report(branch.original)+'</article><article><h4>Ruta alternativa</h4>'+report(s)+'</article></div><p>El importe registrado no es margen ni cobro. Compara también la evaluación y lo que se cumplió.</p><button type="button" class="outline" data-do="review-back">Volver a la partida original</button></section>';
 }
 if(!s.end||!decisions.length)return '';
 const cards=rankedDecisions();
 return '<section class="review-panel" aria-labelledby="review-title"><h3 id="review-title" tabindex="-1">Repasa tus decisiones</h3><p>Prueba otra opción desde ese momento. Tu partida original no se borra.</p><div class="review-grid">'+cards.map(e=>'<article><small>'+esc(day(e.before.day))+'</small><h4>'+esc(C.nodes[e.before.step].title)+'</h4><p><b>Elegiste:</b> '+esc(e.choice)+'</p><p><b>Qué pasó:</b> '+esc(e.consequence)+'</p><p><b>Otra opción:</b> '+esc(e.alternative)+'</p><button type="button" class="outline" data-do="review-start" data-decision="'+e.i+'">Probar desde aquí</button></article>').join('')+'</div></section>';
}
function switchState(value){
 s=value;tab=mapping[s.step]||'campaign';focus=null;sel={};coach=null;mailKey=null;
 draw();
 const anchor=byId(s.end?'review-title':'turn-title')||byId('turn-title');
 anchor.focus({preventScroll:true});anchor.scrollIntoView({block:'start'});
}
function startReview(index){
 if(branch||!s.end||!rankedDecisions().some(e=>e.i===index))return;
 const checkpoint=decisions[index];
 branch={original:s,previous,decisions,checkpoint};
 previous=[];decisions=[];
 switchState(checkpoint.before);
}
function leaveReview(){
 if(!branch)return;
 const saved=branch;branch=null;previous=saved.previous;decisions=saved.decisions;
 switchState(saved.original);
}
function challengeSummary(){
 const o=s.records.orders.order1;if(!durango||!s.end||!o)return '';
 const comparison=n=>T.comparison(n,100,75,C.rebateTerms);
 const numbers=n=>{const x=comparison(n);return n+' bobinas: '+money2(x.direct.contribution)+' con 5 % directo frente a '+money2(x.rebate.contribution)+' con rápel.';};
 const quantity=s.facts.rebateAsked?'540 compradas el último año; 800 previstas, no comprometidas.':'Dato por confirmar: 540 compradas el último año; 800 previstas, no comprometidas.';
 return '<div class="challenge-numbers"><strong>Qué quedó realmente acordado</strong><ul><li>Lote: '+esc(o.qty)+' bobinas a '+money2(o.price)+'/ud. · '+money2(o.qty*(o.price-o.cost))+' de contribución antes de otros costes. Todavía no hay abono.</li><li>'+esc(quantity)+'</li><li>'+esc(numbers(540))+'</li><li>'+esc(numbers(800))+'</li></ul><p>Comparación anual hipotética a 100 € de tarifa y 75 € de coste directo, sin IVA ni otros costes. No es el importe del pedido ni una promesa de compra.</p></div>';
}
function desk(){
 const n=C.nodes[s.step],a=getOptions();
 const guided=s.step==='marketing'&&s.turn===0&&a.length&&a.every(x=>x.channel===a[0].channel&&x.target===a[0].target);
 if(guided)sel={...sel,channel:a[0].channel,target:a[0].target};
 const c=picks(a),selected=c.moves.find(x=>x.id===sel.move);
 const f=s.feedback, shown=coach!==null?coach:!!f, hm='<div class="coach" aria-live="polite"><strong>'+esc(f?.title||'Antes de decidir')+'</strong><p>'+esc(f?.body||hints[s.step]||'Comprueba el historial y los compromisos antes de ejecutar la siguiente acción.')+'</p>'+(f?.concept?'<small>'+esc(f.concept)+'</small>':'')+'</div>';
 const available=chapterIndex(s)+(s.end?1:0);
 const review=lessonNames.map((_,i)=>i).filter(i=>i<available&&(!durango||i===1)).map(i=>'<button type="button" class="outline" data-do="theory" data-lesson="'+i+'">Repaso: '+esc(C.chapters[i].name)+'</button>').join('');
 const studyButton=e=>e?'':'<button type="button" class="outline study-button" data-do="study" aria-haspopup="dialog">Teoría</button>';
 const secondary=studyButton(s.end)+'<button type="button" class="outline" data-do="coach">'+(shown?'Ocultar mentoría':'Mentoría')+'</button>'+(previous.length&&!s.end?'<button type="button" class="outline" data-do="undo">Rebobinar un turno</button>':'')+(branch?'':'<button type="button" class="outline" data-do="restart">Reiniciar</button>')+review;
 const e=s.end;
 byId('desk').innerHTML='<div class="desk-head"><div><div class="eyebrow">'+(e?'FIN DE LA PARTIDA':'MESA DE INTERLOCUCIÓN')+'</div><h2 id="turn-title" tabindex="-1">'+esc(e?.title||n.title)+'</h2></div><span class="tag">'+esc(n.tag)+'</span></div><p>'+esc(e?.body||n.brief)+'</p>'+
 (e?'<div class="result">'+pill(e.result==='suspenso'?'Evaluación: suspenso':e.result==='aprobado'?'Evaluación: aprobado':'Evaluación: resultado parcial',e.result==='suspenso'?'fail':'good')+Object.entries(s.marks).map(([k,v])=>pill(markNames[k]+': '+(k==='precipitado'?'Suspenso':['Revisar','Parcial','Bien'][v]),v===0?'fail':v===2?'good':'warn')).join('')+'</div>':
 (guided?row('Elige el gancho','move',c.moves.map(x=>({id:x.id,label:x.move}))):row('① Canal','channel',labels(c.channels))+row('② Destinatario','target',labels(c.targets))+row('③ Acción','move',c.moves.map(x=>({id:x.id,label:x.move})))) )+
 '<div class="controls">'+(e?'':'<button type="button" class="primary" data-do="play" '+(selected?'':'disabled')+'>Ejecutar acción</button>')+secondary+
 (selected?'<small>'+esc(selected.channel+' · '+selected.target+' · '+selected.move)+'</small>':'')+'</div>'+(shown?hm:'')+challengeSummary()+decisionReview();
}
function draw(){nav();metrics();view();timeline();desk();byId('study-quick').hidden=!!s.end;return phaseMail();}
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
 if(durango)C.finishDurango(next);
 logDecision(s,next,action);
 previous=[...previous,s].slice(-45);const changed=s.step!==next.step;
 const before=chapterIndex(s);
 s=next;sel={};coach=null;
 if(changed){tab=mapping[s.step]||tab;focus=null;}
 const newMail=draw();
 if(before>=0&&(s.end||chapterIndex(s)>before))showTheory(before,newMail);else focusTurn(newMail);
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
 case 'review-start':startReview(Number(b.dataset.decision));break;
 case 'review-back':leaveReview();break;
 case 'undo':if(previous.length&&!s.end){s=previous.pop();decisions=decisions.filter(d=>d.before.turn<s.turn);tab=mapping[s.step]||'campaign';focus=null;sel={};coach=null;focusTurn(draw());}break;
 case 'study':showStudy(b);break;
 case 'theory':showTheory(Number(b.dataset.lesson));break;
 case 'help':byId('guide').showModal();break;
 case 'restart':if(!branch)byId('restart').showModal();break;
 case 'reset':byId('restart').close();if(branch)break;s=initial();previous=[];decisions=[];tab=mapping[s.step]||'campaign';focus=null;sel={};coach=null;mailKey=null;focusTurn(draw());break;
 }
});
draw();
})();

