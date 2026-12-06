import {catalog,identity,readDoc} from '../../../lib/store';
import {unitState} from '../../../lib/unit-store';
import {balance} from '../../../lib/units';
export const dynamic='force-dynamic';
export async function GET(){try{const who=await identity();if(who.role!=='shared')return Response.json({error:'매장 관리자만 열 수 있습니다.'},{status:403});const [state,full,c,sync]=await Promise.all([unitState(),readDoc<any>('all_catalog'),catalog(),readDoc<any>('unit_sync')]);const products=full?.products??c.products;return Response.json({state,asof:full?.asof??c.asof,products:products.map((p:any)=>({sku:p.sku,barcode:p.barcode,name:p.name,category:p.category})),balances:state.mappings.map(m=>({id:m.id,...balance(m,state,products)})),syncedRevision:sync?.revision??0},{headers:{'Cache-Control':'no-store'}})}catch(e){return Response.json({error:(e as Error).message},{status:503})}}
