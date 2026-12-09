const assert=require('node:assert/strict');
const M=require('./motor.js');
const R=require('./motor-retos.js');
const cases=['renovacion','cartera','distribuidor','subida','competidor','condiciones','artatza'].map(file=>require('./caso-'+file+'.js'));
const reference={
  artatza:[
    [['preguntar-por-impacto','revisar-partes','reunion-con-aval','dos-opciones'], /dos opciones en revisión/i],
    [['preguntar-por-plazo','revisar-partes','solo-aitor','dos-opciones'], /borrador sin revisión/i],
    [['dar-tarifa','extrapolar','solo-compras','no-abrir-negocio'], /buen seguimiento, sin abrir negocio/i]
  ],
  renovacion:[[['relevo-marta','validar-pale','aclarar-compras','renovar-con-prueba'], /ganada sin rebaja/i]],
  distribuidor:[[['reconcile','team','ride','commit-training'], /prueba de rotación/i]],
  subida:[
    [['verificar-costes','aclarar-presupuesto','validar-programacion','condicionar-a-pedidos'], /tarifa y pedidos programados acordados/i],
    [['verificar-costes','aclarar-presupuesto','validar-programacion','escalonar-subida'], /subida escalonada acordada/i]
  ],
  competidor:[
    [['comparar-alcance','validar-contingencia','aclarar-criterio','defender-alcance'], /comparación acordada, sin igualar a ciegas/i],
    [['comparar-alcance','validar-contingencia','aclarar-criterio','igualar-sin-verificar'], /rebaja ofrecida sin un cierre/i]
  ],
  condiciones:[
    [['aclarar-condiciones','validar-stock','calcular-coste','paquete-con-precio'], /nuevo paquete aceptado verbalmente/i],
    [['aclarar-condiciones','validar-stock','calcular-coste','entregas-planificadas'], /servicio reajustado sin ampliar el plazo/i]
  ]
};
for(const def of cases){
  const scenario=R.scenarioFor(def);
  const initial=R.start(def,scenario);
  const before=JSON.stringify(initial);
  if(def.id==='artatza') assert.equal(Object.keys(initial.records.deals).length,0);
  assert(initial.records.companies&&Object.keys(initial.records.companies).length);
  let completions=0;
  const outcomes=new Set();
  function visit(state){
    const c=R.context(state);
    assert(c.remaining>=0&&c.remaining<=def.agenda,def.id+': agenda del reto');
    for(const value of Object.values(c.metrics)) assert(value>=0&&value<=10);
    assert.equal(new Set(c.used).size,c.used.length);
    assert(c.used.length<=def.agenda+1);
    const options=M.options(state,scenario);
    if(state.end){
      completions++;
      assert.equal(c.remaining,0);
      assert.equal(options.length,0);
      assert(state.end.title&&state.end.body);
      assert(Object.keys(state.records.tasks).length,'Plan sin tareas');
      assert.equal(state.log.at(-1).kind,'Resultado');
      if(def.id==='artatza'){
        const qualified=c.used.includes('revisar-partes')&&c.used.includes('reunion-con-aval')&&c.used.includes('dos-opciones');
        assert.equal(Object.keys(state.records.deals).length,Number(qualified),'No crear negocio sin diagnóstico, apoyo interno y decisión de elevar la propuesta');
        assert(!Object.keys(state.records.orders).length);
        if(qualified){
          assert.match(state.records.notes.coste.title,/135 €/);
          assert.match(state.records.notes.alcance.detail,/90 €.*260 €/);
          assert.match(state.records.tasks.siguiente.title,/Jueves/);
          assert.match(state.records.deals.artatza.detail,/no hay presupuesto aprobado/);
        }
      }
      outcomes.add(state.end.title);
      return;
    }
    assert(options.length>0,def.id+': no hay acciones disponibles antes del cierre');
    assert.equal(new Set(options.map(a=>a.id)).size,options.length);
    for(const action of options){
      const next=M.play(state,scenario,action.id);
      assert(next);
      assert(next.feedback?.body);
      assert.equal(R.context(next).remaining,c.remaining-(action.cost??1));
      visit(next);
    }
  }
  visit(initial);
  assert(outcomes.size>=3);
  assert.equal(JSON.stringify(initial),before,'La partida original fue mutada');
  assert.equal(M.play(initial,scenario,'fuera-de-escena'),null);
  for(const [decisionIds,expected] of reference[def.id]??[]){
    const final=decisionIds.reduce((state,id)=>{
      const next=M.play(state,scenario,id);
      assert(next,def.id+': decisión de referencia no disponible: '+id);
      return next;
    },initial);
    assert(final.end,def.id+': ruta de referencia no termina');
    assert.match(final.end.title,expected);
  }
  console.log(def.id+': '+completions+' rutas completas; '+outcomes.size+' finales distintos');
}
