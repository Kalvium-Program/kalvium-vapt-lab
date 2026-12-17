const KEY='kalvium-setup-terminal-v1';
function initial(){return {folder:false,inside:false,read:false,note:'',complete:false,history:[]};}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||initial();}catch{return initial();}}
export function installNavigation({root,account,el,add,button}){
 account.replaceChildren(el('span','Public lab · no login'));
 function render(){
  let s=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch{feedback.textContent='Browser storage unavailable; keep your screenshots before leaving.';}};
  root.replaceChildren();add(root,el('p','L0.1 · Optional setup assignment','eyebrow'),el('h1','Prepare Your Investigation Workspace'),el('p','Create a working folder, read the engagement scope and save your own observation. Type commands into the training terminal. No real files, programs or external targets are accessed.'));
  const grid=el('div',undefined,'workspace'),instructions=el('section',undefined,'panel'),work=el('section',undefined,'panel');
  add(instructions,el('h2','Your task'),el('p','You are preparing to investigate HarborLink. Before any security task, organise your workspace and confirm what you are allowed to assess.'),el('ol'));
  const list=instructions.querySelector('ol');for(const text of ['Find your current directory and list its files.','Read scope.txt. Identify the only authorised target and one prohibited activity.','Create a folder named evidence and enter it.','Write observation.txt using your own sentence about the scope.','Read your saved note. Answer the two questions and check your work.'])list.append(el('li',text));
  const help=el('details');add(help,el('summary','Command reference'),el('pre','pwd\nls\ncat scope.txt\nmkdir evidence\ncd evidence\nwrite observation.txt YOUR OWN SENTENCE\ncat observation.txt\nhelp'));instructions.append(help);
  add(instructions,el('h3','Submit in your course path'),el('p','Upload two screenshots: terminal showing your folder and saved observation; completed task showing your answers and result. No PDF or website account required. Windows: Win + Shift + S. macOS: Shift + Command + 4.'),el('small','Simulation only. Progress stays in this browser. Local checks are formative, not verified grades.'));
  const output=el('pre');output.setAttribute('aria-live','polite');const update=()=>{output.textContent=s.history.join('\n\n')||'HarborLink training terminal\nType help to view supported commands.';output.scrollTop=output.scrollHeight;};
  const label=el('label','Terminal command'),input=el('input');input.placeholder='Type a command, then press Enter';input.autocomplete='off';input.spellcheck=false;label.append(input);
  const feedback=el('p');feedback.setAttribute('role','status');
  function run(){const cmd=input.value.trim();if(!cmd)return;let result;const where=s.inside?'/home/student/evidence':'/home/student';
   if(cmd==='help')result='Commands: pwd, ls, cat scope.txt, mkdir evidence, cd evidence, write observation.txt <your sentence>, cat observation.txt. No real shell commands are executed.';
   else if(cmd==='pwd')result=where;
   else if(cmd==='ls')result=s.inside?(s.note?'observation.txt':'(empty directory)'):'scope.txt'+(s.folder?'  evidence/':'');
   else if(cmd==='cat scope.txt'&&!s.inside){s.read=true;result='ENGAGEMENT SCOPE\nAuthorised target: portal.harbor.test\nUse synthetic records in the assigned model only.\nProhibited: testing public websites or collecting real credentials.\nStop if you encounter unexpected real data.';}
   else if(cmd==='mkdir evidence'&&!s.inside){result=s.folder?'Directory already exists.':'Created /home/student/evidence';s.folder=true;}
   else if(cmd==='cd evidence'&&!s.inside){if(s.folder){s.inside=true;result='Working directory: /home/student/evidence';}else result='Directory not found. Create evidence first.';}
   else if(cmd.startsWith('write observation.txt ')&&s.inside){const note=cmd.slice('write observation.txt '.length).trim();if(note.split(/\s+/).length<8)result='Write your own observation of at least eight words.';else{s.note=note;s.complete=false;result='Saved observation.txt. Use cat observation.txt to inspect it.';}}
   else if(cmd==='cat observation.txt'&&s.inside)result=s.note||'File not found. Write your observation first.';
   else result='Command unavailable here. Check your directory and type help. This is a fixed training terminal, not a host shell.';
   s.history.push(`${where} $ ${cmd}\n${result}`);s.history=s.history.slice(-30);save();update();input.value='';input.focus();
  }
  add(work,el('h2','Training terminal'),output,label,button('Execute typed command',run,'primary'));input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
  function answer(text){const l=el('label',text),a=el('input');l.append(a);work.append(l);return a;}
  const target=answer('Which hostname is authorised?'),prohibited=answer('Name one prohibited activity in your own words.');
  add(work,button('Check my work',()=>{const failures=[];if(!s.read)failures.push('Read scope.txt before entering evidence.');if(!s.folder||!s.inside)failures.push('Create and enter the evidence directory.');if(s.note.split(/\s+/).filter(Boolean).length<8)failures.push('Save an observation of at least eight words.');if(!s.history.some(h=>h.includes('$ cat observation.txt\n')&&s.note&&h.endsWith(s.note)))failures.push('Read your saved observation.');if(target.value.trim().toLowerCase()!=='portal.harbor.test')failures.push('Recheck the authorised hostname.');if(prohibited.value.trim().split(/\s+/).length<3||!/(public|external|real|credential)/i.test(prohibited.value))failures.push('Explain a prohibited activity from the scope.');if(failures.length){feedback.textContent='Not yet: '+failures.join(' ');return;}s.complete=true;save();feedback.textContent='Workspace ready. Folder, scope reading, saved note and answers checked. Capture your evidence for the course path.';},'primary'),button('Reset assignment',()=>{if(confirm('Delete this assignment’s folder, note and progress?')){localStorage.removeItem(KEY);render();}}),feedback);
  if(s.complete)feedback.textContent='Workspace previously completed in this browser. Recheck your answers before capturing new evidence.';
  update();add(grid,instructions,work);root.append(grid);
 }
 return render;
}
