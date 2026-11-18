import {copyFileSync,existsSync} from 'node:fs';
if(!existsSync('.env.local')){copyFileSync('.env.example','.env.local');console.log('Created .env.local. Edit your MySQL connection settings, then run npm run db:setup.')}else console.log('.env.local already exists; settings preserved.');
