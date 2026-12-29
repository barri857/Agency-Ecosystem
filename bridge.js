"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),url="http://127.0.0.1:"+(process.env.AGENCY_PORT||8847);
(async()=>{const [cmd,arg]=process.argv.slice(2);let p,data;
if(cmd==="token"){console.log(crypto.randomUUID());return}
if(cmd==="ready"||cmd==="queue"){p="/api/queue"}
else if(cmd==="state"){p="/api/state"}
else if(cmd==="task"){p="/api/task?id="+encodeURIComponent(arg||"")}
else if(["claim","progress","result"].includes(cmd)){p="/api/"+cmd;data=JSON.parse(fs.readFileSync(arg,"utf8").replace(/^\uFEFF/,""))}
else throw Error("Usage: node bridge.js ready|queue|state|task ID|token|claim FILE|progress FILE|result FILE");
let r=await fetch(url+p,data?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{}),j=await r.json();if(!r.ok)throw Error(j.error);
if(cmd==="ready")j=j.filter(t=>!t.blockedReason).sort((a,b)=>["High","Normal","Low"].indexOf(a.priority)-["High","Normal","Low"].indexOf(b.priority));console.log(JSON.stringify(j,null,2))})().catch(e=>{console.error(e.message);process.exitCode=1});
