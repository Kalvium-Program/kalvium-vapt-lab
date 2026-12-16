import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
if (existsSync('.env')) { console.log('.env exists; left unchanged.'); process.exit(0); }
const password = randomBytes(24).toString('base64url');
const invite = randomBytes(18).toString('base64url');
mkdirSync('var', { recursive: true });
writeFileSync('.env', ['HOST=127.0.0.1','PORT=3000','DATABASE_PATH=./var/lab.sqlite','MENTOR_EMAIL=mentor@kalvium.local',`MENTOR_PASSWORD=${password}`,`STUDENT_INVITE_CODE=${invite}`,'COOKIE_SECURE=false',''].join('\n'), { mode: 0o600 });
writeFileSync('.local-credentials', ['LOCAL DEVELOPMENT ONLY','Mentor: mentor@kalvium.local',`Password: ${password}`,`Student invite: ${invite}`,''].join('\n'), { mode: 0o600 });
console.log('Local configuration created. Read .local-credentials locally for mentor password and student invite. Never commit these files.');
