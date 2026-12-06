import {assert,type Product} from './domain';
export function unitProducts(input:unknown,parents:Product[]):Product[]{
 assert(Array.isArray(input)&&input.length<=1000,'낱개 상품 자료를 확인하세요.');
 const seen=new Set(parents.map(p=>p.sku));
 return input.map((p:any)=>{assert(typeof p.sku==='string'&&!seen.has(p.sku)&&p.sku.length<100,'낱개 상품 코드가 중복됩니다.');seen.add(p.sku);assert(typeof p.name==='string'&&p.name.includes('낱개')&&p.name.length<500&&/^\d{8,20}$/.test(p.barcode),'낱개 상품·바코드를 확인하세요.');assert(p.stock===null||(typeof p.stock==='number'&&Number.isFinite(p.stock)),'낱개 재고를 확인하세요.');assert(Number.isFinite(p.sales30),'낱개 판매량을 확인하세요.');return {sku:p.sku,barcode:p.barcode,name:p.name,category:String(p.category??'낱개'),stock:p.stock,sales30:p.sales30,unitPrice:0,recommended:0}});
}
