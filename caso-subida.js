(function (root, factory) {
  const c = factory();
  if (typeof module !== 'undefined') module.exports = c;
  else (root.MesaRetos ??= {})[c.id] = c;
})(globalThis, function () {
  'use strict';
  const has = (ctx, id) => ctx.used.includes(id);
  const cost = ctx => has(ctx, 'verificar-costes');
  const budget = ctx => has(ctx, 'aclarar-presupuesto');
  const schedule = ctx => has(ctx, 'validar-programacion');
  const phased = ctx => cost(ctx) && budget(ctx);
  const planned = ctx => phased(ctx) && schedule(ctx);
  const rec = (bucket,id,title,detail) => ({bucket,id,title,detail});
  const deal = detail => rec('deals','revision','Durango · Revisión de tarifa de film',detail);
  const task = detail => rec('tasks','siguiente','Siguiente paso y responsable',detail);
  const pending = 'Negociación abierta · No cambiar la tarifa ni registrar un acuerdo sin la aceptación escrita del cliente.';
  const margin = 'Contribución por bobina = tarifa sin IVA menos coste directo. No es beneficio neto ni facturación.';
  return {
    id:'subida',
    title:'Te toca subir la tarifa',
    description:'Sube el coste del film. Practica cómo anunciar la revisión sin poner un ultimátum ni comprometer margen y servicio sin datos.',
    intro:'Durango está satisfecho con el suministro de film. El coste directo por bobina ha pasado provisionalmente de 75 € a 82 €. Con una tarifa de 100 €, la contribución cae de 25 € a 18 €. La próxima fecha de revisión contractual está a 30 días. Tienes tres huecos antes de proponer la nueva tarifa.',
    agenda:3,
    metrics:[
      {id:'margen',label:'Margen protegido',value:4,detail:'Más alto es mejor. Es una puntuación del reto, no un porcentaje.'},
      {id:'confianza',label:'Confianza de la cuenta',value:7,detail:'Más alto es mejor. Valora anticipar el cambio, escuchar y no comprometer lo que no puedes cumplir.'},
      {id:'prevision',label:'Previsión de pedidos',value:3,detail:'Más alto es mejor. Solo sube de forma significativa con un calendario confirmado, no con previsiones verbales.'}
    ],
    records:{
      companies:[{id:'durango',title:'Durango Embalajes · Grupo Artea',detail:'Suministro de film activo. Operaciones valora el servicio; Compras aprueba tarifas y pedidos. Se negocia solo Durango.'}],
      contacts:[
        {id:'ainhoa',title:'Ainhoa Urrutia · Compras de Grupo Artea',detail:'Aprueba las condiciones de compra. Aún no conoce la petición de revisión.'},
        {id:'unai',title:'Unai Martín · Operaciones de Durango',detail:'Puede verificar necesidades y fechas de entrega. No aprueba precios.'},
        {id:'finanzas',title:'Finanzas · Equipo interno',detail:'Confirma el coste directo y el umbral mínimo antes de formular una oferta.'}
      ],
      deals:[{id:'revision',title:'Durango · Revisión de tarifa de film',detail:'Abierta · 100 €/bobina sin IVA. Próxima fecha de revisión en 30 días. Ninguna nueva tarifa aprobada.'}],
      notes:[{id:'coste',title:'Impacto preliminar del coste',detail:margin+' A 100 €, el coste de 82 € dejaría 18 € de contribución frente a 25 € antes de la subida.'}],
      tasks:[{id:'siguiente',title:'Siguiente paso y responsable',detail:'Comercial: antes de ofertar, verificar cifras, fecha efectiva y condiciones con Compras.'}]
    },
    start:'agenda',
    nodes:{
      agenda:{
        title:'Prepara la conversación antes de poner cifra',
        text:'Cada ficha ocupa un hueco. Revisa las notas antes de escoger dónde inviertes el tiempo.',
        nextWhenEmpty:'propuesta',
        options:[
          {id:'verificar-costes',label:'Confirmar costes y límite de margen',channel:'Reunión',target:'Finanzas',effects:{margen:2},
            records:[rec('notes','coste','Coste directo y contribución mínima confirmados','Sin programación: 82 €/bobina. Umbral del caso: 20 € de contribución directa por bobina. Sin ahorro operativo validado, la tarifa debe ser de al menos 102 € para cumplirlo. '+margin)],
            feedback:'Definir un mínimo te permite negociar el calendario sin conceder una tarifa inviable.'},
          {id:'aclarar-presupuesto',label:'Avisar de la revisión y preguntar por el presupuesto y los plazos',channel:'Llamada',target:'Ainhoa Urrutia',effects:{confianza:2},
            records:[rec('notes','presupuesto','Compras · Plazos y condiciones','Ainhoa no admite un 8 % de una vez con el presupuesto actual. Puede aprobar dos escalones definidos o pedidos en firme si Operaciones confirma las fechas. Volumen previsto: 100 bobinas al mes, no confirmado.')],
            feedback:'Conoces la dificultad concreta antes de plantear alternativas: el calendario presupuestario, no una queja del servicio.'},
          {id:'validar-programacion',label:'Calcular el ahorro de una entrega programada',channel:'Visita',target:'Unai Martín y Logística',effects:{prevision:1},
            records:[rec('notes','calendario','Escenario de pedidos programados · Aún sin compromiso','Para 100 bobinas al mes durante dos meses, con fechas fijas y sin envíos urgentes, Logística verifica un coste directo de 79 €/bobina. Unai confirma que encaja con su consumo. Para aplicar ese coste, Compras debe confirmar ambos pedidos.')],
            feedback:'Has comprobado una palanca real de coste. La previsión todavía no equivale a pedidos confirmados.'},
          {id:'revisar-servicio',label:'Confirmar qué necesita Operaciones del suministro',channel:'Visita',target:'Unai Martín',effects:{confianza:1},
            records:[rec('notes','servicio','Servicio que el cliente quiere mantener','Operaciones confirma que lo importante es recibir las bobinas al inicio de cada semana acordada, sin cambios de formato. No opina sobre el precio.')],
            feedback:'El buen servicio merece quedar documentado. No convierte por sí solo una subida en aceptable.'},
          {id:'enviar-aviso-generico',label:'Mandar un aviso general sin abrir conversación',channel:'Correo',target:'Compras de Grupo Artea',effects:{confianza:-2},
            records:[rec('notes','circular','Aviso recibido, sin cita acordada','Compras recibió la circular, pero no sabe qué parte afecta al suministro de Durango ni cuándo entra en vigor.')],
            feedback:'Informar es útil, pero el aviso general no sustituye explicar el alcance y escuchar la respuesta del cliente.'}
        ]
      },
      propuesta:{
        title:'Explica la subida y registra qué se ha acordado',
        text:'Separa coste, tarifa y contribución. La fecha de revisión no autoriza a cambiar unilateralmente un pedido ya aceptado.',
        options:[
          {
            id:'aplicar-subida-directa',label:'Anunciar 108 € de una vez, sin alternativa',channel:'Correo',target:'Ainhoa Urrutia',cost:0,
            effects:{confianza:-3},
            records:[deal(pending+' Compras rechaza aplicar 108 € de golpe. A ese precio habría 26 € de contribución por bobina con 82 € de coste directo, pero no hay pedido confirmado a ese precio.'),task('Comercial: hablar con Compras esta semana, reconocer el problema de calendario y ofrecer una alternativa con fecha de revisión.')],
            feedback:'La cuenta no ha aceptado el precio. Un margen calculado en una oferta rechazada no es margen conseguido.',
            finish:{title:'Subida rechazada, negociación abierta',text:'Compras no acepta el salto inmediato. Reabre la conversación con una propuesta compatible con el calendario del cliente.'}
          },
          {
            id:'escalonar-subida',label:'Proponer 104 € el primer mes y 108 € el segundo',channel:'Reunión',target:'Ainhoa Urrutia',cost:0,
            effects:ctx=>phased(ctx)?{margen:4,confianza:1}:{confianza:-1},
            records:ctx=>phased(ctx)?[
              deal('Ganada · Compras confirma por escrito la tarifa solo para Durango: 104 € a partir de la fecha de revisión; 108 € un mes después. Coste directo: 82 €. Contribución: 22 € y 26 € por bobina, respectivamente; volumen sin compromiso.'),
              task('Comercial: asociar la aceptación escrita al negocio y registrar las dos fechas y tarifas. Revisar el margen y el servicio al fin del primer mes.')
            ]:[deal(pending+' Compras no confirma los dos escalones: quedaron pendientes las cifras internas o la comprobación de su calendario.'),task('Comercial: completar la información pendiente y acordar las fechas con Compras antes de modificar condiciones.')],
            feedback:ctx=>phased(ctx)?'La primera tarifa ya cumple el mínimo de contribución. El calendario reduce el golpe al cliente sin presentarlo como precio indefinido.':'Escalonar es defendible si ambas fechas y el mínimo de cada tramo están comprobados.',
            finish:ctx=>phased(ctx)?{title:'Subida escalonada acordada',text:'Compras confirma dos tramos por escrito. Proteges el mínimo desde el primero sin dar por asegurado el volumen.'}:{title:'Escalones propuestos, sin aceptación',text:'Queda una propuesta por validar. No conviertas una conversación en un cierre.'}
          },
          {
            id:'condicionar-a-pedidos',label:'Conservar 100 € en las primeras 40 bobinas de cada mes a cambio de pedidos firmes',channel:'Reunión',target:'Compras y Operaciones',cost:0,
            effects:ctx=>planned(ctx)?{margen:5,confianza:1,prevision:5}:{confianza:-1},
            records:ctx=>planned(ctx)?[
              deal('Ganada · Compras confirma por escrito 100 bobinas al mes durante dos meses, con fechas fijas. Cada mes: primeras 40 a 100 €, 60 restantes a 108 €. Precio medio 104,80 €; coste directo 79 €; contribución media 25,80 €. Si cambia el calendario, revisar los pedidos futuros, sin recargo retroactivo.'),
              task('Comercial: registrar el acuerdo escrito, los dos pedidos y sus fechas. Logística: verificar el ahorro y el cumplimiento a fin de mes. Revisar condiciones al terminar el segundo pedido.')
            ]:[deal(pending+' La parte de tarifa antigua depende de coste y calendario validados y de dos pedidos en firme; una previsión no basta.'),task('Comercial: resolver qué condición falta y pedir a Compras confirmación por escrito de volumen, fechas y tarifa antes de comprometer el precio.')],
            feedback:ctx=>planned(ctx)?'Has intercambiado precio por una condición medible que baja el coste. A 100 unidades mensuales confirmadas, compara el precio medio con el coste programado, no con el coste de urgencia.':'Si mantienes parte de la tarifa, el cliente debe asumir una contrapartida verificable y tú debes saber cuánto reduce realmente el coste.',
            finish:ctx=>planned(ctx)?{title:'Tarifa y pedidos programados acordados',text:'Conservas parte de la tarifa a cambio de dos pedidos en firme. Quedan documentados los límites, las fechas y el seguimiento.'}:{title:'Programación pendiente de verificar',text:'La idea sigue abierta, pero sin condiciones completas no puedes sostener ni prometer ese precio.'}
          }
        ]
      }
    }
  };
});
