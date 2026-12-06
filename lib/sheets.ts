import {connectorsForRequest} from './connectors';
export const SHEET_ID='1QfqfHVqHGNec1upR8KlEw-oBHSxFoxJPrFue99GTKuM';
export const CONNECTOR='connector_5f3c8c41a1e54ad7a76272c89e2554fa';
export const UNIT_SHEET=261206201,OPEN_SHEET=261206202,SOURCE_SHEET=261206203;
export async function sheetCall(action:string,args:any){const r=await connectorsForRequest().invoke(CONNECTOR,action,{spreadsheet_id:SHEET_ID,...args});if(r.status!=='success')throw Error(r.status==='reauthentication_required'?'Google Drive 연결 승인이 필요합니다. 담당자 로그인으로 다시 연결하세요.':r.message||'공유시트 연결을 확인하세요.');const result:any=r.result;if(result.isError)throw Error('공유시트에서 요청을 처리하지 못했습니다.');if(result.structuredContent)return result.structuredContent;for(const c of result.content??[])if(c.type==='text'){try{return JSON.parse(c.text)}catch{}}throw Error('공유시트 응답 형식을 확인하지 못했습니다.');}
export const value=(c:any)=>c?.effectiveValue?Object.values(c.effectiveValue)[0]:null;
export function sheetRows(result:any,sheetId:number){const s=result.sheets?.find((s:any)=>s.properties.sheetId===sheetId);return (s?.data?.[0]?.rowData??[]).map((r:any)=>(r.values??[]).map(value));}
export function entered(v:any){return v===null||v===undefined?{}:{userEnteredValue:typeof v==='boolean'?{boolValue:v}:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}}}
export function writeRow(sheetId:number,row:number,startCol:number,values:any[]){return {updateCells:{range:{sheetId,startRowIndex:row-1,endRowIndex:row,startColumnIndex:startCol,endColumnIndex:startCol+values.length},rows:[{values:values.map(entered)}],fields:'userEnteredValue'}}}
