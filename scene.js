import * as T from "./vendor/three/three.module.js";
const v=(x,y,z)=>new T.Vector3(x,y,z),color=x=>new T.Color(x),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mat=(c,other={})=>new T.MeshStandardMaterial({color:c,roughness:.76,...other});
function box(g,x,y,z,w,h,d,c,rotation=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==="object"?c:mat(c));m.position.set(x,y,z);m.rotation.y=rotation;g.add(m);return m}
function mesh(g,geo,c,x,y,z){const m=new T.Mesh(geo,typeof c==="object"?c:mat(c));m.position.set(x,y,z);g.add(m);return m}
function cleanup(obj){obj.traverse?.(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})}
function batch(){return {p:[],c:[],ids:[]}}
function tri(b,a,d,e,c,id=null){b.p.push(...a,...d,...e);for(let i=0;i<3;i++)b.c.push(c.r,c.g,c.b);b.ids.push(id)}
function quad(b,a,d,e,f,c,id=null){tri(b,a,d,e,c,id);tri(b,a,e,f,c,id)}
function points(arr){let x=arr.map(p=>new T.Vector2(p[0],-p[1]));if(x.length>2&&x[0].distanceToSquared(x.at(-1))<1e-8)x.pop();return x}
function drawTop(b,outer,holes,h,c,id){const out=points(outer),hs=(holes||[]).map(points).filter(a=>a.length>=3);if(out.length<3)return;
 try{const ts=T.ShapeUtils.triangulateShape(out,hs),all=out.concat(...hs);for(const t of ts){let a=t.map(i=>[all[i].x,h,all[i].y]);tri(b,a[0],a[2],a[1],c,id)}}catch{}
}
function buildMesh(b){const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(b.p,3));geo.setAttribute("color",new T.Float32BufferAttribute(b.c,3));geo.computeVertexNormals();return new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78}));}
function shape(b,r,id,style={}){
 const o=r.outer,h=r.height||10,c=color(style.wall||"#8195a4"),roof=color(style.roof||"#a6b9c3"),glass=color(style.glass||"#476677"),accent=color(style.accent||"#b8c4c6");
 drawTop(b,o,r.holes,h,roof,id);
 for(const ring of [o,...(r.holes||[])]){
  for(let k=0;k<ring.length;k++){let a=ring[k],d=ring[(k+1)%ring.length],len=Math.hypot(d[0]-a[0],d[1]-a[1]);if(len<.1)continue;
   let u=[a[0],0,-a[1]],w=[d[0],0,-d[1]],du=[a[0],h,-a[1]],dw=[d[0],h,-d[1]];
   const wall=c.clone().multiplyScalar(.92+(k%3)*.035);
   quad(b,u,w,dw,du,wall,id);
   // Retain near-view architectural façade proportions from public model colors.
   if(r.height>9&&len>4&&id!==null){
    const floorCount=clamp(Math.round(h/3.3),2,95);
    // Bands are geometrically attached to each wall, not private tenant data.
    const nx=(d[1]-a[1])/len*.065,nz=(d[0]-a[0])/len*.065;
    const pos=(f,y)=>[a[0]+(d[0]-a[0])*f+nx,y,-a[1]-(d[1]-a[1])*f+nz];
    const bayCount=clamp(Math.round(len/4.8),1,12),step=h/floorCount;
    if(style.glass){for(let i=1;i<floorCount;i+=Math.max(1,Math.ceil(floorCount/15))){for(let j=0;j<bayCount;j++){let l=(j+.13)/bayCount,rr=(j+.83)/bayCount,lo=i*step+.16,hi=Math.min(i*step+step*.70,h-.15);if(hi>lo)quad(b,pos(l,lo),pos(rr,lo),pos(rr,hi),pos(l,hi),glass,id)}}
    }else if(h>15){for(let i=1;i<floorCount;i+=Math.max(1,Math.ceil(floorCount/5))){let lo=i*step,hi=Math.min(lo+.17,h);quad(b,pos(.05,lo),pos(.95,lo),pos(.95,hi),pos(.05,hi),accent,id)}}
   }
  }
 }
}
export class Stage{
 constructor(canvas,onSelect){
  this.canvas=canvas;this.onSelect=onSelect;this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.setClearColor(0x101c27);this.renderer.outputColorSpace=T.SRGBColorSpace;
  this.camera=new T.PerspectiveCamera(48,1,.25,52000);this.ray=new T.Raycaster();this.mouse=new T.Vector2();this.world=null;this.mode="city";this.target=v(-650,0,-1650);this.radius=10500;this.yaw=.42;this.elev=.88;this.cityPose=null;this.pointer=null;this.items=[];this.selection=null;
  this.size=()=>{let r=canvas.getBoundingClientRect();this.renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);this.camera.aspect=r.width/Math.max(1,r.height);this.camera.updateProjectionMatrix();this.render()};
  this.observer=new ResizeObserver(this.size);this.observer.observe(canvas);
  canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);this.pointer={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,mode:e.button===2||e.shiftKey?"pan":"orbit",moved:false};});
  canvas.addEventListener("pointermove",e=>{if(!this.pointer)return;let p=this.pointer,dx=e.clientX-p.px,dy=e.clientY-p.py;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>5)p.moved=true;if(p.moved){
   if(p.mode==="pan"){let k=(this.radius/Math.max(200,canvas.clientWidth))*.8;const right=v(Math.cos(this.yaw),0,-Math.sin(this.yaw)),forward=v(Math.sin(this.yaw),0,Math.cos(this.yaw));this.target.addScaledVector(right,-dx*k).addScaledVector(forward,-dy*k)}
   else{this.yaw-=dx*.008;this.elev=clamp(this.elev+dy*.006,.16,1.48)}this.applyCamera()
  }p.px=e.clientX;p.py=e.clientY;});
  canvas.addEventListener("pointerup",e=>{const p=this.pointer;this.pointer=null;if(!p?.moved&&p?.mode!=="pan")this.pick(e)});
  canvas.addEventListener("pointercancel",()=>this.pointer=null);
  canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*.0013))},{passive:false});canvas.addEventListener("contextmenu",e=>e.preventDefault());
 }
 light(s){s.add(new T.HemisphereLight(0xeff5ff,0x586b5b,2.2));const sun=new T.DirectionalLight(0xefe9d9,2.4);sun.position.set(-500,1500,1200);s.add(sun)}
 applyCamera(){let r=this.radius,e=this.elev,a=this.yaw;this.camera.position.set(this.target.x+r*Math.cos(e)*Math.sin(a),this.target.y+r*Math.sin(e),this.target.z+r*Math.cos(e)*Math.cos(a));this.camera.lookAt(this.target);this.render()}
 render(){if(this.world)this.renderer.render(this.world,this.camera)}
 zoom(f){this.radius=clamp(this.radius*f,this.mode==="city"?35:3,this.mode==="city"?25000:105);this.applyCamera()}
 home(){if(this.mode==="city"){this.target.set(-650,0,-1650);this.radius=10500;this.yaw=.42;this.elev=.88}else{this.target.set(0,0,0);this.radius=Math.max(...(this.suite?.dimensions||[36,28]))*1.25;this.yaw=.6;this.elev=.92}this.applyCamera()}
 focus(id){let r=this.map?.buildings.find(b=>b.id===id);if(!r)return;this.target.set(r.center[0],0,-r.center[1]);this.radius=clamp(r.height*5+85,90,600);this.applyCamera();this.highlight(r);this.onSelect?.(r)}
 move(dx,dz){const [w,d]=this.suite?.dimensions||[36,28];this.target.x=clamp(this.target.x+dx,-w/2+1,w/2-1);this.target.z=clamp(this.target.z+dz,-d/2+1,d/2-1);this.applyCamera()}
 room(i){const room=this.suite?.rooms[i];if(!room)return;this.target.set(room[0],0,room[1]);this.radius=13;this.elev=.63;this.applyCamera()}
 pick(e){const r=this.canvas.getBoundingClientRect();this.mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.ray.setFromCamera(this.mouse,this.camera);if(this.mode==="city"&&this.buildingMesh){const hit=this.ray.intersectObject(this.buildingMesh,false)[0];if(hit){const id=this.triangleIds[hit.faceIndex];let r=this.map.buildings.find(b=>b.id===id);if(r){this.highlight(r);this.onSelect?.(r)}}}}
 highlight(r){if(this.selection){this.city.remove(this.selection);cleanup(this.selection)}const pts=points(r.outer).map(p=>v(p.x,r.height+.4,p.y));if(pts.length){pts.push(pts[0]);this.selection=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xf1c879,linewidth:2}));this.city.add(this.selection);this.render()}}
 async loadMap(){
  [this.map,this.suites]=await Promise.all(["./map-data.json","./suite-geometry.json"].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error("Geometry unavailable");return r.json()})));
  const s=this.city=new T.Scene();s.background=color("#172732");this.light(s);
  const ground=new T.Mesh(new T.PlaneGeometry(85000,85000),mat("#35504d"));ground.rotation.x=-Math.PI/2;ground.position.y=-.3;s.add(ground);
  const ab=batch();for(const r of this.map.areas){drawTop(ab,r.pts,r.holes||[],r.type==='water-observed'?.09:r.type==='mapped-basin'?.025:.06,color(({'water-observed':'#406777','mapped-basin':'#3c554f',water:"#406777",grass:"#425c4c",wetland:"#475f55",parking:"#46565b",construction:"#5c655b"})[r.type]||"#405755"),null)}s.add(buildMesh(ab));
  const roads=batch(),width={motorway:13,trunk:11,primary:9,secondary:7,tertiary:5,residential:3.8,living_street:2.8,service:2.2,unclassified:3,footway:1.1,cycleway:1.6,path:.8,pedestrian:1.5};
  for(const r of this.map.roads){let c=color(["footway","path","cycleway","pedestrian","steps"].includes(r.type)?"#61726d":"#263b49"),w=width[r.type]||2;
   for(let i=1;i<r.pts.length;i++){let a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.1)continue;let nx=-dy/l*w,nz=-dx/l*w;quad(roads,[a[0]+nx,.12,-a[1]+nz],[b[0]+nx,.12,-b[1]+nz],[b[0]-nx,.12,-b[1]-nz],[a[0]-nx,.12,-a[1]-nz],c,null)}
  }s.add(buildMesh(roads));
  const bd=batch();for(const r of this.map.buildings){const parts=r.parts?.length?r.parts:[r];for(const p of parts)shape(bd,p,r.id,r.style||{})}
  this.buildingMesh=buildMesh(bd);this.triangleIds=bd.ids;s.add(this.buildingMesh);
  const treeGeo=new T.ConeGeometry(2.5,6,7),treeMat=mat("#52735c"),trees=new T.InstancedMesh(treeGeo,treeMat,this.map.treePoints.length),dummy=new T.Object3D();this.map.treePoints.forEach((p,i)=>{dummy.position.set(p[0],3,-p[1]);dummy.scale.setScalar(.7+(i%5)*.12);dummy.updateMatrix();trees.setMatrixAt(i,dummy.matrix)});s.add(trees);
  // Distinct public landmark geometry. Not tenant or private assignment claims.
  const landmark=(id,create)=>{let r=this.map.buildings.find(x=>x.id===id);if(r)create(r.center[0],-r.center[1],r.height)};
  landmark("w454857501",(x,z,h)=>{const m=mesh(s,new T.SphereGeometry(40,36,24),mat("#426c80",{metalness:.25}),x,40,z);m.scale.set(1,1,1);});
  landmark("w230401645",(x,z,h)=>{mesh(s,new T.CylinderGeometry(3.5,10,89,10),mat("#bfcbd1"),x,44.5,z);mesh(s,new T.SphereGeometry(10,20,14),mat("#c3a34d",{metalness:.4}),x,93,z)});
  landmark("w166197368",(x,z,h)=>mesh(s,new T.ConeGeometry(43,57,4),mat("#a7b9ba"),x,28.5,z).rotation.y=Math.PI/4);
  this.world=this.city;this.mode="city";this.size();this.home();return this.map;
 }
 showCity(){if(this.office){cleanup(this.office);this.office=null}this.world=this.city;this.mode="city";if(this.cityPose){Object.assign(this,{radius:this.cityPose.radius,yaw:this.cityPose.yaw,elev:this.cityPose.elev});this.target.copy(this.cityPose.target)}else this.home();this.applyCamera()}
 showOffice(layout="workplace"){
  if(this.mode==="city")this.cityPose={target:this.target.clone(),radius:this.radius,yaw:this.yaw,elev:this.elev};
  if(this.office)cleanup(this.office);this.office=new T.Scene();this.office.background=color("#14232c");const s=this.office;this.light(s);
  const family=this.suites?.[layout];if(!family)throw Error("Suite geometry unavailable");
  this.suite=family;s.add(new T.ObjectLoader().parse(family.scene));
  this.world=s;this.mode="office";this.home();this.size();
 }
}


