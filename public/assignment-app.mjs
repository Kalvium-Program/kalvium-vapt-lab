const root=document.querySelector('#app'),notice=document.querySelector('#notice');
const assignments=await fetch('./assignments.json').then(r=>r.json());
const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const add=(p,...nodes)=>{p.append(...nodes);return p;};
function button(text,fn){const b=e('button',text);b.type='button';b.onclick=()=>{try{fn();}catch(err){notice.textContent=err.message;}};return b;}
function field(p,name,value='',multi=false){const l=e('label',name),n=e(multi?'textarea':'input');n.value=value;if(multi){n.rows=5;n.style.width='100%';}l.append(n);p.append(l);return n;}
function select(p,label,choices){const l=e('label',label),s=e('select');for(const [v,t] of choices){const o=e('option',t);o.value=v;s.append(o);}l.append(s);p.append(l);return s;}
const key=id=>'kalvium-assignment-v2:'+id;
function state(id){try{return JSON.parse(localStorage.getItem(key(id)))||{};}catch{return {};}}
const save=(id,s)=>localStorage.setItem(key(id),JSON.stringify(s));
const go=id=>{location.hash=id?'#/assignment/'+id:'#/assignments';};
document.querySelector('#account').replaceChildren(button('Assignments',()=>go()),e('span','No login · local progress'));
function catalogue(){root.replaceChildren();add(root,e('p','Kalvium VAPT Lab'),e('h1','Assignment Workspaces'),e('p','Choose a lesson activity. Each one runs entirely in your browser with fictional records. Your progress is saved on this device only.'));
 for(const module of [...new Set(assignments.map(a=>a.module))]){root.append(e('h2',module));const grid=e('div');grid.className='grid';for(const a of assignments.filter(a=>a.module===module)){const card=e('section');card.className='card';add(card,e('small',a.type==='Mandatory'?'Core activity':a.type==='Bonus'?'Bonus activity':'Module checkpoint'),e('h3',a.title),e('p',state(a.id).passed?'Local checks passed':'Interactive workspace'),button('Open assignment',()=>go(a.id)));grid.append(card);}root.append(grid);}}
function passiveLedger(left,a,s,show){
 const rows=[
  {name:'Tracking portal',status:'include',basis:'brief',hint:'Read the written brief. It names this model.',dns:'14 January: saved A record, tracking.harbor.test is paired with 192.0.2.30 (example address).',header:'14 January: saved response, Content-Type: text/html. A generic gateway label appears. The label is a clue only.',inventory:'16 January: owner HarborLink. The written brief includes this training model.'},
  {name:'Track alias',status:'alias',basis:'inventory',hint:'Check how the inventory describes this name. Does it describe a separate component?',dns:'14 January: saved alias record, track.harbor.test points to tracking.harbor.test.',header:'The saved response matches the tracking portal record. No separate response was supplied.',inventory:'16 January: listed as an alternate name for the tracking portal. It is not listed as a separate component.'},
  {name:'Support desk',status:'exclude',basis:'brief',hint:'HarborLink owns it, but read what the written brief says about this review.',dns:'14 January: saved A record, support.harbor.test is paired with 192.0.2.31 (example address).',header:'14 January: saved response, Content-Type: text/html.',inventory:'16 January: owner HarborLink. The written brief explicitly excludes the support desk.'},
  {name:'Delivery-notice provider',status:'exclude',basis:'brief',hint:'Check who controls this service and what the brief says about it.',dns:'14 January: supplied mail record names mail.vendor.invalid as the delivery-notice provider.',header:'No saved web response was supplied for this provider.',inventory:'16 January: external provider. The written brief excludes it.'},
  {name:'Archive',status:'unclear',basis:'old',hint:'Is there a current record or approval for this name, or only an older mention?',dns:'2 November: an old worksheet mentions archive.harbor.test. No newer record confirms it.',header:'No saved response was supplied.',inventory:'16 January: not in the current inventory and not named in the written brief.'}];
 const statusLabels={include:'Included model',alias:'Alternate name of an included model',exclude:'Excluded',unclear:'Unclear: leave unreviewed'};
 const basisLabels={brief:'Written brief: it names or excludes this name',inventory:'Inventory: it links this name to an included component',old:'Older record only: nothing current confirms it',header:'DNS snapshot or saved header: the record itself'};
 const short={brief:'written brief',inventory:'current inventory',old:'older record only'};
 s.ledger=s.ledger||{};s.viewed=s.viewed||{};let i=0;
 const brief=e('p','Written brief, 16 January: the tracking portal model is included. The support desk and the delivery-notice provider are excluded. Archive is not listed.');
 const picker=e('div'),srcRow=e('div'),head=e('h3'),record=e('pre','Select a source to read it.'),msg=e('p'),list=e('ul'),count=e('strong');
 msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 rows.forEach((r,k)=>{const b=button(r.name,()=>open(k));b.setAttribute('aria-pressed','false');picker.append(b);});
 for(const [key,label] of [['dns','DNS snapshot'],['header','Saved HTTP headers'],['inventory','Inventory and scope']]){srcRow.append(button(label,()=>{const seen=s.viewed[i]=s.viewed[i]||[];if(!seen.includes(key))seen.push(key);save(a.id,s);record.textContent=rows[i][key];}));}
 left.append(brief,picker,head,srcRow,record);
 const status=select(left,'Review status',[['','Choose a status'],...Object.entries(statusLabels)]);
 const basis=select(left,'Which source supports that status?',[['','Choose a source'],...Object.entries(basisLabels)]);
 left.append(button('Record decision',()=>{
  const r=rows[i],seen=s.viewed[i]||[];
  if(seen.length<3){msg.textContent='Read all three sources for this name before deciding.';return;}
  if(!status.value||!basis.value){msg.textContent='Choose a status and the source that supports it.';return;}
  if(basis.value==='header'){msg.textContent='Not recorded. A saved DNS or header record only describes what was observed. It cannot give permission. Permission comes from the written brief, and ownership or alternate names come from the inventory. Choose one of those sources.';return;}
  if(status.value!==r.status){msg.textContent='Not recorded. '+r.hint;return;}
  if(basis.value!==r.basis){msg.textContent='The status fits, but that source does not establish it. Which record actually does?';return;}
  s.ledger[i]={status:status.value,basis:basis.value};render();
  const done=Object.keys(s.ledger).length===rows.length;
  if(done){s.passed=true;show('Ledger complete (5 / 5). One included model with one alternate name, two excluded entries, and one unclear entry left unreviewed. No lookups were made.');}
  else{msg.textContent=r.name+' recorded. Open the next name.';}
  save(a.id,s);
 }),msg,e('h3','Ledger'),count,list);
 function render(){count.textContent=Object.keys(s.ledger).length+' / '+rows.length;list.replaceChildren();rows.forEach((r,k)=>{const d=s.ledger[k];if(d)list.append(e('li',r.name+': '+statusLabels[d.status]+' | '+short[d.basis]));});}
 function open(k){i=k;head.textContent=rows[k].name;record.textContent='Select a source to read it.';status.value=s.ledger[k]?s.ledger[k].status:'';basis.value=s.ledger[k]?s.ledger[k].basis:'';msg.textContent='';[...picker.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===k)));}
 render();open(0);
}
function workspace(a){let s=state(a.id);root.replaceChildren();add(root,e('p',a.type==='Mandatory'?'Core activity':a.type==='Bonus'?'Bonus activity':'Module checkpoint'),e('h1',a.title),e('p',a.task));const layout=e('div');layout.className='workspace';const left=e('section'),right=e('section');left.className=right.className='panel';const output=e('pre','Perform the task to see its output.');output.setAttribute('aria-live','polite');const log=[];
 function show(x){log.push(typeof x==='string'?x:JSON.stringify(x,null,2));output.textContent=log.slice(-15).join('\n\n');}
 function record(result,pass=false){s.last=result;s.passed=pass;save(a.id,s);show(result);}
 add(left,e('h2','Work area'),e('p',a.id==='1.5'?'Read the supplied sources for each name, then record a decision. Nothing here sends requests, runs lookups or contacts any system.':'Change inputs, inspect the result and compare weak versus corrected controls. Nothing here sends requests to arbitrary targets or executes untrusted code.'));
 const variant=a.id.split('').reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 const host=['portal','dispatch','cargo'][variant]+'.harbor.test';const address='10.77.'+(variant+1)+'.10';
 if(a.id==='1.5'){passiveLedger(left,a,s,show);}else if(['recon','dns'].includes(a.family)){
  const records=[{name:host,type:'A',value:address,owner:'HarborLink'},{name:'api.harbor.test',type:'A',value:'10.77.1.20',owner:'HarborLink'},{name:host,type:'CNAME-INVENTORY',value:host,owner:'HarborLink'},{name:'harbor.test',type:'MX',value:'mail.vendor.invalid',owner:'Vendor'},{name:'archive.vendor.invalid',type:'A',value:'192.0.2.18',owner:'Vendor'}];
  add(left,e('p','Scope: HarborLink A-record web hosts only. Vendor services are excluded. Duplicate observations do not create new assets.'),(()=>{const pre=e('pre',records.map((r,i)=>(i+1)+'. '+r.name+'   '+r.type+'   '+r.value+'   owner: '+r.owner).join(String.fromCharCode(10)));pre.id='record-list';return pre;})());
  const filter=field(left,'Filter records by name or type');left.append(button('Query local dataset',()=>{s.inspected=true;save(a.id,s);show(records.filter(r=>JSON.stringify(r).toLowerCase().includes(filter.value.toLowerCase())));}));
  const banner=e('p','');banner.id='result-banner';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');const answer=field(left,'Type the two unique in-scope hostnames, comma separated');left.append(button('Validate inventory',()=>{const entries=answer.value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);const expected=[host,'api.harbor.test'].sort();const pass=s.inspected&&JSON.stringify([...new Set(entries)].sort())===JSON.stringify(expected)&&entries.length===2;record({submitted:entries,scopeCheck:pass?'Two unique owned web hosts identified':'Inspect ownership/type, remove duplicates and exclude vendor entries.'},pass);banner.className=pass?'ok':'no';banner.textContent=pass?'Two unique owned web hosts identified: '+[...new Set(entries)].sort().join(', '):(s.inspected?'Not yet. Inspect ownership and type, remove duplicates, and exclude vendor entries.':'Press Query local dataset first, so you have inspected the records.');}),banner);
 }else if(['network','system','permissions','terminal'].includes(a.family)){
  const permission=select(left,'Configuration file permissions',[['666','666 — everyone read/write'],['600','600 — owner read/write']]);permission.value=s.permission||'666';
  const exposure=select(left,'Management interface',[['open','Open to model network'],['closed','Closed; HTTPS remains available']]);exposure.value=s.exposure||'open';
  const cmd=field(left,'Type a model command');cmd.placeholder='help';
  const run=()=>{const command=cmd.value.trim();let result;const p=s.permission||'666';
   if(command==='help')result='Supported: pwd, ls, id, cat config.env, permissions, chmod 600 config.env, discover, inspect '+address+', close management, test owner, test guest. These are simulation commands, not a real shell/scanner.';
   else if(command==='pwd')result='/training/'+a.id;
   else if(command==='ls')result='config.env  service.log';
   else if(command==='id')result='uid=1000(training-owner)';
   else if(command==='cat config.env'){s.read=true;result='TRAINING_ONLY=true\nEXPECTED_OWNER=training-owner';}
   else if(command==='permissions')result='config.env: '+p;
   else if(command==='chmod 600 config.env'){s.permission='600';permission.value='600';result='Updated model permission to 600.';}
   else if(command==='discover'){s.discovered=true;result=address+' '+host+'\n10.77.1.20 api.harbor.test';}
   else if(command==='inspect '+address){s.inspected=true;result='443 HTTPS open (required)\n8081 management '+(s.exposure==='closed'?'closed':'open (outside baseline)');}
   else if(command==='close management'){s.exposure='closed';exposure.value='closed';result='Management interface closed; HTTPS retained.';}
   else if(command==='test owner'){s.ownerTest=true;result='Owner read/write: ALLOWED';}
   else if(command==='test guest'){s.guestTest=true;result='Guest read: '+(p==='600'?'DENIED':'ALLOWED — excessive');}
   else result='Unsupported command or target. Type help. Assigned host: '+address;
   save(a.id,s);show('$ '+command+'\n'+result);cmd.value='';};
  left.append(button('Execute typed command',run));cmd.onkeydown=ev=>{if(ev.key==='Enter')run();};
  left.append(button('Apply settings',()=>{s.permission=permission.value;s.exposure=exposure.value;save(a.id,s);show('Model settings applied. Test owner/guest and inspect service behaviour.');}));
  left.append(button('Verify observed controls',()=>{const pass=a.family==='terminal'?!!s.read:a.family==='network'?!!s.discovered&&!!s.inspected:(s.permission==='600'&&!!s.ownerTest&&!!s.guestTest&&(a.family!=='system'||s.exposure==='closed'));record({permissions:s.permission||'666',management:s.exposure||'open',passed:pass,expectation:'For system tasks: owner access retained, guest access denied, management exposure closed. Repeat checks after changing controls.'},pass);}));
 }else if(a.family==='traffic'){
  add(left,e('pre','D: DNS query client → resolver\nB: DNS answer resolver → client\nA: HTTP request client → portal\nC: HTTP response portal → client'));
  const order=field(left,'Type event IDs in request order, comma separated');left.append(button('Reconstruct exchange',()=>{const pass=order.value.replace(/\s/g,'').toUpperCase()==='D,B,A,C';record({submitted:order.value,correctSequence:pass,explanation:pass?'Name resolution precedes the HTTP request; each request has its corresponding response.':'Match requests with responses and resolve the name first.'},pass);}));
 }else if(['query','web'].includes(a.family)){
  const rows=[{id:1,name:'sample shipment'},{id:2,name:'coastal freight'},{id:3,name:"captain's manifest"}];add(left,e('pre',JSON.stringify(rows,null,2)));
  const input=field(left,'Search for an exact shipment name','sample shipment');const mode=select(left,'Query construction model',[['unsafe','Legacy query assembly (evidence model)'],['bound','Bind values separately from query structure']]);
  const render=select(left,'Output handling',[['html','HTML interpretation model'],['text','Plain-text rendering']]);
  left.append(button('Process typed input',()=>{const result=rows.filter(r=>r.name===input.value);const legacy=mode.value==='unsafe';s.observed=true;s.query=mode.value;s.render=render.value;save(a.id,s);show({queryModel:legacy?'Legacy code combines data with query structure; not executed here':'SELECT id, name FROM shipments WHERE name = ?; input bound as data',input:input.value,rows:result,syntaxCharactersPresent:/['<>]/.test(input.value),note:'No raw SQL or untrusted HTML is executed. Exact-match filtering is real JavaScript over synthetic records.'});}));
  left.append(button('Verify secure and valid behaviour',()=>{const pass=s.observed&&mode.value==='bound'&&(a.family!=='web'||render.value==='text');record({boundValues:mode.value==='bound',plainText:render.value==='text',normalInputPreserved:rows.some(r=>r.name==="captain's manifest"),passed:!!pass},!!pass);}));
 }else if(['access','integrated'].includes(a.family)){
  const shipments=[{id:'H101',owner:'alice',status:'in transit'},{id:'H102',owner:'bob',status:'scheduled'}];left.append(e('pre',JSON.stringify(shipments,null,2)));
  const who=field(left,'Synthetic user: alice or bob','alice'),object=field(left,'Shipment ID','H102');const rule=select(left,'Access rule',[['weak','Authenticated user only'],['owner','Authenticated user must own shipment']]);
  const request=()=>{const row=shipments.find(r=>r.id===object.value.trim());const valid=['alice','bob'].includes(who.value.trim());const allowed=valid&&row&&(rule.value==='weak'||row.owner===who.value.trim());const result={request:`GET /shipments/${object.value}`,user:who.value,status:!row?404:!valid?401:allowed?200:403,data:allowed?row:null};s.access=s.access||[];s.access.push({user:who.value,id:object.value,rule:rule.value,status:result.status});save(a.id,s);show(result);};left.append(button('Send model request',request));
  add(left,e('p','Observe a non-owner request under the weak rule. Correct the rule; repeat the same request, then verify the owner still succeeds.'));
  left.append(button('Verify access correction',()=>{const history=s.access||[];const weak=history.find(x=>x.rule==='weak'&&x.status===200&&shipments.find(r=>r.id===x.id)?.owner!==x.user);const denied=history.find(x=>x.rule==='owner'&&x.status===403);const valid=history.find(x=>x.rule==='owner'&&x.status===200);record({baselineObserved:!!weak,nonOwnerDenied:!!denied,ownerAllowed:!!valid,scope:'This activity checks access to one synthetic record. It does not cover other actions, accounts or systems.'},!!weak&&!!denied&&!!valid);}));
 }else if(a.family==='errors'){
  const id=field(left,'Request a shipment ID','H999');const debug=select(left,'Error response policy',[['on','Debug details exposed'],['off','Safe public response']]);
  left.append(button('Send model request',()=>{const found=['H101','H102'].includes(id.value);record({status:found?200:404,body:found?'Synthetic shipment found':debug.value==='on'?{error:'No row for requested ID',internalPath:'/srv/training/shipments',database:'synthetic_shipments'}:{error:'Shipment not found'},validFlow:found},!found&&debug.value==='off');}));
 }else if(a.family==='files'){
  const name=field(left,'File name','manifest.txt'),size=field(left,'Size in bytes','120');left.append(e('p','Policy: plain .txt names, no directory separators, 1–1024 bytes. No file upload or executable content is accepted.'));
  left.append(button('Evaluate metadata policy',()=>{const accepted=/^[a-zA-Z0-9_-]+\.txt$/.test(name.value)&&Number(size.value)>0&&Number(size.value)<=1024;const result={name:name.value,accepted,reason:accepted?'Meets the stated model policy':'Outside allowed name/type/size policy'};s.fileTests=s.fileTests||[];s.fileTests.push(accepted);save(a.id,s);show(result);}));
  left.append(button('Verify policy coverage',()=>record({acceptedValid:s.fileTests?.includes(true)||false,rejectedInvalid:s.fileTests?.includes(false)||false},!!s.fileTests?.includes(true)&&!!s.fileTests?.includes(false))));
 }else if(a.family==='workflow'){
  left.append(e('p','Stages: AUTHORISE, OBSERVE, CORROBORATE, CORRECT, RETEST. Arrange them and explain why a tool success message alone is insufficient. No framework modules run.'));
  const order=field(left,'Stage names in order, comma separated'),reason=field(left,'Your evidence explanation','',true);
  left.append(button('Evaluate workflow',()=>record({ordered:order.value.toUpperCase().replace(/\s/g,'')==='AUTHORISE,OBSERVE,CORROBORATE,CORRECT,RETEST',explanationRecorded:reason.value.trim().split(/\s+/).length>=10},order.value.toUpperCase().replace(/\s/g,'')==='AUTHORISE,OBSERVE,CORROBORATE,CORRECT,RETEST'&&reason.value.trim().split(/\s+/).length>=10)));
 }else{
  const fixtures={evidence:'A: scanner version claim, package patched; B: permission grants guest write contrary to baseline; C: configuration prerequisite unknown. Classify A/B/C as rejected/confirmed/uncertain.',priority:'A: confirmed public shipment-record disclosure; B: internal low-impact metadata clue. Rank the issues and justify using exposure and business impact.',coverage:'Portal: login, ownership, error handling. Host: permissions, service exposure. Create one check for each with a passed/failed/untested state.',retest:'A: unwanted action denied, valid action allowed. B: unwanted action denied, valid action broken. C: patch claimed, no check run. Assign fixed/partial/not-retested with reasons.'};
  left.append(e('pre',fixtures[a.family]||fixtures.evidence));const response=field(left,'Type your evidence-based response','',true);
  left.append(button('Save response and check completeness',()=>{const words=response.value.trim().split(/\s+/).filter(Boolean).length;s.response=response.value;record({response:response.value,words,completeness:words>=25?'Response saved for course-path submission. Content correctness requires AI/rubric review; this is not an automatic pass.':'Add scenario-specific reasoning, evidence and the decision.'},false);}));
 }
 add(right,e('h2','Observed result'),output,button('Clear this attempt',()=>{if(confirm('Delete only this assignment’s local attempt?')){localStorage.removeItem(key(a.id));workspace(a);}}));
 add(layout,left,right);root.append(layout);
 const demo=e('section');demo.className='panel';
 add(demo,e('h2','Live Demo: How the Weakness Happens'),e('p','Follow a synthetic request through a weak control, then compare the corrected decision. This demonstration is separate from your assignment attempt. No exploit code, real traffic or untrusted scripts run.'));
 const family=a.family;
 const cases={
  access:['Alice requests a shipment owned by Bob.','The application checks only whether Alice is signed in. It forgets to check shipment ownership.','Weak decision: 200 — Bob’s synthetic shipment is returned to Alice. This is a broken access-control decision.','Corrected decision: 403 for Alice; 200 when Bob requests his own shipment. Check ownership on the protected action.'],
  query:['A user supplies a shipment name containing punctuation.','Legacy implementation treats query structure and user data as one constructed string. Prepared evidence illustrates the trust-boundary failure; no unsafe query executes.','Weak design: input can affect the meaning of the constructed query instead of remaining a value. A scanner warning alone does not establish actual impact.','Corrected design: bind the name as data separately from SQL structure. Legitimate punctuation remains valid data.'],
  errors:['A user requests a shipment ID that does not exist.','Debug mode includes internal implementation details in the public error response.','Weak response: synthetic database name and internal path are disclosed unnecessarily.','Corrected response: a useful “Shipment not found” message; sensitive diagnostics remain outside the public response.'],
  files:['A user supplies file metadata that does not meet the stated document policy.','A weak policy trusts a filename label without enforcing allowed name, size and storage boundaries.','Weak decision: a disallowed file could be accepted. This demo uses metadata only, not executable uploads.','Corrected decision: reject policy violations and retain valid document handling. Multiple checks are needed; one extension check is not complete upload security.'],
  permissions:['A guest tries to read a synthetic service configuration.','The configuration allows access to everyone rather than only the service owner.','Weak decision: the guest can read data that is not required for their role.','Corrected decision: guest denied; service owner still has necessary read/write access.'],
  network:['A client reaches the training portal’s service interface.','An extra management interface is reachable despite the intended HTTPS-only baseline.','Observed weakness: unnecessary exposure increases access paths. An open port alone is not evidence of exploitation.','Corrected configuration: management exposure closed; required HTTPS remains available.'],
  recon:['A reconnaissance dataset contains an owned portal and an external vendor.','A tester assumes every discovered name belongs to the authorised target.','Faulty decision: a vendor could be included outside the engagement scope. This is a scope error, not proof of a vulnerability.','Corrected decision: correlate ownership and written scope before accepting an asset. Discovery does not grant permission.'],
  evidence:['An assessment tool reports a possible affected service version.','The reported version is accepted without checking configuration, patch state or prerequisites.','Unsupported conclusion: a suspected issue is labelled confirmed without corroboration.','Corrected decision: compare applicability facts and observed controls; classify as supported, rejected or uncertain.']
 };
 const alias={integrated:'access',web:'query',system:'permissions',terminal:'permissions',dns:'recon',traffic:'network',workflow:'evidence',priority:'evidence',coverage:'evidence',retest:'permissions'};
 const steps=cases[alias[family]||family]||cases.evidence;
 const stage=e('p','Choose a step to trace the behaviour.'),trace=e('pre','Request → control decision → observed result → correction');trace.setAttribute('aria-live','polite');
 const history=[];
 ['1. Send example request','2. Inspect weak control','3. Observe what goes wrong','4. Apply corrected control'].forEach((label,index)=>demo.append(button(label,()=>{stage.textContent=label;history.push(steps[index]);trace.textContent=history.map((text,i)=>`${i+1}. ${text}`).join('\n\n');})));
 add(demo,stage,trace);
 const identity=select(demo,'Try the live control model as',[['alice','Alice — not the record owner'],['bob','Bob — record owner']]);
 const control=select(demo,'Control state',[['weak','Weak: signed-in check only'],['fixed','Fixed: signed-in and ownership checks']]);
 const live=e('pre','Synthetic shipment H102 belongs to Bob. Change identity and control state, then send the request.');live.setAttribute('aria-live','polite');
 demo.append(button('Send demonstration request',()=>{const owner=identity.value==='bob';const allow=control.value==='weak'||owner;live.textContent=JSON.stringify({request:'GET /shipments/H102',identity:identity.value,checks:{signedIn:true,ownershipRequired:control.value==='fixed',isOwner:owner},response:{status:allow?200:403,body:allow?{id:'H102',owner:'bob',cargo:'synthetic training shipment'}:{error:'Forbidden'}},interpretation:allow&&!owner?'Control failure: another user’s synthetic record was returned.':allow?'Legitimate owner access preserved.':'Ownership check prevented unauthorised access.'},null,2);}));
 add(demo,live,e('small','This universal access-control example complements the assignment-specific trace above. It executes a local permission decision over synthetic records, not an attack on a real application.'));root.append(demo);
}
function render(){notice.textContent='';const id=decodeURIComponent(location.hash.replace('#/assignment/',''));const a=location.hash.startsWith('#/assignment/')?assignments.find(x=>x.id===id):null;if(a)workspace(a);else catalogue();}
window.addEventListener('hashchange',render);render();
