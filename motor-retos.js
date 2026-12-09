/* Adaptador de retos cortos sobre el mismo motor de turnos y registros CRM. */
(function(root,factory){
  if(typeof module!=='undefined') module.exports=factory(require('./motor.js'));
  else root.MesaModoReto=factory(root.Mesa);
})(globalThis,function(M){
  'use strict';
  const labels={companies:'Empresas',contacts:'Contactos',deals:'Negocios',tickets:'Tickets',tasks:'Tareas',notes:'Notas',orders:'Pedidos'};
  const value=(entry,ctx)=>typeof entry==='function'?entry(ctx):entry;
  const clamp=n=>Math.min(10,Math.max(0,n));
  function context(state){
    return {used:[...M.get(state,'retoUsadas')],metrics:{...state.marks},remaining:M.get(state,'retoAgenda'),read:(bucket,id)=>({...M.find(state,bucket,id)})};
  }
  function putRecord(state,bucket,record){
    const {id,bucket:unused,...fields}=record;
    if(!Object.hasOwn(labels,bucket)||!id) throw new Error('Registro CRM inválido');
    return M.put(state,bucket,id,fields);
  }
  function runAutomatic(state,entry){
    if(!entry) return;
    const event=value(entry,context(state));
    if(!event) return;
    const records=event.records??[];
    for(const record of records) putRecord(state,record.bucket,record);
    M.log(state,'ARM',event.title,event.message,records.map(record=>record.id));
  }
  function scenarioFor(def){
    const nodes=Object.fromEntries(Object.entries(def.nodes).map(([key,node])=>[key,{actions(state){
      const ctx=context(state);
      return node.options.filter(opt=>!ctx.used.includes(opt.id)&&(opt.cost??1)<=ctx.remaining&&(!opt.when||value(opt.when,ctx))).map(opt=>({
        ...opt,
        run(s){
          const cost=opt.cost??1;
          const before=context(s);
          const effects=value(opt.effects,before)??{};
          M.set(s,'retoUsadas',[...before.used,opt.id]);
          M.set(s,'retoAgenda',before.remaining-cost);
          for(const [id,delta] of Object.entries(effects)){
            if(!Object.hasOwn(before.metrics,id)||typeof delta!=='number'||!Number.isFinite(delta)) throw new Error('Indicador inválido: '+id);
            M.assess(s,id,clamp(before.metrics[id]+delta));
          }
          const after=context(s);
          const changes=value(opt.records,after)??[];
          for(const record of changes) putRecord(s,record.bucket,record);
          const feedback=value(opt.feedback,after)??'';
          M.log(s,opt.channel||'CRM',opt.label,feedback,changes.map(rec=>rec.id));
          M.mentor(s,opt.target||'Respuesta',feedback,opt.channel||'CRM');
          runAutomatic(s,opt.automatic);
          const result=value(opt.finish,after);
          if(result){
            M.end(s,result.title,result.text,'completado');
            return;
          }
          const next=value(opt.next,after)||(after.remaining===0?node.nextWhenEmpty:null);
          if(next){
            s.step=next;
            runAutomatic(s,def.nodes[next].onEnter);
          }
        }
      }));
    }}]));
    return {start:def.start,nodes,events:{}};
  }
  function start(def,scenario=scenarioFor(def)){
    const state=M.create(scenario);
    M.set(state,'retoUsadas',[]);
    M.set(state,'retoAgenda',def.agenda);
    for(const entry of def.metrics) M.assess(state,entry.id,entry.value);
    for(const [bucket,records] of Object.entries(def.records||{})){
      for(const record of records) putRecord(state,bucket,record);
    }
    runAutomatic(state,def.nodes[def.start].onEnter);
    return state;
  }
  return {labels,context,scenarioFor,start};
});
