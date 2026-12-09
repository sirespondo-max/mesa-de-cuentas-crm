(function (root, factory) {
  const c = factory();
  if (typeof module !== 'undefined') module.exports = c;
  else (root.MesaRetos ??= {})[c.id] = c;
})(globalThis, function () {
  'use strict';

  const has = (ctx, id) => ctx.used.includes(id);
  const proof = ctx => has(ctx, 'validar-pale');
  const mandate = ctx => has(ctx, 'aclarar-compras');
  const transfer = ctx => has(ctx, 'relevo-marta');
  const ready = ctx => proof(ctx) && mandate(ctx);

  const deal = detail => ({bucket:'deals', id:'renovar-durango', title:'Renovación · suministro de Durango', detail});
  const task = detail => ({bucket:'tasks', id:'proximo-paso', title:'Próximo paso de la cuenta', detail});
  const note = (id, title, detail) => ({bucket:'notes', id, title, detail});
  const winTask = 'Comercial: en 48 horas, documentar la renovación de Durango y las condiciones aceptadas con Ainhoa. Operaciones: acordar la revisión de coste por palé en el primer mes.';

  return {
    id:'renovacion',
    title:'Renueva Artea',
    description:'A 30 días del vencimiento, tu contacto cambia de puesto y Compras pide un 5 %. Decide en tres huecos de agenda antes de ofrecer condiciones.',
    intro:'Han pasado varios meses desde el primer pedido de Durango. El suministro se está prestando y vence dentro de 30 días. Marta Etxeberria, tu contacto habitual, cambia de puesto. Ainhoa Urrutia, de Compras de Grupo Artea, pide un 5 %. La última incidencia figura cerrada porque las bobinas llegaron, pero aún no hay ahorro por palé validado por el cliente.',
    agenda:3,
    metrics:[
      {id:'margen', label:'Margen protegido', value:7, detail:'Más alto es mejor. Mide cuánto margen evitas ceder; no es un porcentaje ni beneficio en euros.'},
      {id:'riesgo', label:'Riesgo de renovación', value:7, detail:'Más bajo es mejor. Refleja vencimiento, dependencia de un contacto, servicio y apoyo de Compras.'},
      {id:'valor', label:'Valor validado por el cliente', value:2, detail:'Más alto es mejor. Una entrega confirmada no acredita por sí sola el ahorro por palé.'}
    ],
    records:{
      companies:[
        {id:'artea', title:'Grupo Artea · Matriz', detail:'Compras de grupo aprueba condiciones. Durango es filial y el alcance de esta renovación se limita a su suministro.'},
        {id:'durango', title:'Durango Embalajes · Filial', detail:'Operaciones usa el material, valida consumos y daños y confirma si las familias de palés son comparables.'}
      ],
      contacts:[
        {id:'marta', title:'Marta Etxeberria · Interlocutora habitual', detail:'Conoce la historia de la cuenta. Cambia de puesto esta semana; falta confirmar con quién preparar las revisiones en planta.'},
        {id:'unai', title:'Unai Martín · Operaciones de Durango', detail:'Valida el uso y las mediciones de planta. No aprueba el precio ni firma el contrato.'},
        {id:'ainhoa', title:'Ainhoa Urrutia · Compras de grupo', detail:'Aprueba las condiciones de renovación. Pide «un 5 %» sin indicar todavía sobre qué cifra.'}
      ],
      deals:[{id:'renovar-durango', title:'Renovación · suministro de Durango', detail:'Abierta · vence en 30 días. Condiciones pendientes. No es una ampliación a otras plantas.'}],
      tickets:[{id:'entrega', title:'Última entrega de bobinas', detail:'Cerrado: recepción confirmada. Riesgo de repetición y coste por palé no validados por el cierre del ticket.'}],
      tasks:[{id:'proximo-paso', title:'Próximo paso de la cuenta', detail:'Antes del vencimiento: identificar al interlocutor de planta y contrastar el objetivo de Compras.'}],
      notes:[{id:'comparativa', title:'Comparación por palé', detail:'Hay dos quincenas de datos de una misma familia de palés. Falta que Operaciones confirme mezcla, consumo de film y fleje y daños de transporte.'}]
    },
    start:'agenda',
    nodes:{
      agenda:{
        title:'Solo tienes tres huecos de agenda',
        text:'Elige a quién dedicar tiempo antes de ofertar. Cada ficha ocupa un hueco. Revisa qué ha quedado registrado y qué sigue sin confirmarse.',
        nextWhenEmpty:'decision',
        options:[
          {
            id:'relevo-marta', label:'Pedir a Marta un relevo con responsables y fechas', channel:'Llamada', target:'Marta Etxeberria',
            effects:{riesgo:-2},
            records:[
              {bucket:'contacts', id:'marta', title:'Marta Etxeberria · Cambio de puesto', detail:'Confirma que deja de coordinar Durango; facilita la transición, pero no promete apoyos desde su nuevo puesto.'},
              {bucket:'contacts', id:'unai', title:'Unai Martín · Operaciones y próximo interlocutor de planta', detail:'Queda confirmada su responsabilidad en las revisiones de servicio y consumos. Compras de Grupo mantiene la decisión económica.'},
              {bucket:'tasks', id:'relevo-30', title:'Acordar cadencia con Unai', detail:'Comercial y Unai: reservar una revisión de planta durante el primer mes, aunque Marta ya no participe.'}
            ],
            feedback:'El relevo conserva continuidad sin confundir a la persona de confianza con quien decide. Todavía falta la prueba económica.'
          },
          {
            id:'validar-pale', label:'Validar una familia de palés con Operaciones', channel:'Visita', target:'Unai Martín',
            effects:{riesgo:-1,valor:6},
            records:[
              note('comparativa','Ahorro validado · una familia de palés','Unai valida dos quincenas comparables: de 0,95 a 0,90 €/palé en film y fleje; ahorro del 5,26 %, sin aumento de daños observado. No extrapolar a otras líneas, plantas ni al año completo.'),
              {bucket:'tasks', id:'revisar-pale', title:'Revisar el ahorro al primer mes', detail:'Unai y comercial: repetir la misma medición y añadir incidencias de transporte; enviar un resumen a Compras.'}
            ],
            feedback:'Operaciones confirma el resultado y sus límites. Has obtenido una prueba que puede defenderse sin prometer un ahorro no medido en otras plantas.'
          },
          {
            id:'aclarar-compras', label:'Confirmar qué significa el 5 % y quién puede renovar', channel:'Llamada', target:'Ainhoa Urrutia',
            effects:{riesgo:-2},
            records:[
              note('criterio-compras','Compras aclara el criterio','Ainhoa valida la renovación de Durango. Le sirve acreditar al menos un 5 % de ahorro por palé en la familia comparada, sin empeorar daños; no exige rebajar la tarifa si se verifica ese resultado.'),
              {bucket:'tasks', id:'fecha-compras', title:'Fecha límite y siguiente reunión', detail:'Comercial y Compras: revisar la propuesta en una semana. Como alternativa, se puede plantear una prórroga corta para completar la medición.'}
            ],
            feedback:'Has separado el ahorro para el cliente de una rebaja de tarifa. Ya sabes qué información llevará a Compras a decidir.'
          },
          {
            id:'verificar-servicio', label:'Verificar con Almacén qué cambió tras la incidencia', channel:'Llamada', target:'Almacén de Durango',
            effects:{riesgo:-2},
            records:[
              {bucket:'tickets', id:'entrega', title:'Última entrega de bobinas · Seguimiento', detail:'Almacén confirma dos entregas sucesivas completas y el aviso acordado ante retrasos. Sirve como evidencia de servicio; no demuestra ahorro por palé.'},
              {bucket:'tasks', id:'servicio-30', title:'Mantener el aviso de riesgo de entrega', detail:'Comercial: confirmar el circuito de avisos con Almacén antes de la siguiente revisión de servicio.'}
            ],
            feedback:'Aportas una garantía de servicio verificable, pero gastar este hueco te obliga a renunciar a otra conversación.'
          },
          {
            id:'preparar-datos', label:'Preparar una comparativa interna antes de hablar con el cliente', channel:'CRM', target:'Ficha de Durango',
            effects:{margen:1},
            records:[note('estimacion','Comparativa interna · sin validar','Costes y consumos ordenados para discutir el precio. Aún no se ha contrastado la familia de palés ni el impacto en el transporte con el cliente.')],
            feedback:'Te ayuda a fijar un límite de concesión. Una estimación del proveedor no sustituye la conformidad de Operaciones.'
          }
        ]
      },
      decision:{
        title:'Registra una propuesta que puedas defender',
        text:'Ya no te quedan huecos. Elige cómo presentar la renovación y deja por escrito lo que el cliente realmente acepta.',
        options:[
          {
            id:'renovar-con-prueba', label:'Defender la tarifa con la prueba de ahorro y una revisión acordada', channel:'Reunión', target:'Compras de Grupo Artea', cost:0,
            effects:ctx=>ready(ctx)?{margen:2,riesgo:transfer(ctx)?-2:-1}:{riesgo:2},
            records:ctx=>ready(ctx)?[
              deal('Ganada · Durango conserva tarifa y alcance. Compras acepta el ahorro validado en la familia medida y la revisión de servicio. No hay compromiso para otras filiales.'),
              task(winTask+(transfer(ctx)?'':' En paralelo, formalizar el relevo de Marta con el interlocutor de planta.'))
            ]:[
              deal('Abierta · Compras no confirma la renovación. Falta '+(proof(ctx)?'aclarar y confirmar por escrito su criterio de aprobación.':'la validación de ahorro por Operaciones.')),
              task('Comercial: pedir una revisión antes del vencimiento con Compras y Operaciones; enviar el alcance confirmado y completar la evidencia pendiente.')
            ],
            feedback:ctx=>ready(ctx)?'La prueba resuelve el objetivo del cliente sin regalar tarifa. Las condiciones valen para Durango, no para el grupo entero.':'Defender la tarifa es razonable, pero presentar una conclusión como cerrada sin la evidencia y el criterio de Compras deja la cuenta expuesta.',
            finish:ctx=>ready(ctx)?{
              title:'Renovación ganada sin rebaja',
              text:transfer(ctx)?'Compras renueva Durango y el CRM deja un relevo claro, prueba de ahorro y revisión acordada.':'Compras renueva Durango. El relevo de Marta sigue pendiente: ganar no elimina ese riesgo.'
            }:{title:'Renovación pendiente',text:'No hay cierre. Queda una tarea de recuperación antes del vencimiento.'}
          },
          {
            id:'ceder-descuento', label:'Dar el 5 % en tarifa desde el siguiente pedido', channel:'Correo', target:'Compras de Grupo Artea', cost:0,
            effects:ctx=>({margen:-5,riesgo:ready(ctx)?-1:0}),
            records:ctx=>[
              deal(ready(ctx)?'Ganada · Durango, con 5 % de rebaja en tarifa. La mejora documentada ya cumplía el objetivo de Compras; no hay contrapartida.':'Abierta · Oferta al 5 % en tarifa, sin aceptación. Falta respaldar la renovación con datos y condiciones verificadas.'),
              task('Comercial: registrar el alcance y la vigencia de la oferta. Antes de extenderla a otra planta, revisar impacto en contribución y acordar una contrapartida.')
            ],
            feedback:'El descuento es una concesión fácil de ofrecer y difícil de retirar. Rebajar la tarifa no acredita el valor ni resuelve la dependencia de un contacto.',
            finish:ctx=>ready(ctx)?{title:'Renovación ganada con margen cedido',text:'Se renueva, pero reduces la tarifa sin necesidad demostrada ni compromiso adicional del cliente.'}:{title:'Descuento ofrecido, renovación pendiente',text:'La cifra baja desde la propuesta, pero Compras no da por resuelta la revisión de la cuenta.'}
          },
          {
            id:'acotar-plazo', label:'Proponer una prórroga corta con validación y fecha de decisión', channel:'Llamada', target:'Compras de Grupo Artea', cost:0,
            effects:ctx=>({margen:1,riesgo:mandate(ctx)?-1:1}),
            records:ctx=>[
              deal(mandate(ctx)?'Pendiente · Compras acepta una prórroga de 30 días a la tarifa actual para revisar la cuenta. La renovación anual sigue abierta.':'En riesgo · Prórroga solicitada, no acordada. No registrar renovación ni ampliación.'),
              task(mandate(ctx)?'Comercial: confirmar la prórroga por escrito mañana. Operaciones: verificar la misma familia de palés y revisar daños al día 15. Compras: decidir antes de que venza la prórroga.':'Comercial: confirmar si Compras admite una prórroga y fijar fechas, sin darla por hecha.')
            ],
            feedback:ctx=>ready(ctx)?'Proteges tarifa, pero aplazas el cierre aunque ya había una prueba y un criterio con los que defenderlo.':mandate(ctx)?'Conservas una oportunidad real sin inventar ahorros. La prórroga exige una fecha de decisión y una persona responsable.':'Solicitar más tiempo sin confirmar que Compras lo contempla no cambia el vencimiento.',
            finish:ctx=>mandate(ctx)?{title:'Prórroga aceptada, renovación abierta',text:'Compras da tiempo para hacerlo bien. Documenta el alcance, la prueba pendiente y el día de decisión.'}:{title:'Prórroga sin confirmar',text:'La cuenta sigue expuesta al vencimiento. No registres como acordado lo que el cliente no ha aceptado.'}
          }
        ]
      }
    }
  };
});
