import {db} from '../../../lib/db';
import {currentUser, sameOrigin} from '../../../lib/auth';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const result=(body:any,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const account=currentUser;

// Allow only HTTPS image URLs or static files bundled under public/games/.
function coverUrl(value: unknown): string | null | undefined {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > 1024) return undefined;
  if (/^\/games\/[A-Za-z0-9_./-]+$/.test(value) && !value.includes('..')) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
  return undefined;
}

export async function GET(){try{
  const user=await account();
  const games=(await db.prepare('SELECT * FROM games ORDER BY title').all()).results;
  const reviews=(await db.prepare('SELECT * FROM reviews ORDER BY created DESC').all()).results;
  const wishlist=user?(await db.prepare('SELECT game_id FROM wishes WHERE user_id=?').bind(user.id).all()).results.map((x:any)=>x.game_id):[];
  const users=user?.role==='Admin'?(await db.prepare('SELECT id,name,email,role FROM members ORDER BY name').all()).results:[];
  return result({games,reviews,wishlist,user,users});
}catch(e){console.error(e);return result({error:'Could not load your shelf. Please try again.'},500);}}

export async function POST(req:Request){try{
  if(!sameOrigin(req))return result({error:'Origin not allowed'},403);
  const user=await account();if(!user)return result({error:'Sign in to use this feature.'},401);
  const raw=await req.text();if(raw.length>15000)return result({error:'Request is too large'},413);
  let d:any;try{d=JSON.parse(raw);}catch{return result({error:'Invalid request'},400);}
  if(!d||typeof d!=='object'||Array.isArray(d))return result({error:'Invalid request'},400);
  const editor=['Admin','Editor'].includes(user.role);
  if(d.action==='wishlist'){
    if(!await db.prepare('SELECT id FROM games WHERE id=?').bind(String(d.id)).first())return result({error:'Game not found'},404);
    if(typeof d.saved!=='boolean')return result({error:'Invalid wishlist state'},400);
    if(d.saved)await db.prepare('INSERT IGNORE INTO wishes(user_id,game_id) VALUES(?,?)').bind(user.id,d.id).run();
    else await db.prepare('DELETE FROM wishes WHERE user_id=? AND game_id=?').bind(user.id,d.id).run();
  }else if(d.action==='review'){
    if(!await db.prepare('SELECT id FROM games WHERE id=?').bind(String(d.gameId)).first())return result({error:'Game not found'},404);
    if(!Number.isInteger(d.rating)||d.rating<1||d.rating>5||typeof d.body!=='string'||d.body.trim().length<10||d.body.length>2000)return result({error:'Choose 1–5 stars and write 10–2000 characters.'},400);
    await db.prepare('INSERT INTO reviews(id,game_id,user_id,name,rating,body,created) VALUES(?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name),rating=VALUES(rating),body=VALUES(body),created=VALUES(created)')
      .bind(crypto.randomUUID(),d.gameId,user.id,user.name,d.rating,d.body.trim(),new Date().toISOString()).run();
  }else if(d.action==='deleteReview'){
    const old=await db.prepare('SELECT * FROM reviews WHERE id=?').bind(String(d.id)).first<any>();if(!old)return result({error:'Review not found'},404);
    if(user.role!=='Admin'&&old.user_id!==user.id)return result({error:'You can only delete your own reviews.'},403);
    await db.prepare('DELETE FROM reviews WHERE id=?').bind(d.id).run();
  }else if(d.action==='saveGame'){
    if(!editor)return result({error:'Editor access required'},403);
    if(typeof d.title!=='string'||d.title.trim().length<2||d.title.length>90||typeof d.description!=='string'||d.description.trim().length<15||d.description.length>2000||!['Action','Adventure','RPG','Racing','Simulation','Strategy'].includes(d.genre)||!['PC','PlayStation','Xbox','Switch'].includes(d.platform)||!Number.isInteger(d.year)||d.year<1970||d.year>2100)return result({error:'Enter a title, description, valid genre, platform and year.'},400);
    const providedCover=Object.prototype.hasOwnProperty.call(d,'image_url');
    const imageUrl=coverUrl(d.image_url);
    if(providedCover && imageUrl===undefined)return result({error:'Use a valid HTTPS image URL or /games/ path (max 1024 chars).'},400);
    if(d.id){
      if(!await db.prepare('SELECT id FROM games WHERE id=?').bind(String(d.id)).first())return result({error:'Game not found'},404);
      if(providedCover){
        await db.prepare('UPDATE games SET title=?,genre=?,platform=?,description=?,year=?,image_url=? WHERE id=?')
          .bind(d.title.trim(),d.genre,d.platform,d.description.trim(),d.year,imageUrl,d.id).run();
      }else{
        await db.prepare('UPDATE games SET title=?,genre=?,platform=?,description=?,year=? WHERE id=?')
          .bind(d.title.trim(),d.genre,d.platform,d.description.trim(),d.year,d.id).run();
      }
    }else{
      await db.prepare('INSERT INTO games(id,title,genre,platform,description,color,symbol,year,image_url) VALUES(?,?,?,?,?,?,?,?,?)')
        .bind(crypto.randomUUID(),d.title.trim(),d.genre,d.platform,d.description.trim(),'#b6f36a',d.title.trim().slice(0,2).toUpperCase(),d.year,imageUrl).run();
    }
  }else if(d.action==='deleteGame'){
    if(user.role!=='Admin')return result({error:'Admin access required'},403);
    if(!await db.prepare('SELECT id FROM games WHERE id=?').bind(String(d.id)).first())return result({error:'Game not found'},404);
    await db.batch([db.prepare('DELETE FROM reviews WHERE game_id=?').bind(d.id),db.prepare('DELETE FROM wishes WHERE game_id=?').bind(d.id),db.prepare('DELETE FROM games WHERE id=?').bind(d.id)]);
  }else if(d.action==='role'){
    if(user.role!=='Admin')return result({error:'Admin access required'},403);
    if(!['Gamer','Editor','Admin'].includes(d.role)||d.id===user.id)return result({error:'Choose a valid role for another member.'},400);
    if(!await db.prepare('SELECT id FROM members WHERE id=?').bind(String(d.id)).first())return result({error:'Member not found'},404);
    await db.prepare('UPDATE members SET role=? WHERE id=?').bind(d.role,d.id).run();
  }else return result({error:'Unknown action'},400);
  return result({ok:true});
}catch(e){console.error(e);return result({error:'Unable to save. Please try again.'},500);}}
