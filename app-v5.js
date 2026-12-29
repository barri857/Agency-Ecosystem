import {ExactMap} from "./exact-map.js?v=abu-click-2";
import {EmptyOfficeStage} from "./empty-office-stage.js?v=4cd0110";
const $=s=>document.querySelector(s),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let state,stage,map,officeStage,suites,towerFloors=[],activeFloor=1,physicalAvailable=[],sharedViews=[],available=[],selected=null,currentOffice=null,currentPreset=null,submit=null;
const layouts=[["workplace","Workplace suite"],["studio","Studio suite"],["library","Library suite"],["meeting","Meeting suite"],["laboratory","Laboratory suite"],["open","Radial suite"],["training","Performance suite"],["seminar","Seminar suite"]];

import {api} from "./demo-api.js?v=4cd0110";
function toast(t){let e=$("#toast");e.textContent=t;e.classList.add("active");clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove("active"),5000)}
function formField(label,name,value="",opts=""){return `<label>${esc(label)}<input name="${esc(name)}" value="${esc(value)}" ${opts}></label>`}
function textArea(label,name,value="",rows=4){return `<label>${esc(label)}<textarea name="${esc(name)}" rows="${rows}">${esc(value)}</textarea></label>`}
function select(label,name,values,value=""){return `<label>${esc(label)}<select name="${esc(name)}">${values.map(([v,l])=>`<option value="${esc(v)}"${v===value?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`}
function modal(title,fields,fn,showSave=true){$("#modalTitle").textContent=title;$("#fields").innerHTML=fields;$("#error").textContent="";$("#save").hidden=!showSave;submit=fn;$("#modal").showModal()}
$("#close").onclick=$("#cancel").onclick=()=>$("#modal").close();
$("#form").onsubmit=async e=>{e.preventDefault();if(!submit)return;try{const f=new FormData(e.target);await submit(f);$("#modal").close();await refresh();toast("Saved in this browser demo")}catch(err){$("#error").textContent=err.message}}
function render(){
 if(!state)return;$("#availableCount").textContent=physicalAvailable.filter(o=>!state.offices.some(a=>a.presetId===o.id)).length;$("#availableOffices").innerHTML=physicalAvailable.map(o=>{const assigned=state.offices.find(a=>a.presetId===o.id);return "<button data-preset=\""+esc(o.id)+"\">"+esc(assigned?.name||o.label||("Office "+o.number))+"<small>"+(assigned?"Configured":"Available · empty")+"</small></button>"}).join("")||"<p class=\"empty\">No available suites</p>";$("#owner").textContent=state.ownerLabel;$("#coordinator").textContent=state.coordinatorLabel;
 $("#offices").innerHTML=state.offices.map(o=>`<button data-office="${esc(o.id)}" class="${currentOffice===o.id?"active":""}">${esc(o.name)} <small>${o.roles.length} roles</small></button>`).join("")||'<p class="empty">No offices yet</p>';
 const st=state.tasks;$("#stats").innerHTML=[["Open",st.filter(t=>t.status!=="Done").length],["Queued",st.filter(t=>t.status==="Queued").length],["Active",st.filter(t=>["Dispatched","In progress"].includes(t.status)).length],["Review",st.filter(t=>t.status==="Review").length],["Done",st.filter(t=>t.status==="Done").length]].map(([l,n])=>`<div class="stat"><small>${l}</small><b>${n}</b></div>`).join("");
 $("#events").innerHTML=state.events.slice(0,12).map(x=>`<div class="row"><div><strong>${esc(x.type)} · ${esc(x.actor)}</strong><span class="muted">${esc(new Date(x.time).toLocaleString())}</span>${x.note?`<p>${esc(x.note)}</p>`:""}</div></div>`).join("")||'<p class="empty">No recorded activity</p>';
 if(currentOffice||currentPreset)renderOffice();else renderBuilding();
}
async function refresh(){state=await api("/api/state");render()}
function buildingLabel(r){return map?.landmarks?.find(x=>x.id===r?.id)?.name||"Mapped building"}
function showInspector(){document.querySelector("#inspector").classList.add("open")}
function renderBuilding(){
 const r=selected;if(!r){$("#details").innerHTML='<h2>Select a building</h2><p class="description">Explore public geography. Numbered office markers open empty, illustrative suite interiors directly.</p>';return}
 const offices=state.offices.filter(o=>o.buildingId===r.id),presets=available.filter(o=>o.buildingId===r.id);
 $("#details").innerHTML='<div class="row"><h2>'+esc(buildingLabel(r))+'</h2><p class="description">'+esc(Number(r.height).toFixed(1))+' m · approximate modeled architecture</p><p class="muted">Illustrative workplace locations, not actual tenancy or availability.</p></div><div class="panelActions"><button data-action="create-office">Create custom office</button></div>'+presets.map(p=>'<div class="panelActions"><button data-preset="'+esc(p.id)+'">Enter '+esc(p.label||("Office "+p.number))+'</button></div>').join("")+offices.filter(o=>!o.presetId).map(o=>'<div class="panelActions"><button data-office="'+esc(o.id)+'">Enter '+esc(o.name)+'</button></div>').join("");
}
function activeOffice(){return state.offices.find(o=>o.id===currentOffice)||state.offices.find(o=>o.presetId===currentPreset?.id)}
function renderOffice(){
 const p=currentPreset,o=activeOffice();if(!p&&!o){city();return}
 $("#officeTitle").textContent=p?.buildingId==="actual-abu-main"?"Abu Dhabi Plaza / Floor "+activeFloor:o?.name||p?.label||"Available office";$("#officeDesc").textContent=o?"Configure your roles and work queue here.":"Available, empty interior. No assigned agents or work.";
 $("#roomControls").innerHTML=(officeStage?.suite?.rooms||[]).map((_,i)=>'<button data-room="'+i+'">Room '+(i+1)+'</button>').join("")+'<button data-step="left">←</button><button data-step="up">↑</button><button data-step="down">↓</button><button data-step="right">→</button><button data-office-zoom="in">+</button><button data-office-zoom="out">−</button><button data-office-home>Home</button>';
 const tasks=o?state.tasks.filter(t=>t.officeId===o.id):[];
 const related=p?sharedViews.filter(x=>x.parentOfficeId===p.id):[];const tower=p?.buildingId==="actual-abu-main"?select("Tower floor","towerFloor",towerFloors.map(f=>[String(f.floor),"Floor "+f.floor]),String(activeFloor)):"";$("#officeDetails").innerHTML=o?'<div class="row"><h2>Configured workspace</h2><p>'+(o.roles.length?o.roles.map(esc).join(" · "):"No roles assigned. Add only the roles you need.")+'</p><button data-edit-office="'+esc(o.id)+'">Edit office</button></div><div class="panelActions"><button class="accent" data-new-task="'+esc(o.id)+'">+ New task</button><button id="openQueueFromOffice">Work queue</button></div>'+ (tasks.map(taskCard).join("")||'<p class="empty">No assigned work</p>'):'<h2>Available suite</h2><p class="description">This original-style interior is intentionally empty. You may give it a name, add your own roles and create tasks.</p><div class="panelActions"><button class="accent" data-configure-preset="'+esc(p.id)+'">Configure this office</button></div><p class="empty">0 assigned roles · 0 tasks</p>';
 if(tower)$("#officeDetails").insertAdjacentHTML("afterbegin",tower);if(related.length)$("#officeDetails").insertAdjacentHTML("beforeend","<h3>Additional shared-location suites</h3>"+related.map(x=>"<div class=\"panelActions\"><button data-preset=\""+esc(x.id)+"\">Enter "+esc(x.label)+"</button></div>").join(""));
}
function city(){if(towerActive){return openTower(true)}currentOffice=null;currentPreset=null;$("#publicOfficeView").hidden=true;document.body.classList.remove("office-open");render()}
function openInterior(key){$("#backCity").textContent="Back to district";$("#publicOfficeView").hidden=false;document.body.classList.add("office-open");$("#inspector").classList.remove("open");if(!officeStage)officeStage=new EmptyOfficeStage($("#scene"),suites);officeStage.showOffice(suites[key]?key:"workplace")}
function enterAvailable(id){if(id&&typeof id==="object"){const choice=available.find(a=>a.buildingId===id.id);id=choice?.id}const p=available.find(a=>a.id===id);if(!p)return;if(p.buildingId==="actual-abu-main"){openTower();return}currentPreset=p;activeFloor=1;const o=state.offices.find(a=>a.presetId===p.id);currentOffice=o?.id||null;openInterior(p.buildingId==="actual-abu-main"?(towerFloors[0]?.layout||p.layout):(p.suiteKey||p.layout));renderOffice()}
function enter(id){const o=state.offices.find(a=>a.id===id);if(!o)return;if(o.presetId&&available.some(p=>p.id===o.presetId)){enterAvailable(o.presetId);return}currentPreset=null;currentOffice=o.id;openInterior(o.layout);renderOffice()}
function editOffice(id=null,preset=null){
 const o=state.offices.find(x=>x.id===id)||{},p=preset||available.find(x=>x.id===o.presetId)||null,buildingId=p?.buildingId||o.buildingId||selected?.id||null;
 const fields=formField("Office name","name",o.name||p?.label||"","required maxlength=80")+(p?'<p class="muted">Original empty suite layout is preserved for this preset.</p>':select("Neutral suite layout","layout",layouts,o.layout||"workplace"))+textArea("Role labels (one per line; empty by default)","roles",(o.roles||[]).join("\n"),5)+'<p class="muted">'+(buildingId?"Assigned to a mapped location.":"No building selected. Create a standalone office.")+'</p>';
 modal(id?"Edit office":"Configure office",fields,async f=>{const before=new Set(state.offices.map(x=>x.id));const result=await api("/api/offices",{id,name:f.get("name"),layout:p?.layout||f.get("layout")||"workplace",buildingId,presetId:p?.id||null,roles:f.get("roles").split("\n").map(x=>x.trim()).filter(Boolean)});await refresh();const assigned=state.offices.find(a=>a.presetId===p?.id)||state.offices.find(a=>a.id===id)||result.office||state.offices.find(x=>!before.has(x.id));if(assigned?.id){currentOffice=assigned.id;if(p)currentPreset=p;else {currentPreset=null;openInterior(assigned.layout)}renderOffice()}});
}function editSettings(){modal("Workspace settings",formField("Display owner label","ownerLabel",state.ownerLabel,"required maxlength=80")+formField("Coordinator label","coordinatorLabel",state.coordinatorLabel,"required maxlength=80"),async f=>api("/api/settings",Object.fromEntries(f)))}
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
 if(d.preset){enterAvailable(d.preset);return}if(d.configurePreset){editOffice(null,available.find(x=>x.id===d.configurePreset));return}if(d.office){enter(d.office);return}if(d.landmark){if(currentOffice||currentPreset)city();stage.focus(d.landmark);return}
 if(d.editOffice){editOffice(d.editOffice,currentPreset);return}if(d.newTask){editTask(null,d.newTask);return}if(d.editTask){editTask(d.editTask);return}
 if(d.action==="create-office"){editOffice();return}
 if(d.ownerAction==="demoResult"){const t=state.tasks.find(x=>x.id===d.task);if(!t)return;if($("#modal").open)$("#modal").close();modal("Manual demo result",textArea("Enter a fictional result — no AI is running","result","Example: Option B is recommended for the fictional project."),async f=>api("/api/demo-result",{taskId:t.id,expectedUpdatedAt:t.updatedAt,result:f.get("result")}));return}
 if(d.ownerAction){const t=state.tasks.find(x=>x.id===d.task),was=$("#modal").open;if(!t)return;try{if(d.ownerAction==="release"&&!confirm("Have you confirmed that the worker has stopped?"))return;await api("/api/owner",{taskId:t.id,expectedUpdatedAt:t.updatedAt,action:d.ownerAction,confirmWorkerStopped:d.ownerAction==="release"});await refresh();if(was)queue();toast("Updated") }catch(err){toast(err.message)}return}
 if(d.room!==undefined){officeStage?.room(Number(d.room));return}if(d.step){let [x,z]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[d.step];officeStage?.move(x,z);return}if(d.officeZoom){officeStage?.zoom(d.officeZoom==="in"?.72:1.4);return}if(d.officeHome!==undefined){officeStage?.home();return}
 if(b.id==="openQueueFromOffice")queue();
});
$("#newOffice").onclick=$("#newOfficeSide").onclick=()=>editOffice();
$("#resetDemo").onclick=async()=>{if(confirm("Reset the browser workspace and restore every suite to empty?")){await api("/api/reset",{});selected=null;city();await refresh();toast("Demo reset")}};
document.addEventListener("change",e=>{if(e.target.name==="towerFloor"){const f=towerFloors.find(x=>x.floor===Number(e.target.value));if(f){activeFloor=f.floor;officeStage.showOffice(f.layout);renderOffice()}}});$("#queue").onclick=queue;$("#settings").onclick=editSettings;$("#backCity").onclick=city;$("#closeInspector").onclick=()=>$("#inspector").classList.remove("open");
function clock(){const e=$("#clock");if(e)e.textContent=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Almaty",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date())}clock();setInterval(clock,1000);

let towerActive=false,towerBusy=false,towerYaw=-.53,towerSaved=null,tower3d=null,towerContext=null;
async function openTower(returning=false){
 if(towerBusy)return;towerBusy=true;
 if(!returning){activeFloor=1;towerYaw=-.53;towerSaved={...stage.camera};}
 towerActive=true;
 $("#publicOfficeView").hidden=true;$("#inspector").classList.remove("open");
 if(!returning&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const b=map.buildings.find(x=>x.id==="actual-abu-main"),c=stage.camera,a=c.yaw*Math.PI/180,e=c.elev*Math.PI/180,dx=b.center[0]-c.cx,dy=b.center[1]-c.cy,p=[600+c.scale*(Math.cos(a)*dx-Math.sin(a)*dy),389-c.scale*(Math.sin(a)*dx+Math.cos(a)*dy)*Math.sin(e)-150*c.scale*Math.cos(e)];
  const motion=stage.world.animate([{transform:"translate(0px,0px) scale(1)"},{transform:"translate("+(-(p[0]-600)*3)+"px,"+(-(p[1]-380)*3)+"px) scale(3)"}],{duration:550,easing:"cubic-bezier(.55,.05,.22,1)",transformOrigin:"600px 380px"});
  await motion.finished.catch(()=>{});motion.cancel();
 }
 document.body.classList.add("office-open");$("#publicTowerView").hidden=false;renderTower();
 try {
  const probe=document.createElement("canvas"),gl=probe.getContext("webgl2");if(gl){gl.getExtension("WEBGL_lose_context")?.loseContext();const mod=await import("./neutral-tower-inspection.js?v=abu-click-2");towerContext=towerContext||await fetch("./neutral-tower-context.json?v=abu-click-2").then(r=>r.json());mod.mountDiamond($("#towerModel"),{...towerContext,selected:activeFloor-1,onFloor:n=>selectTower(n+1),onEnter:()=>enterTowerFloor(),floorLayouts:towerFloors,suites});tower3d=mod;$("#towerFallbackControls").hidden=true;$("#towerModel").dataset.renderer="webgl"; }
 }catch(e){tower3d?.disposeDiamond();tower3d=null;$("#towerModel").dataset.renderer="svg";renderTower();}
 towerBusy=false;
}
function renderTower(){
 const b=map.buildings.find(x=>x.id==="actual-abu-main"),base=map.buildings.find(x=>x.id==="actual-abu-podium"),cx=b.center[0],cy=b.center[1],a=towerYaw,e=.27,scale=1.45,proj=(p,z)=>{let x=p[0]-cx,y=p[1]-cy;return [330+scale*(x*Math.cos(a)-y*Math.sin(a)),520-scale*((x*Math.sin(a)+y*Math.cos(a))*Math.sin(e)+z*Math.cos(e))]},poly=pts=>pts.map(q=>q.map(x=>x.toFixed(2)).join(",")).join(" "),ring=b.outer.slice(0,-1),floorH=(310.8-base.height-7.2)/75;
 let svg='<svg viewBox="0 0 660 600" role="group" aria-label="Interactive 75-floor tower model"><defs><linearGradient id="towerGlass"><stop stop-color="#18384f"/><stop offset="1" stop-color="#7399b5"/></linearGradient></defs>';
 const comps=map.buildings.filter(x=>x.planKind?.startsWith("abu")&&x.id!==b.id);
 for(const q of comps){let r=q.outer.slice(0,-1);for(let i=0;i<r.length;i++){let u=r[i],v=r[(i+1)%r.length];svg+='<polygon points="'+poly([proj(u,0),proj(v,0),proj(v,q.height),proj(u,q.height)])+'" fill="#304955" stroke="#58717b" stroke-width=".3"/>'}svg+='<polygon points="'+poly(r.map(p=>proj(p,q.height)))+'" fill="#526777"/>';}
 for(let i=0;i<75;i++){let z=base.height+i*floorH,selected=i+1===activeFloor;let edges=ring.map((u,j)=>{let v=ring[(j+1)%ring.length];return {u,v,d:(proj(u,z)[1]+proj(v,z)[1])/2}}).sort((x,y)=>x.d-y.d);svg+='<g data-tower-floor="'+(i+1)+'" role="button" tabindex="0" aria-label="Select floor '+(i+1)+'" class="'+(selected?'selected':'')+'">';for(const {u,v} of edges){svg+='<polygon points="'+poly([proj(u,z),proj(v,z),proj(v,z+floorH),proj(u,z+floorH)])+'" fill="'+(selected?'#d7b877':'url(#towerGlass)')+'" stroke="'+(selected?'#fff0b0':'#7894a5')+'" stroke-width=".35"/>'}svg+='</g>'}
 svg+='<polygon points="'+poly(ring.map(p=>proj(p,310.8)))+'" fill="#9bafb9"/><text x="330" y="584" text-anchor="middle" fill="#b2c5cc" font-size="12">Abu Dhabi Plaza · 310.8 m / 75 floors</text></svg>';
 if(!tower3d){$("#towerModel").innerHTML=svg;$("#towerModel").dataset.renderer="svg";$("#towerFallbackControls").hidden=false;}
 $("#towerFloorPick").value=String(activeFloor);$("#towerFloorGrid").innerHTML=Array.from({length:75},(_,i)=>75-i).map(n=>'<button data-floor-button="'+n+'" aria-pressed="'+(n===activeFloor)+'">'+n+'</button>').join("");$("#towerFloorInfo").textContent="Floor "+activeFloor+" / 75 · Empty illustrative workspace";$("#towerEnter").textContent="Enter floor "+activeFloor;
}
function selectTower(n){activeFloor=Math.max(1,Math.min(75,Number(n)||1));tower3d?.selectDiamondFloor(activeFloor-1);renderTower()}
function closeTower(){tower3d?.disposeDiamond();tower3d=null;towerActive=false;$("#publicTowerView").hidden=true;$("#publicOfficeView").hidden=true;document.body.classList.remove("office-open");currentPreset=null;currentOffice=null;if(towerSaved){stage.camera={...towerSaved};stage.render();towerSaved=null;}render()}
async function enterTowerFloor(){if(towerBusy)return;towerBusy=true;const f=towerFloors.find(x=>x.floor===activeFloor),p=available.find(x=>x.buildingId==="actual-abu-main");if(!p||!f){towerBusy=false;return}if(tower3d){await tower3d.flyDiamondFloor();tower3d.disposeDiamond();tower3d=null;}else if(!matchMedia("(prefers-reduced-motion: reduce)").matches){const g=$("#towerModel svg");const motion=g.animate([{transform:"scale(1)"},{transform:"scale(3)",opacity:.1}],{duration:450,easing:"ease-in",transformOrigin:"50% "+(100-(activeFloor/75)*78)+"%"});await motion.finished.catch(()=>{});motion.cancel()}
 currentPreset=p;currentOffice=state.offices.find(a=>a.presetId===p.id)?.id||null;$("#publicTowerView").hidden=true;openInterior(f.layout);renderOffice();$("#backCity").textContent="Back to Abu Dhabi Plaza";towerBusy=false;
}
$("#towerFloorPick").innerHTML=Array.from({length:75},(_,i)=>'<option value="'+(i+1)+'">Floor '+(i+1)+'</option>').join("");
$("#towerFloorPick").onchange=e=>selectTower(e.target.value);$("#towerFloorGrid").onclick=e=>{const f=e.target.closest("[data-floor-button]");if(f)selectTower(f.dataset.floorButton)};$("#towerModel").onclick=e=>{const g=e.target.closest("[data-tower-floor]");if(g)selectTower(g.dataset.towerFloor)};$("#towerModel").onkeydown=e=>{const g=e.target.closest("[data-tower-floor]");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();selectTower(g.dataset.towerFloor)}};$("#towerRotateLeft").onclick=()=>{towerYaw-=.25;renderTower()};$("#towerRotateRight").onclick=()=>{towerYaw+=.25;renderTower()};$("#towerEnter").onclick=enterTowerFloor;$("#towerBack").onclick=closeTower;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&towerActive&&!towerBusy){if($("#publicTowerView").hidden)openTower(true);else closeTower()}});

(async()=>{try{
 [physicalAvailable,suites,towerFloors,sharedViews]=await Promise.all(["./available-offices.json?v=4cd0110","./suite-geometry.json?v=4cd0110","./tower-floors.json?v=4cd0110","./shared-office-views.json?v=4cd0110"].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error("Office template unavailable");return r.json()})));
 available=[...physicalAvailable,...sharedViews];
 await refresh();stage=new ExactMap({onSelect:r=>{selected=r;renderBuilding();showInspector()},onOffice:enterAvailable,onTower:()=>openTower(),offices:physicalAvailable});map=await stage.loadMap();
 const links=map.landmarks||[{id:"w454857501",name:"Nur Alem - EXPO"},...map.buildings.filter(b=>b.name).map(b=>({id:b.id,name:b.name}))];map.landmarks=links;$("#landmarks").innerHTML=[...new Map(links.map(l=>[l.name,l])).values()].map(l=>'<button data-landmark="'+esc(l.id)+'">'+esc(l.name)+'</button>').join("");
 $("#maplabel").textContent="ASTANA / "+map.buildings.length.toLocaleString()+" RECORDS";
 $("#brandHome").onclick=()=>stage.home?.();
 $("#resetMap").onclick=()=>stage.home?.();
 $("#zoomIn").onclick=()=>stage.zoom?.(1.18);$("#zoomOut").onclick=()=>stage.zoom?.(1/1.18);
 $("#rotateLeft").onclick=()=>stage.rotate?.(-1);$("#rotateRight").onclick=()=>stage.rotate?.(1);
 $("#tiltUp").onclick=()=>stage.tilt?.(1);$("#tiltDown").onclick=()=>stage.tilt?.(-1);
 $("#focusExpo").onclick=()=>stage.focus?.("w454857501");$("#phase3Focus").onclick=()=>stage.focus?.("actual-abu-main");$("#focusMosque").onclick=()=>stage.focus?.("landmark-grand-mosque");
 $("#westFocusSelect").onchange=e=>stage.focusDistrict?.(e.target.value);
 $("#fullMap").onclick=()=>{const x=document.body.classList.toggle("map-view-full");$("#fullMap").setAttribute("aria-pressed",String(x))};
 document.addEventListener("keydown",e=>{if($("#publicOfficeView").hidden||["INPUT","SELECT","TEXTAREA"].includes(e.target.tagName)||$("#modal").open)return;const steps={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(steps[e.key]){e.preventDefault();officeStage?.move(...steps[e.key])}});$("#dragMode").onclick=()=>{const v=stage.toggleDrag?.();if(v)$("#dragMode").textContent="Drag: "+v};$("#wheelMode").onclick=()=>{const v=stage.toggleWheel?.();if(v)$("#wheelMode").textContent="Wheel: "+v};
 }catch(e){toast("Map unavailable: "+e.message);$("#maplabel").textContent="MAP UNAVAILABLE"}})();