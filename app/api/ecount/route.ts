import {env} from 'cloudflare:workers';
import {db,readDoc,checkOrigin} from '../../../lib/store';
import type {Order} from '../../../lib/domain';
const prefix='ecount-test:';
async function auth(req:Request,agent:boolean){
 const e=env as unknown as Record<string,string|undefined>;
 const expected=agent?e.ECOUNT_AGENT_TOKEN:e.ECOUNT_OPERATOR_TOKEN;
 const supplied=req.headers.get('authorization')??'';
 if(!expected||expected.length<32||supplied!=='Bearer '+expected)throw Error('연동 권한 또는 서버 설정 확인 필요');
}
export async function POST(req:Request){
 try{
 const body=await req.json() as any;
 const agent=['claim','result'].includes(body.action);
 await auth(req,agent);
 if(!agent)checkOrigin(req);
 const d=db(),now=new Date().toISOString();
 if(body.action==='enqueue'){
 const order=await readDoc<Order>(String(body.id));
 if(!order||order.kind!=='order'||!['inbound_pending','inbound_done'].includes(order.status))throw Error('출고확정 발주만 전송 가능');
 const id=prefix+order.id;
 const payload={orderId:order.id,date:order.createdAt.slice(0,10).replace(/-/g,''),lines:order.lines.filter(x=>(x.confirmedQuantity??0)>0).map(x=>({barcode:x.barcode,name:x.name,quantity:x.confirmedQuantity,price:x.unitPrice,supply:Math.round(x.confirmedQuantity!*x.unitPrice/1.1),vat:x.confirmedQuantity!*x.unitPrice-Math.round(x.confirmedQuantity!*x.unitPrice/1.1)}))};
 if(!payload.lines.length)throw Error('확정 품목 없음');
 await d.prepare("INSERT OR IGNORE INTO documents(id,type,body,revision,updated_at) VALUES(?, 'ecount-test-queued', ?,1,?)").bind(id,JSON.stringify(payload),now).run();
 return Response.json({status:'accepted'});
 }
 if(body.action==='status'){
 const row=await d.prepare("SELECT type,body FROM documents WHERE id=?").bind(prefix+String(body.id)).first<{type:string;body:string}>();
 return Response.json({status:row?.type??'not_queued',result:row?.type==='ecount-test-done'?JSON.parse(row.body).result:null});
 }
 if(body.action==='claim'){
 const row=await d.prepare("UPDATE documents SET type='ecount-test-claimed',updated_at=? WHERE id=(SELECT id FROM documents WHERE type='ecount-test-queued' ORDER BY updated_at LIMIT 1) AND type='ecount-test-queued' AND NOT EXISTS(SELECT 1 FROM documents WHERE type IN ('ecount-test-claimed','ecount-test-review')) RETURNING id,body").bind(now).first<{id:string;body:string}>();
 return Response.json({job:row?{id:row.id,...JSON.parse(row.body)}:null});
 }
 if(body.action==='result'){
 const id=String(body.id);
 if(!id.startsWith(prefix))throw Error('잘못된 요청');
 const ok=body.success===true&&Array.isArray(body.slipNos)&&body.slipNos.length>0&&body.slipNos.every((x:unknown)=>typeof x==='string'&&x.length>0&&x.length<=100);
 const result=ok?{slipNos:body.slipNos}:{message:'ERP 확인 필요. 자동 재전송 금지.'};
 const row=await d.prepare("UPDATE documents SET type=?,body=json_set(body,'$.result',json(?)),updated_at=? WHERE id=? AND type='ecount-test-claimed' RETURNING id").bind(ok?'ecount-test-done':'ecount-test-review',JSON.stringify(result),now,id).first();
 if(!row)throw Error('처리 상태 확인 필요');
 return Response.json({ok:true});
 }
 throw Error('지원하지 않는 요청');
 }catch(e){return Response.json({error:(e as Error).message},{status:409})}
}
