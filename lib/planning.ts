import {catalog,readDoc} from './store';
import {unitState} from './unit-store';
import {balance} from './units';
export async function planningCatalog(){const [c,full,state]=await Promise.all([catalog(),readDoc<any>('all_catalog'),unitState()]);const all=full?.products??c.products;const children=new Set(state.mappings.filter(m=>m.enabled).map(m=>m.eachSku));return {...c,products:c.products.filter(p=>!children.has(p.sku)).map(p=>{const m=state.mappings.find(m=>m.enabled&&m.boxSku===p.sku);if(!m)return p;const b=balance(m,state,all);return {...p,stock:b.totalUnits===null?null:b.totalUnits/m.packSize,sales30:b.salesUnits30/m.packSize,recommended:b.recommendedBoxes??0,unitPack:m.packSize,eachSalesIncluded:true}})}}
