import {getStore} from '@netlify/blobs';
import {weeklyFx} from '../../src/weekly-fx.mjs';
export default async()=>{await weeklyFx(getStore({name:'autoparts-private',consistency:'strong'}));return new Response(null,{status:204})};
export const config={schedule:'0 1 * * 1'};
