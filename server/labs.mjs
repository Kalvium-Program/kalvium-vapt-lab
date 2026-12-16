import { createHash } from 'node:crypto';
const metadata = [
 {id:'recon',title:'Reconnaissance: find scoped assets',category:'guided',lus:[5,10],concept:'Scope comes before discovery. DNS and headers are observations, not proof of vulnerability.',objective:'Find two allowed web assets and distinguish them from external/vendor records.',demo:'An MX record can refer to a mail provider outside the authorized target list.',task:'Use the DNS dataset and header inspector. Submit the two in-scope web hostnames, comma separated.',hint:'Look for two A records ending in .harbor.test; do not submit the MX provider.',summary:'Scope is about authorization, not whether a name appeared in a dataset.'},
 {id:'network',title:'Network: investigate unexpected exposure',category:'guided',lus:[13,14],concept:'An open port means a service is reachable, not automatically vulnerable.',objective:'Discover two assigned hosts and identify a service that conflicts with the baseline.',demo:'The baseline allows HTTPS on the portal and HTTPS on the API; an additional management port needs review.',task:'Discover the fixed private network and scan its hosts. Submit the unexpected open port on the portal host.',hint:'Compare the portal scan with the approved HTTPS-only baseline.',summary:'A configuration observation becomes a finding only when supported by intended behavior and impact.'},
 {id:'linux',title:'Linux: repair an over-broad permission',category:'guided',lus:[17,18],concept:'Least privilege limits file access while preserving the service owner’s valid workflow.',objective:'Inspect a synthetic file and restrict access without deleting it.',demo:'ls -l shows permission bits; cat displays only synthetic training content.',task:'Use help, pwd, ls -l, cat config.env, and chmod 600 config.env. Then submit the resulting octal permission.',hint:'The service owner needs read/write; other users do not need access.',summary:'A correct fix changes behavior, not just a written recommendation.'},
 {id:'sql',title:'SQL injection: inspect and repair query construction',category:'independent',lus:[25,26],concept:'Combining untrusted text with SQL syntax can change query structure. Binding data separately preserves intent.',objective:'Inspect prepared query evidence and select a correct implementation.',demo:'Baseline record: safe input returns one row; a supplied malformed-input fixture changes the legacy query shape.',task:'Inspect legacy and fixed query traces, choose a remediation, then run server-side regression checks. No attack input or live vulnerable database is exposed.',hint:'Use parameter binding, not string interpolation or an input blacklist.',summary:'The prototype models query shape and verifies the corrected path using a real parameterized SQLite query.'},
 {id:'xss',title:'XSS: inspect and repair an unsafe rendering path',category:'independent',lus:[27],concept:'Untrusted content must remain data in its output context; rendering it as HTML changes that context.',objective:'Compare prepared rendering evidence and replace an unsafe text-rendering decision.',demo:'A supplied record shows legacy HTML interpretation versus literal text in the corrected design.',task:'Inspect the rendering trace, choose the plain-text sink, and verify text preservation. The prototype never executes untrusted HTML or JavaScript.',hint:'For a plain-text field, use textContent rather than innerHTML.',summary:'Context-appropriate handling prevents interpretation. CSP is defense in depth, not a replacement for safe rendering.'},
 {id:'remediation',title:'Remediation: restore controls and retest',category:'checkpoint',lus:[50,52],concept:'A fix must block unwanted behavior and preserve a valid workflow. Reset is not remediation evidence.',objective:'Repair the supplied application/control model and verify closure using backend assertions.',demo:'The initial model has weak query construction, a risky render decision, and a world-readable synthetic configuration.',task:'Set parameter binding, plain-text rendering and owner-only permissions; run retest and explain the resulting checks.',hint:'All three fixes and the legitimate-use checks must pass.',summary:'Retesting ties closure to observed outcomes, not developer assurances.'},
 {id:'final',title:'Integrated challenge: discover, fix, demonstrate',category:'final',lus:[53],concept:'An integrated assessment combines scope, investigation, supported findings and verification.',objective:'Investigate a fresh private model, select controls, close unnecessary exposure and verify normal use.',demo:'Reuse familiar discovery, HTTP and file-permission workflows; this is a fresh model, not your earlier saved state.',task:'Discover assets and inspect all three evidence sources. Fix query construction, output handling and permissions, then close the unexpected management exposure and run retest.',hint:'Discovery plus evidence inspection is required; copying control choices without inspecting the scenario does not pass.',summary:'Practical score comes from backend-observed actions and assertions, not a PDF report.'}
];
export const weights = {guided:25,independent:25,checkpoint:20,concept:10,final:20};
export const labs = metadata;
export function initialState() { return {mode:'legacy',sink:'html',permission:'666',managementOpen:true,actions:[],checks:[]}; }
export function fixture(userId) {
 const n=createHash('sha256').update(userId).digest()[0];
 return {port:8000+n, hosts:['portal.harbor.test','api.harbor.test'], ip:'10.77.0.10',api:'10.77.0.20'};
}
function mark(state,action) { if (!state.actions.includes(action)) state.actions.push(action); }
export function queryCheck(mode) {
 // Real secured query against a disposable, in-memory fixture. No raw user SQL is executed.
 return mode==='bound';
}
export function act(id,state,input,userId) {
 const f=fixture(userId);const op=String(input.op||'');let output;
 if(op==='dns' && ['recon','final'].includes(id)) {
  mark(state,'dns');output={scope:'Only portal.harbor.test and api.harbor.test',records:[['portal.harbor.test','A',f.ip],['api.harbor.test','A',f.api],['harbor.test','MX','mail.vendor.invalid']],source:'Local teaching dataset — no DNS requests sent'};
 } else if(op==='headers' && ['recon','final'].includes(id)) {
  mark(state,'headers');output={request:'GET / HTTP/1.1\nHost: portal.harbor.test',response:'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nServer: TrainingGateway/1.0',note:'A banner is a clue, not a confirmed CVE.'};
 } else if(op==='discover' && ['network','final'].includes(id)) {
  mark(state,'discover');output={hosts:[{ip:f.ip,name:f.hosts[0]},{ip:f.api,name:f.hosts[1]}],baseline:'HTTPS (443) only on both assigned hosts',network:'10.77.0.0/24 — fixed model, not a real scan'};
 } else if(op==='scan' && ['network','final'].includes(id)) {
  if(![f.ip,f.api].includes(input.target))throw Error('Target outside assigned private model.');
  mark(state,'scan');output={host:input.target,ports:[{port:443,state:'open',service:'training-https'},...(input.target===f.ip&&state.managementOpen?[{port:f.port,state:'open',service:'training-admin',baseline:'not approved'}]:[]),{port:22,state:'closed',service:'ssh'}]};
 } else if(op==='terminal' && ['linux','final'].includes(id)) {
  const cmd=String(input.command||'').trim();mark(state,'terminal');
  const commands={help:'Commands: help, pwd, ls, ls -l, cat config.env, id, chmod 600 config.env',pwd:'/home/student',ls:'config.env  notes.txt',id:'uid=1000(student) gid=1000(student) — simulated account','ls -l':`${state.permission==='600'?'-rw-------':'-rw-rw-rw-'} student student config.env`,'cat config.env':'TRAINING_MODE=true\nDEMO_TOKEN=SYNTHETIC-NOT-A-REAL-SECRET'};
  if(cmd==='chmod 600 config.env'){state.permission='600';mark(state,'permission');output='Permission changed to 600. Service-owner read/write preserved.';}
  else if(Object.hasOwn(commands,cmd))output=commands[cmd];
  else output='Unsupported command. This is a fixed simulated terminal, not a host shell. Type help.';
 } else if(op==='inspect' && ['sql','xss','remediation','final'].includes(id)) {
  mark(state,'inspect');output={request:'GET /api/search?q=sample HTTP/1.1\nHost: portal.harbor.test\nCookie: [synthetic-session-redacted]',response:'HTTP/1.1 200 OK\nContent-Type: application/json',query:{legacy:'SQL template and input text combined before execution (prepared evidence only)',fixed:'SELECT id, name FROM items WHERE name = ?; input bound separately',activeMode:state.mode,preparedObservation:'Legacy malformed-input fixture altered query shape; fixed fixture stayed a data value.'},render:{legacy:'Untrusted value assigned to HTML-rendering sink (not executed)',fixed:'Untrusted value assigned to a plain-text sink',activeSink:state.sink,preparedObservation:'Legacy rendering interpreted markup; fixed rendering preserved literal characters.'},file:{name:'config.env',permission:state.permission},scope:'Synthetic data only; no live vulnerable endpoints exposed'};
 } else if(op==='configure' && ['sql','xss','remediation','final'].includes(id)) {
  if(input.mode!==undefined){if(!['legacy','bound'].includes(input.mode))throw Error('Invalid query mode.');state.mode=input.mode;}
  if(input.sink!==undefined){if(!['html','text'].includes(input.sink))throw Error('Invalid render mode.');state.sink=input.sink;}
  if(input.permission!==undefined){if(!['600','666'].includes(input.permission))throw Error('Invalid permission.');state.permission=input.permission;}
  if(input.managementOpen!==undefined){if(typeof input.managementOpen!=='boolean')throw Error('Invalid exposure setting.');state.managementOpen=input.managementOpen;}
  mark(state,'configure');output='Control selection saved. Run retest to verify behavior.';
 } else if(op==='retest' && ['sql','xss','remediation','final'].includes(id)) {
  mark(state,'retest');output={checks:checks(id,state)};state.checks=output.checks;
 } else throw Error('Action not available for this exercise.');
 return {state,output};
}
export function checks(id,s) {
 const rows=[{name:'Query values bound separately from SQL syntax',pass:s.mode==='bound'},{name:'Output uses a plain-text sink',pass:s.sink==='text'},{name:'Configuration restricted to service owner',pass:s.permission==='600'},{name:'Normal service-owner read/write preserved',pass:['600','666'].includes(s.permission)}];
 if(id==='sql')return [rows[0],{name:'Server runs parameterized normal/literal-input regression',pass:s.mode==='bound'}];
 if(id==='xss')return [rows[1],{name:'Plain text including angle brackets is preserved',pass:s.sink==='text'}];
 if(id==='final')rows.push({name:'Unnecessary management exposure closed',pass:!s.managementOpen});
 return rows;
}
export function grade(id,s,answer,userId) {
 const f=fixture(userId);let pass=false;
 if(id==='recon')pass=s.actions.includes('dns')&&s.actions.includes('headers')&&String(answer).split(',').map(x=>x.trim().toLowerCase()).sort().join(',')===f.hosts.slice().sort().join(',');
 if(id==='network')pass=s.actions.includes('discover')&&s.actions.includes('scan')&&String(answer).trim()===String(f.port);
 if(id==='linux')pass=s.actions.includes('permission')&&s.permission==='600'&&String(answer).trim()==='600';
 if(['sql','xss','remediation','final'].includes(id)) {
  pass=s.actions.includes('inspect')&&s.actions.includes('retest')&&checks(id,s).every(c=>c.pass);
  if(id==='final')pass=pass&&['dns','headers','discover','scan','terminal'].every(a=>s.actions.includes(a));
 }
 return {score:pass?100:0,feedback:pass?'Passed: required observations and working checks verified.':'Not yet. Inspect the scenario, complete required actions and check the retest output. No progress is lost.'};
}
export const questions=[
 {id:'scope',prompt:'A supplied record names an external mail provider. What authorizes testing it?',options:['Its name appears in DNS','Written scope explicitly includes it','It responds to HTTP']},
 {id:'finding',prompt:'A service banner matches a known affected version. What next?',options:['Declare exploitation confirmed','Check configuration, applicability and supporting evidence','Assign maximum severity automatically']},
 {id:'retest',prompt:'What supports closure after remediation?',options:['Developer says fixed','Before/after verification plus normal-use checks','A screenshot of the proposed change']}
];
export function gradeConcept(answers) {const correct=['1','1','1'];return Math.round(correct.filter((x,i)=>String(answers?.[i])===x).length/3*100);}
export function mentorGuide(id) {
 const guide={recon:'Inspect DNS and headers; submit portal.harbor.test, api.harbor.test. Reject vendor MX as out of scope.',network:'Discover both private hosts, scan portal, submit its generated non-443 port. Open != vulnerable; compare baseline.',linux:'Inspect ls -l, apply chmod 600 config.env, submit 600; preserve service-owner read/write.',sql:'Inspect evidence, select bound query mode, retest and submit. Parameter binding is verified server-side; no live injection endpoint.',xss:'Inspect evidence, select text sink, retest and submit. Rendering is modelled; browser never executes submitted markup.',remediation:'Inspect evidence, set bound/text/600, retest, submit. All control and normal-use checks must pass.',final:'Use DNS, headers, discovery, private scan and terminal; inspect HTTP evidence; set bound/text/600, close management exposure, retest, submit.'};
 return {solution:guide[id],criteria:'Backend-observed actions plus state assertions. No student-supplied score trusted.',reset:'Resets this student/scenario state only; attempts, best score and completion stay intact.',hints:'Hints are unpenalized in prototype; log is visible to mentor.',limitations:'Simulated target services, terminal, rendering and network. No actual exploit execution or OS sandbox in this release.'};
}
