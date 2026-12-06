import {assert} from '../../../../lib/domain';
import {checkOrigin,db,docStmt} from '../../../../lib/store';
import {unitState} from '../../../../lib/unit-store';
export async function POST(req:Request){try{checkOrigin(req);const b=await req.json()as any;const state=await unitState();assert(Number.isInteger(b.revision)&&b.revision===state.revision,'현재 개봉 기록과 시트 확인 버전이 다릅니다.');await db().batch([docStmt('unit_sync','sync',{revision:b.revision,verifiedAt:new Date().toISOString()})]);return Response.json({ok:true})}catch(e){return Response.json({error:(e as Error).message},{status:409})}}
