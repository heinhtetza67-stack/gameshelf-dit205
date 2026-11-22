import {readFileSync} from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
import * as crypto from 'node:crypto';
function compile(file,bindings){const source=readFileSync(file,'utf8').replace(/^import .*;\n/gm,'');const out={};new Function('exports',...Object.keys(bindings),ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(out,...Object.values(bindings));return out}
let user=null;let writes=0;
const db={prepare(sql){return {bind(){return this},async first(){if(sql.includes('FROM games'))return {id:'g1'};if(sql.includes('FROM reviews'))return {id:'r1',user_id:'someone-else'};return null},async run(){writes++},async all(){return {results:[]}}}},async batch(){writes++}};
const sameOrigin = (req) => {
  const origin = req.headers.get("origin");

  if (!origin) return false;

  try {
    return (
      new URL(origin).origin ===
      new URL(process.env.APP_ORIGIN).origin
    );
  } catch {
    return false;
  }
};
process.env.APP_ORIGIN = 'http://localhost:3000';
const api=compile('app/api/shelf/route.ts',{db,currentUser:async()=>user,sameOrigin});
const post=(d,origin='http://localhost:3000')=>api.POST(new Request('http://localhost:3000/api/shelf',{method:'POST',headers:{origin},body:JSON.stringify(d)}));
assert.equal((await post({action:'saveGame'})).status,401);
user={id:'u1',name:'Test gamer',role:'Gamer'};
for(const action of ['saveGame','deleteGame','role'])assert.equal((await post({action,id:'g1'})).status,403);
assert.equal((await post({action:'deleteReview',id:'r1'})).status,403);
assert.equal((await post({action:'review',gameId:'g1',rating:6,body:'Long enough review'})).status,400);
assert.equal((await post({action:'wishlist',id:'g1',saved:'true'})).status,400);
assert.equal(writes,0);
assert.equal((await post({action:'wishlist',id:'g1',saved:true})).status,200);
assert.equal((await post({action:'wishlist'},'https://attacker.example')).status,403);

user.role = 'Editor';

// Editor can delete games
assert.equal(
  (await post({ action: 'deleteGame', id: 'g1' })).status,
  200
);

// Editor can add or edit games
assert.equal(
  (await post({
    action: 'saveGame',
    title: 'Test game',
    genre: 'Action',
    platform: 'PC',
    year: 2026,
    description: 'Test description for a new game'
  })).status,
  200
);

// Editor cannot change member roles
assert.equal(
  (await post({
    action: 'role',
    id: 'u1',
    role: 'Admin'
  })).status,
  403
);

user.role='Gamer';assert.equal((await post({action:'saveGame'})).status,403);
user.role='Admin';assert.equal((await post({action:'role',id:'u1',role:'Gamer'})).status,400);
const cookieData=new Map();const cookies=async()=>({get:k=>cookieData.has(k)?{value:cookieData.get(k)}:undefined,set:(k,v)=>cookieData.set(k,v),delete:k=>cookieData.delete(k)});
const auth=compile('lib/auth.ts',{cookies,db,randomBytes:crypto.randomBytes,createHash:crypto.createHash,scryptSync:crypto.scryptSync,timingSafeEqual:crypto.timingSafeEqual});const h=auth.hashPassword('Demo123!');assert.equal(auth.verifyPassword('Demo123!',h),true);assert.equal(auth.verifyPassword('wrong-password',h),false);assert.notEqual(h,auth.hashPassword('Demo123!'));assert.equal(await auth.currentUser(),null);
console.log('PASS: anonymous rejection; Gamer/Editor/Admin authorization; ownership; current role revocation; input validation; cross-origin rejection; password hashing and verification. Database calls were mocked.');
