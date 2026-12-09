(function (root, factory) {
  const scenario = factory();
  if (typeof module !== 'undefined') module.exports = scenario;
  else (root.MesaRetos ??= {})[scenario.id] = scenario;
})(globalThis, function () {
  'use strict';
  const closed = c => c.read('tickets','parcial').received===true;
  const freeStock = c => {
    const {physical,reserved}=c.read('notes','stock');
    return physical-reserved;
  };
  const quantity = c => c.read('notes','consumo').forecast;
  const ready = c => closed(c) && Number.isFinite(quantity(c)) && quantity(c)>0 && quantity(c)<=freeStock(c);
  const rec = (bucket,id,title,detail,data={}) => ({bucket,id,title,detail,...data});
  const task = (id,title,detail) => rec('tasks',id,title,detail);
  const note = (id,title,detail,data) => rec('notes',id,title,detail,data);
  const ticket = (title,detail,received) => rec('tickets','parcial',title,detail,{received});
  const draft = (title,detail) => note('borrador',title,detail);
  const followUp = 'Unai, confirmamos que aún estamos comprobando la recepción de las 6 bobinas. Posventa te actualizará mañana antes de las 12:00. No contamos con una fecha nueva de entrega confirmada.';
  const invitation = 'Unai, según vuestra previsión, la próxima reposición podría ser de 30 bobinas. ¿Confirmamos cantidad y fecha antes de preparar el pedido?';
  function send(subject,body){
    return {
      title:'ARM · Correo simulado tras aprobación humana',
      message:'Acción ejecutada dentro del reto. Se anotan destinatario y texto aprobados; no se crea un pedido, no se reserva stock y no se envía un correo real.',
      records:[
        note('correo',subject,'Para Unai, Operaciones de Durango. '+body),
        task('revision','Seguimiento del contacto autorizado','Comercial: comprobar la respuesta mañana. La aprobación de un correo no es aceptación de un pedido.')
      ]
    };
  }
  return {
    id:'arm',
    title:'Artea lleva cinco semanas sin pedir',
    description:'Supervisa un agente de reposición: una incidencia abierta puede valer más que una alerta de compra.',
    intro:'Durango, del Grupo Artea, suele pedir film cada tres semanas. Han pasado cinco desde el último pedido. Un agente revisa el CRM y el ERP ficticios al entrar en la partida. Tienes dos huecos para contrastar sus datos antes de aprobar, cambiar o posponer el contacto.',
    agenda:2,
    start:'revision',
    metrics:[
      {id:'evidencia',label:'Datos contrastados',value:1,detail:'Confirma recepción y necesidad real antes de tomar la cadencia como señal de compra.'},
      {id:'relacion',label:'Relación protegida',value:3,detail:'Primero responde al compromiso pendiente. No prometas stock ni fechas sin comprobarlos.'},
      {id:'control',label:'Control del agente',value:4,detail:'Lo sensible exige revisión humana. Una alerta no autoriza a vender.'}
    ],
    records:{
      companies:[{id:'durango',title:'Durango · Grupo Artea',detail:'Cliente activo de film. Suele comprar 60 bobinas cada 21 días, según los tres intervalos anteriores.',cadence:21,usual:60}],
      contacts:[{id:'unai',title:'Unai · Operaciones',detail:'Verifica recepción y necesidad. No autoriza pedidos ni condiciones en nombre de Compras.'}],
      orders:[{id:'ultimo',title:'Último pedido · 60 bobinas hace 35 días',detail:'Durango registró 54 recibidas. Faltan 6 por conciliar; el sistema no tiene su recepción confirmada.',daysAgo:35}],
      tickets:[ticket('Entrega parcial · Incidencia abierta','54 de 60 bobinas recibidas en el último registro. Posventa debe confirmar si llegaron las otras 6.',false)],
      notes:[note('stock','ERP simulado · 80 bobinas en almacén','De las 80 bobinas, 30 ya están comprometidas: quedan 50 libres en la última lectura, aún sin reserva para Artea.',{physical:80,reserved:30})]
    },
    mentoring:{
      heading:'Qué es ARM (Agentic Relation Manager)',
      lesson:'Un ARM añade agentes que trabajan con un objetivo, datos y permisos. Aquí el agente detectó una señal con el historial, cruzó stock e incidencias, creó una tarea y dejó constancia de lo que hizo. Pudo preparar un contacto; solo lo ejecutó cuando una persona lo autorizó. En una empresa, actuaría sobre herramientas conectadas al CRM y al ERP. Aquí todo ocurre en el simulador mediante reglas: no hay IA conectada, mensajes reales ni datos de clientes.',
      review:c=>ready(c)
        ?'La necesidad prevista era de 30 bobinas, no las 60 habituales. Resolver el ticket permitió pasar de Posventa a una consulta de reposición. Ni el permiso para contactar ni una previsión son un pedido.'
        :closed(c)
        ?'La entrega anterior se verificó. Sigue sin confirmarse cuánto consumirá Durango ni cuándo repondrá. Preguntar por esa necesidad es más útil que enviar 60 bobinas por inercia.'
        :'La espera de cinco semanas era una señal, no un diagnóstico. Con una entrega sin confirmar, el agente debía escalar a Posventa y bloquear la reposición.',
      source:{url:'https://www.ecomm360.es/arm-agentic-relation-manager-crm/',label:'Leer la referencia de eComm360 sobre ARM'}
    },
    nodes:{
      revision:{
        title:'Primero, comprobar la señal',
        text:'Elige dos comprobaciones. La cantidad habitual describe lo que compró antes, no lo que necesita hoy.',
        nextWhenEmpty:'decision',
        onEnter(c){
          const order=c.read('orders','ultimo');
          const client=c.read('companies','durango');
          const stock=c.read('notes','stock');
          const issue=c.read('tickets','parcial');
          return {
            title:'ARM · Detectó el retraso y derivó a Posventa',
            message:`Datos: ${order.daysAgo} días desde el último pedido frente a un ritmo de ${client.cadence}; ${stock.physical-stock.reserved} bobinas libres frente a las ${client.usual} habituales; incidencia ${issue.received?'resuelta':'abierta'}. Regla: con una entrega pendiente no se prepara reposición. El agente ha creado una tarea interna sin pedir permiso ni contactar al cliente.`,
            records:[task('posventa','Posventa · Confirmar las 6 bobinas pendientes','Responsable: Posventa. Contrastar el albarán con la recepción de Durango antes de reabrir el contacto comercial.')]
          };
        },
        options:[
          {id:'confirmar-entrega',label:'Conciliar el albarán con la recepción del cliente',channel:'CRM',target:'Logística y Posventa',effects:{evidencia:3,relacion:2},
            records:[
              ticket('Entrega verificada · Incidencia resuelta','Logística aporta el albarán y Posventa confirma con Durango que las 6 bobinas restantes se recibieron. CRM conciliado.',true),
              task('posventa','Posventa · Comprobación completada','Recepción de 6 bobinas confirmada y anotada. Se puede estudiar un siguiente contacto comercial.')
            ],
            feedback:'Hay confirmación del cliente y albarán de la entrega. Se puede cerrar la incidencia. Eso no te dice si Durango necesita otro pedido.'},
          {id:'comprobar-consumo',label:'Contrastar el consumo del próximo turno con Operaciones',channel:'Nota interna',target:'Parte de la última visita',effects:{evidencia:3,relacion:1},
            records:[note('consumo','Previsión de Operaciones · 30 bobinas','El parte vigente recoge una previsión de 30 bobinas para el próximo turno, no las 60 habituales. Falta que Compras confirme cantidad y fecha.',{forecast:30})],
            feedback:'El parte vigente apunta a 30 bobinas por cambio de turno. Ya hay una cantidad con fundamento, pero sigue siendo una previsión.'},
          {id:'mirar-calendario',label:'Revisar si otros retrasos terminaron en pérdida de cuenta',channel:'CRM',target:'Histórico de pedidos',effects:{evidencia:1},
            records:[note('calendario','Una demora no equivale a pérdida','En una revisión anterior hubo un intervalo de cinco semanas y el cliente volvió a pedir. No consta una baja ni un motivo confirmado para el retraso actual.')],
            feedback:'Tienes un antecedente útil para no alarmarte. Mirar atrás no confirma la entrega pendiente ni el consumo de esta semana.'}
        ]
      },
      decision:{
        title:'El agente ha actuado en el CRM. Decide qué puede salir.',
        text:'Revisa el último paso del ARM. Puedes aprobar el contacto preparado, ajustarlo donde haya datos o dejar una revisión pendiente. Esta ficha no consume agenda.',
        onEnter(c){
          if(!c.read('tickets','parcial').received) return {
            title:'ARM · Reposición bloqueada; borrador de Posventa',
            message:'La recepción sigue sin verificarse. La cadencia, el stock y una previsión no permiten saltarse ese bloqueo. El agente deja listo un aviso de seguimiento, no una oferta. Espera tu aprobación.',
            records:[draft('Borrador de Posventa · Pendiente de aprobación',followUp)]
          };
          const forecast=quantity(c);
          const free=freeStock(c);
          if(ready(c)) return {
            title:'ARM · Borrador de reposición para revisar',
            message:`Ticket resuelto. El parte refleja ${forecast} bobinas previstas y el ERP muestra ${free} libres en la última lectura. El agente prepara la consulta al cliente. No reserva ni confirma un pedido.`,
            records:[draft('Consulta de reposición · Pendiente de aprobación',invitation)]
          };
          if(Number.isFinite(forecast)&&forecast>free) return {
            title:'ARM · Stock insuficiente para esa previsión',
            message:`Ticket resuelto. Operaciones prevé ${forecast} bobinas, pero la última lectura solo deja ${free} libres. No se prepara reposición con esa cantidad.`,
            records:[task('comercial','Comercial y Logística · Revisar disponibilidad','Confirmar qué cantidad puede servirse y desde cuándo antes de hablar de una reposición.')]
          };
          return {
            title:'ARM · Falta una necesidad confirmable',
            message:'El ticket está resuelto, pero no hay una previsión comprobada que encaje con el dato de stock. El agente registra una tarea para preguntar por la necesidad, sin generar una propuesta con cantidades.',
            records:[task('comercial','Comercial · Aclarar consumo antes de proponer','Preguntar a Unai si hay necesidad para el próximo turno. Evitar el pedido tipo de 60 bobinas.')]
          };
        },
        options:[
          {id:'aprobar-aviso',label:'Aprobar solo el aviso de seguimiento de Posventa',channel:'Aprobación',target:'Unai · Operaciones',cost:0,when:c=>!closed(c),effects:{relacion:3,control:3},
            records:[draft('Aprobado · Aviso de Posventa',followUp)],
            automatic:send('Correo simulado · Seguimiento de entrega',followUp),
            feedback:'Has autorizado una actualización sobre el servicio, sin prometer fecha de entrega ni aprovechar el correo para vender.',
            finish:{title:'Posventa primero, reposición bloqueada',text:'El agente ejecutó el contacto de servicio que autorizaste. El ticket sigue abierto hasta que se confirme la recepción.'}},
          {id:'aprobar-reposicion',label:'Aprobar la consulta de reposición por 30 bobinas',channel:'Aprobación',target:'Unai · Operaciones',cost:0,when:ready,effects:{relacion:2,control:4},
            records:[draft('Aprobado · Consulta de reposición',invitation)],
            automatic:send('Correo simulado · Consulta por 30 bobinas',invitation),
            feedback:'Has aprobado preguntar por cantidad y fecha con datos suficientes para iniciar la conversación. La cifra no queda comprometida.',
            finish:{title:'Consulta de reposición autorizada',text:'El agente registró el contacto de 30 bobinas tras tu aprobación. No hay pedido, reserva ni oportunidad ganada.'}},
          {id:'cambiar-consulta',label:'Cambiar el borrador por una consulta sin precio ni cantidad',channel:'Aprobación',target:'Unai · Operaciones',cost:0,when:closed,effects:{relacion:2,control:4},
            records:[draft('Aprobado · Consulta de necesidad','Unai, ¿necesitáis reponer film en el próximo turno? Si encaja, dime qué cantidad y para cuándo, y comprobaremos disponibilidad.')],
            automatic:send('Correo simulado · Validación de necesidad','Unai, ¿necesitáis reponer film en el próximo turno? Si encaja, dime qué cantidad y para cuándo, y comprobaremos disponibilidad.'),
            feedback:'Has acotado lo que puede decir el agente. Has pedido un dato al cliente, sin prometer cantidad, tarifa ni entrega.',
            finish:{title:'Contacto ajustado para validar necesidad',text:'Autorizaste una pregunta. El agente anotó el mensaje sin convertir una demora en una oferta.'}},
          {id:'posponer',label:'No autorizar contacto y dejar una revisión para mañana',channel:'CRM',target:'Tu plan de cuenta',cost:0,effects:{control:4,relacion:1},
            records:c=>[
              draft('Contacto no autorizado','El agente queda a la espera. No se ha enviado ninguna comunicación.'),
              task('revision','Mañana · Revisar con responsable',closed(c)?'Comercial: confirmar si el consumo y la disponibilidad justifican retomar la reposición.':'Posventa: verificar recepción y avisar al comercial solo cuando haya evidencia. No enviar oferta antes.')
            ],
            feedback:'Posponer tiene sentido si dejas una fecha y un responsable. La revisión no implica que el cliente tenga una necesidad.',
            finish:{title:'Contacto pospuesto con seguimiento',text:'El agente conserva sus tareas internas. No se contactó con el cliente ni se generó un pedido.'}}
        ]
      }
    }
  };
});
