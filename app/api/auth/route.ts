import {randomUUID} from 'node:crypto';
import {db} from '../../../lib/db';
import {createSession,destroySession,hashPassword,verifyPassword,sameOrigin} from '../../../lib/auth';
export const runtime='nodejs';
const reply=(data:any,status=200)=>Response.json(data,{status});
export async function POST(req:Request){try{
 if(!sameOrigin(req))return reply({error:'Origin not allowed'},403);
 const raw=await req.text();if(raw.length>5000)return reply({error:'Request too large'},413);
 let d:any;try{d=JSON.parse(raw)}catch{return reply({error:'Invalid request'},400)}
 if(!d||typeof d!=='object')return reply({error:'Invalid request'},400);
 if(d.action==='logout'){await destroySession();return reply({ok:true})}
 if(!['login','register'].includes(d.action))return reply({error:'Unknown action'},400);
 const email=typeof d.email==='string'?d.email.trim().toLowerCase():'';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>190||typeof d.password!=='string'||d.password.length<8||d.password.length>128)return reply({error:'Enter a valid email and an 8–128 character password.'},400);
 const attempts=await db.prepare('SELECT COUNT(*) n FROM login_attempts WHERE email=? AND attempted_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 15 MINUTE)').bind(email).first();
 if(Number(attempts.n)>=10)return reply({error:'Too many attempts. Try again after 15 minutes.'},429);
 await db.prepare('INSERT INTO login_attempts(email) VALUES(?)').bind(email).run();
 if(d.action==='register'){
 const name=typeof d.name==='string'?d.name.trim():'';if(name.length<2||name.length>80)return reply({error:'Name must contain 2–80 characters.'},400);
 const id=randomUUID();try{await db.prepare("INSERT INTO members(id,name,email,password_hash,role) VALUES(?,?,?,?,'Gamer')").bind(id,name,email,hashPassword(d.password)).run()}catch(e:any){if(e.code==='ER_DUP_ENTRY')return reply({error:'An account with this email already exists.'},409);throw e}
 await createSession(id);
 }else{const u=await db.prepare('SELECT * FROM members WHERE email=?').bind(email).first();if(!u||!verifyPassword(d.password,u.password_hash))return reply({error:'Email or password is incorrect.'},401);await createSession(u.id)}
 await db.prepare('DELETE FROM login_attempts WHERE email=?').bind(email).run();return reply({ok:true});
 }catch(e){console.error(e);return reply({error:'Server error. Check MySQL is running and your .env.local settings.'},500)}}
