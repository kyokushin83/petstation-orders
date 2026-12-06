import {db,readDoc,docStmt,eventStmt} from './store';
import {assert} from './domain';
import {emptyUnits,type UnitState} from './units';
export async function unitState(){return await readDoc<UnitState>('unit_state')??emptyUnits()}
export async function saveUnits(before:UnitState,after:UnitState,actor:string,action:string){assert(after.revision===before.revision+1,'버전을 확인하세요.');const guard=db().prepare('INSERT INTO events (id,order_id,action,actor,detail,created_at) VALUES (?,?,?,?,?,?)').bind('unit-revision:'+after.revision,'unit_state',action,actor,JSON.stringify({revision:after.revision}),new Date().toISOString());await db().batch([guard,docStmt('unit_state','unit_state',after)]);}
