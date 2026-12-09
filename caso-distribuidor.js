(function(root,factory){const c=factory();if(typeof module!=='undefined')module.exports=c;else (root.MesaRetos??={})[c.id]=c;})(globalThis,function(){
'use strict';
const has=(ctx,id)=>ctx.used.includes(id);
const recon=c=>has(c,'reconcile');
const demo=c=>has(c,'ride');
const training=c=>has(c,'team');
const pricing=c=>has(c,'pricing');
return {
  id:'distribuidor',
  title:'Un distribuidor que compra pero no vende',
  description:'Distingue lo que vendes al distribuidor de lo que él vende al cliente final; diseña un plan de canal.',
  intro:'Canal Berezi distribuye un dispensador profesional ficticio. En el mes te compró 80 equipos (sell-in) y declara haber vendido 35 a clientes finales (sell-out). Su gerente pide un 8 % adicional para encargar otros 60. Tienes tres huecos antes de responderle.',
  agenda:3,
  start:'agenda',
  metrics:[
    {id:'evidence',label:'Diagnóstico del canal',value:1,detail:'Qué sabemos sobre inventario, clientes y razones de no compra.'},
    {id:'rotation',label:'Plan de rotación',value:2,detail:'Calidad del plan para vender al cliente final; no mide ventas ya realizadas.'},
    {id:'margin',label:'Margen protegido',value:7,detail:'Disciplina comercial del acuerdo; no se expresa como porcentaje de margen real.'}
  ],
  records:{
    companies:[{id:'berezi',title:'Canal Berezi · Distribuidor',detail:'Pide 8 % de rebaja para comprar otros 60 equipos. Hay que separar el pedido del canal de su venta real.'}],
    contacts:[
      {id:'manager',title:'Eva · Gerencia de Berezi',detail:'Decide compras al proveedor y condiciones económicas.'},
      {id:'field',title:'Maite · Equipo comercial de Berezi',detail:'Conoce las visitas a clientes y el uso de la demostración.'},
      {id:'ops',title:'Asier · Almacén de Berezi',detail:'Puede validar el inventario inicial, entradas, ventas y devoluciones.'}
    ],
    deals:[
      {id:'in-order',title:'Sell-in · 80 equipos facturados al distribuidor',detail:'Tu venta al canal durante el mes. No prueba colocación en clientes finales.'},
      {id:'out-sales',title:'Sell-out · 35 equipos declarados',detail:'Ventas finales del canal según el primer informe. Stock inicial y ajustes aún sin verificar.'},
      {id:'proposal',title:'Nuevo pedido de 60 · En negociación',detail:'El distribuidor lo condiciona a una rebaja; no registrar como venta realizada.'}
    ],
    notes:[{id:'period',title:'Revisión mensual · Referencia única',detail:'Comparar siempre la misma referencia y el mismo periodo. Falta validar stock inicial y si hubo ajustes.'}],
    tasks:[{id:'month',title:'Hoy · Revisar el pedido antes de conceder',detail:'Separar pedidos, ventas a cliente y stock. Confirmar con el distribuidor qué bloquea las ventas.'}]
  },
  nodes:{
    agenda:{
      title:'Investiga por qué no rota',
      text:'No tienes tiempo para revisar todos los frentes. Elige tres acciones y apóyate en el CRM para decidir.',
      nextWhenEmpty:'decision',
      options:[
        {id:'reconcile',label:'Cruzar entradas, ventas y existencias del mes',channel:'CRM',target:'Asier · Almacén',effects:{evidence:3},records:[{bucket:'notes',id:'inventory',title:'Inventario validado · 145 equipos',detail:'100 iniciales + 80 comprados − 35 vendidos = 145 en almacén; sin ajustes ni devoluciones. A 35/mes serían unas 4,1 mensualidades si se repitiera el ritmo; no es una previsión.'},{bucket:'deals',id:'out-sales',title:'Sell-out · 35 equipos comprobados',detail:'Informe cotejado con almacén para la misma referencia y periodo. Las compras al proveedor fueron 80.'}],feedback:'Has medido el atasco: las existencias crecieron en 45 equipos. Si entra otro pedido de 60 antes de vender, habrá 205, no 60 ventas finales.'},
        {id:'team',label:'Revisar con el equipo si sabe demostrar el valor',channel:'Videollamada',target:'Maite · Ventas del canal',effects:{evidence:2,rotation:1},records:[{bucket:'notes',id:'team-gap',title:'Falta de práctica en la demostración',detail:'Dos comerciales nuevos no saben calcular el ahorro total ni conducir una prueba. La gerente les ha dado catálogo, pero no una demostración guiada.'}],feedback:'Hay una carencia concreta que una sesión práctica puede corregir. No se ha demostrado aún que toda la lentitud se deba a ella.'},
        {id:'ride',label:'Acompañar una visita y observar la prueba en cliente',channel:'Visita',target:'Maite · Cliente final',effects:{evidence:2,rotation:2},records:[{bucket:'notes',id:'sales-call',title:'Visita conjunta · Necesidad y prueba acordada',detail:'El comprador necesita verificar espacio y tiempo de reposición; no ha rechazado el precio. Acepta una prueba si el equipo del distribuidor prepara el montaje.'},{bucket:'tasks',id:'trial',title:'Semana próxima · Cerrar alcance de la prueba',detail:'Maite lidera; el proveedor apoya en la primera demostración. Documentar resultado y fecha de revisión.'}],feedback:'Has visto una barrera de ejecución en una visita real. No la generalices a todo el mercado.'},
        {id:'pricing',label:'Contrastar las objeciones de precio de los últimos clientes',channel:'Llamada',target:'Eva · Gerencia',effects:{evidence:2},records:[{bucket:'notes',id:'price-evidence',title:'Precio · Tres objeciones revisadas',detail:'De tres ofertas perdidas, una acreditó un competidor más barato; dos no llegaron a hacer prueba. No justifica una rebaja general; se puede probar apoyo específico con un criterio de salida.'}],feedback:'Hay una objeción de precio comprobada, pero las otras dos pedían ejecución comercial. Son problemas distintos.'},
        {id:'push-order',label:'Preparar el pedido de 60 antes de investigar',channel:'Correo',target:'Eva · Gerencia',effects:{margin:-1},records:[{bucket:'deals',id:'proposal',title:'Nuevo pedido de 60 · Borrador sin aceptar',detail:'Pendientes condiciones y aprobación del distribuidor; no contabilizar ni sell-in ni sell-out.'}],feedback:'Un borrador despeja información administrativa, no la causa de la falta de ventas. Has gastado un hueco sin conocer el stock.'}
      ]
    },
    decision:{
      title:'Decide cómo recuperar la rotación',
      text:'Evalúa la evidencia antes de prometer condiciones. La decisión final no consume huecos.',
      options:[
        {id:'commit-training',label:'Formar con una demostración y revisar la venta final',channel:'Plan comercial',target:'Maite y Eva',cost:0,effects:c=>({rotation:training(c)&&recon(c)?4:training(c)?2:0,evidence:training(c)&&recon(c)?1:0}),records:[{bucket:'tasks',id:'channel-review',title:'Plan de formación · Revisar a 30 días',detail:'Maite conduce dos demostraciones guiadas. Eva lleva ventas finales y stock a la revisión. Posponer la reposición hasta revisar rotación.'}],feedback:c=>training(c)?'La formación tiene una carencia observada y una forma de medirla.':'Formar sin conocer la dificultad corre el riesgo de repetir el catálogo.',finish:c=>({title:training(c)&&recon(c)?'Formación con una prueba de rotación':'Formación pendiente de verificar',text:'Fija una fecha para comprobar sell-out y stock. '+(recon(c)?'El punto de partida son 145 equipos, no un pedido nuevo.':'Antes de decidir reposición, concilia inventario con almacén.')})},
        {id:'commit-ride',label:'Acompañar pruebas en dos clientes y mantener condiciones',channel:'Plan comercial',target:'Maite · Ventas del canal',cost:0,effects:c=>({rotation:demo(c)&&recon(c)?4:demo(c)?2:0,margin:1}),records:[{bucket:'tasks',id:'channel-review',title:'Plan de visitas · Dos pruebas con seguimiento',detail:'Maite dirige las pruebas y anota resultado por cliente. Proveedor apoya solo en el arranque. Revisar ventas finales, stock y próximos pedidos en 30 días.'}],feedback:c=>demo(c)?'Atacas la barrera que observaste y haces que el canal sea dueño de la siguiente visita.':'Sin observación previa, primero confirma qué cuentas merecen acompañamiento.',finish:c=>({title:demo(c)?'Acompañamiento con próxima prueba':'Acompañamiento por cualificar',text:recon(c)?'Congelas la reposición hasta ver ventas reales y un nivel de existencias acordado.':'Mide las visitas, pero no aceptes reposición sin comprobar existencias.'})},
        {id:'commit-conditional',label:'Acotar un incentivo a ventas finales verificadas',channel:'Negociación',target:'Eva · Gerencia',cost:0,effects:c=>({rotation:pricing(c)&&recon(c)?3:0,margin:pricing(c)&&recon(c)?0:-2}),records:c=>[{bucket:'deals',id:'proposal',title:pricing(c)&&recon(c)?'Propuesta · Apoyo condicionado, sin compra adicional':'En revisión · Falta evidencia para fijar condiciones',detail:pricing(c)&&recon(c)?'Prueba limitada a ofertas con objeción de precio validada; apoyo en unidades efectivamente vendidas, con tope y revisión a 30 días.':'Antes de comprometer incentivo, verificar stock y objeción comparable.'}],feedback:c=>pricing(c)&&recon(c)?'Has separado un apoyo puntual sobre ventas reales de una rebaja sobre todo lo que compre el canal.':'Sin diagnóstico no puedes saber si un incentivo resolvería el problema.',finish:c=>({title:pricing(c)&&recon(c)?'Incentivo acotado y medible':'Condiciones por revisar',text:'El apoyo se revisa contra sell-out, no contra el tamaño del pedido. No computar ninguna unidad sin venta acreditada.'})},
        {id:'commit-discount',label:'Dar el 8 % a cambio de otros 60 equipos',channel:'Correo',target:'Eva · Gerencia',cost:0,effects:{margin:-5,rotation:-2},records:[{bucket:'deals',id:'proposal',title:'Pedido de 60 · Oferta enviada con descuento',detail:'La oferta cede margen en unidades compradas, no en ventas acreditadas. Compra pendiente de aceptación. No actualizar sell-out.'}],feedback:'Incluso con aceptación, serían 60 unidades más de sell-in, no 60 ventas finales.',finish:c=>({title:'Más pedido potencial, misma incógnita',text:recon(c)?'Las existencias pasarían de 145 a 205 si entran las 60 unidades antes de que haya nuevas ventas. Has incentivado compra, no rotación.':'Sin existencias conciliadas ni una barrera de venta confirmada, el descuento puede aumentar el stock inmovilizado.'})}
      ]
    }
  }
};
});
