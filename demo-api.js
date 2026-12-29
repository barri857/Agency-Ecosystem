const key="agency-ecosystem-demo-v1", layouts=new Set(["workplace","studio","library","meeting","laboratory","open","training","seminar"]);
const now=()=>new Date().toISOString(), id=()=>crypto.randomUUID();
function initial(){
 const time=now(), office=id(), task=id();
 return {version:1,revision:0,ownerLabel:"Demo owner",coordinatorLabel:"Example only",updatedAt:time,
 offices:[{id:office,name:"Example planning office",layout:"workplace",buildingId:null,roles:["Research lead","Project coordinator"],createdAt:time,updatedAt:time}],
 tasks:[{id:task,officeId:office,title:"Example: compare three project options",brief:"Fictional exercise. Review options for a sample project and return a recommendation.",assignee:"Research lead",priority:"Normal",approvalRequired:true,approved:false,dependencies:[],status:"Queued",result:"",lease:null,createdAt:time,updatedAt:time}],events:[]};
}
let state;
function load(){try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.version===1&&Array.isArray(saved.offices)&&Array.isArray(saved.tasks)&&Array.isArray(saved.events))return saved}catch{}return initial()}
state=load();
function save(){state.revision++;state.updatedAt=now();try{localStorage.setItem(key,JSON.stringify(state))}catch{document.documentElement.dataset.storage="unavailable"}}
function fail(msg){throw Error(msg)}
function exact(v,max){if(typeof v!=="string"||!v.trim()||v.length>max)fail("Invalid or missing text");return v.trim()}
function find(rows,id){const x=rows.find(x=>x.id===id);if(!x)fail("Not found");return x}
function event(t,type,note=""){state.events.unshift({id:id(),taskId:t.id,type,actor:"Demo user",note,time:now()});state.events.length=Math.min(200,state.events.length)}
function depsValid(task,ids){if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.length>50)fail("Invalid dependencies");for(const d of ids){const stack=[d],seen=new Set();while(stack.length){const n=stack.pop();if(n===task)fail("Dependency cycle");if(seen.has(n))continue;seen.add(n);stack.push(...find(state.tasks,n).dependencies)}}}
export async function api(url,b){
 if(url==="/api/state")return structuredClone(state);
 if(url==="/api/reset"){state=initial();save();return structuredClone(state)}
 if(url==="/api/settings"){const owner=exact(b.ownerLabel,80),coordinator=exact(b.coordinatorLabel,80);Object.assign(state,{ownerLabel:owner,coordinatorLabel:coordinator})}
 else if(url==="/api/offices"){
   if(!layouts.has(b.layout))fail("Unknown layout");
   const office=b.id?find(state.offices,b.id):{id:id(),createdAt:now()};
   if(!Array.isArray(b.roles)||b.roles.length>40)fail("Invalid roles");
   Object.assign(office,{name:exact(b.name,80),layout:b.layout,buildingId:b.buildingId||null,roles:[...new Set(b.roles.map(x=>exact(x,80)))],updatedAt:now()});
   if(!b.id)state.offices.push(office);
 }else if(url==="/api/tasks"){
   const t=b.id?find(state.tasks,b.id):{id:id(),status:"Queued",lease:null,result:"",createdAt:now()};
   const o=find(state.offices,b.officeId),brief=exact(b.brief,12000),title=exact(b.title,140),role=b.assignee||"",dep=b.dependencies||[];
   if(role&&!o.roles.includes(role))fail("Assignee must be a configured role");
   depsValid(t.id,dep);
   if(b.id&&b.expectedUpdatedAt!==t.updatedAt)fail("Task changed; reload");
   const approvalRequired=Boolean(b.approvalRequired),approved=b.id&&t.approvalRequired===approvalRequired&&t.brief===brief?Boolean(t.approved):false;
   Object.assign(t,{title,brief,officeId:o.id,assignee:role,priority:["High","Normal","Low"].includes(b.priority)?b.priority:"Normal",dependencies:dep,approvalRequired,approved,updatedAt:now()});
   if(!b.id)state.tasks.push(t);event(t,b.id?"Updated":"Queued");
 }else if(url==="/api/owner"||url==="/api/demo-result"){
   const t=find(state.tasks,b.taskId);
   if(b.expectedUpdatedAt!==t.updatedAt)fail("Task changed; reload");
   if(url==="/api/demo-result"){
     if(t.status!=="Queued")fail("Only queued demo tasks can be submitted");
     if(t.approvalRequired&&!t.approved)fail("Approve scope first");
     if(t.dependencies.some(d=>find(state.tasks,d).status!=="Done"))fail("Accept dependency results first");
     t.result="Demo-only manual result: "+exact(b.result,12000);t.status="Review";event(t,"Manual demo result",t.result);
   }else if(b.action==="approve"&&t.status==="Queued"&&t.approvalRequired){t.approved=true;event(t,"Scope approved")}
   else if(b.action==="accept"&&t.status==="Review"){t.status="Done";event(t,"Result accepted")}
   else if(b.action==="requeue"&&["Review","Blocked"].includes(t.status)){t.status="Queued";t.result="";event(t,"Requeued")}
   else fail("Action unavailable in demo");
   t.updatedAt=now();
 }else fail("This public demo has no remote task API");
 save();return structuredClone(state);
}