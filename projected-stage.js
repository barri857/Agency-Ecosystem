// Geographic SVG renderer: isolated public architectural reconstruction helpers,
// original projected city geometry and neutral workspace navigation.
import {PlanStage} from "./plan-stage.js";
import {Stage} from "./scene.js";
import {facadeRenderer} from "./public-facade.js";
const ns="http://www.w3.org/2000/svg",clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class ProjectedStage {
 constructor(canvas,onSelect){
 const self=this;
 const svg=document.createElementNS(ns,"svg");svg.id="geo-scene";svg.setAttribute("viewBox","0 0 1200 760");svg.setAttribute("role","img");svg.setAttribute("aria-label","Interactive projected 3D city map");canvas.before(svg);canvas.hidden=true;this.canvas=canvas;this.svg=svg;this.onSelect=onSelect;this.mode="city";this.projected=true;
 const camera={yaw:24,elev:37,scale:1.92,cx:46,cy:-2};let mapFast=false,byGeo=new Map(),centerSphere=[8.3,4.1],world,defs,selected=null,office=null,cityPose=null;
 const $=s=>svg.querySelector(s),detailScale=()=>camera.scale;
 const P=(x,y,z=0)=>{const a=camera.yaw*Math.PI/180,b=camera.elev*Math.PI/180,X=x-camera.cx,Y=y-camera.cy,c=Math.cos(a)*camera.scale,s=Math.sin(a)*camera.scale;return [600+c*X-s*Y,389-(s*X+c*Y)*Math.sin(b)-z*Math.cos(b)*camera.scale]};
 const pt=a=>a.map(n=>Number(n.toFixed(2))).join(","),points=a=>a.map(pt).join(" ");
 function node(name,attrs={},parent=world){const e=document.createElementNS(ns,name);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e}
 function poly(a,attrs={},g){return node("polygon",{points:points(a),...attrs},g)}
 function path(d,attrs={},g){return node("path",{d,...attrs},g)}
 function line(a,b,attrs={},g){return node("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs},g)}
 const proj=(a,z=0)=>a.map(([x,y])=>P(x,y,z));
 function circle(cx,cy,r,n=80){return Array.from({length:n},(_,i)=>[cx+r*Math.cos(2*Math.PI*i/n),cy+r*Math.sin(2*Math.PI*i/n)])}
 function pd(a,z=0,close=true){return "M"+proj(a,z).map(pt).join(" L")+(close?" Z":"")}
 function multiPath(outer,holes=[],z=0){return pd(outer,z)+holes.map(h=>pd(h,z)).join("")}
 function signed(a){let s=0;for(let i=0;i<a.length;i++){let x=a[i],y=a[(i+1)%a.length];s+=x[0]*y[1]-y[0]*x[1]}return s}
 function ring(a){const b=[...a];if(b.length>1&&b[0][0]===b.at(-1)[0]&&b[0][1]===b.at(-1)[1])b.pop();return b}
 function chamferRect(c,w,d,angle,r){const a=[[-w/2+r,-d/2],[w/2-r,-d/2],[w/2,-d/2+r],[w/2,d/2-r],[w/2-r,d/2],[-w/2+r,d/2],[-w/2,d/2-r],[-w/2,-d/2+r]];return a.map(([x,y])=>[c[0]+x*Math.cos(angle)-y*Math.sin(angle),c[1]+x*Math.sin(angle)+y*Math.cos(angle)])}
 function prism(outer,holes,z0,z1,style,g,detail=true){const paths=[ring(outer),...holes.map(ring)],wall=style.wall||"#687e87",roof=style.roof||"#4f6676",glass=style.glass||"#314d60";
 for(let k=0;k<paths.length;k++){let r=paths[k],p=proj(r);if(Math.sign(signed(p))!==(k===0?1:-1)){r=[...r].reverse();p=proj(r)}for(let i=0;i<r.length;i++){let j=(i+1)%r.length;if(p[j][0]>=p[i][0])continue;const A=r[i],B=r[j],k=wallLight(A,B),h=z1-z0;poly([P(...A,z0),P(...B,z0),P(...B,z1),P(...A,z1)],{fill:shadeColor(wall,k),stroke:"none"},g);
 if(detail&&h>7&&camera.scale>.38){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.min(16,Math.max(1,Math.round(L/4.2))),f=Math.min(35,Math.max(1,Math.round(h/3.3))),at=(t,z)=>P(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,z);let windows="";for(let v=0;v<n;v++)for(let u=0;u<f;u++){let z=z0+h*(u+.22)/f,e=z0+h*(u+.76)/f;windows+="M"+[at((v+.17)/n,z),at((v+.82)/n,z),at((v+.82)/n,e),at((v+.17)/n,e)].map(pt).join(" L")+"Z"}path(windows,{fill:shadeColor(glass,k),stroke:"none"},g)}
 }}
 path(multiPath(outer,holes,z1),{fill:roof,"fill-rule":"evenodd",stroke:"#7d9097","stroke-width":camera.scale<.18?.2:.42},g)}
 function mosquePrism(q,h,z1,g,z0=0,arches=false,top="#b9c5bd",stone="#e1d9c5"){prism(q,h,z0,z1,{roof:top,wall:stone},g,false)}
 function fallbackFacade(b,g,zOverride){const style=b.style||b.archStyle||{},parts=b.parts?.length?b.parts:[b];for(const p of parts.sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]))prism(p.outer,p.holes||[],p.z0||0,zOverride??p.height,{...style,...(p.style||{})},g)}
 function inside(x,y,a){let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){let u=a[i],v=a[j];if((u[1]>y)!=(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])c=!c}return c}
 function facade(b,g,zOverride){
  if(b.parts?.length||zOverride!==undefined){fallbackFacade(b,g,zOverride);return}
  const fastFacade=(r,q,h)=>fallbackFacade(r,q,h);
  const source=facadeRenderer({P,pt,proj,poly,path,line,node,pd,multiPath,ring,signed,inside,camera,detailScale,shadeColor,wallLight,fastFacade,$,mapFast});
  source({...b,archStyle:Object.keys(b.style||{}).length?{...b.style,kind:b.architectureKind}:null},g,zOverride)
 }
function shadeColor(hex,k){
 let n=parseInt(hex.replace("#",""),16),c=[n>>16&255,n>>8&255,n&255];
 return "#"+c.map(x=>Math.max(0,Math.min(255,Math.round(x*k))).toString(16).padStart(2,"0")).join("");
}
function wallLight(a,b,inner=false){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 return (inner?.70:.78)+.25*Math.max(0,nx*(-.67)+ny*.74);}
function cylinder(cx,cy,r,z0,z1,topColor,sideColor,g){
 let a=circle(cx,cy,r,mapFast||detailScale()<.5?20:48),p=proj(a);if(signed(p)<0){a.reverse();p=proj(a);}
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;if(p[j][0]>=p[i][0]-.001)continue;poly([P(...a[i],z0),P(...a[j],z0),P(...a[j],z1),P(...a[i],z1)],{fill:shadeColor(sideColor,wallLight(a[i],a[j])),stroke:"none"},g);}
 path(pd(a,z1),{fill:topColor,stroke:"#607680","stroke-width":.42},g);
}
function drawSphere(g){
 const base=byGeo.get("w454857501");
 if(base)facade(base,g,6);
 const ground=P(...centerSphere),s=camera.scale;
 node("ellipse",{cx:ground[0]+13,cy:ground[1]+9,rx:s*51,ry:s*15,fill:"#08151b",opacity:.52,filter:mapFast||detailScale()<.8?"none":"url(#geoShadow)"},g);
 // A low cream skirt and dark-blue solid support reflect the actual spherical structure.
 cylinder(...centerSphere,46,0,3.6,"#a99e86","#c6b99e",g);
 cylinder(...centerSphere,42.5,3.6,11.2,"#374c60","#273e55",g);
 cylinder(...centerSphere,38.6,11.2,13,"#435969","#465c6d",g);
 const r=40*s,c=P(...centerSphere,49),cx=c[0],cy=c[1];
 node("circle",{cx,cy,r,fill:"url(#geoSphere)",stroke:"#697f8c","stroke-width":.75},g);
 const cl=$("#sphereClipCircle");cl.setAttribute("cx",cx);cl.setAttribute("cy",cy);cl.setAttribute("r",r);
 const reflect=node("g",{"clip-path":"url(#sphereClip)"},g);if(detailScale()>.7&&!mapFast){for(let i of [-2,-1,0,1,2]){let x=cx+i*r*.30,rx=Math.sqrt(Math.max(.01,r*r-(x-cx)**2));path("M"+(x)+" "+(cy-r*.97)+" Q"+(x+r*.24)+" "+cy+" "+x+" "+(cy+r*.97),{fill:"none",stroke:"#a6b8ba","stroke-opacity":.16,"stroke-width":.45},reflect);let y=cy+i*r*.3,ex=Math.sqrt(Math.max(.01,r*r-(y-cy)**2));path("M"+(cx-ex)+" "+y+" Q"+cx+" "+(y+r*.11)+" "+(cx+ex)+" "+y,{fill:"none",stroke:"#a5b5b8","stroke-opacity":.16,"stroke-width":.45},reflect);}}
 // A muted angular reflection rather than a holographic grid.
 poly([[cx-r*.54,cy-r*.53],[cx-r*.15,cy-r*.78],[cx+r*.24,cy-r*.47],[cx+r*.08,cy-r*.04],[cx-r*.36,cy+r*.05]],{fill:"#b6a274",opacity:.60},reflect);
 poly([[cx-r*.15,cy-r*.78],[cx+r*.24,cy-r*.47],[cx+r*.55,cy-r*.25],[cx+r*.08,cy-r*.04]],{fill:"#8a866d",opacity:.43},reflect);
 poly([[cx-r*.54,cy-r*.53],[cx-r*.36,cy+r*.05],[cx-r*.66,cy+r*.23],[cx-r*.82,cy-r*.15]],{fill:"#a09c82",opacity:.22},reflect);
 path("M"+(cx-r*.77)+","+(cy-r*.54)+" Q"+(cx-r*.35)+","+(cy-r*.98)+" "+(cx+r*.30)+","+(cy-r*.88),{fill:"none",stroke:"#c0cad1","stroke-width":2.5,opacity:.17},reflect);
 return [cx,cy-r*.73];
}
function circularMesh(cx,cy,profile,color,g,n=34,kind=""){
 if(mapFast||detailScale()<.68){n=Math.max(10,Math.round(n*.48));profile=profile.filter((p,i)=>i===0||i===profile.length-1||i%2===0);}
 const rings=profile.map(([z,r])=>Array.from({length:n},(_,i)=>{let a=2*Math.PI*i/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a),z];}));
 const faces=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i],q=[P(...a),P(...b),P(...c),P(...d)];if(signed(q)>=-.015)continue;let ang=(i+.5)*2*Math.PI/n,light=Math.cos(ang)*(-.64)+Math.sin(ang)*.77;let bright=.68+.32*Math.max(0,light)+.04*(j/(rings.length-1));faces.push({q,bright,y:q.reduce((t,p)=>t+p[1]/4,0),rib:kind==="dome"&&i%4===0});}
 faces.sort((a,b)=>a.y-b.y);
 for(let f of faces)poly(f.q,{fill:shadeColor(color,f.bright),stroke:f.rib?shadeColor(color,f.bright*.94):"none","stroke-width":f.rib?.33:0,"stroke-linejoin":"round"},g);
 if(profile.at(-1)[1]>.2)path(pd(circle(cx,cy,profile.at(-1)[1],n),profile.at(-1)[0]),{fill:shadeColor(color,1.03),stroke:"none"},g);
}
function drawBaiterek(b,g){
  // Contractor night photographs show a narrow bundled shaft branching into a
  // double-flared, triangular white steel cage around the golden sphere. All
  // member positions below are original visual reconstruction, not survey CAD.
  const c=b.center,sc=detailScale(),N=mapFast||sc<.65?8:12,top=94,PI=Math.PI;
  const base=chamferRect(c,24,24,0,5);mosquePrism(base,[],1.7,g,0,false,"#c3c8c6","#8f9da0");
  circularMesh(...c,[[1.7,10],[2.4,9.8],[3.2,8.8]],"#b7c4c5",g,24);
  cylinder(...c,2.8,3.2,80,"#829aa5","#c7d0d0",g);
  const ang=i=>i*2*PI/N, loc=(i,r,z,t=0)=>[c[0]+r*Math.cos(ang(i)+t),c[1]+r*Math.sin(ang(i)+t),z];
  const ry=camera.yaw*Math.PI/180,re=camera.elev*Math.PI/180,depth=q=>-(Math.sin(ry)*(q[0]-c[0])+Math.cos(ry)*(q[1]-c[1]))*Math.cos(re)+q[2]*Math.sin(re);
  const mid=i=>loc(i,4.05,56),shoulder=i=>loc(i,7.7,77),tip=i=>loc(i,17.7,103.2),outer=i=>loc(i,21.2,91.5),low=i=>loc(i,4.4,3.2);
  const lines=[];const add=(a,b,w,col)=>lines.push({a,b,w,col,d:(depth(a)+depth(b))/2,fore:(depth(a)-a[2]*Math.sin(re)+depth(b)-b[2]*Math.sin(re))/2>0});
  for(let i=0;i<N;i++){
    let j=(i+1)%N;add(low(i),loc(i,3.55,32),1.0,"steel");add(loc(i,3.55,32),mid(i),1.0,"steel");add(mid(i),shoulder(i),1.15,"steel");add(shoulder(i),tip(i),.88,"steel");
    add(shoulder(i),outer(i),.82,"steel");add(tip(i),loc(j,9.8,80),.65,"brace");add(outer(i),loc(j,7.6,72),.68,"brace");add(mid(i),shoulder(j),.55,"brace");
    add(loc(i,4.25,47),loc(j,4.6,62),.45,"brace");add(shoulder(i),shoulder(j),.65,"brace");add(loc(i,5.0,65),loc(j,5.0,65),.45,"brace");
    if(!mapFast&&sc>.7){add(low(i),loc(j,3.55,32),.45,"brace");add(loc(i,3.55,32),mid(j),.45,"brace");add(tip(i),loc(i,11.2,86),.44,"brace");}
  }
  const beam=(v)=>{let k=v.fore?1:.81,a=P(...v.a),b=P(...v.b),width=Math.max(.4,camera.scale*v.w);line(a,b,{stroke:shadeColor(v.col==="steel"?"#e7e9e5":"#c6d5d7",k),"stroke-width":width,"stroke-linecap":"round"},g);if(sc>1&&!mapFast&&v.col==="steel")line(a,b,{stroke:"#f5f3e8","stroke-opacity":.32,"stroke-width":Math.max(.2,width*.32),"stroke-linecap":"round"},g);};
  lines.sort((a,b)=>a.d-b.d);for(let v of lines.filter(x=>!x.fore))beam(v);
  let p=P(...c,top),r=11*camera.scale,defs=node("defs",{},g),gr=node("radialGradient",{id:"baiterekGold",cx:"31%",cy:"22%",r:"82%"},defs);
  for(const [o,k] of [["0%","#fae8a7"],["32%","#d7b85f"],["60%","#b18c37"],["86%","#877039"],["100%","#5d572e"]])node("stop",{offset:o,"stop-color":k},gr);
  node("circle",{cx:p[0],cy:p[1],r,fill:"url(#baiterekGold)",stroke:"#a78b46","stroke-width":Math.max(.3,camera.scale*.15)},g);
  if(sc>.6&&!mapFast){for(let t of [-.8,-.54,-.27,0,.27,.54,.8]){let x=t*r,span=Math.sqrt(r*r-x*x);path("M"+pt([p[0]+x,p[1]-span])+" Q"+pt([p[0]+x*.67,p[1]])+" "+pt([p[0]+x,p[1]+span]),{fill:"none",stroke:"#edda9d","stroke-opacity":.42,"stroke-width":Math.max(.25,camera.scale*.14)},g);path("M"+pt([p[0]-span,p[1]+x])+" Q"+pt([p[0],p[1]+x*.72])+" "+pt([p[0]+span,p[1]+x]),{fill:"none",stroke:"#8e793d","stroke-opacity":.55,"stroke-width":Math.max(.25,camera.scale*.13)},g);}}
  for(let v of lines.filter(x=>x.fore))beam(v);
}
function drawKhan(b,g){
 // Source section: tilted 20m crown ring at 90m, shallow entry-side skirt,
 // steep concave cable-net and a separately tapered mast to 150m. The building
 // faces east-southeast along the city axis; crown sits toward the rear.
 const c=b.center,sc=detailScale(),raw=ring(b.outer),angleY=camera.yaw*Math.PI/180,angleE=camera.elev*Math.PI/180,depth=q=>-(Math.sin(angleY)*q[0]+Math.cos(angleY)*q[1])*Math.cos(angleE)+(q[2]||0)*Math.sin(angleE),front=[.96,-.28],apex=[c[0]-front[0]*44,c[1]-front[1]*44],n=mapFast||sc<.5?24:sc<1?48:96,steps=mapFast||sc<.5?6:14,rad=(i)=>i*Math.PI*2/n;
 const ray=(ang)=>{let dx=Math.cos(ang),dy=Math.sin(ang),best=1e6;for(let i=0;i<raw.length;i++){let a=raw[i],b=raw[(i+1)%raw.length],ex=b[0]-a[0],ey=b[1]-a[1],f=dx*ey-dy*ex;if(Math.abs(f)<1e-7)continue;let x=a[0]-c[0],y=a[1]-c[1],t=(x*ey-y*ex)/f,u=(x*dy-y*dx)/f;if(t>0&&u>=0&&u<=1)best=Math.min(best,t);}if(best===1e6)best=93;return [c[0]+best*dx,c[1]+best*dy];};
 const outer=Array.from({length:n},(_,i)=>ray(rad(i))),base=(i)=>12-5*(Math.cos(rad(i))*front[0]+Math.sin(rad(i))*front[1]);
 const vtx=(i,j)=>{i=(i+n)%n;let t=j/steps,a=outer[i],angle=rad(i),end=[apex[0]+10*Math.cos(angle),apex[1]+10*Math.sin(angle)],z0=base(i);return [a[0]*(1-t)+end[0]*t,a[1]*(1-t)+end[1]*t,z0+(90-z0)*Math.pow(t,2.18)];};
 // Curved, inclined concrete ring and dark inset ground-floor entrances.
 let baseFaces=[];for(let i=0;i<n;i++){let j=(i+1)%n,A=outer[i],B=outer[j],f=[[...A,0],[...B,0],[...B,base(j)],[...A,base(i)]];baseFaces.push({i,f,d:(depth(f[0])+depth(f[1])+depth(f[2])+depth(f[3]))/4});}baseFaces.sort((a,b)=>a.d-b.d);
 for(let o of baseFaces){const i=o.i,j=(i+1)%n,A=outer[i],B=outer[j],k=wallLight(A,B);poly(o.f.map(q=>P(...q)),{fill:shadeColor("#b8c2c6",k),stroke:"none"},g);let fwd=Math.cos(rad(i))*front[0]+Math.sin(rad(i))*front[1];if(sc>.55&&!mapFast&&fwd>.1&&i%3!==1){let a=[A[0]*.85+B[0]*.15,A[1]*.85+B[1]*.15],b=[A[0]*.15+B[0]*.85,A[1]*.15+B[1]*.85],h=Math.min(base(i),base(j))*.55;poly([P(...a,1.5),P(...b,1.5),P(...b,h),P(...a,h)],{fill:shadeColor("#375662",k),stroke:"#b4c8cc","stroke-width":.38},g);}}
 // Continuous sagged membrane (not a linear cone). Normals provide actual
 // lighting variation and thin radial/hoop seams, with matte opal ETFE tone.
 const faces=[];for(let i=0;i<n;i++)for(let j=0;j<steps;j++){let f=[vtx(i,j),vtx(i+1,j),vtx(i+1,j+1),vtx(i,j+1)],A=f[0],B=f[1],C=f[3],u=B.map((x,k)=>x-A[k]),v=C.map((x,k)=>x-A[k]),no=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=Math.hypot(...no)||1;let z=Math.abs(no[2])/m,nx=no[0]/m,ny=no[1]/m;if(no[2]<0){nx=-nx;ny=-ny;}let lum=.70+.24*Math.max(0,z)+.16*(-nx*.60+ny*.30),d=f.reduce((v,p)=>v+depth(p),0)/4;faces.push({f,d,lum,i,j});}
 faces.sort((a,b)=>a.d-b.d);for(let o of faces)poly(o.f.map(p=>P(...p)),{fill:shadeColor(o.i%2?"#d6e1df":"#dce6e4",o.lum),stroke:"none"},g);
 if(sc>.5&&!mapFast){for(let i=0;i<n;i+=sc>1.4?1:2){let q=Array.from({length:steps+1},(_,j)=>P(...vtx(i,j)));path("M"+q.map(pt).join(" L"),{fill:"none",stroke:i%4===0?"#f0f3ed":"#d3dad6","stroke-opacity":.54,"stroke-width":Math.max(.25,camera.scale*.16)},g);}for(let j=2;j<steps;j+=2){let q=Array.from({length:n},(_,i)=>P(...vtx(i,j)));path("M"+q.map(pt).join(" L")+"Z",{fill:"none",stroke:"#a1b2b5","stroke-opacity":.15,"stroke-width":.26},g);}}
 // Distinct dark metal crown and tapered spire, as in the architect section.
 circularMesh(...apex,[[89,10],[90,10.3],[94,9.6],[98,7.6],[101,3.1]],"#657982",g,24);const foot=[...apex,101],tip=[apex[0]-front[0]*14,apex[1]-front[1]*14,150];let a=P(foot[0]-.8,foot[1],foot[2]),bb=P(foot[0]+.8,foot[1],foot[2]),t=P(...tip);poly([a,bb,t],{fill:"#dae1df",stroke:"#9aaeb1","stroke-width":.28},g);
}
 const bounds=p=>{let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const [x,y] of p){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,x1,y0,y1]};
 const visible=(box,z=0)=>{const [x0,x1,y0,y1]=box,ps=[[x0,y0],[x0,y1],[x1,y0],[x1,y1]].flatMap(p=>[P(...p),P(...p,z)]),[a,b,c,d]=bounds(ps);return b>=-20&&a<=1220&&d>=-20&&c<=780};
 function initializeDefs(){defs=node("defs",{id:"geoMaterials"},svg);for(const [id,stops]of Object.entries({geoRoof:["#667b8c","#526a7b","#435a6c"],geoRoofDark:["#526a7c","#344d62"],geoResidentialRoof:["#7a8992","#566b7b"],geoWall:["#c4b59a","#887d69","#615b52"],geoGlass:["#435c68","#253e4c","#152a35"],geoPlaza:["#68706b","#414a49"]})){let grad=node("linearGradient",{id,x1:"0",y1:"0",x2:"1",y2:"1"},defs);stops.forEach((c,i)=>node("stop",{offset:i/(stops.length-1),"stop-color":c},grad))}let gr=node("radialGradient",{id:"geoSphere",cx:"24%",cy:"17%",r:"88%"},defs);for(const [offset,c]of [["0%","#adb9c2"],["18%","#879ba9"],["43%","#647e91"],["69%","#435c73"],["90%","#2e465d"],["100%","#253d55"]])node("stop",{offset,"stop-color":c},gr);let clip=node("clipPath",{id:"sphereClip"},defs);node("circle",{id:"sphereClipCircle"},clip);let f=node("filter",{id:"geoShadow",x:"-15%",y:"-25%",width:"140%",height:"150%"},defs);node("feGaussianBlur",{stdDeviation:"2.5"},f)}
 function ground(){node("rect",{x:0,y:0,width:1200,height:760,fill:"#233b41"},world);const areas=new Map(),roads=new Map();for(const a of self.map.areas){if(!visible(a._bounds))continue;const k=a.type,poly=multiPath(a.pts,a.holes||[]);areas.set(k,(areas.get(k)||"")+poly)}
 for(const [k,d]of areas){let fill=k==="grass"?"#23453d":k==="water"?"#36566b":k==="water-observed"?"#365b72":k==="mapped-basin"?"#395047":k==="parking"?"#394e56":"#455d61";path(d,{fill,stroke:k.includes("water")?"#7b999b":"#51676a","stroke-width":.34,"fill-rule":"evenodd"},world)}
 const minor=new Set(["footway","cycleway","path","pedestrian","steps"]),s=camera.scale*Math.sqrt(Math.sin(camera.elev*Math.PI/180));for(const r of self.map.roads){if((camera.scale<.17&&minor.has(r.type))||!visible(r._bounds))continue;roads.set(r.type,(roads.get(r.type)||"")+pd(r.pts,0,false))}
 for(const [type,d]of [...roads].sort((a,b)=>Number(!minor.has(a[0]))-Number(!minor.has(b[0])))){if(minor.has(type)){path(d,{fill:"none",stroke:"#58756c","stroke-width":2*s,"stroke-opacity":.57,"stroke-linecap":"round"},world);continue}let width=type==="service"?4.5:type==="primary"?12:type==="secondary"?10:type==="tertiary"?8:6.6;path(d,{fill:"none",stroke:"#4a636b","stroke-width":(width+2.2)*s,"stroke-linecap":"round","stroke-linejoin":"round"},world);path(d,{fill:"none",stroke:"#344b5a","stroke-width":width*s,"stroke-linecap":"round","stroke-linejoin":"round"},world)}
 if(camera.scale>.24){let trees="";for(const p of self.map.treePoints){const q=P(...p);if(q[0]<0||q[0]>1200||q[1]<0||q[1]>760)continue;const r=Math.max(.8,1.8*camera.scale);trees+="M"+(q[0]-r).toFixed(1)+","+q[1].toFixed(1)+"a"+r+","+r+" 0 1,0 "+(2*r)+",0a"+r+","+r+" 0 1,0 "+(-2*r)+",0"}path(trees,{fill:"#496b57",stroke:"none"},world)}
 }
 function render(){if(!self.map||self.mode!=="city")return;svg.replaceChildren();initializeDefs();world=node("g",{},svg);ground();let buildings=self.map.buildings.filter(b=>visible(b._bounds,Math.max(b.height,1))).sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]);for(const b of buildings){const g=node("g",{"data-building-id":b.id},world);try{if(b.id==="w454857501")drawSphere(g);else if(b.id==="w460703779")drawKhan(b,g);else if(b.id==="w230401645")drawBaiterek(b,g);else facade(b,g)}catch(e){console.warn("Building rendering issue",b.id,e.message);fallbackFacade(b,g)}if(b.id===selected?.id)path(multiPath(b.outer,b.holes||[],.15),{fill:"none",stroke:"#e9c88e","stroke-width":1.2,"stroke-opacity":.8,"pointer-events":"none"},g)}
 for(const l of self.map.landmarks){const b=byGeo.get(l.id);if(!b)continue;const p=P(...b.center,b.height+4);if(p[0]<0||p[0]>1200||p[1]<0||p[1]>760||camera.scale<.1)continue;let g=node("g",{"data-building-id":b.id},world);node("circle",{cx:p[0],cy:p[1],r:3,fill:"#d8b16f",stroke:"#263b40"},g);if(camera.scale>.25){let t=node("text",{x:p[0]+7,y:p[1]+3,fill:"#f0e7c8","font-size":9,"paint-order":"stroke",stroke:"#1b3037","stroke-width":2},g);t.textContent=l.name}}
 }
 let pointer=null,frame=0;
 const schedule=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;render()})};
 svg.addEventListener("pointerdown",e=>{svg.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,pan:e.shiftKey||e.button===2||e.pointerType==="touch",moved:false,building:e.target.closest("[data-building-id]")?.getAttribute("data-building-id")}});
 svg.addEventListener("pointermove",e=>{if(!pointer)return;const d=pointer,dx=e.clientX-d.px,dy=e.clientY-d.py;d.moved||=Math.hypot(e.clientX-d.x,e.clientY-d.y)>4;if(d.moved){if(d.pan){const r=svg.getBoundingClientRect(),px=dx*1200/r.width/camera.scale,py=-dy*760/r.height/(camera.scale*Math.sin(camera.elev*Math.PI/180)),a=camera.yaw*Math.PI/180;camera.cx-=Math.cos(a)*px+Math.sin(a)*py;camera.cy-=-Math.sin(a)*px+Math.cos(a)*py}else{camera.yaw+=dx*.25;camera.elev=clamp(camera.elev-dy*.18,15,85)}mapFast=true;schedule()}d.px=e.clientX;d.py=e.clientY});
 svg.addEventListener("pointerup",()=>{if(pointer?.moved){mapFast=false;schedule()}else if(pointer?.building){selected=byGeo.get(pointer.building);if(selected){onSelect(selected);render()}}pointer=null});svg.addEventListener("pointercancel",()=>{pointer=null;mapFast=false;render()});svg.addEventListener("contextmenu",e=>e.preventDefault());svg.addEventListener("wheel",e=>{e.preventDefault();self.zoom(Math.exp(e.deltaY*.0013))},{passive:false});
 this.loadMap=async()=>{[this.map,this.suites]=await Promise.all(["./map-data.json","./suite-geometry.json"].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error("Geometry unavailable");return r.json()})));for(const b of this.map.buildings){b._bounds=bounds(b.outer);byGeo.set(b.id,b)}for(const r of [...this.map.areas,...this.map.roads])r._bounds=bounds(r.pts);render();return this.map};
 this.focus=id=>{if(this.mode!=="city")this.showCity();const b=byGeo.get(id);if(!b)return;camera.cx=b.center[0];camera.cy=b.center[1];camera.scale=clamp(360/(Math.max(...[b._bounds[1]-b._bounds[0],b._bounds[3]-b._bounds[2],b.height])*1.2),.3,3.5);if(id==="w460703779")camera.scale=2.5;if(id==="w454857501")camera.scale=1.92;if(id==="w230401645")camera.scale=2.4;selected=b;render();onSelect(b)};
 this.home=()=>{if(this.mode==="office"){office.home();return}Object.assign(camera,{yaw:24,elev:37,scale:1.92,cx:46,cy:-2});render()};
 this.zoom=f=>{if(this.mode==="office"){office.zoom(f);return}camera.scale=clamp(camera.scale/f,.04,5);mapFast=false;render()};
 this.showOffice=layout=>{if(!office){const probe=document.createElement("canvas");if(probe.getContext("webgl2")){try{office=new Stage(canvas,()=>{})}catch{office=new PlanStage(canvas,()=>{})}}else office=new PlanStage(canvas,()=>{});office.map=this.map;office.suites=this.suites;}svg.hidden=true;svg.style.display="none";office.canvas.hidden=false;office.canvas.style.display="block";this.mode="office";office.showOffice(layout);this.suite=office.suite};
 this.showCity=()=>{if(office){office.canvas.hidden=true;office.canvas.style.display="none"}svg.hidden=false;svg.style.display="block";this.mode="city";render()};
 this.room=i=>office?.room(i);this.move=(x,z)=>office?.move(x,z);
 }
}