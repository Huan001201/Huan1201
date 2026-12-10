import {mutate,fail} from './business.mjs';
import {configuration,verifyPassword,issueSession,authenticate,sessionCookie,clearCookie,limitLogin} from './auth.mjs';
import {getFx} from './fx.mjs';
import {weeklyFx} from './weekly-fx.mjs';
const empty=()=>({clients:[],orders:[],gifts:[],events:[],version:0});
const json=(d,status=200,extra={})=>new Response(JSON.stringify(d),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
async function body(req,max){if(Number(req.headers.get('content-length'))>max)fail('提交内容过大',413);const text=await req.text();if(Buffer.byteLength(text)>max)fail('提交内容过大',413);try{return JSON.parse(text)}catch{fail('提交格式错误')}}
export function makeHandler({getStore,env=process.env,clock=()=>Date.now(),fetchFx=getFx}){return async function handler(req,context={}){try{const path=new URL(req.url).pathname,route=path.startsWith('/api/parts/')?path.slice('/api/parts/'.length):'';if(!['GET','POST'].includes(req.method))return json({error:'不支持的请求方法'},405);if(req.method!=='GET'&&(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json')))return json({error:'请求来源无效'},403);if(route==='logout'&&req.method==='POST')return json({ok:true},200,{'set-cookie':clearCookie()});const config=configuration(env);
if(route==='login'&&req.method==='POST'){const b=await body(req,4096);if(typeof b.email!=='string'||b.email.length>254||typeof b.password!=='string'||b.password.length>256)fail('邮箱或密码错误',401);const rates=getStore('autoparts-login-limits');await limitLogin(rates,'ip:'+(context.ip||'unknown'),config.secret,clock());await limitLogin(rates,'email:'+b.email.trim().toLowerCase(),config.secret,clock());const member=await verifyPassword(b.email,b.password,config.members);if(!member)fail('邮箱或密码错误',401);return json({ok:true},200,{'set-cookie':sessionCookie(issueSession(member,config.secret,clock()))})}
const member=authenticate(req,config,clock());if(!member)return json({error:'请先登录'},401);
if(route==='me'&&req.method==='GET')return json({email:member.email});
const store=getStore('autoparts-private');
if(route==='state'&&req.method==='GET')return json((await store.get('workspace',{type:'json'}))||empty());
if(route==='save'&&req.method==='POST'){const b=await body(req,1100000);const current=await store.getWithMetadata('workspace',{type:'json'});if(current&&!current.etag)fail('数据库版本不可用，请稍后重试',503);const {document,message}=mutate(current?.data||empty(),b);document.events=[{id:crypto.randomUUID(),actor:member.email,message,created_at:new Date(clock()).toISOString()},...(document.events||[])].slice(0,100);if(Buffer.byteLength(JSON.stringify(document))>1100000)fail('数据接近容量，请先导出归档');const result=await store.setJSON('workspace',document,current?{onlyIfMatch:current.etag}:{onlyIfNew:true});if(!result.modified)fail('数据已被同事更新，请刷新后重新编辑',409);return json({ok:true,version:document.version})}
if(route==='fx'&&req.method==='GET')return json(await weeklyFx(store,{clock,fetchFx}));
return json({error:'接口不存在'},404)
}catch(e){if(!e.status)console.error('Parts service error:',e.name);return json({error:e.status?e.message:'服务暂不可用，请稍后重试'},e.status||503)}}}
