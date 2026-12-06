import {readDoc} from '../../../../../lib/store';
import type {Order} from '../../../../../lib/domain';
import {orderXlsx} from '../../../../../lib/xlsx';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;const order=await readDoc<Order>(id);if(!order)return new Response('발주 없음',{status:404});const bytes=orderXlsx(order);return new Response(bytes as any,{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent('펫스테이션_빌롱_발주요청_'+id+'.xlsx'),'Cache-Control':'no-store'}})}
