"use strict";
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=__dirname,publicDir=path.join(root,"public"),dataDir=path.resolve(process.env.AGENCY_DATA_DIR||path.join(root,".workspace")),store=path.join(dataDir,"workspace.json");
const host="127.0.0.1",port=Number(process.env.AGENCY_PORT||8847);
const allowed=new Map([["/","index.html"],["/index.html","index.html"],["/style.css","style.css"],["/app.js","app.js"],["/scene.js","scene.js"],["/exact-map.js","exact-map.js"],["/exact-building-renderer.js","exact-building-renderer.js"],["/exact-terrain.js","exact-terrain.js"],["/empty-office-stage.js","empty-office-stage.js"],["/available-offices.json","available-offices.json"],["/shared-office-views.json","shared-office-views.json"],["/tower-floors.json","tower-floors.json"],["/exact-render-list-plus.json","exact-render-list-plus.json"],["/suite-geometry.json","suite-geometry.json"],["/vendor/three/three.module.js","vendor/three/three.module.js"],["/vendor/three/three.core.js","vendor/three/three.core.js"],["/vendor/three/LICENSE","vendor/three/LICENSE"]]);
const mappedIds=new Set(JSON.parse(fs.readFileSync(path.join(publicDir,"exact-render-list-plus.json"),"utf8")).buildings.map(b=>b.id));
const presetOffices=[...JSON.parse(fs.readFileSync(path.join(publicDir,"available-offices.json"),"utf8")),...JSON.parse(fs.readFileSync(path.join(publicDir,"shared-office-views.json"),"utf8"))];for(const p of presetOffices)mappedIds.add(p.buildingId);const presets=new Map(presetOffices.map(p=>[p.id,p]));
const layouts=new Set(["workplace","studio","library","meeting","laboratory","open","training","seminar"]);
const statuses=new Set(["Queued","Dispatched","In progress","Review","Blocked","Done"]);
let state={version:1,revision:0,ownerLabel:"Owner / CEO",coordinatorLabel:"Coordinator",offices:[],tasks:[],events:[],updatedAt:null};
if(fs.existsSync(store)){state=JSON.parse(fs.readFileSync(store,"utf8"));if(state.version!==1)throw Error("Unsupported workspace version");}
function fail(msg,status=400){throw Object.assign(new Error(msg),{status});}
function exact(v,max=200){if(typeof v!=="string"||!v.trim()||v.length>max)fail("Invalid text");return v.trim();}
function text(v,max=10000){return typeof v==="string"?v.slice(0,max):"";}
function now(){return new Date().toISOString()}
function byId(rows,id){let r=rows.find(t=>t.id===id);if(!r)fail("Not found",404);return r;}
function save(){state.revision++;state.updatedAt=now();fs.mkdirSync(dataDir,{recursive:true});let tmp=store+".tmp-"+crypto.randomUUID();fs.writeFileSync(tmp,JSON.stringify(state,null,2),{flag:"wx"});fs.renameSync(tmp,store);}
function event(task,type,actor,note=""){state.events.unshift({id:crypto.randomUUID(),taskId:task.id,type,actor,note,time:now()});if(state.events.length>2000)state.events.length=2000;}
function safeTask(t){let {claim,...rest}=t;return {...rest,lease:claim?{worker:claim.worker,expiresAt:claim.expiresAt}:null}}
function publicState(){return {...state,tasks:state.tasks.map(safeTask)}}
function blocked(t){
 if(t.status!=="Queued")return "status "+t.status;
 if(t.claim)return "already claimed";
 if(t.approvalRequired&&!t.approved)return "approval required";
 const d=t.dependencies.map(id=>state.tasks.find(x=>x.id===id));if(d.some(x=>!x||x.status!=="Done"))return "dependency not accepted";
 return null
}
function validateDependencies(id,deps){if(!Array.isArray(deps)||deps.length>50||new Set(deps).size!==deps.length)fail("Invalid dependency list");for(const d of deps){if(d===id)fail("Cannot depend on itself");byId(state.tasks,d);const seen=new Set(),stack=[d];while(stack.length){let n=stack.pop();if(n===id)fail("Dependency cycle");if(seen.has(n))continue;seen.add(n);stack.push(...(state.tasks.find(x=>x.id===n)?.dependencies||[]));}}}
function expected(t,v){if(v!==t.updatedAt)fail("Task changed; reload and reconcile",409)}
function claimCheck(t,b){expected(t,b.expectedUpdatedAt);let c=t.claim;if(!c||c.token!==b.claimToken||c.worker!==b.worker)fail("Claim does not match",409);if(new Date(c.expiresAt)<=new Date())fail("Lease expired; reconcile through owner UI",409);return c;}
function out(res,code,data){res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(data));}
async function body(req){if(!req.headers["content-type"]?.startsWith("application/json"))fail("JSON required",415);let xs=[],len=0;for await(let c of req){len+=c.length;if(len>1024*1024)fail("Request too large",413);xs.push(c)}try{return JSON.parse(Buffer.concat(xs).toString("utf8"))}catch{fail("Invalid JSON")}}
function sameOrigin(req){if(req.headers.origin&&req.headers.origin!==`http://127.0.0.1:${port}`&&req.headers.origin!==`http://localhost:${port}`)fail("Origin not allowed",403);if(req.headers["sec-fetch-site"]==="cross-site")fail("Cross-site request",403);}
async function api(req,res,u){
 if(req.method==="GET"){
  if(u.pathname==="/api/state")return out(res,200,publicState());
  if(u.pathname==="/api/queue")return out(res,200,state.tasks.map(t=>({...safeTask(t),blockedReason:blocked(t)})));
  if(u.pathname==="/api/task")return out(res,200,safeTask(byId(state.tasks,u.searchParams.get("id"))));
  return out(res,404,{error:"Unknown API"});
 }
 if(req.method!=="POST")fail("Method not allowed",405);
 sameOrigin(req);const b=await body(req);
 if(u.pathname==="/api/settings"){
  state.ownerLabel=exact(b.ownerLabel,80);state.coordinatorLabel=exact(b.coordinatorLabel,80);save();return out(res,200,publicState())
 }
 if(u.pathname==="/api/offices"){
  let o=b.id?byId(state.offices,b.id):{id:crypto.randomUUID(),createdAt:now()};
  const preset=b.presetId?presets.get(b.presetId):null;if(b.presetId&&!preset)fail("Unknown available office");if(preset?(b.layout!==preset.layout||b.buildingId!==preset.buildingId):!layouts.has(b.layout))fail("Unknown layout or building");if(preset&&state.offices.some(x=>x.presetId===preset.id&&x.id!==o.id))fail("This available office is already configured",409);
  if(b.buildingId!==null&&b.buildingId!==undefined&&(typeof b.buildingId!=="string"||!mappedIds.has(b.buildingId)))fail("Unknown geometry key");
  if(b.roles&&(!Array.isArray(b.roles)||b.roles.length>40))fail("Invalid roles");
  Object.assign(o,{name:exact(b.name,80),layout:b.layout,buildingId:b.buildingId||null,presetId:preset?.id||null,roles:[...new Set((b.roles||[]).map(x=>exact(x,80)))],updatedAt:now()});
  if(!b.id)state.offices.push(o);save();return out(res,200,{office:o,state:publicState()})
 }
 if(u.pathname==="/api/tasks"){
  let t=b.id?byId(state.tasks,b.id):{id:crypto.randomUUID(),status:"Queued",createdAt:now(),claim:null,result:"",resultPacket:null};
  if(b.id){expected(t,b.expectedUpdatedAt);if(t.claim)fail("Claimed task cannot be edited; reconcile first",409)}
  let office=byId(state.offices,b.officeId),role=text(b.assignee,80);
  if(role&&!office.roles.includes(role))fail("Assignee must be a configured role");
  let deps=b.dependencies||[];validateDependencies(t.id,deps);
  const status=b.id?t.status:"Queued";
  Object.assign(t,{title:exact(b.title,140),brief:exact(b.brief,12000),officeId:office.id,assignee:role,priority:["High","Normal","Low"].includes(b.priority)?b.priority:"Normal",dependencies:deps,approvalRequired:Boolean(b.approvalRequired),approved:b.id&&t.approvalRequired===Boolean(b.approvalRequired)&&t.brief===b.brief?Boolean(t.approved):false,status,updatedAt:now()});
  if(!b.id)state.tasks.push(t);event(t,b.id?"Updated":"Queued","Owner");save();return out(res,200,{task:safeTask(t),state:publicState()})
 }
 if(u.pathname==="/api/owner"){
  const t=byId(state.tasks,b.taskId);expected(t,b.expectedUpdatedAt);
  const action=b.action;
  if(action==="approve"){if(!t.approvalRequired||t.claim||t.status!=="Queued")fail("Approval unavailable",409);t.approved=true}
  else if(action==="accept"){if(t.status!=="Review"||t.claim)fail("Review required",409);t.status="Done"}
  else if(action==="requeue"){if(t.claim||!["Blocked","Review"].includes(t.status))fail("Requeue unavailable",409);t.status="Queued";t.resultPacket=null}
  else if(action==="release"){if(!t.claim)fail("No active claim",409);if(b.confirmWorkerStopped!==true)fail("Confirm worker stopped");t.claim=null;t.status="Blocked"}
  else fail("Unknown owner action");
  t.updatedAt=now();event(t,action,"Owner");save();return out(res,200,safeTask(t))
 }
 if(u.pathname==="/api/claim"){
  const t=byId(state.tasks,b.taskId);const worker=exact(b.worker,80),token=exact(b.claimToken,120);
  if(t.claim?.worker===worker&&t.claim?.token===token&&new Date(t.claim.expiresAt)>new Date())return out(res,200,safeTask(t));
  expected(t,b.expectedUpdatedAt);let why=blocked(t);if(why)fail(why,409);
  let lease=Number(b.leaseMinutes||60);if(!Number.isFinite(lease)||lease<5||lease>240)fail("Lease must be 5–240 minutes");
  t.claim={worker,token,expiresAt:new Date(Date.now()+lease*60000).toISOString()};t.status="Dispatched";t.updatedAt=now();event(t,"Claimed",worker);save();return out(res,200,safeTask(t))
 }
 if(u.pathname==="/api/progress"){
  const t=byId(state.tasks,b.taskId);claimCheck(t,b);t.status="In progress";t.updatedAt=now();event(t,"Progress",b.worker,exact(b.note,4000));save();return out(res,200,safeTask(t))
 }
 if(u.pathname==="/api/result"){
  const t=byId(state.tasks,b.taskId);const packetId=exact(b.packetId,120);const result=exact(b.result,12000);
  if(t.resultPacket?.id===packetId){if(t.resultPacket.status===b.status&&t.result===result)return out(res,200,safeTask(t));fail("Packet reused with different content",409)}
  claimCheck(t,b);if(!["Review","Blocked"].includes(b.status))fail("Worker result must be Review or Blocked");
  t.status=b.status;t.result=result;t.resultPacket={id:packetId,status:b.status};t.claim=null;t.updatedAt=now();event(t,t.status,b.worker,result);save();return out(res,200,safeTask(t))
 }
 return out(res,404,{error:"Unknown API"});
}
http.createServer(async(req,res)=>{
 try{
  if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host))fail("Local host only",403);
  const u=new URL(req.url,`http://127.0.0.1:${port}`);
  if(u.pathname.startsWith("/api/"))return await api(req,res,u);
  if(req.method!=="GET"&&req.method!=="HEAD")fail("Method not allowed",405);
  const file=allowed.get(u.pathname);if(!file)fail("Not found",404);
  const target=path.join(publicDir,file),ext=path.extname(target),mime=({".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8"})[ext]||"text/plain; charset=utf-8";
  res.writeHead(200,{"Content-Type":mime,"Cache-Control":"no-store","Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'","X-Content-Type-Options":"nosniff"});
  if(req.method==="HEAD")return res.end();fs.createReadStream(target).pipe(res)
 }catch(e){if(!res.headersSent)out(res,e.status||500,{error:e.status?e.message:"Local server error"});else res.end()}
}).listen(port,host,()=>console.log(`Agency Ecosystem listening at http://${host}:${port}/`));
