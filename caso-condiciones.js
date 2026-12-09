(function(root,factory){const c=factory();if(typeof module!=='undefined')module.exports=c;else (root.MesaRetos??={})[c.id]=c;})(globalThis,function(){
'use strict';
const ready=(c,...ids)=>ids.every(id=>c.used.includes(id));
const needs=c=>ready(c,'aclarar-condiciones');
const guarded=c=>ready(c,'aclarar-condiciones','validar-stock','calcular-coste');
const staggered=c=>ready(c,'aclarar-condiciones','validar-stock');
return {
  id:'condiciones',
  title:'Condiciones de última hora',
  description:'Compras cambia el plazo de pago y pide stock reservado justo antes de firmar. Renegocia el conjunto sin dar por cerrado lo que ha cambiado.',
  intro:'Compras de Acervia había dado el visto bueno verbal a 500 unidades a 100 € y pago a 30 días, sin reserva exclusiva. Al enviar el borrador para firma pide 60 días y 100 unidades reservadas durante dos meses. Tienes tres huecos antes de responder.',
  agenda:3,
  start:'agenda',
  metrics:[
    {id:'economia',label:'Economía del acuerdo',value:6,detail:'Qué bien proteges margen, caja y coste de inmovilización. No es un porcentaje de margen.'},
    {id:'servicio',label:'Compromiso asumible',value:3,detail:'Si las reservas y fechas se apoyan en capacidad real y compromisos concretos.'},
    {id:'avance',label:'Avance verificable',value:4,detail:'Si hay condiciones mutuamente entendidas y un paso comprobable para cerrar. Un borrador no es una firma.'}
  ],
  records:{
    companies:[{id:'acervia',title:'Acervia · Cliente industrial ficticio',detail:'El borrador estaba bien encaminado. Las condiciones nuevas afectan a Tesorería, Almacén y Compras.'}],
    contacts:[
      {id:'compras',title:'Ainhoa · Compras de Acervia',detail:'Envió las nuevas condiciones justo antes de la firma.'},
      {id:'almacen',title:'Jon · Planificación y almacén',detail:'Valida el espacio, las fechas y la capacidad que se puede comprometer.'},
      {id:'finanzas',title:'Leire · Finanzas',detail:'Estima el coste del plazo y las condiciones de aprobación interna.'}
    ],
    deals:[
      {id:'acuerdo',title:'Acervia · Negociación reabierta',detail:'Borrador original: 500 unidades × 100 € = 50.000 € sin IVA; pago a 30 días; sin stock exclusivo. La solicitud nueva no está aceptada.'}
    ],
    notes:[{id:'cambio',title:'Cambio solicitado antes de la firma',detail:'Compras pide 60 días de pago y reservar 100 unidades en exclusiva durante 60 días, manteniendo el precio anterior.'}],
    tasks:[{id:'siguiente',title:'Hoy · Aclarar y devolver condiciones',detail:'Identificar necesidad, impacto en caja y capacidad. No marcar el negocio como ganado antes de la firma.'}]
  },
  nodes:{
    agenda:{
      title:'Reabre la negociación',
      text:'El precio se acordó para otro nivel de servicio y otro plazo de cobro. Elige tres acciones para entender qué cambia y qué puedes ofrecer.',
      nextWhenEmpty:'decision',
      options:[
        {id:'aclarar-condiciones',label:'Preguntar qué necesita cubrir Compras',channel:'Llamada',target:'Ainhoa · Compras',effects:{avance:2},records:[{bucket:'notes',id:'necesidad',title:'Compras aclara la condición',detail:'Lo prioritario es cubrir una parada en las próximas semanas. Puede valorar dos entregas de 50 y mantener 30 días; si quiere 60 días y exclusividad, admite revisar el precio.'}],feedback:'Has separado la petición («reserva y 60 días») de la necesidad («no quedarse sin material»). Ya hay dos paquetes posibles.'},
        {id:'validar-stock',label:'Confirmar qué stock y fechas puede asumir almacén',channel:'Consulta interna',target:'Jon · Planificación',effects:{servicio:3},records:[{bucket:'notes',id:'capacidad',title:'Planificación · Capacidad condicionada',detail:'Puede reservar 100 unidades durante 60 días con calendario firme de retirada. También puede programar dos entregas de 50 sin exclusividad. No puede mantener una reserva indefinida.'}],feedback:'Confirmas la diferencia entre garantizar entregas y bloquear stock. Ambas son opciones reales, siempre que se pacten fechas.'},
        {id:'calcular-coste',label:'Cuantificar el nuevo plazo y el coste de la reserva',channel:'CRM',target:'Leire · Finanzas',effects:{economia:2},records:[{bucket:'notes',id:'costes',title:'Finanzas · Impacto calculado de la nueva petición',detail:'30 días adicionales sobre 50.000 € al 8 % anual: 328,77 €. Coste operativo de reserva (espacio y manipulación): 150 €. Impacto estimado: 478,77 €, sin contar impago o unidades sin retirar. Finanzas aprueba este supuesto si se recuperan al menos 500 € y el calendario es firme.'}],feedback:'Has puesto cifra al cambio: unos 479 € en el ejemplo. Recuperar esos costes no cubre por sí solo todos los riesgos de la reserva.'},
        {id:'pedir-firma',label:'Enviar el contrato original tal cual y apremiar para firmar',channel:'Correo',target:'Ainhoa · Compras',effects:{avance:-2},records:[{bucket:'notes',id:'recordatorio',title:'Compras · Borrador anterior sin conformidad',detail:'Compras pide revisar las condiciones antes de firmar. El borrador anterior permanece abierto y no garantiza cierre.'}],feedback:'Un recordatorio no resuelve el cambio pendiente. Compras no confirma el borrador y tú pierdes un hueco de diagnóstico.'},
        {id:'prometer-reserva',label:'Decir que apartarás stock mientras se aclara el resto',channel:'Correo',target:'Ainhoa · Compras',effects:{economia:-1,servicio:-2},records:[{bucket:'notes',id:'reserva-verbal',title:'Reserva anunciada sin validación',detail:'Acervia espera disponibilidad, pero Almacén aún no ha confirmado fechas ni cantidades. Corregir el compromiso antes de formalizar.'}],feedback:'Has creado una expectativa sin confirmar capacidad. Si sigues negociando, distingue explícitamente oferta condicionada de reserva efectiva.'}
      ]
    },
    decision:{
      title:'Presenta un paquete completo',
      text:'La decisión final no consume huecos. El comprador no ha firmado: el CRM debe distinguir propuesta, visto bueno verbal y acuerdo cerrado.',
      options:[
        {id:'paquete-con-precio',label:'Ofrecer 60 días y reserva con recargo y calendario firme',channel:'Propuesta',target:'Ainhoa · Compras',cost:0,
          effects:c=>guarded(c)?{economia:1,servicio:2,avance:3}:{economia:-1,servicio:-1,avance:0},
          records:c=>[
            {bucket:'deals',id:'acuerdo',title:guarded(c)?'Acervia · Nueva propuesta con visto bueno verbal':'Acervia · Nueva propuesta pendiente de validación',detail:'500 unidades a 101 € (50.500 € sin IVA), pago a 60 días y reserva exclusiva de 100 unidades como máximo durante 60 días, con retiradas fechadas. La firma sigue pendiente; reservar solo tras aceptación escrita.'},
            {bucket:'tasks',id:'siguiente',title:guarded(c)?'Mañana · Enviar adenda para firma':'Antes de enviar · Completar validaciones',detail:guarded(c)?'Confirmar precio, crédito, unidades, calendario de retirada y liberación de la reserva no retirada. Registrar conformidad escrita y coordinar la reserva con Jon.':'Confirmar coste, capacidad y necesidad con el contacto pendiente antes de comprometer por escrito.'}
          ],
          feedback:c=>guarded(c)?'Acervia da el visto bueno verbal al paquete. El recargo de 500 € supera los 478,77 € estimados para este ejemplo. Falta firmar.':'Has cambiado el paquete, pero no puedes dar por válidas sus condiciones sin verificar el coste, la capacidad y la necesidad.',
          finish:c=>({title:guarded(c)?'Nuevo paquete aceptado verbalmente':'Paquete económico aún sin validar',text:guarded(c)?'Has negociado el cambio completo sin regalar financiación ni stock. Deja el negocio pendiente de firma.':'La oferta sigue condicionada. Completa las validaciones antes de prometer crédito o reserva.'})
        },
        {id:'entregas-planificadas',label:'Mantener el precio y los 30 días con dos entregas pactadas',channel:'Propuesta',target:'Ainhoa · Compras',cost:0,
          effects:c=>staggered(c)?{economia:1,servicio:2,avance:2}:{servicio:-1,avance:0},
          records:c=>[
            {bucket:'deals',id:'acuerdo',title:staggered(c)?'Acervia · Entregas escalonadas con visto bueno verbal':'Acervia · Alternativa de servicio por confirmar',detail:'Se mantienen 500 unidades a 100 € y 30 días de pago. Dentro del volumen acordado, programar dos entregas de 50 para cubrir la parada, sin stock exclusivo; registrar fechas y conformidad.'},
            {bucket:'tasks',id:'siguiente',title:'Mañana · Cerrar fechas y confirmar por escrito',detail:'Compras y Planificación deben confirmar las fechas y el alcance; no contar entregas como efectuadas ni registrar cierre sin firma.'}
          ],
          feedback:c=>staggered(c)?'Atiende la necesidad de suministro sin regalar plazo ni inmovilizar producto en exclusiva. Compras da el visto bueno verbal al nuevo borrador, pendiente de fechas por escrito.':'La alternativa es razonable, pero sin necesidad y calendario confirmados todavía es una hipótesis.',
          finish:c=>({title:staggered(c)?'Servicio reajustado sin ampliar el plazo':'Calendario aún sin validar',text:staggered(c)?'Las dos partes avalan verbalmente la solución. Documenta el alcance y conserva el negocio abierto hasta la firma.':'Verifica las fechas con el cliente y con Planificación antes de asumir un compromiso.'})
        },
        {id:'ceder-sin-cambios',label:'Aceptar los 60 días y la reserva al precio anterior',channel:'Correo',target:'Ainhoa · Compras',cost:0,effects:{economia:-5,servicio:-3,avance:1},
          records:[{bucket:'deals',id:'acuerdo',title:'Acervia · Oferta enviada sin contrapartida',detail:'Precio anterior con plazo ampliado y reserva. La firma y la capacidad de servicio no están aseguradas.'},{bucket:'tasks',id:'siguiente',title:'Urgente · Revisar el compromiso anunciado',detail:'Avisar de los límites a Compras y validar capacidad y crédito antes de cursar el acuerdo.'}],
          feedback:'Ofrecer lo que piden puede acelerar una respuesta, no la firma. Ahora tu empresa financia y reserva a cambio de lo mismo.',
          finish:{title:'Concesión sin contrapartida',text:'Cambió lo que asumes, pero no el resto del trato. La negociación sigue abierta y el riesgo de incumplir aumenta.'}
        },
        {id:'aplazar-propuesta',label:'Mantener el borrador abierto y pedir una revisión conjunta',channel:'Llamada',target:'Compras, Finanzas y Planificación',cost:0,
          effects:c=>({economia:0,servicio:1,avance:needs(c)?1:0}),
          records:[{bucket:'tasks',id:'siguiente',title:'Mañana · Reunión de revisión de condiciones',detail:'Comparar el acuerdo original con ambas alternativas, asignar responsables y confirmar quién puede autorizar cada cambio.'}],
          feedback:'No das un sí que compromete a otros. Pones fecha y responsables para que la pausa no se convierta en silencio.',
          finish:{title:'Negociación abierta con siguiente paso',text:'Conservas el punto de partida y preparas una contrapropuesta. La cita no es un acuerdo ni una venta.'}
        }
      ]
    }
  }
};
});
