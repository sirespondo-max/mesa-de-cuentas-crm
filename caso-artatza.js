(function (root, factory) {
  const c = factory();
  if (typeof module !== 'undefined') module.exports = c;
  else (root.MesaRetos ??= {})[c.id] = c;
})(globalThis, function () {
  'use strict';
  const has = (c, id) => c.used.includes(id);
  const proof = c => has(c, 'revisar-partes');
  const committee = c => has(c, 'reunion-con-aval');
  const ready = c => proof(c) && committee(c);
  const rec = (bucket,id,title,detail) => ({bucket,id,title,detail});
  const note = (id,title,detail) => rec('notes',id,title,detail);
  const deal = (title,detail) => rec('deals','artatza',title,detail);
  const task = (title,detail) => rec('tasks','siguiente',title,detail);
  const company = detail => rec('companies','artatza','Talleres Artatza · Prospecto',detail);
  const pilot = 'Prueba en la línea A durante una semana: 90 € sin IVA si se aprueba. Medir paradas por ajustes de film y comprobar que el palé no pierde estabilidad. Limita la exposición, pero no dice cómo funciona la línea B.';
  const extension = 'Prueba en A y, solo si A supera el criterio, validación en B con el personal del segundo turno: 260 € sin IVA en total si se autorizan ambos tramos. Cubre más turnos y referencias, pero ocupa más tiempo y expone más presupuesto.';
  const noDeal = 'Sin negocio ni importe en el pipeline. Una consulta de tarifa no es una decisión de compra.';
  return {
    id:'artatza',
    title:'Primera reunión con Artatza',
    description:'Te piden tarifa, pero aún no sabes por qué quieren cambiar. Diagnostica, gana un aliado y decide si tiene sentido proponer.',
    intro:'Aitor, de Talleres Artatza, te ha hecho un hueco. Leire, de Compras, te pide una tarifa de film de embalaje. Aitor menciona algún ajuste en la línea A, pero nadie te ha explicado si cambiar de proveedor es una prioridad. Tienes tres huecos antes de cerrar el siguiente paso.',
    agenda:3,
    start:'visita',
    metrics:[
      {id:'diagnostico',label:'Diagnóstico contrastado',value:1,detail:'Separa un síntoma, su frecuencia y el coste de dejarlo sin resolver.'},
      {id:'apoyo',label:'Apoyo interno',value:1,detail:'Puntúa el acceso al equipo que puede validar, defender o frenar la decisión.'},
      {id:'propuesta',label:'Calidad del siguiente paso',value:1,detail:'Una propuesta o una pausa tienen valor si responden a lo que sabes.'}
    ],
    records:{
      companies:[{id:'artatza',title:'Talleres Artatza · Prospecto',detail:'Primera visita. Sin presupuesto ni decisión de cambio confirmados.'}],
      contacts:[
        {id:'aitor',title:'Aitor · Operaciones',detail:'Conoce la línea A y sus ajustes. Falta saber si defenderá una prueba.'},
        {id:'leire',title:'Leire · Compras',detail:'Pide tarifa y puede coordinar una revisión. No valida el coste de las paradas.'}
      ],
      tasks:[{id:'siguiente',title:'Primera visita con Aitor',detail:'Aclarar por qué piden precio y qué pasaría si no cambian nada.'}]
    },
    nodes:{
      visita:{
        title:'Primera reunión: «¿Me puedes pasar tarifa?»',
        text:'Compras quiere una cifra. Aitor dice que el ajuste del film molesta, pero aún no sabes si genera trabajo adicional ni si se repetirá.',
        options:[
          {id:'preguntar-por-impacto',label:'Pedir el último ejemplo y preguntar qué pasa si no cambian nada',channel:'Visita',target:'Aitor · Operaciones',next:'evidencia',effects:{diagnostico:3,apoyo:1},
            records:[note('sintoma','Ajustes de film en la línea A','Aitor recuerda dos paradas en cuatro semanas; falta contrastar los partes, la duración y si hubo coste adicional.')],
            feedback:'«La última vez hubo que llamar a un segundo operario. Aún no sé cuánto tiempo sumaron las dos paradas. Te enseño los partes». Ya tienes un problema concreto, no un ahorro demostrado.'},
          {id:'preguntar-por-plazo',label:'Preguntar por qué buscan tarifa ahora y qué decisión tienen prevista',channel:'Visita',target:'Leire · Compras',next:'evidencia',effects:{diagnostico:2},
            records:[note('motivo','Una referencia de mercado no es un cambio aprobado','Leire compara tarifas para su revisión trimestral. Puede estudiar la línea A si Aitor documenta un impacto repetido.')],
            feedback:'«Hoy no tengo orden de cambiar de proveedor». Has aclarado el motivo de la petición. Si lo de la línea A no se confirma, no hay por qué abrir un negocio.'},
          {id:'dar-tarifa',label:'Enviar una tarifa orientativa y pedir que te avisen si encaja',channel:'Correo',target:'Leire · Compras',next:'evidencia',effects:{apoyo:-1},
            records:[note('tarifa','Tarifa orientativa, sin alcance','Enviada como referencia de mercado. No se ha comprobado el problema de la línea A.')],
            feedback:'«Gracias, la guardo para comparar». Tienes un envío anotado, no una oportunidad. Todavía puedes pedir los partes de la línea A.'}
        ]
      },
      evidencia:{
        title:'¿Qué cuesta seguir igual?',
        text:'Tienes un hueco para comprobar si los ajustes de la línea A son un incidente puntual o un problema que merece atención.',
        options:[
          {id:'revisar-partes',label:'Revisar las cuatro últimas semanas de partes con Aitor',channel:'Visita',target:'Aitor · Operaciones',next:'personas',effects:{diagnostico:4,apoyo:1},
            records:[note('partes','Evidencia · Dos paradas, tres horas extra','Las dos paradas asociadas al ajuste de film sumaron 3 horas extra en cuatro semanas. Operaciones confirma horas y alcance (línea A). Finanzas debe confirmar el coste por hora.')],
            feedback:'Aitor confirma las horas y que hubo que pagarlas. Aún falta ponerles un coste y comprobar si otra solución evitaría esas horas. La línea B no se ha medido.'},
          {id:'extrapolar',label:'Estimar un ahorro anual a partir de lo que recuerda el taller',channel:'CRM',target:'Tu previsión comercial',next:'personas',effects:{diagnostico:-1},
            records:[note('supuesto','Estimación sin validar · No usar en una propuesta','El recuerdo de un incidente no demuestra su frecuencia, su coste ni qué parte se evitaría con otro film.')],
            feedback:'Has hecho una proyección sin comprobar los partes. Una cifra precisa no sustituye al dato que falta.'},
          {id:'confirmar-sin-medicion',label:'Preguntar a Compras si las paradas justifican ya el cambio',channel:'Llamada',target:'Leire · Compras',next:'personas',effects:{diagnostico:1},
            records:[note('interes','Compras admite revisar, no cambiar','Leire necesita evidencia de Operaciones y un coste defendible para pasar de comparar tarifas a revisar una prueba.')],
            feedback:'Compras está dispuesta a hablar. No puede confirmar la frecuencia ni el coste de las paradas.'}
        ]
      },
      personas:{
        title:'¿Quién impulsa y quién puede frenar?',
        text:'Aitor conoce el taller y Leire puede coordinar la revisión. Para comprometer gasto, Finanzas quiere distinguir las horas pagadas de las que realmente se podrían evitar.',
        options:[
          {id:'reunion-con-aval',label:'Pedir a Aitor que defienda el caso y reunir a Compras y Finanzas',channel:'Reunión',target:'Aitor, Leire y Maite',next:'propuesta',effects:c=>({apoyo:proof(c)?5:3,diagnostico:proof(c)?2:0}),
            records:c=>[
              rec('contacts','maite','Maite · Finanzas',proof(c)?'Confirma 45 €/h de coste adicional para estas horas extra. Puede autorizar o frenar el gasto de la prueba; Leire gestiona el pedido.':'No autoriza gasto sin partes ni coste adicional comprobable.'),
              rec('contacts','aitor','Aitor · Operaciones',proof(c)?'Aliado interno: presenta los partes y se compromete a medir los ajustes y revisar la estabilidad de los palés.':'Acepta buscar los partes; todavía no defiende una inversión.'),
              rec('contacts','leire','Leire · Compras',proof(c)?'Coordina la revisión del jueves con Aitor y Maite. La revisión no implica aprobar la prueba.':'Revisará el caso cuando Aitor aporte los partes.'),
              note('coste',proof(c)?'Coste histórico validado · 135 € en cuatro semanas':'Criterio de Finanzas identificado; faltan los datos',proof(c)?'3 h extra × 45 €/h = 135 € en la línea A. Es el coste adicional del periodo observado, no ahorro prometido ni proyección anual.':'Maite necesita validar las horas realmente pagadas y su coste. No extrapolar ni atribuir ahorros.')
            ],
            feedback:c=>proof(c)?'Aitor se compromete a presentar los partes y medir el resultado. Maite confirma 135 € en las cuatro semanas observadas, no 135 € de ahorro. Leire pone la revisión el jueves. Finanzas aún no ha autorizado gasto.':'Ya sabes qué necesita Maite. Aitor no defenderá el gasto hasta tener los partes. Conocer a quien aprueba no equivale a ganar su apoyo.'},
          {id:'solo-aitor',label:'Dejar que Aitor recomiende el cambio sin involucrar al resto',channel:'Llamada',target:'Aitor · Operaciones',next:'propuesta',effects:{apoyo:2},
            records:[note('apoyo','Buena predisposición, sin respaldo para aprobar','Aitor podría presentar una prueba técnica. No sabe qué pedirán Compras y Finanzas ni tiene una reunión con ellas.')],
            feedback:'Aitor está a favor de mirar opciones, pero no autoriza el gasto ni puede comprometer a Finanzas.'},
          {id:'solo-compras',label:'Enviar solo a Compras un resumen y confiar en que lo mueva',channel:'Correo',target:'Leire · Compras',next:'propuesta',effects:{apoyo:1},
            records:[note('apoyo','Leire recibe el resumen; no hay revisión conjunta','Compras pide que Operaciones se haga cargo de la medición y que Finanzas valide el coste.')],
            feedback:'Leire puede comparar precios. No enviará una prueba a aprobación sin una persona que defienda el caso y se responsabilice de medir.'}
        ]
      },
      propuesta:{
        title:'¿Qué dejas acordado?',
        text:'Cierra con una decisión proporcionada a las pruebas y al apoyo interno. Esta ficha no consume agenda.',
        options:[
          {id:'dos-opciones',label:'Presentar dos alcances y acordar qué se decide el jueves',channel:'Correo',target:'Operaciones, Compras y Finanzas',cost:0,
            effects:c=>({propuesta:ready(c)?7:0}),
            records:c=>ready(c)?[
              note('alcance','Dos opciones con costes y exposición distintos',pilot+' '+extension),
              note('criterio','Medición acordada para decidir si avanzar','Aitor toma como referencia los partes de A y propone no repetir la parada por ajustes en una semana con una tirada comparable, sin empeorar la estabilidad. Una semana no demuestra ahorro anual; si la tirada no es comparable, se alarga o se repite la medición.'),
              deal('Artatza · Propuesta en revisión','Dos opciones planteadas; no hay presupuesto aprobado, pedido ni importe esperado confirmado. Los 90 € y 260 € son alternativas, no ingresos sumables.'),
              task('Jueves · Elegir piloto en A o aplazarlo','Leire convoca; Aitor valida alcance y medida; Maite autoriza el gasto o lo frena. La validación en B queda condicionada al resultado de A.')
            ]:[
              note('borrador','Dos alcances planteados, revisión no acordada','No convertir estimaciones o interés informal en una propuesta firme. La comparación queda como borrador, sin fecha confirmada.'),
              task('Recuperar el requisito pendiente',proof(c)?'Pedir a Aitor que presente los partes a Finanzas y acordar una revisión con Leire.':'Pedir a Aitor los partes de la línea A y confirmar el coste antes de fijar alcance.')
            ],
            feedback:c=>ready(c)?'Leire acepta revisar las dos opciones. La primera compromete menos; la segunda añade otra línea y otro turno si funciona A. Maite decidirá si aprueba la prueba, no el cambio completo de proveedor.':'Poner dos alcances sobre la mesa no sustituye la evidencia ni un aliado. El jueves no se ha acordado y el presupuesto sigue sin validar.',
            finish:c=>ready(c)?{title:'Dos opciones en revisión, sin venta cerrada',text:'El problema se ha medido, Aitor lo defiende y el jueves se decide si autorizar una prueba. Los 135 € son coste histórico, no una promesa de ahorro.'}:{title:'Borrador sin revisión acordada',text:noDeal}},
          {id:'una-tarifa',label:'Dar un solo precio y pedir que decidan si compran',channel:'Correo',target:'Leire · Compras',cost:0,
            effects:{propuesta:-1},
            records:[note('oferta','Una cifra sin decisión sobre el alcance','Compras guarda el precio. No acepta pedidos ni se compromete a probar.'),task('Retomar con un problema concreto','Antes de volver a enviar precio, confirmar si se quiere probar, quién medirá y quién autoriza.')],
            feedback:'«Lo añado a la comparativa». La tarifa no explica qué se probaría, qué riesgo asumiría Artatza ni qué necesita decidir.',
            finish:{title:'Precio enviado, caso sin decidir',text:noDeal}},
          {id:'no-abrir-negocio',label:'No abrir negocio: dejar por escrito qué falta y cuándo retomarlo',channel:'CRM',target:'Tu plan de cuenta',cost:0,
            effects:c=>({propuesta:ready(c)?3:7}),
            records:c=>[
              company('Contacto conservado, sin negocio. Revisar la necesidad antes de incluir un importe.'),
              task(ready(c)?'Jueves · Revalidar si compensa hacer la prueba':'Prospecto en seguimiento, sin oferta',
                ready(c)?'Preguntar a Maite si el coste observado justifica el gasto. Dejar constancia si deciden no probar.':
                proof(c)?'Pedir a Aitor que presente los partes a Maite. Comercial: llamar a Leire el jueves para comprobar si se acuerda una revisión; la llamada no está concertada.':'Comercial: pedir los partes a Aitor y reservar seguimiento para el jueves. Si confirma que solo comparan tarifas, esperar a la próxima revisión trimestral.')
            ],
            feedback:c=>ready(c)?'Es razonable comprobar primero si el coste de la prueba merece la pena. Tenías datos suficientes para llevar dos opciones a revisión, pero no para dar por hecha la compra.':'Has mantenido el contacto sin hinchar el pipeline. Dejas una condición concreta para volver a abrir la conversación.',
            finish:{title:'Buen seguimiento, sin abrir negocio',text:'No hay una compra decidida. Conservas el contacto y dejas claro qué hecho justificaría volver a valorar la oportunidad.'}}
        ]
      }
    }
  };
});
