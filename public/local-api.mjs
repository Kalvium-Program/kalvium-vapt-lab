import {labs,weights,initialState,act,grade,questions,gradeConcept} from './labs.mjs';
const key='kalvium-vapt-public-v1';
function load(){try{return JSON.parse(localStorage.getItem(key))||{states:{},scores:{},attempts:[],id:crypto.randomUUID()};}catch{return {states:{},scores:{},attempts:[],id:crypto.randomUUID()};}}
function save(d){localStorage.setItem(key,JSON.stringify(d));}
function record(d,id,r){d.scores[id]=Math.max(d.scores[id]||0,r.score);d.attempts.unshift({lab:id,...r,created:new Date().toISOString()});d.attempts=d.attempts.slice(0,100);save(d);}
export async function api(path,body){const d=load();
 if(path==='/api/course')return {labs:labs.map(l=>({...l,enabled:true})),weights,questions};
 if(path==='/api/dashboard'){
  let score=0;for(const [category,weight]of Object.entries(weights)){const ids=category==='concept'?['concept']:labs.filter(l=>l.category===category).map(l=>l.id);score+=ids.reduce((n,id)=>n+(d.scores[id]||0),0)/ids.length*weight/100;}
  return {progress:Object.entries(d.scores).map(([lab,best])=>({lab,best})),attempts:d.attempts,prototypeWeightedScore:Math.round(score*100)/100,coverage:'Free public simulation. No accounts or servers to attack. Progress stays in this browser; scores are editable client-side and not suitable for formal assessment.'};
 }
 if(path==='/api/concept'){const score=gradeConcept(body.answers);const r={score,feedback:score===100?'All concepts correct.':'Review scope, evidence and retesting, then retry.'};record(d,'concept',r);return r;}
 const m=path.match(/^\/api\/labs\/([a-z]+)(?:\/(action|submit|reset|hint))?$/);if(!m)throw Error('Unknown local action.');
 const [,id,op]=m,lab=labs.find(l=>l.id===id);if(!lab)throw Error('Unknown exercise.');const state=d.states[id]||initialState();
 if(!op)return {lab,state};
 if(op==='hint')return {hint:lab.hint};
 if(op==='reset'){d.states[id]=initialState();save(d);return {feedback:'Scenario reset. Best scores and attempts preserved.'};}
 if(op==='action'){const r=act(id,state,body,d.id);d.states[id]=r.state;save(d);return r;}
 if(op==='submit'){const r=grade(id,state,body.answer,d.id);record(d,id,r);return r;}
 throw Error('Unknown local action.');
}
