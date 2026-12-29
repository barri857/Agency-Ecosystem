"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"agency-ecosystem-test-")),port=String(18800+Math.floor(Math.random()*6000)),base="http://127.0.0.1:"+port;
let proc=spawn(process.execPath,["server.js"],{cwd:__dirname,env:{...process.env,AGENCY_PORT:port,AGENCY_DATA_DIR:dir},windowsHide:true,stdio:["ignore","pipe","pipe"]});
let errors="";proc.stderr.on("data",d=>errors+=d);
async function req(p,data,expected=200,headers={}){let r=await fetch(base+p,data?{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(data)}:{headers});assert.equal(r.status,expected,p+" "+await r.clone().text());return r.headers.get("content-type")?.includes("json")?r.json():r.text()}
(async()=>{try{
 for(let i=0;i<30;i++){try{await req("/api/state");break}catch(e){if(i===29)throw e;await new Promise(r=>setTimeout(r,150))}}
 const s=await req("/api/state");assert.equal(s.tasks.length,0);assert.equal(s.offices.length,0);assert.equal(s.events.length,0);assert.equal(s.ownerLabel,"Owner / CEO");
 assert.equal(fs.existsSync(path.join(dir,"workspace.json")),false);
 await req("/.workspace/workspace.json",null,404);
 await req("/api/settings",{ownerLabel:"Test Owner",coordinatorLabel:"Test Coordinator"},403,{Origin:"https://unrelated.invalid"});
 const o=(await req("/api/offices",{name:"Example Office",layout:"workplace",roles:["Example role"],buildingId:null})).office;
 let t=(await req("/api/tasks",{title:"First fixture",brief:"Produce a local fixture only",officeId:o.id,assignee:"Example role",dependencies:[],approvalRequired:true})).task;
 let second=(await req("/api/tasks",{title:"Second fixture",brief:"Dependent task",officeId:o.id,assignee:"",dependencies:[t.id]})).task;
 const token=crypto.randomUUID();
 await req("/api/claim",{taskId:t.id,expectedUpdatedAt:t.updatedAt,worker:"Fixture worker",claimToken:token},409);
 t=await req("/api/owner",{taskId:t.id,expectedUpdatedAt:t.updatedAt,action:"approve"});
 t=await req("/api/claim",{taskId:t.id,expectedUpdatedAt:t.updatedAt,worker:"Fixture worker",claimToken:token});
 assert.equal(t.status,"Dispatched");assert(!JSON.stringify(await req("/api/state")).includes(token));
 await req("/api/claim",{taskId:second.id,expectedUpdatedAt:second.updatedAt,worker:"Fixture worker",claimToken:crypto.randomUUID()},409);
 t=await req("/api/progress",{taskId:t.id,expectedUpdatedAt:t.updatedAt,worker:"Fixture worker",claimToken:token,note:"Actual fixture progress"});
 const packet={taskId:t.id,expectedUpdatedAt:t.updatedAt,worker:"Fixture worker",claimToken:token,packetId:crypto.randomUUID(),status:"Review",result:"Fixture result documented"};
 t=await req("/api/result",packet);assert.equal(t.status,"Review");assert.equal((await req("/api/result",packet)).updatedAt,t.updatedAt);
 await req("/api/result",{...packet,result:"Changed content"},409);
 t=await req("/api/owner",{taskId:t.id,expectedUpdatedAt:t.updatedAt,action:"accept"});assert.equal(t.status,"Done");
 const q=await req("/api/queue");assert.equal(q.find(x=>x.id===second.id).blockedReason,null);
 const disk=JSON.parse(fs.readFileSync(path.join(dir,"workspace.json"),"utf8"));assert.equal(disk.tasks.length,2);assert.equal(disk.tasks[0].status,"Done");
 console.log("PASS empty startup, static isolation, origin gate, office config, task dependency/approval, lease, progress, idempotent result, owner acceptance, persistence");
 }finally{proc.kill();await new Promise(r=>proc.once("exit",r));let file=path.join(dir,"workspace.json");if(fs.existsSync(file))fs.unlinkSync(file);fs.rmdirSync(dir)}})().catch(e=>{console.error(e,errors);process.exitCode=1});
