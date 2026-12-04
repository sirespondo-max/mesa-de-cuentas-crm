const assert=require('node:assert/strict');
const M=require('./motor'),C=require('./caso');
const initial=()=>M.create(C);
const step=(s,k)=>{
 const next=M.play(s,C,k);
 assert.ok(next, 'Acción '+k+' no disponible en '+s.step+': '+M.options(s,C).map(x=>x.id).join(', '));
 return next;
};
const many=(s,...ids)=>ids.reduce(step,s);
const replies=['reply-d-qualify','reply-v-qualify','reply-e-qualify','reply-f-qualify'];
const toDiscover=()=>many(initial(),'audit',...replies,'wait','open-d');
function core(s,offer,service){
 s=many(s,offer,'wait','buyer','trial');
 if(s.step==='rebate')s=step(s,'rebate-review');
 return many(s,'send-contract','wait','win','wait','ticket',service);
}
function service(s){
 while(s.records.orders.order1.delivered<40)s=step(s,'wait');
 return many(s,'close-ticket','map-group');
}
for (const k of ['free','big']) {
 const s=step(initial(),k);
 assert.equal(s.end.result,'suspenso');
 assert.equal(M.options(s,C).length,0);
 assert.ok(s.records.forms.flood);
}
const lead=step(initial(),'audit');
assert.equal(Object.keys(lead.records.forms).length,4);
assert.equal(Object.keys(lead.records.deals).length,0);
const missing=many(lead,...replies.slice(0,3),'wait','wait');
assert.equal(missing.step,'inbox');
assert.equal(missing.records.forms.f.status,'Pendiente de respuesta');
assert.ok(!M.options(missing,C).some(x=>x.id.startsWith('open-')));
const inbox=many(missing,'reply-f-qualify','wait');
assert.equal(Object.values(inbox.records.forms).filter(f=>f.status==='Respondido').length,4);
assert.ok(inbox.log.some(l=>l.kind==='Cliente'&&l.message.includes('presupuesto')));
const noAnswer=many(initial(),'audit','reply-d-catalog',...replies.slice(1),'wait');
assert.ok(!noAnswer.log.some(l=>l.kind==='Cliente'&&l.title===C.lead.d.name));
assert.equal(many(noAnswer,'callback','open-d').step,'discover');
const v=many(initial(),'catalog','reply-v-qualify','reply-f-qualify','wait','wait','recover-v','open-v');
assert.equal(M.get(v,'active'),'v');
const dispatched=core(many(toDiscover(),'criterion','volumes'),'pilot','split');
assert.equal(dispatched.records.orders.order1.delivered,0);
assert.ok(!M.options(dispatched,C).some(o=>o.id==='close-ticket'));
const partial=step(dispatched,'wait');
assert.equal(partial.records.orders.order1.delivered,24);
const good=service(partial);
assert.equal(good.records.orders.order1.delivered,40);
assert.equal(good.records.tickets.t1.status,'Cerrado');
assert.equal(good.records.tickets.t1.deal,'deal-d');
assert.equal(good.records.deals['deal-d'].amount,4000);
assert.equal(good.records.companies.g.children.length,3);
assert.ok(good.records.notes&&Object.values(good.records.notes).some(n=>n.title==='Resultado del piloto'));
const full=many(good,'group-ask','group-proof','present-group','send-group','wait','group-close');
assert.equal(full.end.result,'aprobado');
assert.equal(full.records.deals['deal-g'].amount,165000);
const rushed=service(core(toDiscover(),'freecut','split'));
assert.equal(rushed.marks.precipitado,0);
assert.ok(rushed.log.some(l=>l.message.includes('Partimos del 5 %')));
const rushedWin=many(rushed,'group-ask','group-volume','present-group','send-group','wait','group-close');
assert.equal(rushedWin.end.result,'suspenso');
assert.equal(rushedWin.records.deals['deal-g'].stage,'Cierre ganado');
assert.equal(rushedWin.records.deals['deal-g'].amount,162150);
const hide=service(core(many(toDiscover(),'criterion','volumes'),'pilot','hide'));
assert.equal(hide.records.orders.order1.extra,500);
const hold=many(hide,'group-ask','group-volume','present-group','send-group','wait','group-close');
assert.equal(hold.end.result,'parcial');
assert.equal(hold.records.deals['deal-g-pilot'].amount,12000);
assert.notEqual(hold.records.deals['deal-g'].stage,'Cierre ganado');
const lost=step(good,'group-cut');
assert.equal(lost.records.deals['deal-g'].stage,'Cierre perdido');
assert.ok(lost.records.deals['deal-g'].reason);
assert.ok(lost.records.tasks['group-renew'].due>lost.day);
assert.deepEqual(JSON.parse(JSON.stringify(full)),full);
console.log('OK: saturación, cuatro respuestas obligatorias, negativas, silencio, ruta alternativa, registro de entrega y ticket, asociación del grupo, pérdida, cierre y suspenso independiente.');

const volume=many(toDiscover(),'criterion','volumes','pilot','ops','trial','rebate-ask','rebate-tiers');
assert.ok(volume.records.tasks['durango-rebate']);
assert.equal(volume.marks.rappel,2);
assert.equal(C.rebateTerms(499).credit,0);
assert.equal(C.rebateTerms(500).credit,1000);
assert.deepEqual(C.rebateTerms(800),{unit:95.06,credit:3952,net:76048});
assert.equal(many(volume,'send-contract','wait','win').records.orders.order1.price,100);
console.log('OK: rappel por volumen efectivo y descuento en cascada.');
