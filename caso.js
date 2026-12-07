(function(root,factory){if(typeof module!=='undefined')module.exports=factory(require('./motor.js'));else root.Caso=factory(root.Mesa)})(globalThis,function(M){
'use strict';
const {get,set,put,find,log,note,later,assess,mentor,end}=M;
const here=(s,x)=>{s.step=x};
const action=(id,channel,target,move,run,tick=false)=>({id,channel,target,move,run,tick});
const msg=(s,who,what,...links)=>log(s,'Cliente',who,what,links);
const tx=(s,via,who,body,...links)=>log(s,via,who,body,links);
const lead={
 d:{name:'Marta Etxeberria',company:'Durango Embalajes',place:'Durango',intro:'Queremos revisar film y fleje para una línea. ¿Podéis ver el consumo actual?',email:'marta@durango.example'},
 v:{name:'Iñaki Ruiz',company:'Gasteiz Logística',place:'Vitoria-Gasteiz',intro:'Solicitamos precio de film. En breve revisamos el contrato.',email:'inaki@gasteiz.example'},
 e:{name:'Lorea Salazar',company:'Mecanizados Lea',place:'Markina',intro:'Estamos comparando consumos para el segundo semestre.',email:'lorea@lea.example'},
 f:{name:'Jon Vega',company:'Almacenes Urola',place:'Azpeitia',intro:'¿Enviáis una bobina gratis? No tenemos previsto cambiar de proveedor.',email:'jon@urola.example'},
 b:{name:'Nerea Zabala',company:'Basauri Expediciones',place:'Basauri',email:'nerea@basauri.example'},
 g:{name:'Ainhoa Urrutia',company:'Grupo Artea',place:'Bizkaia',email:'ainhoa@artea.example'}
};
const stages=['Cita programada','Cualificado para comprar','Presentación programada','Decisor convencido','Contrato enviado','Cierre ganado','Cierre perdido'];
const ticketStages=['Nuevo','En espera de contacto','En espera de nosotros','Cerrado'];
const addPerson=(s,id)=>{
 const l=lead[id];
 put(s,'companies',id,{title:l.company,place:l.place,contacts:[...new Set([...(find(s,'companies',id)?.contacts||[]),id+'p'])]});
 put(s,'contacts',id+'p',{title:l.name,email:l.email,company:id,role:id==='g'?'Compras de grupo':'Compras'});
};
const addOps=(s,id)=>{
 const c=find(s,'companies',id);
 const p=id+'ops';
 put(s,'contacts',p,{title:id==='d'?'Unai Martín':'Maite Ramos',company:id,role:'Operaciones'});
 put(s,'companies',id,{contacts:[...new Set([...c.contacts,p])]});
};
const deals=(s,id,v)=>put(s,'deals','deal-'+id,{company:id,contact:id+'p',...v});
const stage=(s,id,i,extra={})=>{
 deals(s,id,{stage:stages[i],...extra});
 log(s,'Negocio',find(s,'deals','deal-'+id).title,stages[i],['deal-'+id,id]);
};
const task=(s,id,title,due,...links)=>put(s,'tasks',id,{title,due,status:'Pendiente',links});
const done=(s,id)=>{if(find(s,'tasks',id))put(s,'tasks',id,{status:'Completada'})};
const x=s=>get(s,'active')||'d';
const p=s=>lead[x(s)];
const offerTitle=s=>p(s).company+' · Film y fleje';
const wait=(next='')=>action('wait','Agenda','Simulación','Avanzar un día',s=>{if(next)here(s,next)},true);
const crm=(id,target,label,run)=>action(id,'CRM',target,label,run);
const node=(tag,title,brief,actions)=>({tag,title,brief,actions});
const fixed=(id,hook)=>action(id,'Campaña','Empresas industriales',hook,s=>{
 set(s,'hook',id);here(s,'inbox');
 log(s,'Campaña','Captación · Embalaje industrial',hook);
 if(id==='free'||id==='big'){
  put(s,'forms','flood',{title:'Bandeja saturada',status:'Sin capacidad',body:id==='free'?'240 solicitudes de producto gratis · 219 sin consumo declarado.':'186 solicitudes de descuento · 171 sin proyecto de compra.'});
  assess(s,'marketing',0);
  mentor(s,'Has premiado el formulario, no la intención de compra','No hay capacidad para responder y cualificar la entrada. Si regalas producto o anclas el precio demasiado bajo, atraes contactos que buscan la ventaja, no un proveedor.','Calidad del lead y coste de cualificación');
  end(s,'Campaña detenida','El volumen rebasa tu capacidad y deja fuera a los compradores serios. No todos los formularios son oportunidades.','suspenso');return;
 }
 assess(s,'marketing',id==='audit'?2:1);
 for(const id2 of id==='audit'?['d','v','e','f']:['v','f']){addPerson(s,id2);put(s,'forms',id2,{title:lead[id2].company,body:lead[id2].intro,status:'Pendiente de respuesta',contact:id2+'p'});log(s,'Formulario',lead[id2].company,lead[id2].intro,[id2,id2+'p']);}
 if(id==='audit')mentor(s,'El gancho demuestra valor sin regalar precio','El diagnóstico atrae solicitudes concretas, pero hay que comprobar proyecto, plazo y volumen antes de crear un negocio.','Propuesta de valor y cualificación');
 else mentor(s,'El gancho no filtra ni demuestra valor','Solo han llegado dos solicitudes. Puedes seguir y aprender qué le faltó a la campaña.','Propuesta de valor');
});
function reply(id,mode){const l=lead[id];return action('reply-'+id+'-'+mode,'Correo',l.name,mode==='qualify'?'Responder y hacer una pregunta útil':'Responder y adjuntar tarifa general',s=>{
 put(s,'forms',id,{status:'Respondido',reply:mode==='qualify'?'Respuesta con pregunta de cualificación':'Respuesta con tarifa general',day:s.day});
 tx(s,'Correo',l.name,mode==='qualify'?
 {d:'Gracias por escribir. ¿Qué línea queréis revisar y cuándo decidís? Podemos evaluar el coste por palé.',v:'Gracias por escribir. ¿Cuánto film consumís y en qué fecha decidís?',e:'Gracias por escribir. ¿Cuándo queréis iniciar la comparativa y quién la gestiona?',f:'Gracias por escribir. No hacemos envíos gratis sin proyecto. ¿Hay un consumo y una revisión previstos?'}[id]:
 'Gracias por escribir. Os adjunto la tarifa vigente. Quedo pendiente.',id,id+'p');
 const delays={d:1,v:2,e:2,f:1};
 if(!(id==='d'&&mode==='catalog'))later(s,delays[id],'answer',{id,mode});
 if(id==='d'&&mode==='catalog'){set(s,'silent-d',true);task(s,'follow-d','Revisar el correo de Durango',s.day+2,'d');}
 if(Object.values(s.records.forms).every(f=>f.status==='Respondido')){here(s,'qualify');task(s,'review','Revisar respuestas de campaña',s.day+1);}
});}
function choose(s,id){
 set(s,'active',id); addOps(s,id);
 deals(s,id,{title:lead[id].company+' · Film y fleje',amount:null,close:null});
 stage(s,id,0);
 done(s,'review');done(s,'follow-d');
 note(s,'Cita aceptada','Compras acepta revisar el suministro de una familia de palés. El volumen y el criterio de compra aún no están verificados.',[id,'deal-'+id]);
 for(const alt of ['d','v'])if(alt!==id&&find(s,'forms',alt)) task(s,'follow-'+alt,'Retomar '+lead[alt].place+' tras el piloto',s.day+8,alt);
 here(s,'discover');
}
function ready(s){
 stage(s,x(s),1,{amount:x(s)==='d'?57000:59000,close:s.day+6});
 set(s,'qualified',true);
}
function proposal(s,k){
 const id=x(s);
 const terms={freecut:{cut:5,price:.95*.95,volume:0,delivery:'entrega habitual'},giveget:{cut:3,price:.95*.97,volume:60000,delivery:'entrega semanal'},pilot:{cut:0,price:.95,volume:0,delivery:'piloto y entregas escalonadas'},bundle:{cut:0,price:.95,volume:0,delivery:'film y fleje, entrega programada'},promo:{cut:0,price:.95,volume:0,delivery:'ajuste inicial de máquina durante el piloto'}};
 set(s,'offer',k);set(s,'terms',{...terms[k],price:(id==='d'?.95:.79)*(1-terms[k].cut/100)});
 tx(s,'Correo',p(s).name,{freecut:'Ofrezco un 5 % sin condiciones.',giveget:'Puedo dar un 3 % si acordamos 60.000 palés anuales y planificación semanal.',pilot:'Propongo comparar una familia equivalente y medir consumo y daños.',bundle:'Propongo film y fleje con planificación de entregas y revisión de incidencias.',promo:'Incluyo el ajuste de máquina durante el piloto, sin rebajar la tarifa.'}[k],id,'deal-'+id);
 stage(s,id,2);
 assess(s,'negociacion',k==='freecut'?0:(get(s,'qualified')?2:1));
 if(k==='freecut'){
 set(s,'anchor',5);
 if(!get(s,'qualified')||!get(s,'criterion')){
  assess(s,'precipitado',0);
  mentor(s,'Concesión sin diagnóstico','Has fijado un descuento sin saber qué significaba el 5 % o sin haber cualificado el suministro. Puedes seguir, pero esta ronda queda suspendida y Compras conservará el precio.','Anclaje, diagnóstico y contraprestación');
 }else mentor(s,'Descuento sin contraprestación','Aun con los datos, has cedido precio sin asegurar ni volumen ni condiciones de entrega.','Intercambio de concesiones');
 msg(s,p(s).name,'Lo traslado. Envíame ese 5 % por escrito; no puedo comprometer volumen.',id);
 }else if(k==='giveget'){
 msg(s,p(s).name,'Si las líneas cumplen y mantienes el servicio, puedo elevar lo de los 60.000 palés. Todavía no es un compromiso.',id);
 }else msg(s,p(s).name,'Puedo mover la propuesta, pero Operaciones tiene que validar la línea y las fechas.',id);
 task(s,'followOffer','Confirmar recepción y próximos pasos',s.day+2,id,'deal-'+id);
 later(s,1,'hold',{id});
 here(s,'follow');
}
const nodes={};
nodes.marketing=node('Marketing · Campañas','Lanza la campaña','Necesitas oportunidades de suministro industrial, no solo clics. Elige el gancho de la promoción que verá el cliente.',()=>[
 fixed('audit','Diagnóstico de coste por palé + piloto acotado'),
 fixed('catalog','Solicita catálogo y tarifa, sin gancho adicional'),
 fixed('big','Descuento del 45 % sin condiciones'),
 fixed('free','Primer suministro gratis')
]);
nodes.inbox=node('Marketing · Formularios','Responde a cada solicitud','Abre los formularios y responde a todos. Una contestación educada no te obliga a crear un negocio.',s=>
 [ ...Object.values(s.records.forms).filter(f=>f.status!=='Respondido').flatMap(f=>[reply(f.id,'qualify'),reply(f.id,'catalog')]),wait()]);
nodes.qualify=node('CRM · Contactos','Cualifica antes de abrir un negocio','Revisa la actividad. El día simulado trae respuestas, negativas y silencios. Elige una empresa del grupo para abrir la primera oportunidad.',s=>{
 const a=[wait()];
 for(const id of ['d','v']){
 if(!find(s,'forms',id))continue;
 if(get(s,'ready-'+id))a.push(action('open-'+id,'Llamada',lead[id].name,'Acordar cita y crear negocio',t=>choose(t,id)));
 else if(id==='d'&&get(s,'silent-d')&&!get(s,'firstFollow')&&s.day>1)a.push(action('callback','Llamada',lead.d.name,'Aclarar alcance tras el silencio',t=>{
  set(t,'firstFollow',true);set(t,'ready-d',true);tx(t,'Llamada',lead.d.name,'Tiene sentido. Revisemos una línea antes de negociar el conjunto.','d');
 }));
 else if(id==='v'&&get(s,'reply-v')&&!get(s,'vRecovered'))a.push(action('recover-v','Llamada',lead.v.name,'Proponer piloto para la próxima ventana',t=>{
 set(t,'vRecovered',true);set(t,'ready-v',true);msg(t,lead.v.name,'No cambiaré todo ahora, pero sí puedo probar una línea antes de renovar.','v');}));
 }
 return a;
});
nodes.discover=node('CRM · Negocios','Descubre qué quiere comprar','Compras dice: «Necesito un 5 % para moverlo». Puedes preguntar, usar el teléfono o una visita y negociar cuando lo veas oportuno.',s=>{
 const id=x(s), l=p(s), ops=find(s,'contacts',id+'ops');
 return [
 ...(!get(s,'criterion')?[action('criterion','Llamada',l.name,'Aclarar el 5 %: ¿tarifa o coste por palé?',t=>{
 set(t,'criterion',true);msg(t,l.name,'Necesito mejorar un 5 % el coste total por palé sin aumentar daños.',id,'deal-'+id);
 note(t,'Criterio del comprador','5 % de mejora sobre coste por palé; los daños no pueden aumentar.',[id,'deal-'+id]);
 if(get(t,'volumes'))ready(t);
 })]:[]),
 ...(!get(s,'volumes')?[action('volumes','Visita',ops.title,'Ver línea, consumos, proveedor y vencimiento',t=>{
 set(t,'volumes',true);msg(t,ops.title,id==='d'?'60.000 palés/año, 0,95 €/palé; film y fleje del mismo proveedor. Contrato hasta final de febrero.':'75.000 palés/año, 0,79 €/palé; film y fleje tienen contratos distintos.',id);
 note(t,'Línea base de '+l.place,id==='d'?'60.000 palés/año · 0,95 €/palé · proveedor único · vence a finales de febrero.':'75.000 palés/año · 0,79 €/palé · contratos separados para film y fleje.',[id,'deal-'+id]);
 if(get(t,'criterion'))ready(t);
 })]:[]),
 ...['freecut','giveget','pilot','bundle','promo'].map((k,i)=>action(k,'Correo',l.name,['Ofrecer 5 % sin condiciones','Ofrecer 3 % a cambio de volumen y calendario','Proponer piloto comparable','Agrupar film y fleje con entregas pactadas','Promoción: ajuste de máquina durante el piloto'][i],t=>proposal(t,k)))
 ];
});
nodes.follow=node('CRM · Actividades','Gestiona el silencio','No has recibido un sí. Puedes esperar, crear un recordatorio o cambiar de interlocutor. La agenda y el historial también cuentan.',s=>{
 const id=x(s),l=p(s),ops=find(s,'contacts',id+'ops');
 return [
 wait(),
 ...(!get(s,'reminder')?[action('reminder','Agenda','Mi agenda','Crear tarea de seguimiento para mañana',t=>{
  set(t,'reminder',true);task(t,'personal','Llamar y confirmar quién puede autorizar',t.day+1,id);
  tx(t,'Tarea','Seguimiento','Recordatorio creado para mañana.',id);
 })]:[]),
 ...(!get(s,'resent')?[action('resend','Correo',l.name,'Reenviar la oferta sin cambiar nada',t=>{
  set(t,'resent',true);tx(t,'Correo',l.name,'Reenvío la oferta por si no la habéis visto.',id);
  mentor(t,'Reenviar no despeja el bloqueo','Pregunta qué falta para pasar a decisión y quién tiene que resolverlo.','Seguimiento con propósito');
 },true)]:[]),
 action('ops','Llamada',ops.title,'Identificar qué bloquea la decisión',t=>{
  done(t,'followOffer');done(t,'personal');msg(t,ops.title,'No autorizo el cambio sin asegurar el formato del fleje y la llegada del stock. Reserva una validación de línea.',id);
  note(t,'Bloqueo de Operaciones','Validar formato del fleje y disponibilidad antes de confirmar el suministro.',[id,'deal-'+id]);
  set(t,'gateKnown',true);here(t,'pilot');assess(t,'seguimiento',2);
 }),
 ...((get(s,'waiting')||s.day>=4)?[action('buyer','Llamada',l.name,'Preguntar quién debe dar el visto bueno',t=>{
  done(t,'followOffer');done(t,'personal');msg(t,l.name,'Falta Operaciones. Te pongo en contacto para comprobar el material.',id);
  set(t,'gateKnown',true);here(t,'pilot');assess(t,'seguimiento',2);
 })]:[])
 ];
});
nodes.pilot=node('CRM · Negocios','Consigue el visto bueno','Puedes ejecutar una prueba comparable, cerrar con un piloto limitado o comprometer el calendario sin validarlo.',s=>{
 const id=x(s),l=p(s),ops=find(s,'contacts',id+'ops');
 return [
 action('trial','Visita',ops.title,'Medir coste por palé, daños y ritmo en la línea',t=>{
 const diagnostic=!!get(t,'volumes')&&!!get(t,'criterion');
 set(t,'proof',true);set(t,'proofQuality',diagnostic?'verificada':'parcial');
 const base=id==='d'?0.95:0.79, net=id==='d'?0.89:0.78;
 note(t,'Resultado del piloto',new Intl.NumberFormat('es-ES').format(net)+' €/palé en prueba frente a '+new Intl.NumberFormat('es-ES').format(base)+' €/palé de referencia. Daños y ritmo sin empeorar en la muestra.'+(diagnostic?' Referencia y criterio confirmados.':' Comparativa parcial: faltaba validar datos de partida.'),[id,'deal-'+id]);
 msg(t,ops.title,'La línea funciona con vuestro material. Compras puede avanzar con un lote inicial.',id);
 stage(t,id,3);assess(t,'evidencia',diagnostic?2:1);here(t,id==='d'?'rebate':'contract');
 },true),
 action('testlot','Llamada',ops.title,'Validar formato y pactar lote inicial limitado',t=>{
  note(t,'Validación limitada','Operaciones acepta un lote de 40 bobinas, sin certificar todavía el ahorro por palé.',[id,'deal-'+id]);
  stage(t,id,3);assess(t,'evidencia',1);here(t,id==='d'?'rebate':'contract');
 }),
 action('rush','Correo',l.name,'Prometer la fecha sin consultar disponibilidad',t=>{
  set(t,'rush',true);assess(t,'evidencia',0);stage(t,id,3);
  mentor(t,'La disponibilidad también se negocia','Una fecha por escrito sin verificar stock suma compromiso, no capacidad.','Promesas verificables');
  here(t,id==='d'?'rebate':'contract');
 })
 ];
});

const rebateTerms=(qty,base=100)=>{
 const rate=qty>=800?1-.98*.97:qty>=500?.02:0;
 const round=v=>Math.round((v+Number.EPSILON)*100)/100;
 const credit=round(qty*base*rate);
 return {unit:round(base*(1-rate)),credit,net:round(qty*base-credit)};
};
const euros=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
function volumeDecision(s,mode){
 const id='d',l=lead.d,links=[id,'deal-'+id],asked=!!get(s,'rebateAsked');
 if(mode==='direct'&&!get(s,'anchor'))set(s,'anchor',5);
 const base=get(s,'anchor')?95:100;
 set(s,'rebateChoice',mode);set(s,'rebateBase',base);
 if(mode==='tiers'){
   const terms='Tarifa inicial de '+euros(base)+'/bobina. Abono al cierre del año sobre todas las bobinas de film facturadas y no devueltas por Durango: 2 % desde 500; desde 800, otro 3 % sobre ese neto. Sin mínimo comprometido; el lote cuenta cuando se factura.';
   tx(s,'Correo',l.name,terms,...links);
   msg(s,l.name,'Acepto dejar la escala por escrito. Mi previsión no es un pedido en firme.',...links);
   note(s,'Rappel anual pactado · Durango',terms+' Abono pendiente. No aplica automáticamente a otras plantas.',links);
   task(s,'durango-rebate','Conciliar volumen y liquidar el rappel anual de Durango',Math.max(365,s.day+1),...links);
   assess(s,'rappel',asked?2:1);
 }else if(mode==='direct'){
   tx(s,'Correo',l.name,'Confirmo '+euros(base)+' por bobina desde el primer pedido, sin mínimo anual ni abono posterior.',...links);
   msg(s,l.name,'De acuerdo. Usaremos ese precio como referencia en futuras negociaciones.',...links);
   note(s,'Descuento directo · Durango','La tarifa queda en '+euros(base)+'/bobina sin volumen a cambio. El primer lote pierde 200 € de contribución antes de incidencias frente a 100 €/bobina.',links);
   assess(s,'rappel',1);
 }else{
   tx(s,'Correo',l.name,'Mantengo '+euros(base)+'/bobina para el lote. Revisemos el acuerdo anual cuando tengamos compras reales.',...links);
   task(s,'durango-volume','Revisar el consumo real tras el lote inicial',s.day+30,...links);
   assess(s,'rappel',2);
 }
 here(s,'contract');
}
nodes.rebate=node('CRM · Negocios','Negocia el rappel de Durango','Marta: «Prevemos unas 800 bobinas de film al año. ¿Me mejoras el precio desde el primer lote?» La tarifa de lista es 100 €/bobina y el coste directo, 75 €. Decide qué ofreces y qué compras contarían para el acuerdo.',s=>[
 ...(!get(s,'rebateAsked')?[action('rebate-ask','Llamada',lead.d.name,'Aclarar volumen, compras computables y fecha de liquidación',t=>{
  set(t,'rebateAsked',true);
  msg(t,lead.d.name,'El año pasado compramos 540 bobinas. Las 800 son una previsión, no un compromiso. Contemos solo el film facturado a Durango, descontando devoluciones; revisamos al cierre del año.', 'd','deal-d');
  note(t,'Volumen anual · Durango','540 bobinas el año anterior; previsión de 800, no garantizada. Solo film facturado a Durango y no devuelto.', ['d','deal-d']);
 })]:[]),
 action('rebate-direct','Correo',lead.d.name,'Dar el 5 % desde el primer lote, sin mínimo',t=>volumeDecision(t,'direct')),
 action('rebate-tiers','Correo',lead.d.name,'Pactar 2 % desde 500 y otro 3 % desde 800, al cierre del año',t=>volumeDecision(t,'tiers')),
 action('rebate-review','Correo',lead.d.name,'Respetar el precio del lote y revisar tras ver compras reales',t=>volumeDecision(t,'review'))
]);
nodes.contract=node('CRM · Negocios','Formaliza el primer pedido','Se decide el lote inicial, no todavía el contrato anual del grupo. Registra el alcance real y no confundas previsión con venta.',s=>{
 const id=x(s),l=p(s);
 return [action('send-contract','Correo',l.name,'Enviar propuesta para 40 bobinas',t=>{
 stage(t,id,4,{close:t.day+1});
 tx(t,'Correo',l.name,'Lote de 40 bobinas a '+euros(get(t,'anchor')?95:100)+' por unidad. Fecha solicitada: día '+(t.day+3)+'. No se compromete volumen anual.'+(get(t,'rebateChoice')==='tiers'?' El posible abono se liquida aparte.':''),id,'deal-'+id);
 later(t,1,'contractAnswer',{id});here(t,'awaitContract');
 })];
});
nodes.awaitContract=node('CRM · Negocios','Espera la aceptación','La propuesta está enviada. Avanza el calendario para ver si el cliente acepta, rechaza o pide un cambio.',()=>[wait()]);
nodes.won=node('CRM · Negocios','Registra el cierre','Ya tienes la aceptación del pedido. Registra el cierre y deja el suministro visible en Pedidos.',s=>[
 crm('win',p(s).company,'Mover a Cierre ganado y registrar pedido',t=>{
 const id=x(t),unit=get(t,'anchor')?95:100;
 stage(t,id,5,{amount:40*unit,close:t.day});
 put(t,'orders','order1',{title:'Pedido 01 · 40 bobinas',company:id,deal:'deal-'+id,qty:40,delivered:0,due:t.day+2,status:'Confirmado',price:unit,units:'bobinas',cost:75});
 later(t,1,'incident',{id});here(t,'dispatch');
 })
]);
nodes.dispatch=node('CRM · Pedidos','Supervisa el primer envío','Tu trabajo no acaba con el cierre. El pedido está confirmado y Logística aún tiene que preparar la mercancía.',()=>[wait()]);
nodes.ticket=node('CRM · Tickets','Abre la incidencia','Almacén y Transporte notifican un problema. Regístralo con su prioridad y relaciónalo con el pedido y el negocio correctos.',s=>[
 crm('ticket',p(s).company,'Crear ticket urgente y asociar registros',t=>{
 const id=x(t);
 put(t,'tickets','t1',{title:'Entrega parcial · Pedido 01',status:ticketStages[0],priority:'Alta',source:'Almacén y Transporte',company:id,contact:id+'p',deal:'deal-'+id,order:'order1',body:'Solo hay 24 de las 40 bobinas. El transportista pierde la primera ventana.'});
 log(t,'Ticket','Ticket creado','Faltan 16 bobinas por rotura de stock; la ventana acordada se pierde.',['t1','order1','deal-'+id,id]);
 here(t,'resolve');
 })
]);
nodes.resolve=node('CRM · Tickets','Protege la línea del cliente','Tienes 24 bobinas disponibles y faltan 16. Puedes avisar, renegociar la entrega, absorber un coste o dejar que el cliente se entere tarde.',s=>{
 const l=p(s);
 return [
 action('split','Llamada',l.name,'Avisar y pactar 24 ahora + 16 después',t=>resolution(t,'split')),
 action('backup','Correo',l.name,'Confirmar sustitución compatible y transporte urgente',t=>resolution(t,'backup')),
 action('hide','Agenda','Simulación','Esperar sin avisar hasta resolver internamente',t=>resolution(t,'hide'),true)
 ];
});
function resolution(s,k){
 const id=x(s),l=p(s);
 set(s,'service',k);
 assess(s,'servicio',k==='hide'?0:2);
 put(s,'tickets','t1',{status:k==='split'?ticketStages[1]:ticketStages[2]});
 const detail={split:'Compras acepta una entrega parcial y pide confirmar por escrito la segunda fecha. Coste extra: 80 €.',backup:'Operaciones valida la bobina de sustitución. Transporte urgente añade 320 € de coste.',hide:'La fábrica se queda sin parte del stock y reclama al no llegar el pedido. Habrá abono de 500 € y el grupo pedirá garantías.'}[k];
 tx(s,k==='hide'?'Incidencia':'Llamada',l.name,detail,id,'t1','order1');
 put(s,'orders','order1',{status:'Reprogramado',extra:{split:80,backup:320,hide:500}[k]});
 later(s,k==='hide'?2:1,'delivery',{id,amount:k==='backup'?40:24});
 if(k!=='backup')later(s,k==='hide'?3:2,'delivery',{id,amount:16});
 task(s,'delivery','Verificar recepción con Operaciones',s.day+(k==='hide'?3:2),id,'t1','order1');
 if(k==='hide')mentor(s,'La avería no fue lo que más dañó la cuenta','Operaciones se enteró por la falta de material. Una actualización concreta, incluso sin solución definitiva, habría protegido su planificación.','Gestión de expectativas');
 here(s,'receive');
}

const ticketOpen=s=>find(s,'tickets','t1')?.status!==ticketStages[3];
function confirmDelivery(t){
 const id=x(t),o=find(t,'orders','order1');
 put(t,'tickets','t1',{status:ticketStages[3],resolution:'40 bobinas recibidas; verificación de Operaciones registrada.'});
 done(t,'delivery');
 note(t,'Pedido verificado','Operaciones confirma 40 bobinas recibidas. Coste extraordinario: '+o.extra+' €. Contribución tras la incidencia: '+(o.qty*(o.price-o.cost)-o.extra)+' €.',[id,'t1','order1']);
 msg(t,find(t,'contacts',id+'ops').title,'Tenemos la recepción cerrada. La próxima revisión de suministro la coordina Compras de Grupo Artea. También están Basauri y '+(id==='d'?'Gasteiz':'Durango')+'.',id,'t1');
}
function openGroup(t){
 addPerson(t,'g');
 for(const id of ['d','v','b']){
  if(!find(t,'companies',id))addPerson(t,id);
  put(t,'companies',id,{parent:'g'});
 }
 put(t,'companies','g',{children:['d','v','b']});
 note(t,'Grupo Artea · mapa de cuenta','Matriz: Grupo Artea. Filiales: Durango Embalajes, Gasteiz Logística y Basauri Expediciones. Las filiales validan el servicio; Compras de grupo decide el marco.', ['g','d','v','b']);
 const alt=x(t)==='d'?'v':'d';
 note(t,'Ventana local de '+lead[alt].place,'La filial ha renovado con su proveedor. No se registra una pérdida: no habías cualificado un negocio local.',[alt]);
 task(t,'renew-'+alt,'Revisar próxima ventana de '+lead[alt].place,t.day+30,alt);
 deals(t,'g',{title:'Grupo Artea · Acuerdo marco',amount:null});
 stage(t,'g',0);
 set(t,'group',true);
 if(!ticketOpen(t))msg(t,lead.g.name,(get(t,'anchor')?'Partimos del 5 % que ya nos diste. ':'Queremos un marco para las tres filiales. ')+(get(t,'service')==='hide'?'Nos preocupa que nadie avisara del retraso. ':'Operaciones valora que dejaste resuelta la entrega. ')+'¿Qué puedes comprometer?', 'g','deal-g');
 here(t,'group');
}
function earlyPitch(t){
 const o=find(t,'orders','order1');
 tx(t,'Correo',lead.g.name,'Propongo ampliar el suministro a las tres plantas sin esperar a la verificación del primer pedido.','g','deal-g','t1');
 msg(t,lead.g.name,o.delivered<o.qty?'Aún faltan '+(o.qty-o.delivered)+' bobinas. Primero cerrad la entrega. Después, como mucho, hablaremos de un piloto.':'El material figura recibido, pero Operaciones aún no ha validado la solución. Cerrad la incidencia; por ahora solo valoraremos un piloto.','g','deal-g','t1');
 if(!get(t,'earlyPitch')){
  note(t,'Compras limita el alcance','La ampliación se planteó con el ticket abierto. Compras pide validar la entrega y limita la siguiente oferta a un piloto.', ['g','deal-g','t1']);
  set(t,'earlyPitch',true);assess(t,'prioridad',0);
 }
 mentor(t,'La incidencia va antes que la ampliación','El grupo no rechaza tu material: pone en duda que puedas cumplir en tres plantas. Recupera la conversación verificando el primer pedido.','Confianza antes de expandir');
}
nodes.receive=node('CRM · Pedidos y tickets','Verifica que se ha cumplido','Compras de Grupo Artea está disponible mientras el ticket sigue abierto. Puedes esperar y verificar la recepción, abrir una conversación sin ofertar o proponer ya la ampliación.',s=>{
 const o=find(s,'orders','order1'),id=x(s);
 return [wait(),...(o.delivered===o.qty?[action('close-ticket','Llamada',find(s,'contacts',id+'ops').title,'Verificar la recepción y cerrar el ticket',t=>{
  confirmDelivery(t);here(t,'map');
 })]:[]),
 action('early-listen','Llamada',lead.g.name,'Abrir conversación y explicar qué falta por resolver',t=>{
  set(t,'groupBeforeClose','listen');openGroup(t);
  tx(t,'Llamada',lead.g.name,'Te informo del estado del primer pedido. ¿Quién validará una ampliación cuando cerremos la incidencia?','g','deal-g','t1');
  msg(t,lead.g.name,'Gracias por avisar. Podemos hablar del alcance, pero no aprobaré una oferta hasta que Operaciones confirme la entrega.','g','deal-g','t1');
  assess(t,'prioridad',2);
 }),
 action('early-pitch','Correo',lead.g.name,'Proponer ampliar a las tres plantas sin cerrar el ticket',t=>{
  set(t,'groupBeforeClose','pitch');openGroup(t);earlyPitch(t);
 })];
});
nodes.map=node('CRM · Empresas','Descubre la estructura del grupo','Ya conoces el nombre de la matriz. Confirma la relación con las filiales y crea un negocio distinto para el acuerdo marco.',()=>[
 action('map-group','Llamada',lead.g.name,'Confirmar matriz, filiales y quién decide',openGroup)
]);
nodes.group=node('CRM · Negocios','Negocia el acuerdo de grupo','El cliente tiene memoria. Revisa las notas, cierres y entregas. Puedes preguntar, defender un piloto escalonado o competir solo por precio.',s=>[
 ...(ticketOpen(s)?[wait(),...(find(s,'orders','order1').delivered===find(s,'orders','order1').qty?[action('verify-in-group','Llamada',find(s,'contacts',x(s)+'ops').title,'Verificar la recepción y cerrar el ticket pendiente',t=>{
  confirmDelivery(t);msg(t,lead.g.name,get(t,'earlyPitch')?'Gracias. Con esto cerrado podemos valorar un piloto, pero aún no el acuerdo marco.':'Gracias. Ahora podemos valorar la propuesta de ampliación.','g','deal-g','t1');
 })]:[])]:[]),
 ...(!get(s,'groupAsk')?[action('group-ask','Llamada',lead.g.name,'Aclarar volumen, calendario y condición de servicio',t=>{
 set(t,'groupAsk',true);stage(t,'g',1,{amount:165000,close:t.day+4});
 note(t,'Criterios del acuerdo marco','165.000 € estimados. Compras aceptará un despliegue escalonado si hay hitos y garantía de disponibilidad; no promete exclusividad.',['g','deal-g']);
 msg(t,lead.g.name,ticketOpen(t)?'Podemos preparar fechas y nivel de servicio. No valoraré una oferta hasta que Operaciones confirme el primer pedido.':'Con fechas por planta y nivel de servicio por escrito, podemos avanzar; no firmaremos exclusividad ahora.','g');
 })]:[]),
 action('group-proof','Visita',lead.g.name,'Defender piloto y despliegue por planta',t=>groupOffer(t,'proof')),
 action('group-volume','Correo',lead.g.name,'Condicionar precio a volumen, calendario y servicio',t=>groupOffer(t,'volume')),
 action('group-promo','Correo',lead.g.name,'Ofrecer promoción acotada de puesta en marcha',t=>groupOffer(t,'promo')),
 action('group-cut','Correo',lead.g.name,'Prometer 10 % adicional para cerrar hoy',t=>groupOffer(t,'cut')),
 action('group-withdraw','Llamada',lead.g.name,'Aplazar y dejar tarea de renovación sin regalar margen',t=>groupOffer(t,'withdraw'))
]);
function groupOffer(s,k){
 if(ticketOpen(s)&&k!=='withdraw'){earlyPitch(s);return;}
 set(s,'groupOffer',k);
 const bad=get(s,'service')==='hide', asked=get(s,'groupAsk'), verified=get(s,'proofQuality')==='verificada';
 if(k==='cut'||k==='withdraw'||(!asked&&bad)||(k==='proof'&&!verified)){
  const reason=k==='cut'?'Precio por debajo del mínimo y sin contrapartida.'+(get(s,'anchor')?' Un 5 % y otro 10 % sobre el neto dejan un 14,5 % de descuento efectivo.':''):k==='withdraw'?'Aplazado: no se aceptan condiciones sin volumen ni garantías.':bad&&!asked?'Compras no acepta sin resolver el riesgo de servicio.':'Falta evidencia comparable para defender el ahorro.';
  stage(s,'g',6,{reason,close:s.day});task(s,'group-renew','Revisar acuerdo marco en la siguiente ventana',s.day+30,'g','deal-g');
  assess(s,'expansion',k==='withdraw'?1:0);
  const fail=k==='cut'||s.marks.precipitado===0;
  mentor(s,'Revisa el punto de ruptura',reason+' Queda registrado y se conserva la oportunidad de retomar el grupo.','Disciplina de precio y motivo de pérdida');
  end(s,k==='withdraw'?'Acuerdo aplazado':'Acuerdo de grupo no conseguido',reason,fail?'suspenso':'parcial');return;
 }
 stage(s,'g',2);
 const mode=k==='proof'?'validación y despliegue escalonado':k==='volume'?'precio ligado a volumen y calendario':'promoción limitada al arranque y revisión al primer mes';
 set(s,'groupMode',mode);set(s,'groupScope',bad||!asked||get(s,'earlyPitch')?'piloto':'marco');
 tx(s,'Reunión',lead.g.name,'Presentación acordada: '+mode+'.','g','deal-g');
 here(s,'groupPresentation');
}
nodes.groupPresentation=node('CRM · Negocios','Presenta el alcance al decisor','El acuerdo solo avanzará si Compras de grupo apoya el alcance. Presenta lo que puedes garantizar, sin confundirlo con una firma.',s=>[
 action('present-group','Visita',lead.g.name,'Revisar compromisos y pedir el visto bueno',t=>{
  const scope=get(t,'groupScope');
  stage(t,'g',3);
  msg(t,lead.g.name,scope==='marco'?'Apoyo un acuerdo para tres plantas con revisión de servicio. Envíame el contrato.':'Apoyo únicamente un piloto con revisión antes de ampliar. Envíame ese alcance.','g','deal-g');
  here(t,'groupContract');
 })
]);
nodes.groupContract=node('CRM · Negocios','Envía lo que acepta el cliente','Pasa a contrato enviado solo cuando has documentado el alcance y las condiciones pactadas.',s=>[
 action('send-group','Correo',lead.g.name,'Enviar el acuerdo con el alcance autorizado',t=>{
  const full=get(t,'groupScope')==='marco';
  stage(t,'g',4);
  tx(t,'Correo',lead.g.name,(full?'Acuerdo marco':'Acuerdo de piloto')+': '+get(t,'groupMode')+'. Se mantiene la revisión de servicio por planta.','g','deal-g');
  later(t,1,'groupAnswer',{});here(t,'awaitGroup');
 })
]);
nodes.awaitGroup=node('CRM · Negocios','Decisión del grupo','Revisa la bandeja cuando llegue la decisión. Un piloto adicional no equivale a ganar el acuerdo completo.',()=>[wait()]);
nodes.groupClose=node('CRM · Negocios','Registra el alcance real','Compras ya ha contestado. Refleja con precisión lo que ha aceptado y deja la siguiente tarea.',s=>[
 crm('group-close','Grupo Artea',get(s,'groupScope')==='marco'?'Registrar acuerdo marco ganado':'Registrar piloto; conservar abierto el marco',t=>{
 const full=get(t,'groupScope')==='marco', failed=t.marks.precipitado===0;
 if(full){
 const price=get(t,'anchor')?165000-(x(t)==='d'?57000:59000)*.05:165000;
 stage(t,'g',5,{amount:price,close:t.day});task(t,'rollout','Confirmar despliegue de las tres filiales',t.day+3,'g','deal-g');
 }else{
 deals(t,'g',{stage:stages[1],close:t.day+15});
 deals(t,'g-pilot',{title:'Grupo Artea · Piloto limitado',company:'g',contact:'gp'});
 stage(t,'g-pilot',5,{amount:12000,close:t.day});
 task(t,'review-pilot','Presentar evidencia del piloto al grupo',t.day+4,'g','deal-g');
 }
 const anchor=get(t,'anchor')?' El 5 % inicial se mantiene en la filial de entrada y reduce el importe del marco.':'';
 assess(t,'expansion',full?2:1);
 mentor(t,failed?'Has avanzado, pero suspendes la negociación inicial':'Revisa el ciclo completo',
 full?'El grupo firma con '+get(t,'groupMode')+'.'+anchor:'Solo hay compromiso para el piloto. Has preservado la cuenta, pero no todo el alcance.'+anchor,'Alcance, cierre y siguiente paso');
 end(t,full?'Acuerdo de grupo ganado':'Piloto de grupo ganado',full?'El marco incorpora a las tres filiales. Queda pendiente su despliegue.':'El negocio del acuerdo marco sigue abierto; el piloto tiene su propio registro.',failed?'suspenso':full?'aprobado':'parcial');
 })
]);
const events={
 answer(s,{id,mode}){
  set(s,'reply-'+id,true);
  const l=lead[id];
  const body={
   d:'Sí. Revisamos una línea ahora; llámame para concretar la cita.',
   v:mode==='qualify'?'El contrato está cerca de vencer, pero aún no os confirmo que cambiemos.':'No avanzamos sin aclarar si podéis hacer una prueba antes de renovar.',
   e:'Gracias. De momento no hay presupuesto; podéis retomar en seis meses.',
   f:'Si no hay producto gratis, no me interesa.'
  }[id];
  msg(s,l.name,body,id,id+'p');
  if(id==='d')set(s,'ready-d',true);
  if(id==='e')task(s,'later-e','Retomar Mecanizados Lea en seis meses',s.day+180,'e');
 },
 hold(s,{id}){set(s,'waiting',true);log(s,'Agenda','Sin respuesta de Compras','Ha pasado un día sin respuesta. El cliente no ha aceptado ni rechazado.',[id,'deal-'+id]);},
 contractAnswer(s,{id}){msg(s,lead[id].name,'Acepto el lote de 40 bobinas. El lote no compromete compras anuales.',id,'deal-'+id);here(s,'won');},
 incident(s,{id}){
 put(s,'orders','order1',{status:'Incidencia'});
 log(s,'Incidencia','Rotura de stock y retraso','Almacén solo tiene 24 de las 40 bobinas. Transporte no llegará a la primera ventana.',['order1',id]);
 here(s,'ticket');
 },
 delivery(s,{id,amount}){
 const o=find(s,'orders','order1'),n=o.delivered+amount;
 put(s,'orders','order1',{delivered:n,status:n===o.qty?'Entregado':'Entrega parcial'});
 put(s,'tickets','t1',{status:n===o.qty?ticketStages[1]:ticketStages[2]});
 log(s,'Entrega',o.title,amount+' recibidas · '+n+'/'+o.qty+' acumuladas.',[id,'order1','t1']);
 },
 groupAnswer(s){
 const full=get(s,'groupScope')==='marco';
 msg(s,lead.g.name,full?'Aceptamos el marco para las tres filiales, con los hitos y el servicio pactados.':'Solo autorizo un piloto de grupo. El acuerdo marco quedará para después de revisar los resultados.','g','deal-g');
 here(s,'groupClose');
 }
};
function startDurango(){
 const s=M.create({start:'discover'});
 addPerson(s,'d');choose(s,'d');
 msg(s,lead.d.name,'Necesito un 5 % para moverlo. ¿Qué me propones?', 'd','deal-d');
 return s;
}
function finishDurango(s){
 if(s.step!=='dispatch'||s.end)return s;
 // El reto termina al registrar el primer pedido, antes de simular la entrega.
 s.events=[];here(s,'won');
 const confirmed=get(s,'proofQuality')==='verificada';
 const volume=!!get(s,'rebateAsked');
 const concession=get(s,'anchor')?true:false;
 const result=s.marks.precipitado===0?'suspenso':confirmed&&volume&&!concession?'aprobado':'parcial';
 const condition=!confirmed?'No quedó verificado el ahorro por palé.':!volume?'Faltó distinguir las compras reales de la previsión.':concession?'La tarifa bajó sin un volumen comprometido a cambio.':'Has verificado el coste por palé y separado previsión de compromiso sin regalar tarifa.';
 end(s,'Reto completado: primer pedido de Durango','Compras aceptó un lote de 40 bobinas, no un contrato anual. '+condition,result);
 return s;
}
return {rebateTerms,startDurango,finishDurango,start:'marketing',nodes,events,stages,ticketStages,lead,title:'Grupo Artea',chapters:[
 {name:'Captación',steps:['marketing','inbox','qualify']},
 {name:'Primera venta',steps:['discover','follow','pilot','rebate','contract','awaitContract','won']},
 {name:'Posventa',steps:['dispatch','ticket','resolve','receive']},
 {name:'Expansión',steps:['map','group','groupPresentation','groupContract','awaitGroup','groupClose']}
 ]};
});


