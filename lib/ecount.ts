import type {Order} from './domain';

export type EcountConfig = {companyCode:string; userId:string; apiKey:string; customerCode:string; warehouseCode:string};
function field(value:string,max:number,label:string){if(typeof value!=='string'||!value.trim()||value.length>max||value!==value.trim())throw new Error(label+' 설정 확인 필요');return value;}
export function validateConfig(c:EcountConfig){
 field(c.companyCode,6,'회사코드');field(c.userId,30,'사용자 ID');field(c.apiKey,50,'테스트 인증키');field(c.customerCode,30,'거래처코드');field(c.warehouseCode,5,'출하창고코드');
}
export function salePayload(order:Order,c:EcountConfig){
 validateConfig(c);
 if(!['inbound_pending','inbound_done'].includes(order.status))throw new Error('출고확정 후 전송 가능합니다.');
 const date=order.createdAt.slice(0,10).replace(/-/g,'');
 if(!/^\d{8}$/.test(date))throw new Error('발주일자 오류');
 const lines=order.lines.filter(x=>(x.confirmedQuantity??0)>0);
 if(!lines.length)throw new Error('확정 품목 없음');
 return {SaleList:lines.map(x=>{
 const q=x.confirmedQuantity!;
 if(!Number.isSafeInteger(q)||q<=0||!Number.isFinite(x.unitPrice)||x.unitPrice<0||!Number.isFinite(q*x.unitPrice))throw new Error('수량 또는 단가 오류');
 return {BulkDatas:{UPLOAD_SER_NO:'1',IO_DATE:date,CUST:c.customerCode,WH_CD:c.warehouseCode,PROD_CD:field(x.barcode,20,'품목코드'),PROD_DES:field(x.name,100,'품목명'),QTY:String(q),PRICE:String(x.unitPrice),USER_PRICE_VAT:String(x.unitPrice),SUPPLY_AMT:String(Math.round(q*x.unitPrice/1.1)),VAT_AMT:String(q*x.unitPrice-Math.round(q*x.unitPrice/1.1)),REMARKS:field('빌롱 발주 '+order.id,200,'적요')}};
 })};
}
async function post(url:string,body:unknown,stage:string){
 let response:Response;
 try{response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(15000)});}catch{throw new Error(stage+' 통신 실패: 자동 재시도 금지');}
 if(!response.ok)throw new Error(stage+' HTTP '+response.status+' : 자동 재시도 금지');
 const result=await response.json() as any;
 if(String(result.Status)!=='200'||result.Error!=null){
 const code=String(result.Error?.Code??'unknown');
 throw new Error(stage+' 오류 '+(/^[0-9]+$/.test(code)?code:'unknown')+' : 자동 재시도 금지');
 }
 return result.Data;
}
// Test endpoints only. Caller must acquire a persistent, shared attempt lock
// before invoking and retain the lock on any failure until operator review.
export async function loginTest(c:EcountConfig){
 validateConfig(c);
 const z=await post('https://sboapi.ecount.com/OAPI/V2/Zone',{COM_CODE:c.companyCode},'Zone');
 const zone=z?.ZONE;
 if(typeof zone!=='string'||!/^[A-Z0-9]{1,2}$/.test(zone)||z.DOMAIN!=='.ecount.com')throw new Error('Zone 응답 검증 실패');
 const base='https://sboapi'+zone+'.ecount.com/OAPI/V2/';
 const login=await post(base+'OAPILogin',{COM_CODE:c.companyCode,USER_ID:c.userId,API_CERT_KEY:c.apiKey,LAN_TYPE:'ko-KR',ZONE:zone},'로그인');
 const d=login?.Datas;
 if(login?.Code!=='00'||d?.COM_CODE!==c.companyCode||d?.USER_ID!==c.userId||typeof d?.SESSION_ID!=='string'||!d.SESSION_ID)throw new Error('로그인 응답 검증 실패');
 return {base,sessionId:d.SESSION_ID};
}
// Not exposed as an HTTP route until durable duplicate prevention is installed.
export async function saveTestSale(order:Order,c:EcountConfig){
 const payload=salePayload(order,c);
 const {base,sessionId}=await loginTest(c);
 const data=await post(base+'Sale/SaveSale?SESSION_ID='+encodeURIComponent(sessionId),payload,'판매입력');
 if(Number(data?.SuccessCnt)!==payload.SaleList.length||Number(data?.FailCnt)!==0||!Array.isArray(data?.SlipNos)||!data.SlipNos.length||!data.SlipNos.every((s:unknown)=>typeof s==='string'&&s.trim())||!Array.isArray(data?.ResultDetails)||data.ResultDetails.length!==payload.SaleList.length||!data.ResultDetails.every((x:any)=>x.IsSuccess===true))throw new Error('판매 결과 확인 필요: 중복 방지를 위해 재전송 금지');
 return {slipNos:data.SlipNos as string[],successCount:Number(data.SuccessCnt)};
}
