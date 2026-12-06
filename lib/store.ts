import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../app/chatgpt-auth';
import {assert,type Order,type Product} from './domain';
export function db():D1Database{assert(env.DB,'데이터베이스 연결을 확인 중입니다.');return env.DB}
export async function readDoc<T>(id:string):Promise<T|null>{const r=await db().prepare('SELECT body FROM documents WHERE id=?').bind(id).first<{body:string}>();return r?JSON.parse(r.body):null}
export function docStmt(id:string,type:string,body:unknown){return db().prepare('INSERT INTO documents (id,type,body,revision,updated_at) VALUES (?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,revision=documents.revision+1,updated_at=excluded.updated_at').bind(id,type,JSON.stringify(body),new Date().toISOString())}
export function eventStmt(orderId:string,action:string,actor:string,detail:unknown){return db().prepare('INSERT INTO events (id,order_id,action,actor,detail,created_at) VALUES (?,?,?,?,?,?)').bind(crypto.randomUUID(),orderId,action,actor,JSON.stringify(detail),new Date().toISOString())}
export async function identity(){const u=await getChatGPTUser();const owner=Boolean(u&&u.email.toLowerCase()==='kyokushin83@naver.com');const config=await readDoc<{supplierEmail?:string}>('settings');return {role:owner?'owner':u&&config?.supplierEmail?.toLowerCase()===u.email.toLowerCase()?'supplier':'viewer',email:u?.email??null,userId:u?.userId??null}}
export async function requireRole(role:string){const who=await identity();assert(who.role===role,'해당 담당자로 로그인해야 합니다.');return who}
export async function listOrders(){const {results}=await db().prepare("SELECT body FROM documents WHERE type='order' ORDER BY updated_at DESC LIMIT 100").all<{body:string}>();return results.map(r=>JSON.parse(r.body)as Order)}
export async function catalog(){return await readDoc<{asof:string;updatedAt:string;products:Product[]}>('catalog')??{asof:'',updatedAt:'',products:[]}}
export function checkOrigin(req:Request){assert(req.headers.get('origin')===new URL(req.url).origin,'이 사이트에서 요청을 진행하세요.')}
export async function casOrder(old:Order,next:Order,statements:D1PreparedStatement[]){
 // Batch rollback on a lost revision prevents a concurrent confirmation from queuing another job.
 const update=db().prepare('UPDATE documents SET body=?,revision=?,updated_at=? WHERE id=? AND revision=? RETURNING id').bind(JSON.stringify(next),next.revision,new Date().toISOString(),old.id,old.revision);
 // A single batch is atomic; the guard's unique key makes stale requests fail before side effects.
 const guard=eventStmt(old.id,'revision:'+next.revision,'system',{});
 const token=old.id+':revision:'+next.revision;
 const once=db().prepare('INSERT INTO events (id,order_id,action,actor,detail,created_at) VALUES (?,?,?,?,?,?)').bind(token,old.id,'transition','system','{}',new Date().toISOString());
 const results=await db().batch([once,update,...statements]);assert(results[1].meta.changes===1,'다른 담당자가 수정했습니다. 새로고침하세요.');
}
