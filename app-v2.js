import {Stage} from "./scene.js";
import {PlanStage} from "./plan-stage.js";
const $=s=>document.querySelector(s),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let state,stage,map,selected=null,currentOffice=null,submit=null;
const layouts=[["workplace","Workplace suite"],["studio","Studio suite"],["library","Library suite"],["meeting","Meeting suite"],["laboratory","Laboratory suite"],["open","Radial suite"],["training","Performance suite"],["seminar","Seminar suite"]];
const money=x=>esc(x);
import {api} from "./demo-api.js";
function toast(t){let e=$("#toast");e.textContent=t;e.classList.add("active");clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove("active"),5000)}
function formField(label,name,value="",opts=""){return `<label>${esc(label)}<input name="${esc(name)}" value="${esc(value)}" ${opts}></label>`}
function textArea(label,name,value="",rows=4){return `<label>${esc(label)}<textarea name="${esc(name)}" rows="${rows}">${esc(value)}</textarea></label>`}
function select(label,name,values,value=""){return `<label>${esc(label)}<select name="${esc(name)}">${values.map(([v,l])=>`<option value="${esc(v)}"${v===value?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`}
function modal(title,fields,fn,showSave=true){$("#modalTitle").textContent=title;$("#fields").innerHTML=fields;$("#error").textContent="";$("#save").hidden=!showSave;submit=fn;$("#modal").showModal()}
$("#close").onclick=$("#cancel").onclick=()=>$("#modal").close();
$("#form").onsubmit=async e=>{e.preventDefault();if(!submit)return;try{const f=new FormData(e.target);await submit(f);$("#modal").close();await refresh();toast("Saved in this browser demo")}catch(err){$("#error").textContent=err.message}}
function render(){
 if(!state)return;$("#owner").textContent=state.ownerLabel;$("#coordinator").textContent=state.coordinatorLabel;
 $("#offices").innerHTML=state.offices.map(o=>`<button data-office="${esc(o.id)}" class="${currentOffice===o.id?"active":""}">${esc(o.name)} <small>${o.roles.length} roles</small></button>`).join("")||'<p class="empty">No offices yet</p>';
 const st=state.tasks;$("#stats").innerHTML=[["Open",st.filter(t=>t.status!=="Done").length],["Queued",st.filter(t=>t.status==="Queued").length],["Active",st.filter(t=>["Dispatched","In progress"].includes(t.status)).length],["Review",st.filter(t=>t.status==="Review").length],["Done",st.filter(t=>t.status==="Done").length]].map(([l,n])=>`<div class="stat"><small>${l}</small><b>${n}</b></div>`).join("");
 $("#events").innerHTML=state.events.slice(0,12).map(x=>`<div class="row"><div><strong>${esc(x.type)} · ${esc(x.actor)}</strong><span class="muted">${esc(new Date(x.time).toLocaleString())}</span>${x.note?`<p>${esc(x.note)}</p>`:""}</div></div>`).join("")||'<p class="empty">No recorded activity</p>';
 if(currentOffice)renderOffice();else renderBuilding();
}
async function refresh(){state=await api("/api/state");render()}
function buildingLabel(r){return map?.landmarks.find(x=>x.id===r?.id)?.name||"Mapped building"}
function renderBuilding(){
 let r=selected;if(!r){$("#details").innerHTML='<h2>Choose a building or create an office</h2><p>Office suites begin empty. Add a custom label, layout, roles, and work only when you are ready.</p>';return}
 let offices=state.offices.filter(o=>o.buildingId===r.id);
 $("#details").innerHTML=`<div class="row"><div><h2>${esc(buildingLabel(r))}</h2><p>Map record ${esc(r.id)} · approximately ${esc(r.height.toFixed(1))} m · ${r.estimated?"estimated height":"mapped or modeled height"}</p><p class="muted">Illustrative geography, not a property or tenancy claim.</p></div><button data-action="create-office">+ Assign office</button></div>${offices.map(o=>`<div class="panelActions"><button data-office="${esc(o.id)}">Enter ${esc(o.name)}</button></div>`).join("")}`
}
function renderOffice(){
 const o=state.offices.find(x=>x.id===currentOffice);if(!o){currentOffice=null;stage.showCity();city();return}
 $("#mainTitle").textContent=o.name;$("#mainDesc").textContent=layouts.find(x=>x[0]===o.layout)?.[1]||"Office suite";$("#maplabel").textContent="OFFICE SUITE · CUSTOMIZABLE TEMPLATE";$("#backCity").hidden=false;$("#roomControls").hidden=false;$("#roomControls").innerHTML=(stage.suite?.rooms||[]).map((_,i)=>`<button data-room="${i}">Room ${i+1}</button>`).join("")+`<button data-step="left">←</button><button data-step="up">↑</button><button data-step="down">↓</button><button data-step="right">→</button>`;
 const tasks=state.tasks.filter(t=>t.officeId===o.id);
 $("#details").innerHTML=`<div class="row"><div><h2>Office configuration</h2><p>${o.roles.length?o.roles.map(esc).join(" · "):"No roles assigned. Add only the roles you need."}</p></div><button data-edit-office="${esc(o.id)}">Edit office</button></div><div class="panelActions"><button class="accent" data-new-task="${esc(o.id)}">+ New task</button><button id="openQueueFromOffice">View task queue</button></div><div>${tasks.map(taskCard).join("")||'<p class="empty">No assigned work</p>'}</div>`;
}
function city(){currentOffice=null;$("#mainTitle").textContent="Astana district";$("#mainDesc").textContent="Interactive 3D geography and user-defined workspaces";$("#maplabel").textContent="ASTANA · PUBLIC GEOGRAPHY";$("#backCity").hidden=true;$("#roomControls").hidden=true;stage.showCity();render()}
function enter(id){let o=state.offices.find(x=>x.id===id);if(!o)return;currentOffice=id;stage.showOffice(o.layout);render()}
function editOffice(id=null){
 let o=state.offices.find(x=>x.id===id)||{},buildingId=o.buildingId||selected?.id||null;
 modal(id?"Edit office":"Create office",formField("Office name","name",o.name||"","required maxlength=80")+select("Neutral suite layout","layout",layouts,o.layout||"workplace")+textArea("Role labels (one per line; empty by default)","roles",(o.roles||[]).join("\n"),5)+`<p class="muted">${buildingId?"Assigned to selected mapped building "+esc(buildingId):"No building selected. Create a standalone office."}</p>`,
 async f=>{await api("/api/offices",{id,name:f.get("name"),layout:f.get("layout"),buildingId,roles:f.get("roles").split("\n").map(x=>x.trim()).filter(Boolean)});if(id===currentOffice)stage.showOffice(f.get("layout"))});
}
function editSettings(){modal("Workspace settings",formField("Display owner label","ownerLabel",state.ownerLabel,"required maxlength=80")+formField("Coordinator label","coordinatorLabel",state.coordinatorLabel,"required maxlength=80"),async f=>api("/api/settings",Object.fromEntries(f)))}
function taskCard(t){const o=state.offices.find(x=>x.id===t.officeId);let actions=[];
 if(t.approvalRequired&&!t.approved&&t.status==="Queued")actions.push(["approve","Approve scope"]);
 if(t.status==="Queued"&&(!t.approvalRequired||t.approved))actions.push(["demoResult","Submit example result"]);
 if(t.status==="Review")actions.push(["accept","Accept result"]);
 if(["Blocked","Review"].includes(t.status)&&!t.lease)actions.push(["requeue","Requeue"]);
 if(t.lease)actions.push(["release","Reconcile stopped worker"]);
 return `<div class="row"><div style="flex:1"><strong>${esc(t.title)} <span class="tag">${esc(t.status)}</span></strong><span class="muted">${esc(o?.name||"Office")}${t.assignee?" · "+esc(t.assignee):""} · ${esc(t.priority)}${t.approvalRequired&&!t.approved?" · awaiting approval":""}</span><p>${esc(t.brief)}</p>${t.dependencies.length?"<p class='muted'>Dependencies: "+t.dependencies.map(id=>esc(state.tasks.find(x=>x.id===id)?.title||id)).join(", ")+"</p>":""}${t.lease?`<p class="muted">Lease: ${esc(t.lease.worker)} · ${esc(new Date(t.lease.expiresAt).toLocaleString())}</p>`:""}${t.result?`<p>Result: ${esc(t.result)}</p>`:""}<div class="panelActions">${!t.lease?`<button data-edit-task="${esc(t.id)}">Edit</button>`:""}${actions.map(([a,l])=>`<button data-owner-action="${a}" data-task="${esc(t.id)}">${l}</button>`).join("")}</div></div></div>`
}
function editTask(id,officeId){
 let t=state.tasks.find(x=>x.id===id)||{},o=state.offices.find(x=>x.id===(t.officeId||officeId));if(!o){toast("Create an office first");return}
 if($("#modal").open)$("#modal").close();
 modal(id?"Edit task":"Queue task",formField("Task title","title",t.title||"","required maxlength=140")+textArea("Owner-authorized task brief","brief",t.brief||"")+select("Assignee","assignee",[["","Unassigned"],...o.roles.map(r=>[r,r])],t.assignee||"")+select("Priority","priority",["High","Normal","Low"].map(x=>[x,x]),t.priority||"Normal")+`<label class="check"><input type="checkbox" name="approvalRequired" ${t.approvalRequired?"checked":""}> Require owner approval before claim</label><div><p class="muted">Dependencies (accepted results required):</p>${state.tasks.filter(x=>x.id!==id).map(x=>`<label class="check"><input type="checkbox" name="dep" value="${esc(x.id)}" ${t.dependencies?.includes(x.id)?"checked":""}>${esc(x.title)}</label>`).join("")||"None available"}</div>`,
 async f=>api("/api/tasks",{id:id||null,expectedUpdatedAt:t.updatedAt,officeId:o.id,title:f.get("title"),brief:f.get("brief"),assignee:f.get("assignee"),priority:f.get("priority"),approvalRequired:f.has("approvalRequired"),dependencies:f.getAll("dep")}));
}
function queue(){if($("#modal").open)$("#modal").close();modal("Work queue",'<div class="queueCards">'+state.tasks.map(taskCard).join("")+(!state.tasks.length?'<p class="empty">No queued work. Create an office and add a task.</p>':"")+'</div><p class="muted">This browser demo uses manually submitted fictional results. No AI workers run here. The cloned local edition supports real authorized worker claims.</p>',null,false)}
document.addEventListener("click",async e=>{
 let b=e.target.closest("button");if(!b)return;let d=b.dataset;
 if(d.office){enter(d.office);return}if(d.landmark){if(currentOffice)city();stage.focus(d.landmark);return}
 if(d.editOffice){editOffice(d.editOffice);return}if(d.newTask){editTask(null,d.newTask);return}if(d.editTask){editTask(d.editTask);return}
 if(d.action==="create-office"){editOffice();return}
 if(d.ownerAction==="demoResult"){const t=state.tasks.find(x=>x.id===d.task);if(!t)return;if($("#modal").open)$("#modal").close();modal("Manual demo result",textArea("Enter a fictional result — no AI is running","result","Example: Option B is recommended for the fictional project."),async f=>api("/api/demo-result",{taskId:t.id,expectedUpdatedAt:t.updatedAt,result:f.get("result")}));return}
 if(d.ownerAction){const t=state.tasks.find(x=>x.id===d.task),was=$("#modal").open;if(!t)return;try{if(d.ownerAction==="release"&&!confirm("Have you confirmed that the worker has stopped?"))return;await api("/api/owner",{taskId:t.id,expectedUpdatedAt:t.updatedAt,action:d.ownerAction,confirmWorkerStopped:d.ownerAction==="release"});await refresh();if(was)queue();toast("Updated") }catch(err){toast(err.message)}return}
 if(d.room!==undefined){stage.room(Number(d.room));return}if(d.step){let [x,z]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[d.step];stage.move(x,z);return}
 if(b.id==="openQueueFromOffice")queue();
});
$("#newOffice").onclick=$("#newOfficeSide").onclick=()=>editOffice();
$("#resetDemo").onclick=async()=>{if(confirm("Reset this browser demo to the fictional example?")){await api("/api/reset",{});selected=null;if(stage)city();await refresh();toast("Demo reset")}};$("#queue").onclick=queue;$("#settings").onclick=editSettings;$("#backCity").onclick=city;
$("#home").onclick=()=>stage?.home();$("#zoomIn").onclick=()=>stage?.zoom(.72);$("#zoomOut").onclick=()=>stage?.zoom(1.4);
(async()=>{try{await refresh();const pick=r=>{selected=r;renderBuilding()};const probe=document.createElement("canvas");if(probe.getContext("webgl2")){try{stage=new Stage($("#scene"),pick)}catch{stage=new PlanStage($("#scene"),pick)}}else{stage=new PlanStage($("#scene"),pick)};if(stage.fallback){$(".under").textContent="2D compatibility view · Drag to pan · Wheel or +/− to zoom · Select a building";$(".demo-banner").firstChild.textContent="Interactive sample (2D compatibility view)"}map=await stage.loadMap();$("#landmarks").innerHTML=map.landmarks.map(l=>`<button data-landmark="${esc(l.id)}">${esc(l.name)}</button>`).join("");$("#maplabel").textContent=`ASTANA · ${map.buildings.length.toLocaleString()} MAPPED FOOTPRINTS`;}
catch(e){toast("Map unavailable: "+e.message);$("#maplabel").textContent="3D map unavailable"}})();
