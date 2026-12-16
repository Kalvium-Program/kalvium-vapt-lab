import {createApp} from './app.mjs';
const app=createApp({databasePath:process.env.DATABASE_PATH||'./var/lab.sqlite',mentorEmail:process.env.MENTOR_EMAIL||'mentor@kalvium.local',mentorPassword:process.env.MENTOR_PASSWORD,inviteCode:process.env.STUDENT_INVITE_CODE,cookieSecure:process.env.COOKIE_SECURE==='true'});
app.server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Kalvium VAPT Lab ready. Open configured host/port in your browser. Simulated training environments only.'));
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,async()=>{await app.close();process.exit(0);});
