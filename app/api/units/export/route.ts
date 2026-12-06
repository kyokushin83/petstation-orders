import {readDoc} from '../../../../lib/store';
import {unitState} from '../../../../lib/unit-store';
export async function GET(){return Response.json({state:await unitState(),sync:await readDoc('unit_sync'),request:await readDoc('unit_sync_request')},{headers:{'Cache-Control':'no-store'}})}
