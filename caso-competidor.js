(function(root,factory){const c=factory();if(typeof module!=='undefined')module.exports=c;else (root.MesaRetos??={})[c.id]=c;})(globalThis,function(){
'use strict';
const has=(c,id)=>c.used.includes(id);
const comparable=c=>has(c,'comparar-alcance')&&has(c,'validar-contingencia');
const prepared=c=>comparable(c)&&has(c,'aclarar-criterio');
return {
  id:'competidor',
  title:'Tu competidor me ofrece un 8 % menos',
  description:'Comprueba si las dos ofertas realmente cubren lo mismo antes de igualar el precio.',
  intro:'Compras de Suministros Larraondo dice: «Tu competidor me ofrece un 8 % menos. ¿Puedes igualarlo?». Tú ofreces 100 €/caja sin IVA para un pedido de 100 cajas. Solo conoces el precio anunciado de la otra oferta. Tienes tres huecos antes de responder por escrito.',
  agenda:3,
  start:'agenda',
  metrics:[
    {id:'evidencia',label:'Evidencia comparada',value:1,detail:'Alcance, continuidad y criterio de compra comprobados; no es una probabilidad.'},
    {id:'margen',label:'Margen protegido',value:7,detail:'Disciplina de precio. La puntuación no es un porcentaje de margen real.'},
    {id:'avance',label:'Avance con Compras',value:2,detail:'Acuerdos de trabajo y pasos verificados; nunca equivale a venta ganada.'}
  ],
  records:{
    companies:[{id:'larraondo',title:'Suministros Larraondo · Cliente industrial ficticio',detail:'100 cajas previstas. Compras negocia la próxima reposición; Operaciones utiliza el producto.'}],
    contacts:[
      {id:'compras',title:'Leire · Compras',detail:'Compara propuestas y puede acordar los criterios y la fecha de decisión.'},
      {id:'ops',title:'Iker · Operaciones',detail:'Comprueba ventanas, disponibilidad y coste de una entrega urgente.'}
    ],
    deals:[{id:'reposicion',title:'Reposición · En negociación',detail:'Nuestra tarifa: 100 €/caja sin IVA. Competidor: 92 €/caja según Compras. Alcance y decisión pendientes.'}],
    tasks:[{id:'respuesta',title:'Hoy · Responder a Compras',detail:'Anotar dato confirmado, condición pendiente y fecha de siguiente contacto.'}]
  },
  nodes:{
    agenda:{
      title:'Aclara qué te están pidiendo igualar',
      text:'Hay tres huecos. Una pregunta concreta puede cambiar la comparación. Revisa lo que queda registrado antes de elegir la oferta.',
      nextWhenEmpty:'decision',
      options:[
        {id:'comparar-alcance',label:'Pedir a Compras los términos comparables de entrega',channel:'Llamada',target:'Leire · Compras',effects:{evidencia:2,avance:1},records:[{bucket:'notes',id:'entrega',title:'Precio y entrega · Alcances distintos',detail:'Los 92 €/caja incluyen una entrega ordinaria semanal. Nuestra oferta incluye dos. Se pueden comparar condiciones sin solicitar el documento confidencial del competidor.'}],feedback:'El precio del competidor puede ser real sin que su oferta sea equivalente. Todavía no sabes cómo cubre un imprevisto.'},
        {id:'validar-contingencia',label:'Hablar con Operaciones sobre una falta de stock',channel:'Llamada',target:'Iker · Operaciones',effects:{evidencia:2},records:[{bucket:'notes',id:'reserva',title:'Contingencia · Reserva y coste orientativo',detail:'Nuestra oferta incluye reserva de emergencia y respuesta al siguiente día laborable. La alternativa no compromete reserva; Compras confirma 120 € por cada urgencia si hay disponibilidad. Iker estima dos urgencias en un escenario de 100 cajas, no un coste garantizado.'}],feedback:'A dos urgencias, la alternativa subiría a 94,40 €/caja si ambas se atienden. Sigue siendo más barata en ese escenario; el riesgo de no tener stock queda sin cuantificar.'},
        {id:'aclarar-criterio',label:'Preguntar qué pesa más y quién lo valida',channel:'Llamada',target:'Leire · Compras',effects:{evidencia:2,avance:2},records:[{bucket:'notes',id:'criterio',title:'Criterio · Continuidad y coste total',detail:'Compras mantiene el precio como criterio, pero exige que Operaciones valide dos ventanas y una contingencia en plazo. Revisarán precio total y servicio conjuntamente el jueves.'}],feedback:'La pregunta ha cambiado el encargo: no tienes que defender el precio aislado, sino ponerlo al lado del alcance que ambos consideran necesario.'},
        {id:'revisar-coste',label:'Confirmar internamente qué servicio podemos garantizar',channel:'CRM',target:'Responsable de Operaciones propio',effects:{margen:1},records:[{bucket:'notes',id:'limites',title:'Límites internos · No prometer disponibilidad ilimitada',detail:'La reserva de emergencia cubre hasta 10 cajas. Revisar cualquier ampliación con Operaciones. Una entrega ordinaria por semana podría reducir costes, pero necesita aprobación.'}],feedback:'El dato te protege de sobreprometer. Si lo priorizas ahora, quedará una incógnita del cliente por resolver.'},
        {id:'pedir-mas-volumen',label:'Preguntar si aumentarían el pedido a cambio del 8 %',channel:'Correo',target:'Leire · Compras',effects:{margen:-1},records:[{bucket:'notes',id:'volumen',title:'Volumen · Sin compromiso adicional',detail:'Leire no compromete más cantidad y pide una propuesta para las 100 cajas. No usar previsiones para justificar el descuento.'}],feedback:'La idea de una contrapartida puede ser válida, pero te has anclado al 8 % sin comprobar si las dos ofertas son equivalentes.'}
      ]
    },
    decision:{
      title:'Envía un siguiente paso defendible',
      text:'Ahora toca responder a Compras. Decide qué puedes sostener con la información que has conseguido.',
      options:[
        {id:'defender-alcance',label:'Mantener el precio y proponer una comparación conjunta',channel:'Correo',target:'Compras y Operaciones',cost:0,
          effects:c=>({margen:2,avance:prepared(c)?4:comparable(c)?2:0}),
          records:c=>[{bucket:'deals',id:'reposicion',title:'Reposición · Propuesta comparativa, pendiente de decisión',detail:comparable(c)?'100 €/caja con dos entregas y reserva. Alternativa: 92 €/caja con una entrega; a dos urgencias de 120 € totaliza 94,40 €/caja, si hay stock. No presentar esa hipótesis como ahorro garantizado.':'Mantener las condiciones vigentes y pedir confirmación de las diferencias pendientes antes de comparar el precio.'},{bucket:'tasks',id:'respuesta',title:prepared(c)?'Jueves · Revisar alcance y coste con ambos interlocutores':'Acordar revisión comparativa',detail:'Comercial: llevar las dos propuestas a mismo alcance y periodo, pedir validación de Operaciones y registrar la decisión efectiva de Compras.'}],
          feedback:c=>prepared(c)?'Compras acepta revisar el cuadro con Operaciones el jueves. Has defendido el valor sin negar que el precio alternativo es menor.':'La comparación es defendible como siguiente paso; necesitas confirmar lo que falta antes de ofrecer una conclusión.',
          finish:c=>({title:prepared(c)?'Comparación acordada, sin igualar a ciegas':'Comparación pendiente de completar',text:'Renunciar a la rebaja inmediata no significa ignorar el precio. Compara coste, disponibilidad y plazo con hechos. La oportunidad sigue abierta; no se ha firmado el pedido.'})},
        {id:'ajustar-alcance',label:'Explorar un precio distinto para un servicio más acotado',channel:'Negociación',target:'Leire · Compras',cost:0,
          effects:c=>({margen:comparable(c)?1:0,avance:has(c,'revisar-coste')&&has(c,'aclarar-criterio')?2:1}),
          records:c=>[{bucket:'deals',id:'reposicion',title:'Reposición · Variante de servicio en estudio',detail:'Una ventana semanal sería otra oferta, no el mismo servicio rebajado. Solo cotizar si Operaciones de ambas partes valida calendario, contingencia y coste.'},{bucket:'tasks',id:'respuesta',title:'Validar una variante antes de enviar precio',detail:'Confirmar con Iker si una sola ventana es asumible; solicitar aprobación interna y dejar ambos alcances separados.'}],
          feedback:c=>has(c,'aclarar-criterio')?'La continuidad exigida puede hacer inviable la variante. Proteges tu margen si pides validación antes de cotizar.':'Una variante solo tiene sentido si el cliente acepta qué deja de estar incluido.',
          finish:{title:'Una oferta distinta, aún sin aprobar',text:'Vincular precio y alcance puede abrir una opción sin devaluar lo que ya ofreces. No prometas una alternativa reducida sin validarla.'}},
        {id:'igualar-sin-verificar',label:'Igualar ahora los 92 €/caja conservando tu servicio',channel:'Correo',target:'Leire · Compras',cost:0,
          effects:{margen:-5,avance:1},
          records:[{bucket:'deals',id:'reposicion',title:'Reposición · Oferta de 92 €/caja enviada',detail:'Mismo alcance a precio menor: 800 € menos de ingresos en las 100 cajas si se acepta. No hay un pedido confirmado.'},{bucket:'tasks',id:'respuesta',title:'Confirmar respuesta y vigencia de la concesión',detail:'No dar por ganada la venta. Registrar qué concedimos, para qué volumen y qué falta por aprobar.'}],
          feedback:'Compras recibe un precio menor sin comprometer el pedido. La rebaja es de 800 € para las mismas 100 cajas y el mismo servicio.',
          finish:{title:'Rebaja ofrecida sin un cierre',text:'Has cedido precio antes de acordar una comparación o conseguir una condición a cambio. Las dos ofertas siguen difiriendo en alcance.'}}
      ]
    }
  }
};
});
