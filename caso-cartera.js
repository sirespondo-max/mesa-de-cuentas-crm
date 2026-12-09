(function(root,factory){const c=factory();if(typeof module!=='undefined')module.exports=c;else (root.MesaRetos??={})[c.id]=c;})(globalThis,function(){
'use strict';
const has=(ctx,id)=>ctx.used.includes(id);
const serviceReady=c=>has(c,'visit-service');
const renewalReady=c=>has(c,'visit-renewal')||(has(c,'call-renewal')&&has(c,'check-renewal'));
return {
  id:'cartera',
  title:'Una semana de cartera',
  description:'Ordena tres cuentas con vencimientos distintos y una agenda que no da para todo.',
  intro:'Es lunes. Mecanizados Ibaizabal renueva el viernes. Montajes Urdin reclama una entrega parcial y tiene turno extra mañana. Un prospecto, Talleres Artatza, ofrece una visita esta semana. Tienes cuatro huecos para actuar. La ficha de cierre es gratis: deja por escrito lo que sí puedes defender.',
  agenda:4,
  start:'agenda',
  metrics:[
    {id:'renewal',label:'Renovación protegida',value:3,detail:'Preparación de la renovación de Ibaizabal, no probabilidad de cierre.'},
    {id:'service',label:'Incidencia atendida',value:2,detail:'Calidad de la respuesta en Urdin, no un sustituto de confirmar la solución.'},
    {id:'pipeline',label:'Prospección cualificada',value:1,detail:'Información útil sobre Artatza; una visita o interés no equivalen a venta.'}
  ],
  records:{
    companies:[
      {id:'iba',title:'Mecanizados Ibaizabal · Cliente activo',detail:'Renovación este viernes. Compras pide justificar el precio con hechos.'},
      {id:'urd',title:'Montajes Urdin · Cliente activo',detail:'Afectado por entrega parcial; quiere saber qué cantidad puede usar mañana.'},
      {id:'art',title:'Talleres Artatza · Prospecto',detail:'Invitación a visita esta semana, sin presupuesto ni decisión confirmados.'}
    ],
    contacts:[
      {id:'iba-p',title:'Irene · Compras de Ibaizabal',detail:'Autoriza el acuerdo; no valida el rendimiento técnico.'},
      {id:'iba-o',title:'Hugo · Operaciones de Ibaizabal',detail:'Puede validar ahorro y continuidad del suministro.'},
      {id:'urd-o',title:'Nahia · Planificación de Urdin',detail:'Confirma unidades utilizables y si la contingencia evita retrasar el turno.'},
      {id:'art-o',title:'Aitor · Talleres Artatza',detail:'Conoce el problema de taller; falta identificar quién autoriza presupuesto.'}
    ],
    deals:[
      {id:'renew',title:'Ibaizabal · Renovación en negociación',detail:'Vence el viernes. Hay consumo histórico, no una renovación comprometida.'},
      {id:'new',title:'Artatza · Contacto en prospección',detail:'Sin diagnóstico. No incorporar un importe al pipeline.'}
    ],
    tickets:[{id:'incident',title:'Urdin · Ticket abierto',detail:'Recibidas 14 de 20 cajas. Faltan 6; el taller necesita al menos 3 antes del turno de mañana.'}],
    tasks:[{id:'triage',title:'Lunes · Ordenar prioridades',detail:'Confirmar plazos, impacto y compromiso posible antes de bloquear la agenda.'}]
  },
  nodes:{
    agenda:{
      title:'Reparte tus cuatro huecos',
      text:'Una llamada o una comprobación corta cuesta un hueco. Una visita cuesta dos. Elige qué puedes resolver y qué debes renegociar.',
      nextWhenEmpty:'decision',
      options:[
        {id:'visit-service',label:'Coordinar y confirmar la contingencia de Urdin',channel:'Visita',target:'Nahia · Urdin',cost:2,effects:{service:5},records:[{bucket:'tickets',id:'incident',title:'Urdin · Contingencia confirmada; ticket abierto',detail:'Nahia confirma que ha recibido las 3 cajas urgentes. Quedan 3 para el miércoles; no cerrar hasta verificar la recepción completa.'},{bucket:'tasks',id:'follow-urd',title:'Miércoles · Confirmar las tres cajas restantes',detail:'Responsable comercial: llamar a Nahia antes de cerrar el ticket.'}],feedback:'Has protegido el turno de mañana. El ticket sigue abierto porque la entrega completa aún no está verificada.'},
        {id:'call-service',label:'Avisar a Urdin y pactar la hora de actualización',channel:'Llamada',target:'Nahia · Urdin',effects:{service:2},records:[{bucket:'notes',id:'service-notice',title:'Urdin · Aviso registrado',detail:'Nahia necesita 3 cajas urgentes. Se han pedido alternativas a Logística; actualizar a las 16:00 aunque siga pendiente.'},{bucket:'tasks',id:'follow-urd',title:'Lunes 16:00 · Actualizar a Nahia',detail:'Confirmar disponibilidad de 3 cajas urgentes; no comprometer una entrega sin validarla.'}],feedback:'Evitas el silencio, pero una actualización no equivale a haber resuelto el turno.'},
        {id:'visit-renewal',label:'Validar el ahorro con Operaciones y revisar el precio con Compras',channel:'Visita',target:'Hugo e Irene · Ibaizabal',cost:2,effects:{renewal:5},records:[{bucket:'notes',id:'renew-proof',title:'Ibaizabal · Ahorro validado con Operaciones',detail:'Hugo confirma un coste por unidad menor en una referencia comparable. Irene acepta revisar la renovación con esa prueba; no hay firma.'},{bucket:'deals',id:'renew',title:'Ibaizabal · Renovación preparada',detail:'Ahorro validado y revisión acordada. Pendiente enviar condiciones con el alcance vigente.'}],feedback:'Has conseguido una prueba y acceso a quien decide. Eso te permite defender precio; todavía no permite contar una renovación ganada.'},
        {id:'call-renewal',label:'Confirmar con Compras qué necesita para renovar',channel:'Llamada',target:'Irene · Ibaizabal',effects:{renewal:2},records:[{bucket:'notes',id:'renew-buy',title:'Ibaizabal · Criterio y plazo de Compras',detail:'Irene pide evidencias comparables y una propuesta antes del viernes. No ha pedido un descuento por escrito.'}],feedback:'Ya conoces el criterio de compra. Aún falta una evidencia de Operaciones.'},
        {id:'check-renewal',label:'Comprobar el dato de ahorro con Operaciones',channel:'Llamada',target:'Hugo · Ibaizabal',effects:{renewal:2},records:[{bucket:'notes',id:'renew-cost',title:'Ibaizabal · Prueba comparable confirmada',detail:'Hugo valida un coste por unidad inferior en la misma referencia; no extrapolar a toda la planta.'}],feedback:'Ya tienes una prueba defendible. Si no has hablado con Compras, no sabes si responde a su criterio para renovar.'},
        {id:'visit-prospect',label:'Visitar Artatza y cualificar su problema',channel:'Visita',target:'Aitor · Artatza',cost:2,effects:{pipeline:5},records:[{bucket:'deals',id:'new',title:'Artatza · Diagnóstico en curso',detail:'Necesidad y responsable económico identificados. Presupuesto por confirmar. Acordada prueba con una línea; sin importe todavía.'},{bucket:'tasks',id:'scope-art',title:'Próxima semana · Definir prueba con Artatza',detail:'Pedir muestra y confirmar con su responsable qué resultado justificaría el piloto.'}],feedback:'Has abierto una oportunidad real de diálogo; no hay compra ni presupuesto aprobado.'},
        {id:'call-prospect',label:'Mantener el contacto de Artatza con una cita provisional',channel:'Llamada',target:'Aitor · Artatza',effects:{pipeline:2},records:[{bucket:'tasks',id:'scope-art',title:'Próxima semana · Confirmar visita a Artatza',detail:'Aitor mantiene el interés; falta confirmar disponibilidad y preparar dos preguntas sobre su problema.'}],feedback:'Has mantenido abierta la puerta con poco tiempo. Una cita provisional no cualifica el negocio.'}
      ]
    },
    decision:{
      title:'Deja la cartera en el CRM',
      text:'Ya no tienes más huecos. Elige qué compromiso vas a registrar como cierre de semana.',
      options:[
        {id:'commit-renewal',label:'Presentar la renovación sin regalar margen',channel:'Correo',target:'Irene · Ibaizabal',cost:0,effects:c=>({renewal:renewalReady(c)?2:-1}),records:c=>[{bucket:'deals',id:'renew',title:renewalReady(c)?'Ibaizabal · Propuesta enviada':'Ibaizabal · Revisión solicitada, sin oferta firme',detail:renewalReady(c)?'Oferta con alcance actual y prueba comparable. Pedir decisión el viernes; no marcar ganada.':'Todavía falta validar el criterio o la prueba. Proponer revisión breve antes de cerrar condiciones.'},{bucket:'tasks',id:'renew-follow',title:'Viernes · Confirmar decisión de Compras',detail:'Registrar aceptación, aplazamiento o condición pendiente con su motivo.'}],feedback:c=>renewalReady(c)?'Tienes acceso y prueba; puedes sostener condiciones sin inventar una firma.':'Lo prudente es enviar la petición de revisión, no dar por cerrada la renovación.',finish:c=>({title:renewalReady(c)?'Renovación defendida':'Renovación aún expuesta',text:(serviceReady(c)?'El turno de Urdin está protegido. Aún toca verificar el resto.':'Urdin aún necesita confirmación de contingencia. No confundas una tarea anotada con una entrega.')+(has(c,'visit-prospect')?' Artatza conserva un diagnóstico útil.':' Artatza queda sin diagnóstico completo.')} )},
        {id:'commit-service',label:'Proteger el turno de Urdin y escalar lo pendiente',channel:'CRM',target:'Urdin · Logística',cost:0,effects:c=>({service:serviceReady(c)?2:1,renewal:renewalReady(c)?0:-1}),records:c=>[{bucket:'tasks',id:'follow-urd',title:'Urdin · Seguimiento con fecha y responsable',detail:serviceReady(c)?'Confirmar recepción de las otras 3 cajas el miércoles con Nahia.':'Escalar ya a Logística las 3 cajas urgentes y comunicar el estado a Nahia antes de las 16:00.'}],feedback:'Una escalada tiene valor cuando define responsable y hora. No equivale a cerrar el ticket.',finish:c=>({title:serviceReady(c)?'Servicio protegido':'Incidencia escalada',text:renewalReady(c)?'Ibaizabal tiene evidencia y criterio de compra; poner fecha al siguiente paso sigue siendo imprescindible.':'Has protegido o escalado el servicio, pero deberás pedir una revisión de renovación sin regalar margen.'})},
        {id:'commit-prospect',label:'Acordar con Artatza el próximo paso que corresponda',channel:'CRM',target:'Aitor · Artatza',cost:0,effects:c=>({pipeline:has(c,'visit-prospect')?2:1,service:serviceReady(c)?0:-1}),records:c=>[{bucket:'tasks',id:'scope-art',title:has(c,'visit-prospect')?'Artatza · Preparar una prueba acotada':'Artatza · Citar un primer diagnóstico',detail:has(c,'visit-prospect')?'Confirmar presupuesto, criterio de éxito y propietario de la decisión.':'Contactar la próxima semana. No presentar oferta sin confirmar necesidad y decisor.'}],feedback:'Registrar la próxima acción no adelanta por sí solo ni la fase comercial ni una venta.',finish:c=>({title:has(c,'visit-prospect')?'Prospección con siguiente paso':'Contacto conservado',text:(serviceReady(c)?'Urdin conserva seguimiento. ':'La incidencia de Urdin aún afecta a tu cartera. ')+(renewalReady(c)?'Ibaizabal ya tiene prueba y criterio para revisar la renovación.':'Ibaizabal sigue con la renovación expuesta.')})}
      ]
    }
  }
};
});
