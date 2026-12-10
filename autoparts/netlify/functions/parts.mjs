import {getStore} from '@netlify/blobs';
import {makeHandler} from '../../src/handler.mjs';
export default makeHandler({getStore:name=>getStore({name,consistency:'strong'})});
export const config={path:'/api/parts/*'};
