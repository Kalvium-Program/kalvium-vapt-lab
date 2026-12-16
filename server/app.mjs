import http from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { labs, initialState, act, grade, questions, gradeConcept, mentorGuide, weights } from './labs.mjs';
const course=JSON.parse(readFileSync(new URL('../data/course.json',import.meta.url)));
const publicDir=new URL('../public/',import.meta.url);
function hash(value){const salt=randomBytes(16).toString('hex');return `${salt}:${scryptSync(value,salt,64).toString('hex')}`;}
function verify(value,stored){const [salt,key]=stored.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(value,salt,64));}
function tokenHash(s){return createHash('sha256').update(s).digest('hex');}
const fail=(status,message)=>Object.assign(new Error(message),{status});
export function createApp({databasePath,mentorEmail,mentorPassword,inviteCode,cookieSecure=false}) {
 if(!mentorPassword||mentorPassword.length<16||!inviteCode||inviteCode.length<12)throw Error('Strong mentor password and invite code required; run npm run setup.');
 mkdirSync(dirname(resolve(databasePath)),{recursive:true});
 const db=new DatabaseSync(databasePath);db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,role TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL,csrf TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS states(user_id TEXT NOT NULL,lab TEXT NOT NULL,state TEXT NOT NULL,PRIMARY KEY(user_id,lab));
 CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY,user_id TEXT NOT NULL,lab TEXT NOT NULL,score INTEGER NOT NULL,feedback TEXT NOT NULL,created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS progress(user_id TEXT NOT NULL,lab TEXT NOT NULL,best INTEGER NOT NULL,PRIMARY KEY(user_id,lab));
 CREATE TABLE IF NOT EXISTS completed(user_id TEXT NOT NULL,lu INTEGER NOT NULL,PRIMARY KEY(user_id,lu));
 CREATE TABLE IF NOT EXISTS settings(lab TEXT PRIMARY KEY,enabled INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,user_id TEXT NOT NULL,lab TEXT NOT NULL,event TEXT NOT NULL,created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`);
 if(!db.prepare('SELECT id FROM users WHERE email=?').get(mentorEmail.toLowerCase())) db.prepare('INSERT INTO users VALUES(?,?,?,?)').run(randomBytes(12).toString('hex'),mentorEmail.toLowerCase(),hash(mentorPassword),'mentor');
 for(const lab of labs)db.prepare('INSERT OR IGNORE INTO settings VALUES(?,1)').run(lab.id);
 const limits=new Map();
 function rate(key,max=20){const now=Date.now();let r=limits.get(key);if(!r||r.until<now)r={count:0,until:now+60000};r.count++;limits.set(key,r);if(limits.size>10000)for(const [k,v] of limits)if(v.until<now)limits.delete(k);if(r.count>max)throw fail(429,'Too many requests. Wait one minute.');}
 function state(uid,id){const r=db.prepare('SELECT state FROM states WHERE user_id=? AND lab=?').get(uid,id);return r?JSON.parse(r.state):initialState();}
 function save(uid,id,s){db.prepare('INSERT INTO states VALUES(?,?,?) ON CONFLICT(user_id,lab) DO UPDATE SET state=excluded.state').run(uid,id,JSON.stringify(s));}
 function record(uid,id,result){db.exec('BEGIN');try{
  db.prepare('INSERT INTO attempts(user_id,lab,score,feedback) VALUES(?,?,?,?)').run(uid,id,result.score,result.feedback);
  db.prepare('INSERT INTO progress VALUES(?,?,?) ON CONFLICT(user_id,lab) DO UPDATE SET best=MAX(best,excluded.best)').run(uid,id,result.score);
  if(result.score===100){for(const lu of labs.find(l=>l.id===id)?.lus||[])db.prepare('INSERT OR IGNORE INTO completed VALUES(?,?)').run(uid,lu);}
  db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
 function dashboard(uid){
  const progress=db.prepare('SELECT lab,best FROM progress WHERE user_id=?').all(uid);
  const scores=Object.fromEntries(progress.map(x=>[x.lab,x.best]));
  const categories={};for(const [cat,weight] of Object.entries(weights)){
   const ids=cat==='concept'?['concept']:labs.filter(l=>l.category===cat).map(l=>l.id);
   const average=ids.reduce((n,id)=>n+(scores[id]||0),0)/ids.length;categories[cat]={weight,average,earned:Math.round(average*weight)/100};}
  return {progress,categories,prototypeWeightedScore:Math.round(Object.values(categories).reduce((n,c)=>n+c.earned,0)*100)/100,completed:db.prepare('SELECT lu FROM completed WHERE user_id=?').all(uid).map(x=>x.lu),attempts:db.prepare('SELECT lab,score,feedback,created FROM attempts WHERE user_id=? ORDER BY id DESC LIMIT 100').all(uid),coverage:'54 LUs mapped; 12 have prototype practice links; remaining LUs are planned, not complete course content. Prototype grades are not full-course certification.'};
 }
 const server=http.createServer(async(req,res)=>{
  const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  try{
   const url=new URL(req.url,'http://localhost');const path=url.pathname;const ip=req.socket.remoteAddress;
   if(!path.startsWith('/api/')){
    if(req.method!=='GET')throw fail(405,'Method not allowed.');
    const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css'};const file=files[path];if(!file)throw fail(404,'Not found.');
    res.setHeader('Content-Type',({'html':'text/html','js':'text/javascript','css':'text/css'})[extname(file).slice(1)]+'; charset=utf-8');res.end(readFileSync(new URL(file,publicDir)));return;
   }
   const write=!['GET','HEAD'].includes(req.method);
   if(write){const expected=`${req.socket.encrypted?'https':'http'}://${req.headers.host}`;
    // Reverse proxies must preserve Host and forward TLS via an internal secure transport or deploy a same-origin HTTPS proxy that rewrites Origin accordingly.
    const origin=req.headers.origin;if(!origin||new URL(origin).host!==req.headers.host)throw fail(403,'Same-origin request required.');}
   let body={};if(write){
    if(!String(req.headers['content-type']||'').startsWith('application/json'))throw fail(415,'JSON required.');
    let data='';for await(const chunk of req){data+=chunk;if(Buffer.byteLength(data)>16384)throw fail(413,'Request too large.');}try{body=JSON.parse(data||'{}');}catch{throw fail(400,'Invalid JSON.');}
    if(!body||Array.isArray(body)||typeof body!=='object')throw fail(400,'JSON object required.');
   }
   if(path==='/api/health'&&req.method==='GET'){json(200,{status:'ok',mode:'safe-simulation-prototype'});return;}
   if(path==='/api/auth/login'||path==='/api/auth/register'){
    if(req.method!=='POST')throw fail(405,'POST required.');rate(`auth:${ip}`,10);
    const email=String(body.email||'').trim().toLowerCase();const password=String(body.password||'');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200||password.length<12||password.length>128)throw fail(400,'Valid email and 12–128 character password required.');
    if(path.endsWith('register')){
     if(typeof body.invite!=='string'||body.invite!==inviteCode)throw fail(403,'Invalid student invite.');
     if(db.prepare('SELECT id FROM users WHERE email=?').get(email))throw fail(409,'Account unavailable.');
     db.prepare('INSERT INTO users VALUES(?,?,?,?)').run(randomBytes(12).toString('hex'),email,hash(password),'student');
    }
    const user=db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if(!user||!verify(password,user.password))throw fail(401,'Invalid credentials.');
    const token=randomBytes(32).toString('hex'),csrf=randomBytes(24).toString('hex');db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
    db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(tokenHash(token),user.id,csrf,Date.now()+4*3600000);
    res.setHeader('Set-Cookie',`kv_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=14400${cookieSecure?'; Secure':''}`);json(200,{user:{id:user.id,email:user.email,role:user.role},csrf});return;
   }
   const token=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('kv_session='))?.slice(11)||'';
   const session=db.prepare('SELECT s.*,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE token=? AND expires>?').get(tokenHash(token),Date.now());
   if(!session)throw fail(401,'Sign in to continue.');
   if(write&&req.headers['x-csrf-token']!==session.csrf)throw fail(403,'Invalid CSRF token.');
   rate(`api:${session.user_id}`,180);const uid=session.user_id;
   if(path==='/api/me'&&req.method==='GET'){json(200,{user:{id:uid,email:session.email,role:session.role},csrf:session.csrf});return;}
   if(path==='/api/logout'&&req.method==='POST'){db.prepare('DELETE FROM sessions WHERE token=?').run(session.token);res.setHeader('Set-Cookie','kv_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');json(200,{ok:true});return;}
   if(path==='/api/course'&&req.method==='GET'){json(200,{modules:course,labs:labs.map(l=>({...l,enabled:!!db.prepare('SELECT enabled FROM settings WHERE lab=?').get(l.id).enabled})),questions,weights});return;}
   if(path==='/api/dashboard'&&req.method==='GET'){json(200,dashboard(uid));return;}
   if(path==='/api/concept'&&req.method==='POST'){const score=gradeConcept(body.answers);const result={score,feedback:score===100?'All concepts correct.':'Review scope, evidence and retesting concepts; then retry.'};record(uid,'concept',result);json(200,result);return;}
   if(path==='/api/mentor'&&req.method==='GET'){
    if(session.role!=='mentor')throw fail(403,'Mentor role required.');
    json(200,{students:db.prepare("SELECT id,email FROM users WHERE role='student'").all().map(u=>({...u,...dashboard(u.id)})),guides:labs.map(l=>({id:l.id,title:l.title,...mentorGuide(l.id),enabled:!!db.prepare('SELECT enabled FROM settings WHERE lab=?').get(l.id).enabled})),audit:db.prepare('SELECT user_id,lab,event,created FROM audit ORDER BY id DESC LIMIT 100').all()});return;
   }
   const enable=path.match(/^\/api\/mentor\/([a-z]+)$/);
   if(enable&&req.method==='POST'){
    if(session.role!=='mentor')throw fail(403,'Mentor role required.');
    if(!labs.some(l=>l.id===enable[1])||typeof body.enabled!=='boolean')throw fail(400,'Valid scenario and enabled flag required.');
    db.prepare('UPDATE settings SET enabled=? WHERE lab=?').run(body.enabled?1:0,enable[1]);db.prepare('INSERT INTO audit(user_id,lab,event) VALUES(?,?,?)').run(uid,enable[1],body.enabled?'enabled':'disabled');json(200,{ok:true});return;
   }
   const route=path.match(/^\/api\/labs\/([a-z]+)(?:\/(action|submit|reset|hint))?$/);
   if(route){const [,id,operation]=route;const lab=labs.find(l=>l.id===id);if(!lab)throw fail(404,'Unknown exercise.');
    if(!db.prepare('SELECT enabled FROM settings WHERE lab=?').get(id).enabled)throw fail(403,'Scenario disabled by mentor.');
    if(!operation&&req.method==='GET'){json(200,{lab,state:state(uid,id)});return;}
    if(req.method!=='POST')throw fail(405,'POST required.');
    if(operation==='action'){
     const result=act(id,state(uid,id),body,uid);
     if(body.op==='retest'&&['sql','remediation','final'].includes(id)&&result.state.mode==='bound'){
      // Actual parameterized query regression, isolated from platform data.
      const teaching=new DatabaseSync(':memory:');try{teaching.exec("CREATE TABLE items(id INTEGER,name TEXT); INSERT INTO items VALUES(1,'sample'),(2,'other')");const q=teaching.prepare('SELECT id,name FROM items WHERE name = ?');
       if(q.all('sample').length!==1||q.all("literal ' punctuation").length!==0)throw Error('Secured query regression failed.');}finally{teaching.close();}
     }
     save(uid,id,result.state);json(200,result);return;
    }
    if(operation==='submit'){const result=grade(id,state(uid,id),body.answer,uid);record(uid,id,result);json(200,result);return;}
    if(operation==='reset'){save(uid,id,initialState());db.prepare('INSERT INTO audit(user_id,lab,event) VALUES(?,?,?)').run(uid,id,'reset');json(200,{state:initialState(),feedback:'Scenario reset. Attempts, best score and LU completion preserved.'});return;}
    if(operation==='hint'){db.prepare('INSERT INTO audit(user_id,lab,event) VALUES(?,?,?)').run(uid,id,'hint');json(200,{hint:lab.hint});return;}
   }
   throw fail(404,'Not found.');
  }catch(e){if(!res.headersSent)json(e.status||400,{error:e.status?e.message:'Action could not be completed. Check inputs and retry.'});else res.end();}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;
 return {server,close:()=>new Promise(resolve=>server.close(()=>{db.close();resolve();}))};
}
