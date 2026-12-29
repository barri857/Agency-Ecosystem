const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
function pointInside(p,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
function path2(points,holes=[],closed=true){const path=new Path2D();for(const ring of [points,...holes]){if(!ring.length)continue;path.moveTo(ring[0][0],-ring[0][1]);for(const [x,y] of ring.slice(1))path.lineTo(x,-y);if(closed)path.closePath()}return path}
export class PlanStage{
 constructor(old,onSelect){
  const canvas=old.cloneNode();old.replaceWith(canvas);this.canvas=canvas;canvas.setAttribute("aria-label","Interactive two-dimensional city map fallback");this.ctx=canvas.getContext("2d");if(!this.ctx)throw Error("Canvas unavailable");this.onSelect=onSelect;this.fallback=true;this.mode="city";this.center=[-650,1650];this.span=11500;
  this.observer=new ResizeObserver(()=>this.render());this.observer.observe(canvas);
  canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,moved:false}});
  canvas.addEventListener("pointermove",e=>{if(!this.drag)return;const d=this.drag;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>3)d.moved=true;if(d.moved){this.center[0]-=(e.clientX-d.px)/this.scale;this.center[1]+=(e.clientY-d.py)/this.scale;this.render()}d.px=e.clientX;d.py=e.clientY});
  canvas.addEventListener("pointerup",e=>{const d=this.drag;this.drag=null;if(d&&!d.moved&&this.mode==="city")this.pick(e)});
  canvas.addEventListener("pointercancel",()=>this.drag=null);
  canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*.0013))},{passive:false});
 }
 async loadMap(){[this.map,this.suites]=await Promise.all(["./map-data.json","./suite-geometry.json"].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error("Geometry unavailable");return r.json()})));const areaColors={"water-observed":"#406d80","mapped-basin":"#3e5c51",water:"#406d80",grass:"#45654f",wetland:"#476654",parking:"#4b565b",construction:"#656456"};this.areas=this.map.areas.map(r=>[path2(r.pts,r.holes),areaColors[r.type]||"#405b55"]);this.roads=this.map.roads.map(r=>[path2(r.pts,[],false),["primary","trunk","secondary","motorway"].includes(r.type)?12:4]);this.buildings=this.map.buildings.map(r=>[path2(r.outer,r.holes),r.style?.roof||"#a0b5b9"]);this.render();return this.map}
 render(){if(!this.ctx||!this.map)return;const c=this.canvas,r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.max(1,r.width),h=Math.max(1,r.height),g=this.ctx;
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  this.scale=Math.min(w,h)/this.span;g.setTransform(d,0,0,d,0,0);g.fillStyle=this.mode==="city"?"#35504d":"#152630";g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(this.scale,this.scale);g.translate(-this.center[0],this.center[1]);
  if(this.mode==="city"){
   for(const [p,col]of this.areas){g.fillStyle=col;g.fill(p,"evenodd")}
   g.strokeStyle="#263c4b";for(const [p,line]of this.roads){g.lineWidth=Math.max(1/this.scale,line);g.stroke(p)}
   for(const [p,col]of this.buildings){g.fillStyle=col;g.fill(p,"evenodd")}
   if(this.selected){g.strokeStyle="#f1c879";g.lineWidth=3/this.scale;g.stroke(path2(this.selected.outer,this.selected.holes))}
   g.setTransform(d,0,0,d,0,0);g.textAlign="left";g.font="11px system-ui";for(const l of this.map.landmarks){const x=(l.center[0]-this.center[0])*this.scale+w/2,y=(-l.center[1]+this.center[1])*this.scale+h/2;if(x<0||y<0||x>w||y>h)continue;g.fillStyle="#f1c879";g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();if(this.span<3500){g.fillStyle="#fff";g.fillText(l.name,x+7,y+3)}}
  }else{
   const [aw,ad]=this.suite.dimensions;g.fillStyle="#d3dadd";g.strokeStyle="#5c707f";g.lineWidth=.2;g.fillRect(-aw/2,-ad/2,aw,ad);g.strokeRect(-aw/2,-ad/2,aw,ad);
   const rooms=this.suite.rooms;for(let i=0;i<rooms.length;i++){const [x,z]=rooms[i],sz=Math.min(4,aw/7,ad/7);g.fillStyle=this.activeRoom===i?"#cea96f":"#627c86";g.fillRect(x-sz/2,z-sz/2,sz,sz);g.strokeRect(x-sz/2,z-sz/2,sz,sz);g.fillStyle="#132432";g.font="1.5px system-ui";g.textAlign="center";g.fillText("Room "+(i+1),x,z+.4)}
   g.setTransform(d,0,0,d,0,0);g.font="12px system-ui";g.textAlign="center";g.fillStyle="#d9e4e8";g.fillText("Illustrative suite plan · 3D available with WebGL2",w/2,h-26)
  }
 }
 pick(e){const r=this.canvas.getBoundingClientRect(),p=[this.center[0]+(e.clientX-r.left-r.width/2)/this.scale,this.center[1]-(e.clientY-r.top-r.height/2)/this.scale];let result=this.map.buildings.find(b=>pointInside(p,b.outer)&&!b.holes.some(h=>pointInside(p,h)));if(!result)result=this.map.buildings.map(b=>[b,Math.hypot(b.center[0]-p[0],b.center[1]-p[1])]).sort((a,b)=>a[1]-b[1]).find(x=>x[1]<12/this.scale)?.[0];if(result){this.selected=result;this.onSelect(result);this.render()}}
 focus(id){const b=this.map?.buildings.find(x=>x.id===id);if(!b)return;this.center=[...b.center];this.span=limit(b.height*9+180,350,1800);this.selected=b;this.onSelect(b);this.render()}
 zoom(f){this.span=limit(this.span*f,this.mode==="city"?40:5,this.mode==="city"?40000:200);this.render()}
 home(){this.center=this.mode==="city"?[-650,1650]:[0,0];this.span=this.mode==="city"?11500:Math.max(...this.suite.dimensions)*1.35;this.render()}
 showCity(){this.mode="city";if(this.cityPose){this.center=[...this.cityPose.center];this.span=this.cityPose.span}else this.home();this.render()}
 showOffice(layout){if(this.mode==="city")this.cityPose={center:[...this.center],span:this.span};this.mode="office";this.suite=this.suites[layout];this.activeRoom=null;this.canvas.setAttribute("aria-label","Illustrative two-dimensional office suite");this.home()}
 room(i){const p=this.suite?.rooms[i];if(!p)return;this.activeRoom=i;this.center=[p[0],-p[1]];this.span=14;this.render()}
 move(dx,dz){this.center[0]+=dx;this.center[1]-=dz;this.render()}
}