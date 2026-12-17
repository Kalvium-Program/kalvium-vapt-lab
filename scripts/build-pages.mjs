import {mkdirSync,rmSync,copyFileSync,writeFileSync,cpSync} from 'node:fs';
rmSync('site',{recursive:true,force:true});mkdirSync('site');
for(const file of ['index.html','style.css','assignments.json'])copyFileSync('public/'+file,'site/'+file);
copyFileSync('public/assignment-app.mjs','site/app.js');
cpSync('public/assets','site/assets',{recursive:true});
let html=await import('node:fs').then(fs=>fs.readFileSync('site/index.html','utf8'));
html=html.replaceAll('href="/"','href="./"').replaceAll('href="/style.css"','href="./style.css"').replaceAll('src="/app.js"','src="./app.js"').replace('Cybersecurity · AMET · Semester 6','Assignment workspaces').replace('Authorized training only · Prototype: simulated services and terminal · No live exploitation · No student installs','Synthetic practice only · Browser-local progress · No real network or OS execution · Submit evidence in your course path');
writeFileSync('site/index.html',html);writeFileSync('site/.nojekyll','');console.log('Built assignment-only public site.');
