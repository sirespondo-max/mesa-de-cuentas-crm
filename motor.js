/* Motor de turnos, CRM y eventos. El contenido no depende de la interfaz. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.Mesa=api})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const clone=o=>JSON.parse(JSON.stringify(o));
const create=(scenario)=>({version:1,step:scenario.start,day:1,records:{forms:{},contacts:{},companies:{},deals:{},tickets:{},orders:{},tasks:{},notes:{}},log:[],events:[],facts:{},marks:{},feedback:null,end:null,sequence:0,turn:0});
const find=(s,b,id)=>s.records[b][id];
const get=(s,k)=>s.facts[k];
const set=(s,k,v)=>{s.facts[k]=v;};
const put=(s,b,id,v)=>{s.records[b][id]={...find(s,b,id),id,...v};return find(s,b,id);};
const log=(s,kind,title,message,links=[])=>s.log.push({id:++s.sequence,day:s.day,kind,title,message,links:[...new Set(links.filter(Boolean))]});
const note=(s,title,body,links=[])=>{const id='n'+(s.sequence+1);put(s,'notes',id,{title,body,links,day:s.day});log(s,'Nota',title,body,links)};
const later=(s,days,id,data)=>s.events.push({day:s.day+days,id,data:clone(data||{})});
const assess=(s,k,v)=>{s.marks[k]=v;};
const mentor=(s,title,body,concept)=>{s.feedback={title,body,concept};};
function advance(s,scenario){
 s.day++; let due=s.events.filter(e=>e.day<=s.day);
 s.events=s.events.filter(e=>e.day>s.day);
 for(const e of due)scenario.events[e.id](s,e.data);
 for(const t of Object.values(s.records.tasks)) if(t.status==='Pendiente'&&t.due<=s.day&&!t.announced){
 t.announced=true;log(s,'Tarea',t.title,'Ha llegado la fecha de seguimiento.',t.links);}
 scenario.afterDay?.(s);
}
function options(s,scenario){return s.end?[]:scenario.nodes[s.step].actions(s);}
function play(previous,scenario,id){
 const pick=options(previous,scenario).find(a=>a.id===id);if(!pick)return null;
 const s=clone(previous);s.feedback=null;s.turn++;
 if(pick.log) log(s,...pick.log);
 pick.run(s);
 if(!s.end&&pick.tick)advance(s,scenario);
 if(!s.end)scenario.afterMove?.(s);
 return s;
}
const end=(s,title,body,result)=>{s.end={title,body,result};log(s,'Resultado',title,body);};
return {create,get,set,find,put,log,note,later,assess,mentor,options,play,advance,end};
});
