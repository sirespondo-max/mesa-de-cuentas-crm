const assert=require('node:assert/strict');
const M=require('./motor.js');
const R=require('./motor-retos.js');
const cases=['renovacion','cartera','distribuidor'].map(file=>require('./caso-'+file+'.js'));
const reference={
  renovacion:['relevo-marta','validar-pale','aclarar-compras','renovar-con-prueba'],
  distribuidor:['reconcile','team','ride','commit-training']
};
for(const def of cases){
  const scenario=R.scenarioFor(def);
  const initial=R.start(def,scenario);
  const before=JSON.stringify(initial);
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
  if(reference[def.id]){
    const final=reference[def.id].reduce((state,id)=>M.play(state,scenario,id),initial);
    assert.match(final.end.title,def.id==='renovacion'?/ganada sin rebaja/i:/prueba de rotación/i);
  }
  console.log(def.id+': '+completions+' rutas completas; '+outcomes.size+' finales distintos');
}
