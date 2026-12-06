import {planningCatalog} from '../../../lib/planning';
import {catalog,identity,listOrders,readDoc} from '../../../lib/store';
export const dynamic='force-dynamic';
export async function GET(){try{const [who,c,orders,settings]=await Promise.all([identity(),planningCatalog(),listOrders(),readDoc<any>('settings')]);return Response.json({who,asof:c.asof,updatedAt:c.updatedAt,products:c.products.map(p=>who.role==='shared'?p:{sku:p.sku,barcode:p.barcode,name:p.name,unitPrice:p.unitPrice,recommended:p.recommended}),orders:orders.map(o=>({...o,note:who.role==='viewer'?'':o.note})),supplierConfigured:Boolean(settings?.supplierEmail),supplierEmail:null,inboundConnected:false},{headers:{'Cache-Control':'no-store'}})}catch(e){return Response.json({error:String((e as Error).message)},{status:503})}}
