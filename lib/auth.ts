import {cookies} from 'next/headers';
import {randomBytes,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
import {db} from './db';
export const hashToken=(s:string)=>createHash('sha256').update(s).digest('hex');
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex')}
export function verifyPassword(password:string,stored:string){try{const [salt,hash]=stored.split(':');const candidate=scryptSync(password,salt,64);const expected=Buffer.from(hash,'hex');return candidate.length===expected.length&&timingSafeEqual(candidate,expected)}catch{return false}}
export async function currentUser(){const token=(await cookies()).get('gameshelf_session')?.value;if(!token)return null;return db.prepare('SELECT m.id,m.name,m.email,m.role FROM members m JOIN sessions s ON s.user_id=m.id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP()').bind(hashToken(token)).first()}
export async function createSession(id:string){const token=randomBytes(32).toString('hex');await db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 7 DAY))').bind(hashToken(token),id).run();(await cookies()).set('gameshelf_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true',path:'/',maxAge:604800})}
export async function destroySession(){const jar=await cookies();const token=jar.get('gameshelf_session')?.value;if(token)await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(hashToken(token)).run();jar.delete('gameshelf_session')}
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const allowedOrigin = process.env.APP_ORIGIN;

  if (!origin || !allowedOrigin) {
    return false;
  }

  try {
    return (
      new URL(origin).origin ===
      new URL(allowedOrigin).origin
    );
  } catch {
    return false;
  }
}
