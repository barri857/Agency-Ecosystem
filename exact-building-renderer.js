/* Exact original public architecture rendering, visual functions only. No account/task links. */
export function exactBuildingRenderer(ctx){
const {P,pt,proj,poly,path,line,node,pd,multiPath,ring,signed,circle,inside,world,camera,detailScale,centerSphere,byGeo,$,localVisible,LIBRARY_SITE,mosqueGeo,mosqueParts,data}=ctx; const mapFast=Boolean(ctx.mapFast); const ARCHITECTURE_SOURCES={}; function hash(n){let v=0;for(let c of String(n))v=(v*31+c.charCodeAt(0))>>>0;return v;}
const CENTRAL_PALETTES={
"esil-riverside":["#d8c8ad","#405461","#c0af90","#e2d3bb","#b99850","esil"],
"dara":["#b5aa9b","#4f7188","#7f8e94","#e0d7c7","#c6a46d","vertical"],
"dara-office":["#d9d1c5","#4d788e","#677a82","#eee7dc","#b2a38c","vertical"],
"ktz":["#244958","#305a76","#385761","#7697ac","#8799a7","curtain"],
"emerald":["#467b75","#36766e","#647d7d","#92ada7","#b6b298","horizontal"],
"northern":["#3c7475","#32656d","#71918d","#adc1ba","#6d9697","horizontal"],
"transport":["#805b3a","#79563b","#a28e73","#b8a18b","#d6c6ad","curtain"],
"transport-base":["#a3b9b5","#397979","#bec6c1","#c7d2cb","#90aaa8","horizontal"],
"transport-spire":["#dfded3","#b4b7ad","#e2e2d7","#e5e4db","#bfbfb0","horizontal"],
"media":["#405159","#4d6470","#465963","#9baab0","#83949a","curtain"],
"media-slab":["#263740","#263740","#3d4d53","#56636a","#81939b","horizontal"],
"talan":["#b5a48b","#4d6572","#92928a","#dac8aa","#c6ae8c","vertical"],
"moscow":["#435f69","#2b4d56","#94a3a0","#deddd4","#d5e4dd","liner"],
"petersburg":["#b2b3a7","#4c6d78","#919c9d","#d8ddd3","#a9bab8","vertical"],
"beijing":["#d4c6a1","#47717a","#2f6a73","#e8d5ac","#b97d43","beijing"],
"stone":["#c7c2b1","#5d7580","#97a2a0","#d5d4cb","#9f8f77","vertical"],
"neighbor-glass":["#81949c","#416172","#9ca6a8","#bec9c8","#b4bfbc","curtain"],
"neighbor-stone":["#b7b8ac","#546d77","#9aa5a1","#cdd4cb","#b4c2be","vertical"]};
function centralInset(a,c,scale=1,shift=[0,0]){return ring(a).map(([x,y])=>[c[0]+(x-c[0])*scale+shift[0],c[1]+(y-c[1])*scale+shift[1]]);}
function centralTalanParts(b){const specs=[{id:'talan-office-ref',outer:roundedRect(1156,3924,35,32,-14,4),height:146,levels:30},{id:'talan-hotel-ref',outer:roundedRect(1118,3982,33,33,-14,4),height:120,levels:25}];return specs.filter(p=>p.outer.every(q=>inside(q[0],q[1],b.outer))).map(p=>({...p,style:'talan',estimatedFootprint:true}));}
function centralParts(b){return b.id==='r8205731'?centralTalanParts(b):b.centralReference.parts;}
function centralPrism(g,a,z0,z1,lv,style,top=null,id="",cap=true){
 const [wall,glass,roof,trim,accent,mode]=CENTRAL_PALETTES[style]||CENTRAL_PALETTES.stone;
 a=ring(a);top=top?ring(top):a;if(a.length!==top.length||!a.length||z1<=z0)return;
 if(signed(proj(a,z0))<0){a=[...a].reverse();top=[...top].reverse();}
 const layer=node("g",{"data-central-part":id,"data-central-material":style},g),h=z1-z0,low=mapFast||detailScale()<.51;
 const fl=Math.max(1,Math.min(low?4:detailScale()<.9?18:55,Number(lv)||Math.round(h/3.4)));
 const faces=[];for(let i=0;i<a.length;i++){let j=(i+1)%a.length;if(P(...a[j],z0)[0]>=P(...a[i],z0)[0]-.003)continue;const len=Math.hypot(a[j][0]-a[i][0],a[j][1]-a[i][1]);if(len>.12)faces.push({i,j,len,depth:(P(...a[i],z0)[1]+P(...a[j],z0)[1])/2});}faces.sort((a,b)=>a.depth-b.depth);
 for(const {i,j,len} of faces){const A=a[i],B=a[j],C=top[j],D=top[i],k=wallLight(A,B),t=(u,v)=>P((A[0]+(B[0]-A[0])*u)*(1-v)+(D[0]+(C[0]-D[0])*u)*v,(A[1]+(B[1]-A[1])*u)*(1-v)+(D[1]+(C[1]-D[1])*u)*v,z0+h*v),shape=(u,v,s,w)=>[t(u,s),t(v,s),t(v,w),t(u,w)],add=(u,v,s,w,c)=>poly(shape(u,v,s,w),{fill:shadeColor(c,k),stroke:"none"},layer);
  add(0,1,0,1,wall);
  if(mode==="esil"){const n=Math.max(1,Math.round(len/3.1));let windows="";for(let f=0;f<fl;f++)for(let j=0;j<n;j++){const u=(j+.25)/n,v=(j+.75)/n,lo=(f+.17)/fl,hi=(f+.78)/fl;windows+="M"+shape(u,v,lo,hi).map(pt).join(" L")+"Z";}path(windows,{fill:shadeColor(glass,k),stroke:"none"},layer);if(h>11){for(let j=1;j<n;j+=3)add((j-.09)/n,(j+.09)/n,.08,.90,"#bca987");}if(h<8&&len>5){let arches="";for(let j=0;j<n;j++){const u=(j+.18)/n,v=(j+.82)/n,m=(u+v)/2;arches+="M"+pt(t(u,.12))+" L"+pt(t(u,.60))+" Q"+pt(t(m,1.00))+" "+pt(t(v,.60))+" L"+pt(t(v,.12))+"Z";}path(arches,{fill:shadeColor(glass,k),stroke:shadeColor(accent,k),"stroke-width":.23},layer);}}
  else if(mode==="beijing"&&h>45){let windows="";const n=Math.max(1,Math.round(len/3.3));for(let f=0;f<fl;f++)for(let j=0;j<n;j++)windows+="M"+shape((j+.24)/n,(j+.76)/n,(f+.21)/fl,(f+.76)/fl).map(pt).join(" L")+"Z";path(windows,{fill:shadeColor(glass,k),stroke:"none"},layer);for(let f=7;f<fl;f+=8)add(0,1,f/fl-.007,f/fl+.007,roof);}
  else {add(.012,.988,.012,.988,glass);let bands="",vertical="";const broad=mode==="vertical",n=Math.max(1,Math.min(25,Math.round(len/(broad?3.2:4.8))));for(let f=1;f<fl;f++){let v=f/fl,th=Math.min(broad?.26:mode==="liner"?.75:mode==="horizontal"?.43:.20,h/fl*.25)/h;bands+="M"+shape(0,1,v-th,v+th).map(pt).join(" L")+"Z";}if(broad||mode==="curtain"){for(let j=1;j<n;j++){let u=j/n,w=Math.min(broad?.28:.11,len/n*.15)/len;vertical+="M"+shape(u-w,u+w,0,1).map(pt).join(" L")+"Z";}}if(bands)path(bands,{fill:shadeColor(trim,k),stroke:"none"},layer);if(vertical)path(vertical,{fill:shadeColor(broad?trim:accent,k),stroke:"none"},layer);
   if(style==="dara"&&h>40){add(0,1,.86,.868,accent);add(0,1,.945,.985,"#5a666a");}if(style==="dara-office")add(0,1,.88,1,"#707d82");if(style==="emerald"&&len>10){add(.035,.075,0,1,accent);add(.925,.965,0,1,accent);}
   if(mode==="liner"&&len>25&&h>30){let arc="M"+pt(t(.06,.95));for(let j=1;j<=28;j++){let u=j/28,s=.06+.88*u,v=.22+.73*Math.pow(2*u-1,2);arc+=" L"+pt(t(s,v));}path(arc,{fill:"none",stroke:shadeColor("#f0efe6",k),"stroke-width":1.6},layer);add(.19,.81,.92,.985,"#202e35");}}
 }
 if(cap)path(pd(top,z1),{fill:roof,stroke:trim,"stroke-width":low?.22:.58,"stroke-linejoin":"round"},layer);
 if(!low&&h>20&&["dara","talan","media"].includes(style)){const center=average(top),inset=centralInset(top,center,.86);path(pd(top,z1+.06)+pd(inset,z1+.06),{fill:trim,"fill-rule":"evenodd",stroke:"none"},layer);}
}
// Original, source-guided skyline silhouettes. Ground rings and verified total heights unchanged.
function skylineAxis(q){let c=average(q),xx=0,yy=0,xy=0;for(const p of q){const x=p[0]-c[0],y=p[1]-c[1];xx+=x*x;yy+=y*y;xy+=x*y;}let theta=.5*Math.atan2(2*xy,xx-yy);let u=[Math.cos(theta),Math.sin(theta)];if(u[1]<0)u=u.map(x=>-x);return u;}
function skylineProfileCrown(g,q,base,topHeights,style,id){q=ring(q);let z=topHeights;if(signed(proj(q,base))<0){q=[...q].reverse();z=[...z].reverse();}const [wall,glass,roof,trim,accent]=CENTRAL_PALETTES[style];const layer=node("g",{"data-skyline-detail":id},g),faces=[];for(let i=0;i<q.length;i++){const j=(i+1)%q.length,A=q[i],B=q[j];if(P(...B,base)[0]>=P(...A,base)[0]-.003)continue;faces.push({i,j,depth:(P(...A,base)[1]+P(...B,base)[1])/2});}faces.sort((a,b)=>a.depth-b.depth);for(const {i,j} of faces){const A=q[i],B=q[j],k=wallLight(A,B),a=P(...A,base),b=P(...B,base),c=P(...B,z[j]),d=P(...A,z[i]);poly([a,b,c,d],{fill:shadeColor(glass,k),stroke:shadeColor(wall,k),"stroke-width":.22},layer);let lines="";for(let floor=base+3.4;floor<Math.max(z[i],z[j])-.2;floor+=3.4){if(floor>=Math.min(z[i],z[j]))break;lines+="M"+pt(P(...A,floor))+" L"+pt(P(...B,floor));}if(lines)path(lines,{fill:"none",stroke:shadeColor(trim,k),"stroke-width":.22},layer);}poly(q.map((p,i)=>P(...p,z[i])),{fill:roof,stroke:trim,"stroke-width":.4},layer);}
function skylineKtz(g,q,start,h,lv,id){const C=average(q),u=skylineAxis(q),vals=q.map(v=>(v[0]-C[0])*u[0]+(v[1]-C[1])*u[1]),lo=Math.min(...vals),hi=Math.max(...vals),base=h-24;centralPrism(g,q,start,base,Math.max(1,lv-6-Math.round(start/4)),"ktz",null,id+"-body",false);let Z=vals.map(v=>{let t=(v-lo)/(hi-lo||1);return h-20+20*Math.sqrt(Math.max(0,1-(2*t-1)**2));});Z=Z.map(z=>z+h-Math.max(...Z));skylineProfileCrown(g,q,base,Z,"ktz",id+"-curved-roof");}
function skylineNorthern(g,q,start,h,lv,id){const C=average(q),u=skylineAxis(q),v=[-u[1],u[0]],N=13,span=h-start,dir=id.endsWith("852")?-1:1,shift=t=>{let d=dir*3.6*Math.sin(Math.PI*t)*Math.sin(2*Math.PI*t);return [v[0]*d,v[1]*d];},outline=t=>centralInset(q,C,1-.075*Math.sin(Math.PI*t),shift(t));let old=q;for(let j=1;j<=N;j++){let t=j/N,next=outline(t);centralPrism(g,old,start+span*(j-1)/N,start+span*t,Math.max(2,Math.round((lv-Math.round(start/4))/N)),"northern",next,id+"-wave-"+j,j===N);old=next;} }
function skylineTransport(g,q,start,h,lv,id){const C=average(q),u=skylineAxis(q),vals=q.map(v=>(v[0]-C[0])*u[0]+(v[1]-C[1])*u[1]),lo=Math.min(...vals),hi=Math.max(...vals),lower=start+27,body=112,base=h-25;centralPrism(g,q,start,lower,7,"transport-base",null,id+"-silver-base",false);centralPrism(g,q,lower,body,Math.max(1,lv-10),"transport",null,id+"-bronze-sail",false);skylineProfileCrown(g,q,body,vals.map(v=>body+5+(base-body-5)*(v-lo)/(hi-lo||1)),"transport",id+"-sloping-crown");const target=q[vals.indexOf(hi)],D=[C[0]+(target[0]-C[0])*.65,C[1]+(target[1]-C[1])*.65],spine=roundedRect(D[0],D[1],6.6,7,Math.atan2(u[1],u[0])*180/Math.PI,1);centralPrism(g,spine,start,base+15,Math.max(1,lv),"transport-base",null,id+"-vertical-spine",false);centralPrism(g,spine,base+15,base+20,1,"transport-base",centralInset(spine,D,.38),id+"-head",true);const tip=centralInset(spine,D,.11);centralPrism(g,tip,base+20,h,1,"transport-spire",centralInset(tip,D,.07),id+"-spire");}
function skylineMedia(g,q,start,h,lv,id){const C=average(q);centralPrism(g,q,start,h-1,Math.max(1,lv-Math.round(start/4)),"media",null,id+"-glass-body");const slab=centralInset(q,C,1.07),n=11;for(let j=1;j<=n;j++){const z=start+(h-start)*j/(n+1);centralPrism(g,slab,z,z+.6,1,"media-slab",null,id+"-projecting-fin-"+j,false);}centralPrism(g,slab,h-1,h,1,"media-slab",null,id+"-parapet");}

function skylineMediaScreens(g,q,h){q=ring(q);if(signed(proj(q,0))<0)q=[...q].reverse();const layer=node("g",{"data-skyline-media-screen-bank":"Four source-confirmed screens, approximate boulevard-facing placement; inactive"},g);for(let i=0;i<q.length;i++){const A=q[i],B=q[(i+1)%q.length],Y=(A[1]+B[1])/2,len=Math.hypot(A[0]-B[0],A[1]-B[1]);if(Y>4614||len<22||P(...B,0)[0]>=P(...A,0)[0]||Math.abs(A[0]-B[0])<22)continue;let count=len>65?3:1;for(let j=0;j<count;j++){const a=(j+.08)/count,b=(j+.92)/count,T=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z);poly([T(a,5.4),T(b,5.4),T(b,h-2),T(a,h-2)],{fill:"#233943",stroke:"#677e87","stroke-width":.6},layer);}}}

function drawCentralBuilding(b,g){const R=b.centralReference,a=ring(b.outer),z=R.base,style=R.style;g.setAttribute("data-central-reference",b.id);g.setAttribute("data-central-style",style);
 if(!R.parts.length&&b.id!=="r8205731"){const q=style==="dara"?roundCorners(a,.08):a;centralPrism(g,q,0,R.height,R.levels,style,null,b.id);return;}
 if(z>0)centralPrism(g,a,0,z,Math.max(1,Math.round(z/4)),style==="beijing"||style==="emerald"?"stone":style,null,b.id+"-podium");
 if(style==="media")skylineMediaScreens(g,a,z);
 const parts=centralParts(b).slice().sort((p,q)=>P(...average(ring(p.outer)))[1]-P(...average(ring(q.outer)))[1]);
 for(const p of parts){let q=ring(p.outer),C=average(q),h=p.height,st=p.style||style,start=p.z0??z,lv=Number(p.levels)||Math.round(h/3.3);if(h<=start)continue;
  if(st==="emerald"){let frac=Math.min(.86,Math.max(.75,32/lv)),split=h*frac,other=b.id==="w289011351"?[467,4585]:[552,4639],axis=[0,1],longest=0;for(let i=0;i<q.length;i++){const a=q[i],d=q[(i+1)%q.length],dx=d[0]-a[0],dy=d[1]-a[1],l=Math.hypot(dx,dy);if(l>longest){longest=l;axis=[dx/l,dy/l];}}if((C[0]-other[0])*axis[0]+(C[1]-other[1])*axis[1]<0)axis=axis.map(v=>-v);const dots=q.map(v=>(v[0]-C[0])*axis[0]+(v[1]-C[1])*axis[1]),lo=Math.min(...dots),hi=Math.max(...dots),widen=b.id==="w289011351"?15:12,top=q.map((v,i)=>{let t=(dots[i]-lo)/(hi-lo||1);return[v[0]+axis[0]*widen*t*t,v[1]+axis[1]*widen*t*t];});const crown=centralInset(top,average(top),.83);centralPrism(g,q,start,split,Math.round(lv*frac),st,null,p.id+"-lower",false);centralPrism(g,q,split,h-2.7,Math.max(4,Math.round(lv*(1-frac))),st,top,p.id+"-widened",true);centralPrism(g,crown,h-2.7,h,1,st,null,p.id+"-crown");}
  else if(st==="esil-riverside"){const band=h-6.7,crown=centralInset(q,C,.83);centralPrism(g,q,start,band,Math.max(1,lv-4),st,null,p.id+"-body");centralPrism(g,crown,band,h,2,"esil-riverside",null,p.id+"-setback");for(let i=0;i<crown.length;i++){const A=crown[i],B=crown[(i+1)%crown.length];if(Math.hypot(B[0]-A[0],B[1]-A[1])<7||P(...B,band)[0]>=P(...A,band)[0])continue;const u=.12,v=.87,t=(s,z)=>P(A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s,z);poly([t(u,h-4.3),t(v,h-4.3),t(v,h-.08),t(u,h-.08)],{fill:shadeColor("#bd914a",wallLight(A,B)),stroke:"none"},g);}if(b.id==="w918231290"&&lv===15){const c=average(crown),z=h,ax=[.67,.74],ay=[-.74,.67],Q=(u,v,w)=>P(c[0]+u*ax[0]+v*ay[0],c[1]+u*ax[1]+v*ay[1],z+w),G=node("g",{"data-esil-pegasus":"Original simplified 8m golden winged horse, approximate low riverward roof"},g),gold="#c59b48";node("title",{},G).textContent="Golden Pegasus, BI 8m. Original silhouette; approximate placement from BI brochure p3.";const F=(v,col)=>poly(v.map(a=>Q(...a)),{fill:col,stroke:"#9d773a","stroke-width":.15},G);F([[-2.8,0,2.4],[-1.2,-.6,4.3],[1.6,-.5,4.1],[2.6,.1,3.8],[1.2,.7,2.4],[-1.7,.7,2.1]],gold);F([[1.5,.1,3.8],[2.1,.1,6.1],[3.1,.1,6.9],[3.8,.1,6.1],[2.9,.1,5.8],[2.6,.2,3.6]],"#e4ba5c");F([[-.6,.4,3.7],[-2.3,3.1,6.3],[-5.3,5.0,8],[-4.2,3.0,5.2],[-2.3,1.8,4.6]],"#e1b85e");F([[-.8,-.4,3.7],[-2.3,-3.1,6.1],[-5.3,-5.0,7.5],[-4.0,-3.4,5.1],[-2.2,-1.9,4.5]],"#b2863c");for(let u of [-1.8,1.1])for(let v of [-.4,.4])F([[u,v,2.6],[u+.35,v,2.6],[u+.2,v+.15,.05],[u-.23,v+.12,.05]],gold);F([[-2.4,0,3.4],[-4.4,0,4.3],[-3.5,0,2.0],[-2.6,0,2.6]],"#a67f3c");}}
  else if(st==="ktz")skylineKtz(g,q,start,h,lv,p.id);
  else if(st==="northern")skylineNorthern(g,q,start,h,lv,p.id);
  else if(st==="transport")skylineTransport(g,q,start,R.height,lv,p.id);
  else if(st==="media")skylineMedia(g,q,start,h,lv,p.id);
  else if(st==="beijing"){centralPrism(g,q,start,h,lv,st,null,p.id);const t1=centralInset(q,C,.83),t2=centralInset(q,C,.62),t3=centralInset(q,C,.36);centralPrism(g,q,h,h+4,1,"beijing",t1,p.id+"-roof1");centralPrism(g,t1,h+4,h+8,1,"beijing",t2,p.id+"-roof2");centralPrism(g,t2,h+8,h+14,1,"beijing",t3,p.id+"-roof3");}
  else centralPrism(g,q,start,h,Math.max(1,lv-Math.round(start/4)),st,null,p.id);
 }
}
function annotationFacade(b,g,h){
 const st=b.archStyle,typ=st.kind,classic=typ.startsWith("city-romance-"),a=ring(b.outer),holes=(b.holes||[]).map(ring),lv=Math.max(1,Number(b.levels)||Math.round(h/3.3)),n=Math.max(1,Math.min(lv,detailScale()<.7?5:26));
 const outline=multiPath(a,holes,h),fs=[];
 for(let k=0;k<=holes.length;k++){let q=k===0?a:holes[k-1];let z=proj(q);if(Math.sign(signed(z))!==(k===0?1:-1))q=[...q].reverse();for(let i=0;i<q.length;i++){let j=(i+1)%q.length,A=q[i],B=q[j],p=P(...A),r=P(...B),len=Math.hypot(B[0]-A[0],B[1]-A[1]);if(r[0]<p[0]-.005&&len>.4)fs.push({A,B,len,d:(p[1]+r[1])/2,inner:k>0});}}fs.sort((a,b)=>a.d-b.d);
 for(const {A,B,len,inner} of fs){const k=wallLight(A,B,inner),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),box=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);box(0,1,0,h,st.wall);let f=h/n,bays=Math.max(1,Math.min(24,Math.round(len/(classic?3.1:3.3)))),wins="",trims="",rails="";
  if(typ==="botanical-parkside"&&h>15){for(let i=0;i<bays;i++){let u=i/bays,v=(i+1)/bays;if(i%3===1)box(u+.10/bays,v-.1/bays,Math.min(5,h*.2),h*.69,"#b27957");else if(i%3===2)box(u+.12/bays,v-.12/bays,4,h*.72,"#80919b");}box(0,1,0,Math.min(6,h*.18),"#b7b3a5");}
  if(typ==="botanical-sensata"){for(let i=0;i<bays;i++){let u=i/bays,v=(i+1)/bays;if(i%6===2||i%6===3)box(u,v,3.5,h-.6,"#c6aa71");if(i%6===5)box(u,v,h*.76,h-.5,"#9a9182");}box(0,1,h-1,h,"#645e58");}
  if(typ==="city-romance-austria"){box(0,1,0,Math.min(5,h*.22),"#bcb7a9");box(0,1,h*0.79,h-.25,"#50817f");}
  for(let i=0;i<n;i++)for(let j=0;j<bays;j++){let z=(i+.24)*f,w=(i+.78)*f,u=(j+.22)/bays,v=(j+.78)/bays;if(typ==="city-romance-austria"&&i>=n-2){u=(j+.07)/bays;v=(j+.93)/bays;}if(typ==="botanical-parkside"||typ==="botanical-dream"){u=(j+.17)/bays;v=(j+.83)/bays;}
   wins+="M"+[at(u,z),at(v,z),at(v,w),at(u,w)].map(pt).join(" L")+"Z";
   if(classic&&i>=1){trims+="M"+pt(at(u-.05/bays,w+.10))+" L"+pt(at(v+.05/bays,w+.10));}if(typ==="botanical-sensata"&&i%3===1&&j%6===3){rails+="M"+[at(u-.035/bays,z-.13),at(v+.035/bays,z-.13),at(v+.035/bays,w+.13),at(u-.035/bays,w+.13)].map(pt).join(" L")+"Z";}}
  if(rails)path(rails,{fill:"#b84e32",stroke:"none"},g);if(wins)path(wins,{fill:shadeColor(st.glass,k),stroke:"none"},g);if(trims)path(trims,{fill:"none",stroke:shadeColor(st.accent,k),"stroke-width":.5},g);
  if(classic||typ==="botanical-vivere"){box(0,1,0,Math.min(2.7,h*.13),st.accent);for(let i=2;i<n;i+=3){let z=i*f;box(0,1,z-.15,z+.15,st.accent);}box(0,1,h-.35,h,st.accent);}
  if(classic&&len>8&&detailScale()>.85&&!inner){for(let i=0;i<bays;i+=3){const u=(i+.035)/bays,v=Math.min(1,(i+.09)/bays);box(u,v,Math.min(3,h*.2),h-.5,st.accent);}}
 }
 path(outline,{fill:st.roof,stroke:st.accent,"stroke-width":.55,"fill-rule":"evenodd"},g);
 if(classic&&!mapFast&&detailScale()>.8){const c=average(a),inset=a.map(q=>[c[0]+(q[0]-c[0])*.92,c[1]+(q[1]-c[1])*.92]);path(pd(a,h+.04)+pd(inset,h+.04),{fill:st.accent,"fill-rule":"evenodd",opacity:.55},g);
  // Roof vocabulary is a reference-guided visual, not an exact reconstructed roof survey.
  if(["city-romance-london","city-romance-holland","city-romance-french"].includes(typ)){for(const {A,B,len,inner} of fs){if(inner||len<10)continue;let c=[(A[0]+B[0])/2,(A[1]+B[1])/2],w=Math.min(.26,5/len),l=[c[0]-(B[0]-A[0])*w,c[1]-(B[1]-A[1])*w],r=[c[0]+(B[0]-A[0])*w,c[1]+(B[1]-A[1])*w];poly([P(...l,h),P(...r,h),P(...c,h+Math.min(2.6,h*.09))],{fill:shadeColor(st.roof,wallLight(A,B)),stroke:st.accent,"stroke-width":.55,"data-annotation-roof":"reference-gable"},g);}}
 }
}
function roundedRect(cx,cy,w,d,ang,r=4){
 let a=ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a),pts=[];
 r=Math.min(r,w/2,d/2);
 for(let [x,y,start] of [[w/2-r,-d/2+r,-90],[w/2-r,d/2-r,0],[-w/2+r,d/2-r,90],[-w/2+r,-d/2+r,180]])for(let j=0;j<=5;j++){let u=(start+j*18)*Math.PI/180,xx=x+r*Math.cos(u),yy=y+r*Math.sin(u);pts.push([cx+c*xx-s*yy,cy+s*xx+c*yy]);}
 return pts;
}
function roundCorners(a,r=.14){
 let q=ring(a),out=[];
 for(let i=0;i<q.length;i++){
  const prev=q[(i+q.length-1)%q.length],p=q[i],next=q[(i+1)%q.length],x=[p[0]+(prev[0]-p[0])*r,p[1]+(prev[1]-p[1])*r],y=[p[0]+(next[0]-p[0])*r,p[1]+(next[1]-p[1])*r];
  for(let k=0;k<5;k++){let t=k/4;out.push([(1-t)*(1-t)*x[0]+2*t*(1-t)*p[0]+t*t*y[0],(1-t)*(1-t)*x[1]+2*t*(1-t)*p[1]+t*t*y[1]]);}
 }
 return out;
}
function average(a){return a.reduce((v,q)=>[v[0]+q[0]/a.length,v[1]+q[1]/a.length],[0,0]);}
function shadeColor(hex,k){
 let n=parseInt(hex.replace("#",""),16),c=[n>>16&255,n>>8&255,n&255];
 return "#"+c.map(x=>Math.max(0,Math.min(255,Math.round(x*k))).toString(16).padStart(2,"0")).join("");
}
function wallLight(a,b,inner=false){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 return (inner?.70:.78)+.25*Math.max(0,nx*(-.67)+ny*.74);}
function fastFacade(b,g,h){
 const outer=ring(b.outer),holes=(b.holes||[]).map(ring);let walls="";
 for(let i=0;i<1+holes.length;i++){let a=i===0?outer:holes[i-1],base=proj(a);if(Math.sign(signed(base))!==(i===0?1:-1)){a=[...a].reverse();base=proj(a);}const top=proj(a,h);for(let k=0;k<a.length;k++){let j=(k+1)%a.length;if(base[j][0]>=base[k][0])continue;walls+="M"+[base[k],base[j],top[j],top[k]].map(pt).join(" L")+"Z";}}
 if(walls)path(walls,{fill:b.main?"#b8ab92":b.archStyle?.wall||"#687e87",stroke:"none"},g);
 path(multiPath(outer,holes,h),{fill:b.archStyle?.roof||(b.main?"#526a7b":"#4f6676"),"fill-rule":"evenodd",stroke:"#7d9097","stroke-width":.4},g);
}
function namedRoofDetail(b,g,h){const typ=b.archStyle?.kind;if(!typ||detailScale()<.85||mapFast)return;const a=ring(b.outer),c=b.center;
 function prism(q,z,top,wall){for(let i=0;i<q.length;i++){let j=(i+1)%q.length;poly([P(...q[i],h),P(...q[j],h),P(...q[j],z),P(...q[i],z)],{fill:wall,stroke:"none"},g);}path(pd(q,z),{fill:top,stroke:"#81959d","stroke-width":.35},g);}
 if(typ==="mega"){let cov=0,vx=0,vy=0;for(let q of a){let x=q[0]-c[0],y=q[1]-c[1];cov+=x*y;vx+=x*x;vy+=y*y;}let ang=.5*Math.atan2(2*cov,vx-vy),axis=[Math.cos(ang),Math.sin(ang)],norm=[-axis[1],axis[0]],projA=a.map(q=>(q[0]-c[0])*axis[0]+(q[1]-c[1])*axis[1]),projB=a.map(q=>(q[0]-c[0])*norm[0]+(q[1]-c[1])*norm[1]),L=Math.max(...projA)-Math.min(...projA),W=Math.max(...projB)-Math.min(...projB);
 for(let side of [-1,1]){let x=c[0]+axis[0]*side*L*.21,y=c[1]+axis[1]*side*L*.21;let q=Array.from({length:40},(_,i)=>{let t=i*2*Math.PI/40;return[x+axis[0]*Math.cos(t)*L*.15+norm[0]*Math.sin(t)*W*.13,y+axis[1]*Math.cos(t)*L*.15+norm[1]*Math.sin(t)*W*.13];});if(q.every(p=>inside(p[0],p[1],a)))path(pd(q,h+.17),{fill:"#648896","fill-opacity":.78,stroke:"#d0dade","stroke-width":.8},g);}
 }
 if(typ==="park-exclusive"){for(let k of [1,2]){let q=a.map(p=>[c[0]+(p[0]-c[0])*(1-k*.13),c[1]+(p[1]-c[1])*(1-k*.13)]);prism(q,h+k*1.1,"#b4bdb8","#9caaa8");}}
 if(typ==="expo-b2"||typ==="congress"){let q=a.map(p=>[c[0]+(p[0]-c[0])*.84,c[1]+(p[1]-c[1])*.84]);path(pd(q,h+.15),{fill:"#8198a4","fill-opacity":.38,stroke:"#a9b6be","stroke-width":.6},g);}
 if(typ==="nexpo-grand"){const inset=a.map(p=>[c[0]+(p[0]-c[0])*.79,c[1]+(p[1]-c[1])*.79]);path(pd(a,h+.06)+pd(inset,h+.06),{fill:"#ece7db","fill-rule":"evenodd",stroke:"#afb5b2","stroke-width":.6},g);const plant=inset.map(p=>[c[0]+(p[0]-c[0])*.58,c[1]+(p[1]-c[1])*.58]);prism(plant,h+(Number(b.levels)>9?1.8:.9),"#9ea9ab","#c1c6c2");}
 if(typ==="greenhouse"){for(let k=1;k<10;k++){let xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),x=Math.min(...xs)+k*(Math.max(...xs)-Math.min(...xs))/10,pts=[[x,Math.min(...ys)],[x,Math.max(...ys)]];if(pts.every(p=>inside(p[0],p[1],a)))line(P(...pts[0],h+.1),P(...pts[1],h+.1),{stroke:"#d9e0d7","stroke-width":.5},g);}}
}
function visionFacade(b,g,h){
 const a=ring(b.outer),faces=[];let pp=proj(a),outer=signed(pp)<0?[...a].reverse():a;
 for(let i=0;i<outer.length;i++){let q=outer[i],r=outer[(i+1)%outer.length],p=P(...q),t=P(...r);if(t[0]>=p[0]-.005)continue;let len=Math.hypot(r[0]-q[0],r[1]-q[1]);if(len<.4)continue;faces.push({q,r,len,depth:(p[1]+t[1])/2});}faces.sort((a,b)=>a.depth-b.depth);
 const num=Number(b.levels)||9,base=b.visionArcade?h:6.6;
 for(const {q,r,len} of faces){const k=wallLight(q,r),at=(u,z)=>P(q[0]+(r[0]-q[0])*u,q[1]+(r[1]-q[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);
  quad(0,1,0,h,"#dcd9ca");quad(0,1,0,base,"#b6ac99");
  const bays=Math.max(1,Math.round(len/3.7));let arch="",mull="",horizontal="";
  // Two-storey stone portal arches, continuous along real arcade and street bases.
  for(let i=0;i<bays;i++){let u=(i+.10)/bays,v=(i+.90)/bays,mid=(u+v)/2,rad=(v-u)/2,pts=[at(u,.45),at(u,base-2.35)];for(let j=0;j<=10;j++){let ang=Math.PI-j*Math.PI/10;pts.push(at(mid+Math.cos(ang)*rad,base-2.35+Math.sin(ang)*1.55));}pts.push(at(v,.45));arch+="M"+pts.map(pt).join(" L")+"Z";mull+="M"+pt(at(mid,.45))+" L"+pt(at(mid,base-.8));horizontal+="M"+pt(at(u,2.8))+" L"+pt(at(v,2.8));}
  path(arch,{fill:shadeColor("#2d414e",k),stroke:shadeColor("#dfd4bd",k),"stroke-width":.52},g);path(mull+horizontal,{fill:"none",stroke:shadeColor("#9daba8",k),"stroke-width":.35},g);
  if(!b.visionArcade){let upper=h-Math.min(4,num-2)*(h-base)/(num-2),brickWidth=len>10?.70:.40;
   // Warm clinker panel insert is framed by bright ivory tower ribs; four upper levels return to ivory frame.
   quad(.5-brickWidth/2,.5+brickWidth/2,base,upper,"#af8765");quad(0,.07,base,h,"#f2ede1");quad(.93,1,base,h,"#f2ede1");quad(0,1,h-.65,h,"#e9e5d8");
   let dark="",frames="",vertical="";const floors=num-2,fh=(h-base)/floors;for(let i=0;i<floors;i++){let z=base+i*fh;for(let j=0;j<bays;j++){let u=(j+.12)/bays,v=(j+.88)/bays;dark+="M"+[at(u,z+.28),at(v,z+.28),at(v,z+fh-.30),at(u,z+fh-.30)].map(pt).join(" L")+"Z";frames+="M"+pt(at(u,z+fh-.30))+" L"+pt(at(v,z+fh-.30));vertical+="M"+pt(at((u+v)/2,z+.28))+" L"+pt(at((u+v)/2,z+fh-.30));}}
   path(dark,{fill:shadeColor("#344751",k),stroke:"none"},g);path(frames,{stroke:shadeColor("#adada6",k),fill:"none","stroke-width":.32},g);path(vertical,{stroke:shadeColor("#788c94",k),fill:"none","stroke-width":.26},g);
   for(let i=1;i<bays;i++){quad((i-.035)/bays,(i+.035)/bays,upper,h,"#e9e6d9");}
  }
 }
 path(pd(a,h),{fill:"#a9b0af",stroke:"#5e737e","stroke-width":.55},g);if(!b.visionArcade){const c=b.center,inset=a.map(p=>[c[0]+(p[0]-c[0])*.48,c[1]+(p[1]-c[1])*.48]);let z=h+1.3;for(let i=0;i<inset.length;i++){let j=(i+1)%inset.length;poly([P(...inset[i],h),P(...inset[j],h),P(...inset[j],z),P(...inset[i],z)],{fill:"#8a9b9e",stroke:"none"},g);}path(pd(inset,z),{fill:"#c0c5c0",stroke:"#829397","stroke-width":.3},g);}
}
// Source-guided architectural families use real footprints, individual level records and
// distinctive façade geometry, not a single generic stack of horizontal stripes.
function verticalResidentialFacade(b,g,h){
 const kind=b.archStyle.kind,a=ring(b.outer),p=proj(a),r=signed(p)<0?[...a].reverse():a,faces=[];
 for(let i=0;i<r.length;i++){let q=r[i],t=r[(i+1)%r.length],A=P(...q),B=P(...t);if(B[0]>=A[0]-.005)continue;let len=Math.hypot(t[0]-q[0],t[1]-q[1]);if(len>.4)faces.push({q,t,len,depth:(A[1]+B[1])/2});}faces.sort((a,b)=>a.depth-b.depth);
 const levels=Math.max(3,Number(b.levels)||3),base=Math.min(6.3,h*.23),classic=kind==="classic"||kind==="classic-style",trend=kind==="trend",city=kind==="city",warm=classic&&b.archStyle.wall==="#bd906f",brown=trend&&levels>=18;
 for(let {q,t,len} of faces){const k=wallLight(q,t),at=(u,z)=>P(q[0]+(t[0]-q[0])*u,q[1]+(t[1]-q[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g),bays=Math.max(1,Math.round(len/(classic?2.7:3.1))),floors=Math.max(1,levels-2),fh=(h-base)/floors;
  quad(0,1,0,h,warm||brown?"#ad8067":b.archStyle.wall);quad(0,1,0,base,classic?"#6d6256":trend?"#8c6955":"#9c8673");
  let baseWindows="",windows="",mullions="",lintels="";
  for(let i=0;i<bays;i++){let u=(i+.10)/bays,v=(i+.90)/bays,mid=(u+v)/2,rad=(v-u)/2,pts=[at(u,.4),at(u,base-1.8)];if(classic&&!warm){for(let j=0;j<=8;j++){let t=Math.PI-j*Math.PI/8;pts.push(at(mid+Math.cos(t)*rad,base-1.8+Math.sin(t)*1.2));}}else pts.push(at(v,base-1.1));pts.push(at(v,.4));baseWindows+="M"+pts.map(pt).join(" L")+"Z";}
  path(baseWindows,{fill:shadeColor("#30454f",k),stroke:shadeColor(classic?"#d3c6ae":"#b9b9a9",k),"stroke-width":.42},g);
  for(let f=0;f<floors;f++){let z=base+f*fh;for(let j=0;j<bays;j++){let u=(j+(warm?.25:.15))/bays,v=(j+(warm?.75:.85))/bays;let top=z+fh-.28,pts=[at(u,z+.28),at(u,top-(classic&&!warm?.25:0))];if(classic&&!warm){let mid=(u+v)/2,rad=(v-u)/2;for(let n=0;n<=5;n++){let t=Math.PI-n*Math.PI/5;pts.push(at(mid+Math.cos(t)*rad,top-.25+Math.sin(t)*.25));}}else pts.push(at(v,top));pts.push(at(v,z+.28));windows+="M"+pts.map(pt).join(" L")+"Z";mullions+="M"+pt(at((u+v)/2,z+.28))+" L"+pt(at((u+v)/2,top));if(city||trend)lintels+="M"+pt(at(u,top))+" L"+pt(at(v,top));}}
  path(windows,{fill:shadeColor("#364b59",k),stroke:"none"},g);path(mullions,{fill:"none",stroke:shadeColor("#81949a",k),"stroke-width":.27},g);if(lintels)path(lintels,{fill:"none",stroke:shadeColor("#b9bcb2",k),"stroke-width":.4},g);
  if(trend&&!brown){let z0=base+(h-base)*.33,z1=z0+Math.min(5,h*.10);quad(.05,.95,z0,z1,"#526475");}
  if(classic||trend||city){for(let i=1;i<bays;i++){let u=i/bays;quad(u-.022/bays,u+.022/bays,base,h-.25,warm||brown?"#b39478":"#efede3");}}
  quad(0,1,h-.5,h,"#c9c9bd");
 }
 path(pd(a,h),{fill:b.archStyle.roof,stroke:"#71828a","stroke-width":.5},g);const c=b.center,q=a.map(p=>[c[0]+(p[0]-c[0])*.48,c[1]+(p[1]-c[1])*.48]);if(levels>=9){let z=h+1.0;for(let i=0;i<q.length;i++){let j=(i+1)%q.length;poly([P(...q[i],h),P(...q[j],h),P(...q[j],z),P(...q[i],z)],{fill:"#889a9e",stroke:"none"},g);}path(pd(q,z),{fill:"#aab7b7",stroke:"#81949b","stroke-width":.35},g);}
}
function greenlineFacade(b,g,h){if(b.modelParts?.length){let parts=b.modelParts.slice().sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]);for(let part of parts)greenlineFacade({...b,...part,modelParts:null},g,part.height);return;}let q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,sty=b.archStyle,levels=Math.max(1,parseInt(b.levels)||Math.round(h/3.3)),base=Math.min(6.4,h*.2);for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(len/3.4)),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g),wins="",fins="";quad(0,1,0,h,sty.wall);quad(0,1,0,base,sty.base);for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n,col=sty.kind==="greenline-viva"?(j%3===1?"#d9d6c8":"#ad9374"):sty.kind==="greenline-flora"?(j%4===1?"#8b7664":"#b5b6aa"):sty.kind==="greenline-aurora"?(j%5===2?"#c9c6bc":"#7a7066"):sty.kind==="greenline-exclusive"?(j%3===1?"#9f8260":"#d7c3a4"):(j%4===1?sty.accent:sty.wall);quad(u,v,base,h-.5,col);if(/asyl-abai|qorqyt|qurmangazy/.test(sty.kind))quad(u,v,h*.5,h-.5,j%4===1?"#a44d45":sty.accent);if(sty.kind==="greenline-headliner"&&j%6===1)quad(u,v,h*.78,h-.1,"#b96f46");if(sty.kind==="greenline-vita"&&j%4===2)quad(u,v,base,h*.68,"#ab7055");quad(u+.13/n,v-.13/n,.35,base-.4,sty.glass);for(let f=2;f<levels;f++){let z=f*h/levels+.25,w=Math.min(h-.35,z+2.4);if(w>z)wins+="M"+[at(u+.14/n,z),at(v-.13/n,z),at(v-.13/n,w),at(u+.14/n,w)].map(pt).join(" L")+"Z";}if(/ualihanov|farabi/.test(sty.kind)&&j%7===2){quad(u+.08/n,v-.07/n,h*.58,h*.72,'#b73f39');quad(u+.19/n,v-.17/n,h*.59,h*.71,sty.glass);}if(sty.pattern==="pilasters")fins+="M"+[at(u,base-.08),at(u+.09/n,base-.08),at(u+.09/n,h+.6),at(u,h+.6)].map(pt).join(" L")+"Z";}if(wins)path(wins,{fill:shadeColor(sty.glass,k),stroke:"none"},g);if(fins)path(fins,{fill:shadeColor(sty.accent,k),stroke:"none"},g);quad(0,1,h-.48,h+.42,sty.accent);quad(0,1,base-.16,base+.1,sty.accent);}path(multiPath(q,b.holes||[],h),{fill:sty.roof,"fill-rule":"evenodd",stroke:"#d2d9d6","stroke-width":.45},g);}
function eastDistrictFacade(b,g,h){if(b.modelParts?.length){let parts=b.modelParts.slice().sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]);for(let part of parts){let o={...b,...part,modelParts:null};if(mapFast||detailScale()<.75)fastFacade(o,g,part.height);else eastDistrictFacade(o,g,part.height);}return;}const sty=b.archStyle,kind=sty.kind,q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,levels=Math.max(1,Number(b.levels)||Math.round(h/3.3)),base=kind==='east-sfera'?0.4:Math.min(h*.20,5.6);let detail=detailScale()>1.35;
 for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(len/(kind==='east-sfera'?3.6:4.1))),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c,extra={})=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:'none',...extra},g),wins='',rails='';quad(0,1,0,h,sty.wall);
 if(kind==='east-sfera'){quad(.02,.98,.24,h-.48,sty.glass);for(let j=0;j<n;j++){let u=j/n;quad(u,u+.047/n,.25,h-.4,sty.accent);if(j%2===0)quad(u+.17/n,u+.69/n,.55,h-.75,'#6b918e');}quad(0,1,h-.42,h+.10,sty.accent);continue;}
 quad(0,1,0,base,sty.base);for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n,segment=kind==='east-samal'?(j===0||j===n-1?'#e3dace':j%3===1?'#ac8d71':'#d0b395'):kind==='east-comfort'?(j===0||j===n-1?'#e8d5ac':'#bd9760'):kind==='east-water'?(j%4===1?'#b98452':j%2===0?'#758693':'#a3a9aa'):kind==='east-light'?(j%3===1?'#b48a55':'#d1c5af'):kind==='east-art'?(j%3===1?'#b48a63':'#c9a581'):kind==='east-sky'?(j%4===1?'#a88869':'#baa180'):kind==='east-melody'?(levels>=16?(j%3===1?'#8c7865':'#5d6871'):(j%2?'#dbd8cf':'#bfc5c2')):kind==='east-vector'?'#e5ded0':kind==='east-arai-rear'?(j%5===2?'#a77f67':j%3===1?'#d8c6af':'#e1ddd2'):kind==='east-onlysun'?(j%3===0?'#d6d6cc':'#9f9c8e'):kind==='east-onlymoon'?(j%4===1?'#b28666':j%2===0?'#d8c4aa':'#a98c74'):kind==='east-joy'?'#e1ded3':kind==='east-mod'?(j%5===1?'#aa735e':j%3===0?'#c3c7c3':'#d8d9cf'):kind==='east-nura'?(j%5===2?'#c77f35':j%4===0?'#eae9df':'#9ea5a2'):kind==='east-nova'?(j%5===2?'#cf9a4c':j%4===1?'#d0874c':j%3===0?'#8a9393':'#e1ddd0'):j%4===1?'#986e57':j%3===0?'#d9cdb7':sty.wall;quad(u,v,base,h-.28,segment);if(kind==='east-water'){if(j%3===0)quad(u,u+.16/n,base,h+.2,'#d7dace');}if(kind==='east-light'){quad(u,u+.18/n,base,h+.18,j%3===1?'#bd8f54':'#e1d9ca');}if(kind==='east-art'||kind==='east-sky'){quad(u+.13/n,v-.13/n,base,h-.4,'#8f7767');quad(u,u+.15/n,base,h+.24,kind==='east-art'?'#d0b18d':'#dbd1c0');if(kind==='east-art'){let arch=[at(u+.12/n,.30),at(v-.12/n,.30),at(v-.12/n,base*.66)];for(let j=0;j<=8;j++){let t=j/8;arch.push(at(v-.12/n-(v-u-.24/n)*t,base*.66+Math.sin(Math.PI*t)*base*.24));}arch.push(at(u+.12/n,base*.66));poly(arch,{fill:shadeColor('#455966',k),stroke:'none'},g);}}if(kind==='east-melody'){quad(u+.12/n,v-.12/n,base,h-.35,levels>=16?'#776d65':'#9f927e');quad(u,u+.15/n,base,h+.20,levels>=16?'#78838a':'#e5e4dd');}if(kind==='east-vector'){quad(u+.14/n,v-.14/n,base,h-.25,'#c4af8f');let top=h-h/levels*1.05;quad(u,v,top,h-.2,'#b29a74');}if(kind==='east-onlysun'){quad(u,v,base,Math.min(h*.26,base+5.5),'#a48769');if(j%2===0)quad(u,u+.16/n,base,h+.28,'#eeece2');}if(kind==='east-onlymoon'&&j%2===0){quad(u,u+.16/n,base,h+.21,'#ddd2bb');}if(kind==='east-joy'){let crown=h/levels*Math.min(4,levels>10?4:2);quad(u,v,h-crown,h-.28,'#586269');if(j%2===0)quad(u+.12/n,v-.12/n,h-crown,h-.45,'#a4866c');}if(kind!=='east-art')quad(u+.10/n,v-.1/n,.45,base-.35,sty.glass);for(let f=1;f<levels;f++){let z=f*h/levels+.18,w=Math.min(h-.34,z+Math.min(2.35,h/levels*.68));if(w>z){if(kind==='east-joy')quad(u+.12/n,v-.12/n,z-.23,z+.01,'#b38e68');if(kind==='east-art'||kind==='east-sky')quad(u+.09/n,v-.09/n,z-.19,z+.05,kind==='east-art'?'#d8c2a7':'#d9cbb5');if(kind==='east-melody'||kind==='east-vector')quad(u+.10/n,v-.10/n,z-.20,z+.03,kind==='east-melody'&&levels>=16?'#889298':'#eee9dc');let ins=kind==='east-samal'||kind==='east-comfort'?.22:.16;wins+='M'+[at(u+ins/n,z),at(v-ins/n,z),at(v-ins/n,w),at(u+ins/n,w)].map(pt).join(' L')+'Z';if(detail&&(kind==='east-samal'||kind==='east-comfort'||kind==='east-nura'))rails+='M'+[at(u+.17/n,z+.09),at(v-.17/n,z+.09),at(v-.17/n,z+.42),at(u+.17/n,z+.42)].map(pt).join(' L')+'Z';}}if(kind==='east-samal'&&(j===0||j===n-1||j%5===0))quad(u,u+.16/n,base,h+.35,sty.accent);if(kind==='east-mod'&&j%4===0)quad(u,u+.14/n,base,h+.32,sty.accent);if(kind==='east-nura'&&j%5===2)quad(u,v,h*.72,h-.3,'#db954a');}
 if(wins)path(wins,{fill:shadeColor(sty.glass,k),stroke:'none'},g);if(kind==='east-onlysun'){for(let f=4;f<levels;f+=4)quad(.02,.98,f*h/levels-.13,f*h/levels+.19,'#e5e3d7');quad(0,.035,base,h+.35,'#f0eee6');quad(.965,1,base,h+.35,'#f0eee6');}if(kind==='east-onlymoon'){quad(0,1,h-.55,h+.18,'#d9cdb8');}if(rails)path(rails,{fill:shadeColor('#3d4b50',k),stroke:'none'},g);quad(0,1,h-.36,h+.22,sty.accent);if(kind==='east-water'||kind==='east-light'){for(let f=1;f<levels;f++)quad(0,1,f*h/levels-.10,f*h/levels+.10,'#9aa6aa');}if(kind==='east-melody'||kind==='east-vector'){for(let f=1;f<levels;f++)quad(0,1,f*h/levels-.18,f*h/levels+.14,kind==='east-melody'&&levels>=16?'#78878d':'#e9e4d7');}if(kind==='east-samal'||kind==='east-comfort')quad(0,1,base-.13,base+.13,'#e1d7c3');if(kind==='east-comfort'){quad(0,1,h-.95,h-.62,'#e4cfaa');quad(0,.09,base,h,'#e4cfaa');quad(.91,1,base,h,'#e4cfaa');}}
 path(multiPath(q,b.holes||[],h),{fill:sty.roof,'fill-rule':'evenodd',stroke:sty.accent,'stroke-width':.48},g);if(kind==='east-sfera'){let c=b.center;let rr=q.map(p=>[c[0]+(p[0]-c[0])*.88,c[1]+(p[1]-c[1])*.88]);path(pd(rr,h+.15),{fill:'#96aca4',stroke:'#b5c6be','stroke-width':.5},g);}else if(kind==='east-comfort'){const c=b.center,inner=q.map(p=>[c[0]+(p[0]-c[0])*.82,c[1]+(p[1]-c[1])*.82]);for(let j=0;j<q.length;j++){let k=(j+1)%q.length;poly([P(...q[j],h),P(...q[k],h),P(...inner[k],h+.75),P(...inner[j],h+.75)],{fill:j%2?'#697577':'#58666a',stroke:'none'},g);}path(pd(inner,h+.75),{fill:'#748083',stroke:'#8a9491','stroke-width':.35},g);}else if(detail){const c=b.center;let rr=q.map(p=>[c[0]+(p[0]-c[0])*.88,c[1]+(p[1]-c[1])*.88]);path(pd(rr,h+.24),{fill:'none',stroke:'#b8c0bc','stroke-width':.45},g);}}
function drawDiamondPodium(b,g){const h=b.height,q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q;if(mapFast||detailScale()<.65){fastFacade(b,g,h);return;}let glass=b.diamondPart==='gallery',wall=glass?'#557587':'#b7a286',roof=glass?'#7798a6':'#b5b1a5';for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let l=Math.hypot(A[0]-B[0],A[1]-B[1]),n=Math.max(1,Math.round(l/4.5)),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:'none'},g);quad(0,1,0,h,wall);quad(.01,.99,.4,h-1.2,'#37515c');for(let j=0;j<n;j++){let u=j/n;quad(u+.06/n,u+.93/n,.6,h-1.55,j%4===0?'#5c808e':'#476875');quad(u,u+.09/n,.3,h-1.1,glass?'#9bb6bd':'#c6b795');}quad(0,1,h*.50-.2,h*.50+.24,'#d4c5ab');quad(0,1,h-1.25,h+.18,glass?'#bacbc9':'#af9878');}path(multiPath(q,[],h),{fill:roof,stroke:'#b7bdb4','stroke-width':.65,'fill-rule':'evenodd'},g);let c=b.center,inner=q.map(a=>[c[0]+(a[0]-c[0])*.88,c[1]+(a[1]-c[1])*.88]);path(pd(inner,h+.2),{fill:glass?'#7399a5':'#a6aba5',stroke:glass?'#b8d1d4':'#c4c4b6','stroke-width':.6},g);if(glass){let A=inner[0],B=inner[1],C=inner[Math.floor(inner.length/2)],D=inner[(Math.floor(inner.length/2)+1)%inner.length];for(let i=1;i<10;i++){let t=i/10;path(pd([[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],[D[0]+(C[0]-D[0])*t,D[1]+(C[1]-D[1])*t]],h+.34,false),{stroke:'#d3ddd9','stroke-width':.65,fill:'none'},g);}}}
function drawDiamondTower(b,g){const h=b.height,q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,lv=Number(b.levels)||26;if(mapFast||detailScale()<.65){fastFacade(b,g,h);return;}for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(A[0]-B[0],A[1]-B[1]),n=Math.max(1,Math.round(len/3.1)),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:'none'},g);quad(0,1,0,h,'#334c5e');let windows='';for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;quad(u+.025/n,v-.025/n,1,h-.8,j%5===1?'#55778a':j%5===2?'#415f72':'#36586d');quad(u,u+.048/n,0,h,'#8a9eaa');for(let f=1;f<lv;f++){let z=f*h/lv;windows+='M'+[at(u+.035/n,z-.10),at(v-.035/n,z-.10),at(v-.035/n,z+.08),at(u+.035/n,z+.08)].map(pt).join(' L')+'Z';}}if(windows)path(windows,{fill:shadeColor('#8498a5',k),stroke:'none'},g);let bands=b.planKind==='diamond-residential'?[.38,.70,.91]:[.72,.88];for(let f of bands){let z=h*f,w=b.planKind==='diamond-residential'?2.9:2.1;quad(0,1,z-w/2,z+w/2,'#b5c2c4');for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;poly([at(u,z-w/2+.15),at(v,z+w/2-.15),at(u+.10/n,z+w/2-.15)],{fill:shadeColor('#8e9da2',k),stroke:'none'},g);}}quad(0,1,h-.78,h+.18,'#bfc9c7');quad(0,.035,1,h,'#acb9bb');quad(.965,1,1,h,'#acb9bb');}path(multiPath(q,[],h),{fill:'#6c828d',stroke:'#c0c6c3','stroke-width':.65,'fill-rule':'evenodd'},g);let c=b.center,inner=q.map(a=>[c[0]+(a[0]-c[0])*.86,c[1]+(a[1]-c[1])*.86]);path(pd(inner,h+.2),{fill:'#59717d',stroke:'#899fa6','stroke-width':.5},g);}

function arenaFacade(b,g,h){
 if(b.modelParts?.length){let parts=b.modelParts.slice().sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]);for(let part of parts){const o={...b,...part,modelParts:null};arenaFacade(o,g,part.height);}return;}
 if(mapFast||detailScale()<.72){fastFacade(b,g,h);return;}
 const sty=b.archStyle,kind=sty.kind.slice(6),q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,levels=Number(b.levels)||Math.round(h/3.3),floor=h/levels,high=levels>=16,crown=kind.startsWith('unity')?2:0,base=kind==='lite'?2*floor:Math.min(5.2,h*.19);
 for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(len/3.25)),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),batches=new Map(),add=(color,ps,layer=0)=>{let d='M'+ps.map(pt).join(' L')+'Z',key=layer+':'+color;batches.set(key,(batches.get(key)||'')+d);},q4=(u,v,z,w,c,layer=0)=>{if(w>z)add(c,[at(u,z),at(v,z),at(v,w),at(u,w)],layer);},flush=()=>{for(let [key,d] of [...batches].sort((a,b)=>Number(a[0][0])-Number(b[0][0]))){const c=key.slice(2);path(d,{fill:shadeColor(c,k),stroke:'none'},g);}batches.clear();};
 q4(0,1,0,h,sty.wall);q4(0,1,0,base,sty.base);
 if(kind.startsWith('unity')){q4(0,1,h-crown*floor,h,sty.accent);q4(0,1,h-crown*floor-.18,h-crown*floor+.18,'#f0ede4');}
 if(kind==='lite'){q4(0,1,3*floor,h,sty.accent);q4(0,1,base,3*floor,'#ad8971');}
 if(kind==='towers'){q4(0,1,base,h,'#aeb5b2');}
 if(kind==='vista'){q4(0,1,base,h,high?'#dfdacb':'#a99680');}
 for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;
  if(kind==='style'){q4(u,v,base,h,j%4===1?'#94715b':j%4===2?'#a6907f':'#d9d8cf');}
  if(kind==='unity1'||kind==='unity2'){q4(u,v,base,h-crown*floor,j%4===1?'#947c68':'#b9a98f');}
  if(kind==='towers'){q4(u,v,base,h,j%5===1||j%5===2?'#ac8b72':'#ccd0ca');}
  if(kind==='vista'&&!high){q4(u,v,base,h,j%4===1?'#94836d':'#b9a88b');}
 }
 flush();
 for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n,white=kind==='towers'||kind==='lite'||kind==='style'||kind==='vista'&&high,frame=kind.startsWith('unity')?'#b19264':kind==='vista'?'#d9c9ab':kind==='towers'?'#e4e9e4':kind==='lite'?'#b5afa2':'#c8baa5',inset=kind==='towers'?.12:kind==='vista'?.17:.20;
   q4(u+.08/n,v-.08/n,.38,base-.32,sty.glass,1);q4(u,u+.07/n,.3,base,sty.accent);
   for(let f=1;f<levels;f++){
    let z=f*floor+.31,w=Math.min(h-.46,z+floor*.70);if(w<=z)continue;
    let c=kind==='unity1'||kind==='unity2'?(f>=levels-crown?'#bfac8b':frame):kind==='lite'?(f>=3?'#d8d9d1':'#aa8b71'):frame;
    q4(u+inset*.58/n,v-inset*.58/n,z-.15,w+.12,c);
    let gl=sty.glass;if(kind==='towers'&&j%3===0)gl='#506775';if(kind==='vista'&&f===levels-1){z=f*floor+.17;w=h-.24;}
    if(kind.startsWith('unity')&&f===levels-1&&j%3===1){let a=u+inset/n,t=v-inset/n,ps=[at(a,z),at(t,z),at(t,w-floor*.20)];for(let c=0;c<=8;c++){let t1=c/8;ps.push(at(t-(t-a)*t1,w-floor*.20+Math.sin(Math.PI*t1)*floor*.20));}ps.push(at(a,w-floor*.20));add(gl,ps,1);}else q4(u+inset/n,v-inset/n,z,w,gl,1);
    if(kind==='towers'||kind==='vista')q4(u+.49/n,u+.51/n,z,w,'#aab4b3',2);
   }
   if(white||kind.startsWith('unity')){let c=kind==='style'?(j%4===2?'#4c5454':'#d5d2c8'):kind==='towers'?'#e5e8e2':kind==='vista'?'#e2dccd':kind==='lite'?'#e7e5dd':'#c7b591';let z=kind==='lite'?3*floor:base;q4(u,u+.082/n,z,h+.12,c,2);}
 }
 flush();
 if(kind==='towers'){for(let f of [Math.round(levels/3),Math.round(levels*2/3)])q4(0,1,f*floor-.17,f*floor+.22,'#e1e3db');}
 if(kind==='vista'){for(let f=1;f<levels;f++)q4(0,1,f*floor-.10,f*floor+.075,high?'#e6dfcd':'#bcaf9a');}
 if(kind==='unity1'||kind==='unity2')q4(0,1,h-crown*floor-.19,h-crown*floor+.18,'#ede9dd');
 q4(0,1,h-.42,h+.18,sty.accent);flush();
 }
 path(multiPath(q,b.holes||[],h),{fill:sty.roof,'fill-rule':'evenodd',stroke:'#c4c6be','stroke-width':.45},g);
 // Abstract flat rooftop equipment, only where the independent rectangle fits the real footprint.
 if(detailScale()>1.35){const c=b.center;let longest=0,axis=[1,0];for(let i=0;i<q.length;i++){let a=q[i],z=q[(i+1)%q.length],l=Math.hypot(z[0]-a[0],z[1]-a[1]);if(l>longest){longest=l;axis=[(z[0]-a[0])/l,(z[1]-a[1])/l];}}let normal=[-axis[1],axis[0]];const a=q[0],z=q[1],mid=[(a[0]+z[0])/2,(a[1]+z[1])/2];let fits=(p)=>inside(p[0],p[1],q);let pos=[[...c]];for(let j=0;j<q.length;j++){let a=q[j],z=q[(j+1)%q.length],mid=[(a[0]+z[0])/2,(a[1]+z[1])/2];for(let u of [-1,1]){let p=[mid[0]+normal[0]*5*u,mid[1]+normal[1]*5*u];if(fits(p))pos.push(p);}}
 let shown=[];for(let pos0 of pos){if(shown.length>=3||shown.some(p=>Math.hypot(p[0]-pos0[0],p[1]-pos0[1])<11))continue;let rr=[[-3,-1.9],[3,-1.9],[3,1.9],[-3,1.9]].map(([x,y])=>[pos0[0]+axis[0]*x+normal[0]*y,pos0[1]+axis[1]*x+normal[1]*y]);if(!rr.every(fits))continue;shown.push(pos0);for(let i=0;i<4;i++){let j=(i+1)%4;poly([P(...rr[i],h),P(...rr[j],h),P(...rr[j],h+1.15),P(...rr[i],h+1.15)],{fill:'#8c9692',stroke:'none'},g);}path(pd(rr,h+1.15),{fill:'#c4c8c0',stroke:'#9ea8a4','stroke-width':.3},g);}
 }
}

function modSourceFacade(b,g,h){
 if(b.modelParts?.length){let parts=b.modelParts.slice().sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]);for(let part of parts)modSourceFacade({...b,...part,modelParts:null},g,part.height);return;}
 if(mapFast||detailScale()<.72){fastFacade(b,g,h);return;}
 const sty=b.archStyle,kind=sty.kind.slice(4),q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,lv=Number(b.levels)||Math.round(h/3.3),fh=h/lv,base=Math.min(5.7,fh*1.65),sc=b.sectionNumber||b.sourceSection||b.sourceSections?.[0]||1,urbanRust=kind==='urban'&&lv===9,frameLow=kind==='frame'&&lv===8;
 for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(len/(kind==='ultra'?3.2:3.45))),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),paths=new Map(),add=(c,a,layer=0)=>{let key=layer+':'+c;paths.set(key,(paths.get(key)||'')+'M'+a.map(pt).join(' L')+'Z');},box=(u,v,z,t,c,layer=0)=>{if(v>u&&t>z)add(c,[at(u,z),at(v,z),at(v,t),at(u,t)],layer);},flush=()=>{for(let [key,d] of [...paths].sort((a,b)=>Number(a[0][0])-Number(b[0][0])))path(d,{fill:shadeColor(key.slice(2),k),stroke:'none'},g);paths.clear();};
 let wall=kind==='urban'?(urbanRust?'#a35f52':'#c5ccc6'):kind==='frame'?(frameLow?'#61686a':'#e2dfd5'):sty.wall;
 box(0,1,0,h,wall);box(0,1,0,base,sty.base);
 if(kind==='comfort'){const split=Math.min(h*.36,4*fh);box(0,1,base,split,'#a1846c');}
 if(kind==='ultra'){for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;box(u,v,base,h,j%3===2?'#a99176':'#c2b194');}if(lv>=17){let z=fh*8;box(.02,.98,z-.16,z+fh*2.0,'#b27f58');}}
 if(kind==='urban'){for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;box(u,v,base,h,urbanRust?(j%3===1?'#80605a':'#a86756'):(j%4===2?'#a3aaa6':'#d1d7d2'));}}
 if(kind==='frame'){for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;box(u,v,base,h,frameLow?(j%2?'#555d60':'#666e6e'):(j%5===2?'#b4a18d':'#d8dcd4'));}}
 flush();
 for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n,gl=sty.glass,trim=kind==='urban'?(urbanRust?'#a2675a':'#ced9d8'):kind==='ultra'?'#d2ba91':kind==='frame'?(frameLow?'#7e756a':'#e7ebe3'):'#e3e5dd';
  box(u+.08/n,v-.08/n,.45,base-.38,'#4f6570',1);
  box(u,u+.08/n,.28,base,kind==='ultra'?'#b7a98c':'#b6bbb7',2);
  for(let f=1;f<lv;f++){let z=f*fh+.18,t=Math.min(h-.30,z+fh*.74);if(t<=z)continue;
    let ins=kind==='urban'?.13:kind==='ultra'?.18:.16;let frame=kind==='comfort'&&f<4?'#a9856e':trim;
    box(u+ins*.45/n,v-ins*.45/n,z-.15,t+.10,frame,0);
    box(u+ins/n,v-ins/n,z,t,gl,1);
    if(kind==='urban'||kind==='frame'){box(u+.49/n,u+.51/n,z,t,'#aab5b4',2);if(j===0||j===n-1||j%5===2){box(u+.09/n,v-.09/n,z-.13,z+.07,urbanRust?'#bb8170':'#b4bfbc',2);}}
    if(kind==='ultra'){box(u+.1/n,v-.1/n,z-.16,z+.04,'#b29979',2);}
  }
  if(kind==='ultra')box(u,u+.125/n,base,h+.18,j%3===2?'#a8906b':'#d4c09b',2);
  if(kind==='urban')box(u,u+.11/n,base,h,urbanRust?'#9b6050':'#e1e7df',2);
  if(kind==='comfort')box(u,u+.10/n,Math.min(h*.36,4*fh),h+.12,'#e9ebe4',2);
  if(kind==='frame')box(u,u+.11/n,base,h+.1,frameLow?'#656d6e':'#e3e7e1',2);
 }
 flush();
 if(kind==='ultra'&&lv>=17){let z=8*fh;box(.02,.98,z-.18,z+.29,'#b67e57',0);box(.02,.98,z+2*fh-.18,z+2*fh+.23,'#b67e57',0);}
 if(kind==='comfort')box(0,1,Math.min(h*.36,4*fh)-.18,Math.min(h*.36,4*fh)+.15,'#e5e7df');
 box(0,1,h-.48,h+.15,kind==='urban'?'#526169':kind==='ultra'?'#bfae91':sty.accent);flush();
 }
 path(multiPath(q,b.holes||[],h),{fill:kind==='urban'?'#667679':sty.roof,'fill-rule':'evenodd',stroke:kind==='urban'?'#a3b2b0':'#cac9bd','stroke-width':.55},g);
 if(detailScale()>1.2){let c=b.center;let a=q[0],z=q[1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;let E=[(z[0]-a[0])/l,(z[1]-a[1])/l],N=[-E[1],E[0]],dims=lv>=17?[4,2.7]:[3.2,1.8],rect=[[-dims[0],-dims[1]],[dims[0],-dims[1]],[dims[0],dims[1]],[-dims[0],dims[1]]].map(([x,y])=>[c[0]+E[0]*x+N[0]*y,c[1]+E[1]*x+N[1]*y]);if(rect.every(p=>inside(p[0],p[1],q))){for(let i=0;i<4;i++){let j=(i+1)%4;poly([P(...rect[i],h),P(...rect[j],h),P(...rect[j],h+1.2),P(...rect[i],h+1.2)],{fill:'#909c9b',stroke:'none'},g);}path(pd(rect,h+1.2),{fill:'#bfc6bf',stroke:'#9ba7a4','stroke-width':.4},g);}}
}
// Source-guided landmark forms; exact parcel ring is unchanged. No proprietary model assets imported.
function publicCivicPrism(g,q,z0,z1,lv,sty,mode,id=''){
 q=ring(q);if(q.length<3||z1<=z0)return;const h=z1-z0,fast=mapFast||detailScale()<.40,r=signed(proj(q,z0))<0?[...q].reverse():q,group=node('g',{'data-civic-part':id,'data-civic-material':mode},g);let faces=[];
 for(let i=0;i<r.length;i++){let a=r[i],b=r[(i+1)%r.length];if(P(...b,z0)[0]<P(...a,z0)[0]-.01)faces.push([a,b,(P(...a,z0)[1]+P(...b,z0)[1])/2]);}faces.sort((a,b)=>a[2]-b[2]);
 for(const [a,b] of faces){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),k=wallLight(a,b),at=(u,z)=>P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:'none'},group),fl=Math.max(1,Math.min(fast?3:detailScale()<.85?12:39,lv||Math.round(h/3.4))),step=h/fl,n=Math.max(1,Math.min(30,Math.round(len/(mode==='keruen'?5:3.3))));quad(0,1,z0,z1,sty.wall);
  if(mode==='keruen'||mode==='archive-glass'||mode==='crown'||mode==='asia-drum'||mode==='asia-body'&&(a[0]+b[0])/2>-245&&(a[1]+b[1])/2>4318||mode==='keruencity-wings'&&(a[0]+b[0])/2<-156||mode==='ailand-wings'&&((a[0]+b[0])/2<-32||((a[1]+b[1])/2<6538&&(a[0]+b[0])/2<82))){
    quad(.015,.985,z0+Math.min(.8,h*.1),z1-.25,sty.glass);let lines='';for(let j=1;j<n;j++)lines+='M'+pt(at(j/n,z0+.25))+' L'+pt(at(j/n,z1));for(let f=1;f<fl;f++)lines+='M'+pt(at(0,z0+f*step))+' L'+pt(at(1,z0+f*step));path(lines,{fill:'none',stroke:shadeColor(sty.accent,k),'stroke-width':mode==='keruen'?1:.55},group);
  }else if(mode==='asia-body'||mode==='saryarka'){
    if(mode==='saryarka'){let trim='';for(let j=1;j<n;j+=2)trim+='M'+pt(at(j/n,z0))+' L'+pt(at(j/n,z1));trim+='M'+pt(at(0,z1-.3))+' L'+pt(at(1,z1-.3));path(trim,{fill:'none',stroke:sty.accent,'stroke-width':1.1},group);}
    if(len>12){quad(.22,.78,z0+.65,z0+Math.min(4,h*.33),sty.glass);if(mode==='saryarka'&&len>28)quad(.40,.78,z0+h*.42,z0+h*.78,sty.glass);}
  }else if(mode==='korme'){
    if(len>6)quad(.05,.95,z0+h*.27,z0+h*.72,sty.glass);for(let j=1;j<n;j++)quad(j/n-.015,j/n+.015,z0+h*.2,z0+h*.8,sty.accent);
  }else{
    let windows='',ribs='';for(let f=0;f<fl;f++){const lo=z0+(f+.23)*step,hi=z0+(f+.78)*step;for(let j=0;j<n;j++){const u=(j+.22)/n,v=(j+.78)/n;windows+='M'+[at(u,lo),at(v,lo),at(v,hi),at(u,hi)].map(pt).join(' L')+'Z';}}
    if(windows)path(windows,{fill:shadeColor(sty.glass,k),stroke:'none'},group);
    if(mode==='triumph'||mode==='opera'||mode==='library'){for(let j=0;j<=n;j++){let u=j/n,w=Math.min(.06/Math.max(1,n),.32/Math.max(1,len));ribs+='M'+[at(Math.max(0,u-w),z0),at(Math.min(1,u+w),z0),at(Math.min(1,u+w),z1),at(Math.max(0,u-w),z1)].map(pt).join(' L')+'Z';}if(ribs)path(ribs,{fill:shadeColor(sty.accent,k),stroke:'none'},group);}
  }
  quad(0,1,z1-Math.min(.8,h*.12),z1,sty.accent);
 }
 path(pd(q,z1),{fill:sty.roof,stroke:sty.accent,'stroke-width':fast?.25:.6,'stroke-linejoin':'round'},group);
 if(mode==='triumph'&&h>15&&!fast){const center=average(q);for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],len=Math.hypot(a[0]-b[0],a[1]-b[1]);for(let j=0;j<Math.max(1,Math.round(len/5));j++){const t=j/Math.max(1,Math.round(len/5)),pt0=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],v=[center[0]-pt0[0],center[1]-pt0[1]],d=Math.hypot(...v)||1,base=[pt0[0]+v[0]/d*.6,pt0[1]+v[1]/d*.6],A=P(...base,z1),B=P(base[0]+v[1]/d*.8,base[1]-v[0]/d*.8,z1),C=P(...base,z1+1.8);poly([A,B,C],{fill:sty.accent,stroke:'none'},group);}}}
}
// Korgalzhyn public cultural landmarks: roof silhouettes are inferred from sourced imagery, exact cached ground polygons retained.
function publicCultureRing(c,r,n=64){return Array.from({length:n},(_,i)=>[c[0]+r*Math.cos(i*2*Math.PI/n),c[1]+r*Math.sin(i*2*Math.PI/n)]);}
function publicCultureProfile(g,c,profile,color,trim,id,style='solid'){
 const n=mapFast||detailScale()<.6?32:64,group=node('g',{'data-culture-roof':id,'data-culture-mode':style},g),seam=detailScale()>.7&&!mapFast;
 for(let k=0;k<profile.length-1;k++){const [z,r]=profile[k],[z2,r2]=profile[k+1],a=publicCultureRing(c,r,n),b=publicCultureRing(c,r2,n);let faces=[];
  for(let i=0;i<n;i++){const j=(i+1)%n,pa=P(...a[i],z),pb=P(...a[j],z);if(r2>=r&&pb[0]>=pa[0])continue;faces.push([i,j,(pa[1]+pb[1])/2]);}faces.sort((a,b)=>a[2]-b[2]);
  for(const [i,j] of faces){const A=a[i],B=a[j],C=b[j],D=b[i],light=wallLight(A,B),face=[P(...A,z),P(...B,z),P(...C,z2),P(...D,z2)],fill=style==='glass'?(i%9===0?'#587a80':color):style==='red'?(i%5===0?'#ac4d4d':color):color;poly(face,{fill:shadeColor(fill,light*.67+.25),stroke:'none'},group);if(seam&&(style==='glass'||style==='red'||style==='metal')&&i%2===0)path('M'+pt(P(...A,z))+' L'+pt(P(...D,z2)),{fill:'none',stroke:trim,opacity:style==='glass'?.60:.27,'stroke-width':.44},group);}
  if(seam)path(pd(b,z2),{fill:'none',stroke:trim,opacity:.62,'stroke-width':style==='glass'?.75:.42},group);
 }
 const [z,r]=profile.at(-1);if(r>.3)path(pd(publicCultureRing(c,r,n),z),{fill:color,stroke:trim,'stroke-width':.5},group);
}
function drawKorgalzhynPublic(b,g){const m=b.cultureMassing,k=b.archStyle.kind,q=ring(b.outer),s=b.archStyle,c=m.center;
 if(k==='retail-keruencity'){
  publicCivicPrism(g,q,0,9,3,{...s,wall:'#d2ba9e',roof:'#c0c3bc'},'keruencity-wings','keruencity-mapped-three-storey-wings');
  publicCivicPrism(g,publicCultureRing(c,27),0,3,1,{...s,roof:'#b7c3c2'},'crown','keruencity-glazed-plinth');
  publicCultureProfile(g,c,m.profiles.bowl,'#3b6870','#bed3d2','keruencity-flared-glass-bowl','glass');
  path(pd(publicCultureRing(c,37),13.2),{fill:'#c7ccca',stroke:'#ecede4','stroke-width':1.15},g);
  publicCultureProfile(g,c,m.profiles.dome,'#5d9297','#c1d3d0','keruencity-teal-skylight-dome','glass');return;
 }
 if(k==='culture-ailand'){
  publicCivicPrism(g,q,0,9.9,3,{...s,wall:'#b7c0c2',roof:'#b5bec0'},'ailand-wings','ailand-mapped-wings');
  publicCivicPrism(g,publicCultureRing(c,57),0,5.3,2,{...s,roof:'#abb7bc'},'keruen','ailand-curved-glazed-lobby');
  publicCultureProfile(g,c,m.profiles.silverRoof,'#a8b5bc','#d5dedf','ailand-silver-outlying-roof','metal');
  publicCultureProfile(g,c,m.profiles.redDome,'#b75051','#df8b85','ailand-red-radial-dome','red');return;
 }
 if(k==='culture-circus'){
  publicCivicPrism(g,q,0,2.2,1,{...s,wall:'#a98866',roof:'#b4aa97'},'mall-wings','circus-exact-ground-outline');
  publicCivicPrism(g,m.annexOuter,2.2,13.2,3,{...s,wall:'#b08e69',roof:'#a1aaad'},'mall-wings','circus-mapped-hotel-admin-wing');
  publicCivicPrism(g,publicCultureRing(c,30),2.2,8,2,{...s,wall:'#677a86',glass:'#37596a',roof:'#8e9ca0'},'keruen','circus-circular-glazed-band');
  publicCultureProfile(g,c,m.profiles.underside,'#526673','#a9b7bc','circus-dark-flared-underside','metal');
  publicCultureProfile(g,c,m.profiles.roof,'#c3cace','#e6e8e4','circus-silver-saucer-disk','metal');
  publicCultureProfile(g,c,[[25.7,6],[27,2]],'#4a6777','#b7c4c7','circus-crown-ventilation-ring','glass');return;
 }
}


// Original source-guided landmark silhouettes. Representative heights, exact ground shell unchanged.
function drawForteBankHQ(b,g){const m=b.forteMassing,s=b.archStyle,q=ring(b.outer);
 publicCivicPrism(g,q,0,m.baseHeight,1,{...s,wall:'#a5a9a1',roof:'#c4c2b6'},'column','forte-exact-footprint-plinth');
 publicCivicPrism(g,m.wing,m.baseHeight,m.wingHeight,2,{...s,glass:'#61818b',roof:'#bcc4c3'},'keruen','forte-low-wing');
 for(const p of m.bands){publicCivicPrism(g,p.outer,p.z0,p.height,p.visualLevels,{...s,wall:'#b7bdba',glass:p.id==='glass-top'?'#385c70':'#47767c',roof:'#cecec4'},'keruen','forte-'+p.id);}
}
function drawQazaqconcert(b,g){const m=b.concertMassing,s=b.archStyle,q=ring(b.outer),detail=!mapFast&&detailScale()>.64;
 publicCivicPrism(g,q,0,m.baseHeight,1,{...s,wall:'#718e94',roof:'#718b92'},'column','concert-exact-footprint-plinth');
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function shell(a){const group=node('g',{'data-concert-petal':a.id},g),n=a.lower.length,steps=detail?10:4,faces=[];
  for(let j=0;j<n-1;j++)for(let t=0;t<steps;t++){const u=t/steps,v=(t+1)/steps,L=lerp(a.lower[j],a.upper[j],u),R=lerp(a.lower[j+1],a.upper[j+1],u),L2=lerp(a.lower[j],a.upper[j],v),R2=lerp(a.lower[j+1],a.upper[j+1],v),zj=m.baseHeight+(a.top[j]-m.baseHeight)*u,zk=m.baseHeight+(a.top[j+1]-m.baseHeight)*u,zj2=m.baseHeight+(a.top[j]-m.baseHeight)*v,zk2=m.baseHeight+(a.top[j+1]-m.baseHeight)*v;let points=[P(...L,zj),P(...R,zk),P(...R2,zk2),P(...L2,zj2)];const tone=['#367b9c','#3a84a4','#30728e','#408cac'][j%4];faces.push({points,depth:points.reduce((s,p)=>s+p[1],0)/4,color:shadeColor(tone,wallLight(L,R)*.77+.18)});}
  faces.sort((a,b)=>a.depth-b.depth);for(const f of faces)poly(f.points,{fill:f.color,stroke:'#78b5c6','stroke-width':detail?.32:.1,'stroke-opacity':.75,'stroke-linejoin':'round'},group);
  let crest='M'+a.upper.map((p,i)=>pt(P(...p,a.top[i]))).join(' L');path(crest,{fill:'none',stroke:'#a1c6cf','stroke-width':detail?1:.6},group);
  for(const k of [0,n-1]){const A=a.lower[k],B=a.upper[k],H=a.top[k],c=lerp(B,b.center,.035);poly([P(...A,m.baseHeight),P(...B,H),P(...c,H),P(...lerp(A,b.center,.035),m.baseHeight)],{fill:'#265d74',stroke:'#6599a8','stroke-width':.4},group);}
 }
 const depth=a=>a.lower.reduce((s,p)=>s+P(...p,0)[1],0)/a.lower.length,cd=P(...b.center,0)[1],sorted=m.petals.slice().sort((a,b)=>depth(a)-depth(b));
 for(const a of sorted)if(depth(a)<cd)shell(a);
 publicCivicPrism(g,m.core,m.baseHeight,m.coreHeight,5,{...s,wall:'#68848a',glass:'#244c5b',roof:'#315c6c',accent:'#9eb5b7'},'keruen','concert-glazed-inner-envelope');
 for(const a of sorted)if(depth(a)>=cd)shell(a);
}

function drawNurzholPublic(b,g){const sty=b.archStyle,k=sty.kind,q=ring(b.outer);g.setAttribute('data-nurzhol-public',b.id);g.setAttribute('data-public-style',k);
 if(b.forteMassing){drawForteBankHQ(b,g);return;}
 if(b.concertMassing){drawQazaqconcert(b,g);return;}
 if(b.cultureMassing){drawKorgalzhynPublic(b,g);return;}
 if(k==='civic-triumph'){const M=b.referenceMassing;publicCivicPrism(g,q,0,M.baseHeight,3,sty,'triumph','mapped-base');const parts=M.parts.slice().sort((a,b)=>a.z0-b.z0||P(...average(ring(a.outer)))[1]-P(...average(ring(b.outer)))[1]);for(const a of parts){if(a.style==='spire'){const c=average(ring(a.outer)),apex=P(...c,a.height),r=ring(a.outer),gg=node('g',{'data-civic-part':a.id},g);let wires='';for(const v of r)wires+='M'+pt(P(...v,a.z0))+' L'+pt(apex);for(const f of [.20,.43,.67]){const rr=r.map(v=>[v[0]+(c[0]-v[0])*f,v[1]+(c[1]-v[1])*f]);wires+=pd(rr,a.z0+(a.height-a.z0)*f);}path(wires,{fill:'none',stroke:'#e2d7ba','stroke-width':.75,'stroke-linejoin':'round'},gg);continue;}publicCivicPrism(g,a.outer,a.z0,a.height,a.levels,sty,a.style==='crown'?'crown':'triumph',a.id);}return;}
 if(k==='civic-opera'){const a=[-424.27,5071.98],d=[-358.84,5055.6],E=[.970,-.243],N=[.243,.970],C=b.center,local=(u,v)=>[C[0]+E[0]*u+N[0]*v,C[1]+E[1]*u+N[1]*v],rect=(u0,v0,u1,v1)=>[local(u0,v0),local(u1,v0),local(u1,v1),local(u0,v1)];publicCivicPrism(g,q,0,1.5,1,sty,'column','mapped-stone-plinth');const rearFront=q.map(v=>{const longitudinal=(v[0]-C[0])*N[0]+(v[1]-C[1])*N[1];return longitudinal < -97?[v[0]+N[0]*5,v[1]+N[1]*5]:v;});publicCivicPrism(g,rearFront,1.5,20,3,sty,'opera','main-marble-body');const fly=rect(-24,3,27,46);publicCivicPrism(g,fly,20,29,1,{...sty,roof:'#927b6e'},'opera','fly-tower');const a0=local(-24,3),a1=local(27,3),a2=local(-24,46),a3=local(27,46),mid0=local(1.5,3),mid1=local(1.5,46);poly([P(...a0,29),P(...mid0,34),P(...mid1,34),P(...a2,29)],{fill:'#997d6a',stroke:'#c6b8a6','stroke-width':.4},g);poly([P(...mid0,34),P(...a1,29),P(...a3,29),P(...mid1,34)],{fill:'#8c7669',stroke:'#c6b8a6','stroke-width':.4},g);const front=rect(-30,-97,33,-37),A=front[0],B=front[1],M=local(1.5,-97),M2=local(1.5,-37);poly([P(...A,20),P(...B,20),P(...M,26)],{fill:'#e9e1d1',stroke:'#ddd6c6','stroke-width':.8},g);poly([P(...front[0],20),P(...M,26),P(...M2,26),P(...front[3],20)],{fill:'#858d8b',stroke:'#d5d0c3','stroke-width':.4},g);poly([P(...M,26),P(...front[1],20),P(...front[2],20),P(...M2,26)],{fill:'#788383',stroke:'#d5d0c3','stroke-width':.4},g);for(let i=0;i<10;i++){let c=local(-27+i*6.4,-97);const r0=Array.from({length:8},(_,j)=>[c[0]+.76*Math.cos(j*Math.PI/4),c[1]+.76*Math.sin(j*Math.PI/4)]);publicCivicPrism(g,r0,1.1,19.2,1,{wall:'#ebe4d4',glass:'#e5dfd1',roof:'#e9e3d4',accent:'#cfc7b7'},'column','portico-column-'+i);}return;}
 if(k==='civic-archive'){publicCivicPrism(g,q,0,14,4,{...sty,wall:'#c3bfb2',roof:'#acb0ac'},'library','administrative-wing');let c=[757.5,4320],radius=13.5;while(radius>4&&!Array.from({length:36},(_,i)=>[c[0]+radius*Math.cos(i*Math.PI/18),c[1]+radius*Math.sin(i*Math.PI/18)]).every(v=>inside(v[0],v[1],q)))radius-=.4;const rr=(r)=>Array.from({length:40},(_,i)=>[c[0]+Math.cos(i*Math.PI/20)*r,c[1]+Math.sin(i*Math.PI/20)*r]);publicCivicPrism(g,rr(radius),0,9,2,{wall:'#7e8583',glass:'#3d575a',roof:'#9dadaa',accent:'#b7bbb3'},'library','arched-dome-base');for(let i=0;i<12;i++){const t=i/12,t2=(i+1)/12,r1=radius*Math.pow(Math.cos(t*Math.PI/2),.68),r2=radius*Math.pow(Math.cos(t2*Math.PI/2),.68),z1=9+25*t,z2=9+25*t2,lower=rr(r1),upper=rr(r2),r=lower;for(let j=0;j<r.length;j++){let n=(j+1)%r.length;if(P(...r[n],z1)[0]>=P(...r[j],z1)[0])continue;poly([P(...r[j],z1),P(...r[n],z1),P(...upper[n],z2),P(...upper[j],z2)],{fill:shadeColor('#aeb3ac',wallLight(r[j],r[n])+0.06*t),stroke:'none'},g);}}return;}
 if(k==='retail-asiapark'){publicCivicPrism(g,q,0,b.height,3,sty,'asia-body','existing-mall-shell');const drum=q.filter(p=>p[0]>-245&&p[1]>4318);if(drum.length>8){let c=average(drum);drum.push([c[0]-4,c[1]]);publicCivicPrism(g,drum,0,b.height+.12,3,{...sty,wall:'#bc8776',roof:'#bd8a7d'},'asia-drum','curved-glazed-entry');}return;}
 publicCivicPrism(g,q,0,b.height,Number(b.levels)||3,sty,k==='retail-keruen'?'keruen':k==='retail-saryarka'?'saryarka':k==='civic-korme'?'korme':'library','mapped-building');
}

function facade(b,g,zOverride){if(b.archStyle?.kind&&(b.archStyle.kind.startsWith("city-romance-")||["botanical-parkside","botanical-sensata","botanical-parkave","botanical-dream","botanical-korkem","botanical-vivere"].includes(b.archStyle.kind))&&!mapFast&&detailScale()>.48){annotationFacade(b,g,zOverride??b.height);return;}if(b.archStyle?.kind?.startsWith('mod-')){modSourceFacade(b,g,zOverride??b.height);return;}if(b.archStyle?.kind?.startsWith('arena-')){arenaFacade(b,g,zOverride??b.height);return;}if(b.planKind==='diamond-podium'){drawDiamondPodium(b,g);return;}if(b.planKind==='diamond-office'||b.planKind==='diamond-residential'){drawDiamondTower(b,g);return;}if(b.archStyle?.kind?.startsWith('east-')&&(b.modelParts?.length||!mapFast&&detailScale()>.75)){eastDistrictFacade(b,g,zOverride??b.height);return;}if(b.archStyle?.kind?.startsWith("greenline-")&&!mapFast&&detailScale()>.75){greenlineFacade(b,g,zOverride??b.height);return;}
 const h=zOverride??b.height;if(b.archStyle?.kind==="vision"&&!mapFast&&detailScale()>=.88){visionFacade(b,g,h);return;}if(["classic","classic-style","trend","city"].includes(b.archStyle?.kind)&&!mapFast&&detailScale()>=.90){verticalResidentialFacade(b,g,h);return;}if(mapFast||(!b.main&&!b.archStyle&&!b.planned&&detailScale()<.85)||(!b.main&&detailScale()<.55)){fastFacade(b,g,h);return;}
 const outer=ring(b.archStyle?.kind==="union"?roundCorners(b.outer,.11):b.outer),holes=b.holes.map(ring),main=b.main;
 const faces=[];
 const shadow=multiPath(outer,holes,0);
 path(shadow,{fill:"#081317","fill-rule":"evenodd",transform:"translate("+Math.max(3,h*.45)+" "+Math.max(2,h*.30)+")","fill-opacity":.47,filter:mapFast||detailScale()<.8?"none":"url(#geoShadow)"},g);
 for(let ri=0;ri<1+holes.length;ri++){
  let a=ri===0?outer:holes[ri-1],p=proj(a);const desired=ri===0?1:-1;
  if(Math.sign(signed(p))!==desired){a=[...a].reverse();p=proj(a);}
  for(let i=0;i<a.length;i++){let j=(i+1)%a.length;if(p[j][0]>=p[i][0]-.005)continue;let w=Math.hypot(p[j][0]-p[i][0],p[j][1]-p[i][1]);if(w<.35)continue;faces.push({a:a[i],b:a[j],depth:(p[i][1]+p[j][1])/2,inner:ri!==0,w});}
 }
 faces.sort((a,b)=>a.depth-b.depth);
 const small=b.id==="w607960215"||b.id==="w607960216"||b.id==="w607960217"||b.id==="w1461813336";
 const masonry=b.archStyle?.wall||(main?"#d6c7ab":b.planKind==="global-pale"?"#bfcbd1":b.planKind==="global-dark"?"#52667c":b.planKind==="aura"?"#d3d4c9":b.planKind==="global-low"?"#87959d":b.planKind==="global-podium"?"#627482":b.planKind==="diamond-podium"?"#93a6a5":b.planKind==="diamond-residential"?"#9baab6":b.planKind==="diamond-office"?"#536c81":b.nexpo?"#89939c":"#506779");
 const strip=b.archStyle?.glass||(main?"#394d61":b.planKind==="global-dark"?"#253d50":b.planKind==="global-pale"?"#536a7b":b.planKind==="aura"?"#53697a":b.planKind?.startsWith("diamond")?"#314c61":b.nexpo?"#465963":"#273d51");
 let levels=main?(small?2:3):Math.min(10,Math.max(1,Math.round((parseInt(b.levels)||h/3.4)/1.4)));
 if(b.archStyle)levels=Math.min(b.planKind==="abu-main"?75:30,Math.max(1,parseInt(b.levels)||3));if(b.planned)levels=Math.min(b.planKind==="abu-main"?75:22,Math.max(2,parseInt(b.levels)||3));if(b.type==="construction")levels=0; if(mapFast)levels=Math.min(levels,main?2:3);else if(detailScale()<.75)levels=Math.min(levels,main?3:6);else if(detailScale()<1.15)levels=Math.min(levels,main?3:12);
 for(let f of faces){
  let {a,b:end,inner}=f,k=wallLight(a,end,inner),A=P(...a),B=P(...end),C=P(...end,h),D=P(...a,h);
  poly([A,B,C,D],{fill:shadeColor(masonry,k),stroke:"none"},g);
  if(b.archStyle){let typ=b.archStyle.kind,base=Math.min(6.4,h*.24);if(b.archStyle.base&&["pokolenie-comfort","pokolenie-business","grand-turan-business","grand-turan-tower","four-seasons","hilton-curtain-wall"].includes(typ))poly([A,B,P(...end,base),P(...a,base)],{fill:shadeColor(b.archStyle.base,k),stroke:"none"},g);if(["city","classic","classic-style","vision","only-sun","only-moon","arai","botanical-home","sclub","promenade"].includes(typ))poly([A,B,P(...end,base),P(...a,base)],{fill:shadeColor(typ==="city"?"#927457":typ==="vision"?"#a38a74":"#625c56",k),stroke:"none"},g);
   if(["classic","classic-style","vision"].includes(typ)&&h>14){const p0=[a[0]+(end[0]-a[0])*.35,a[1]+(end[1]-a[1])*.35],p1=[a[0]+(end[0]-a[0])*.62,a[1]+(end[1]-a[1])*.62];poly([P(...p0,base),P(...p1,base),P(...p1,h-.6),P(...p0,h-.6)],{fill:shadeColor(b.archStyle.accent,k),opacity:.8,stroke:"none"},g);}
  }
  if(b.archStyle?.kind==="pokolenie-comfort"&&!mapFast&&detailScale()>.65){const at=(u,z)=>P(a[0]+(end[0]-a[0])*u,a[1]+(end[1]-a[1])*u,z);const base=Math.min(6.4,h*.24);for(const u of [.21,.68]){if(f.w<8)break;poly([at(u,base),at(u+.12,base),at(u+.12,h-.55),at(u,h-.55)],{fill:shadeColor("#9c9e98",k),stroke:"none"},g);}const n=Math.max(1,Math.min(20,Math.round(Math.hypot(end[0]-a[0],end[1]-a[1])/3.5)));let windows="";for(let row=0;row<levels;row++){let z0=(row+.19)*h/levels,z1=(row+.74)*h/levels;for(let col=0;col<n;col++){let u=(col+.18)/n,v=(col+.82)/n;windows+="M"+[at(u,z0),at(v,z0),at(v,z1),at(u,z1)].map(pt).join(" L")+"Z";}}if(windows)path(windows,{fill:shadeColor(strip,k+.1),stroke:"none"},g);continue;}
  // Dark glazing belts sit in solid cream or slate building walls, not luminous line grids.
  let bands="",trims="",mullions="",quads=0;
  for(let floor=0;floor<levels;floor++){let kind=b.archStyle?.kind,curtain=["hilton-curtain-wall","grand-turan-tower"].includes(kind),sparse=kind==="hilton-amenities";if(sparse&&(floor!==0||f.w<3.2))continue;let z0=(floor+(curtain?.05:.14))*h/levels,z1=(floor+(curtain?.90:sparse?.4:kind==="four-seasons"?.67:.51))*h/levels;if(z1-z0<.24)continue;
   bands+="M"+[P(...a,z0),P(...end,z0),P(...end,z1),P(...a,z1)].map(pt).join(" L")+"Z";quads++;
   if((b.archStyle&&b.archStyle.kind!=="vision")||b.planKind==="global-dark")trims+="M"+pt(P(...a,z1))+" L"+pt(P(...end,z1));
  }
  if(bands)path(bands,{fill:shadeColor(strip,k+.10),stroke:"none"},g);
  if(trims&&detailScale()>.9&&!mapFast)path(trims,{fill:"none",stroke:b.planKind==="global-dark"?"#b3a176":shadeColor(b.archStyle.accent,k),opacity:.70,"stroke-width":.58},g);
  if(b.archStyle&&b.archStyle.kind!=="hilton-amenities"&&h>8&&detailScale()>.85&&!mapFast){let len=Math.hypot(end[0]-a[0],end[1]-a[1]),sections=Math.max(1,Math.min(10,Math.round(len/4.4)));
   for(let j=1;j<sections;j++){let u=j/sections,p=[a[0]+(end[0]-a[0])*u,a[1]+(end[1]-a[1])*u];mullions+="M"+pt(P(...p,1.8))+" L"+pt(P(...p,h-.55));}
   if(mullions)path(mullions,{fill:"none",stroke:shadeColor(b.archStyle.accent,k),opacity:b.archStyle.kind==="vision"?.55:.76,"stroke-width":b.archStyle.kind==="union"?.7:.57},g);
  }
  if(b.archStyle&&!mapFast&&detailScale()>.92){const typ=b.archStyle.kind,len=Math.hypot(end[0]-a[0],end[1]-a[1]),at=(u,z)=>P(a[0]+(end[0]-a[0])*u,a[1]+(end[1]-a[1])*u,z);let pattern="";
   if(["expo-pavilion","iec","ballet","wyndham","park-exclusive","promenade","botanical-home","greenhouse"].includes(typ)){let n=Math.max(1,Math.min(24,Math.round(len/(typ==="iec"?4:3.4))));for(let j=1;j<n;j++){let u=j/n;if(typ==="iec"){let v=Math.min(1,(j+1)/n);pattern+="M"+pt(at(u,1.0))+" L"+pt(at(v,h-.8))+" M"+pt(at(v,1.0))+" L"+pt(at(u,h-.8));}else pattern+="M"+pt(at(u,.75))+" L"+pt(at(u,h-.3));}if(pattern)path(pattern,{fill:"none",stroke:shadeColor(b.archStyle.accent,k+.1),"stroke-width":typ==="ballet"?1.15:typ==="wyndham"?.95:.48,opacity:typ==="iec"?.7:.72},g);}
  }
  if(!mapFast&&detailScale()>.86&&["nexpo-grand","union","aura","global-dark","global-pale","diamond-residential","diamond-office","arai","only-sun","only-moon","orynbor"].includes(b.archStyle?.kind)){
   const typ=b.archStyle.kind,len=Math.hypot(end[0]-a[0],end[1]-a[1]),at=(u,z)=>P(a[0]+(end[0]-a[0])*u,a[1]+(end[1]-a[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g),n=Math.max(1,Math.min(22,Math.round(len/3.3)));
   if(typ==="nexpo-grand"){const unit=h/levels;if(len<5){quad(0,1,.9,h-.4,"#667e8c");for(let i=1;i<levels;i++)quad(0,1,i*unit-.13,i*unit+.13,"#d2d4cd");}else{let bayCount=Math.max(2,Math.round(len/3.05));for(let j=0;j<bayCount;j++){let a=j/bayCount,d=(j+1)/bayCount;quad(a+.13/bayCount,d-.13/bayCount,.9,h-.5,"#526979");for(let i=1;i<levels;i++)quad(a+.13/bayCount,d-.13/bayCount,i*unit-.14,i*unit+.18,"#c2c4ba");}for(let i=4;i<levels;i+=4)quad(0,1,i*unit-.27,i*unit+.3,"#e6e3d8");quad(0,1,h-.62,h,"#ede9df");}}
   if(typ==="union"||typ==="aura"||typ==="global-pale"){let slabs="",bal="";for(let i=1;i<levels;i++){let z=i*h/levels,th=Math.min(.48,h/levels*.16);slabs+="M"+[at(0,z-th),at(1,z-th),at(1,z+th*.4),at(0,z+th*.4)].map(pt).join(" L")+"Z";for(let j=1;j<n;j++)bal+="M"+pt(at(j/n,z-th-.75))+" L"+pt(at(j/n,z-th));}path(slabs,{fill:shadeColor(typ==="aura"?"#e4dfd0":"#d7d1c3",k),stroke:"none"},g);path(bal,{fill:"none",stroke:shadeColor("#87a4ad",k),"stroke-width":.27},g);}
   if(typ==="global-dark"){let ribbon="";for(let i=3;i<levels;i+=3){let z=i*h/levels,th=Math.min(.65,h/levels*.2);ribbon+="M"+[at(0,z-th),at(1,z-th),at(1,z+th),at(0,z+th)].map(pt).join(" L")+"Z";}path(ribbon,{fill:shadeColor("#c2aa75",k),stroke:"none"},g);if(len>7)quad(.86,.93,1,h-.5,"#b9a170");}
   if(typ==="diamond-residential"||typ==="diamond-office")for(let frac of [.31,.63,.91])quad(0,1,h*frac-.6,h*frac+.6,"#b4bdbd");
   if(typ==="arai"){let band="";for(let i=4;i<levels;i+=6){let z=i*h/levels;band+="M"+[at(.08,z),at(.92,z),at(.92,z+.7),at(.08,z+.7)].map(pt).join(" L")+"Z";}path(band,{fill:shadeColor("#cbb382",k),stroke:"none"},g);}
   if(typ==="only-sun"){if(len>8){quad(.05,.09,0,h,"#ede9d8");quad(.91,.95,0,h,"#ede9d8");for(let i=4;i<levels;i+=4)quad(.05,.95,i*h/levels-.35,i*h/levels+.30,"#d8d5c5");}}
   if(typ==="orynbor"){let lines="";for(let j=1;j<n;j++)lines+="M"+pt(at(j/n,1))+" L"+pt(at(j/n,h-.3));path(lines,{fill:"none",stroke:shadeColor("#d4d8d6",k),"stroke-width":.72},g);}
  }
  // Thin dark plinth at ground gives a volumetric shadow beneath the facade.
  if(h>2)poly([A,B,P(...end,.65),P(...a,.65)],{fill:shadeColor("#243c4a",k),stroke:"none"},g);
 }
 const roofD=multiPath(outer,holes,h);
 path(roofD,{fill:b.archStyle?.roof||(main?"url(#geoRoof)":b.type==="construction"?"#615e52":b.planKind==="global-dark"?"#41586e":b.planKind==="global-pale"?"#80939e":b.planKind==="aura"?"#819398":b.nexpo?"url(#geoResidentialRoof)":"url(#geoRoofDark)"),"fill-rule":"evenodd",stroke:main?"#7a8b92":"#526875","stroke-width":main?.70:.5,"stroke-linejoin":"round"},g);
 if(!mapFast&&detailScale()>.8&&((main&&b.id.startsWith("r"))||b.id==="w499328514")){
  // Soft inset roof strips follow the actual polygon and are clipped to its real courtyard.
  const clipId="roof-"+b.id;let clip=node("clipPath",{id:clipId},$("#geoMaterials"));path(roofD,{"clip-rule":"evenodd","fill-rule":"evenodd"},clip);
  const inset=outer.map(q=>[b.center[0]+(q[0]-b.center[0])*.91,b.center[1]+(q[1]-b.center[1])*.91]);
  path(pd(outer,h+.05)+pd(inset,h+.05),{fill:"#83929a","fill-rule":"evenodd",opacity:.25,"clip-path":"url(#"+clipId+")"},g);
  for(let hole of holes){
   const c=hole.reduce((v,q)=>[v[0]+q[0]/hole.length,v[1]+q[1]/hole.length],[0,0]);
   let insetHole=hole.map(q=>[c[0]+(q[0]-c[0])*1.045,c[1]+(q[1]-c[1])*1.045]);
   path(pd(hole,h+.04)+pd(insetHole,h+.04),{fill:"#8c999d","fill-rule":"evenodd",opacity:.28,"clip-path":"url(#"+clipId+")"},g);
  }
 }
 if(!mapFast&&detailScale()>.9&&b.archStyle?.kind==="hilton-amenities"){
  const inset=outer.map(q=>[b.center[0]+(q[0]-b.center[0])*.72,b.center[1]+(q[1]-b.center[1])*.72]);
  if(inset.every(q=>inside(q[0],q[1],outer)))path(pd(inset,h+.04),{fill:"#818f80",stroke:"#a7b0a8","stroke-width":.4,opacity:.75},g);
 }
 namedRoofDetail(b,g,h);

}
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
function mosquePrism(polyOuter,holes,h,g,z0=0,arches=false,top="#b9c5bd",stone="#e1d9c5"){
 let outer=ring(polyOuter),faces=[];
 for(let ri=0;ri<holes.length+1;ri++){
  let a=ri===0?outer:ring(holes[ri-1]),p=proj(a);if(Math.sign(signed(p))!==(ri===0?1:-1)){a=[...a].reverse();p=proj(a);}
  for(let i=0;i<a.length;i++){let j=(i+1)%a.length;if(p[j][0]>=p[i][0]-.001)continue;faces.push({a:a[i],b:a[j],inner:ri>0,y:(p[i][1]+p[j][1])/2});}
 }
 faces.sort((a,b)=>a.y-b.y);
 for(let f of faces){
  let a=f.a,b=f.b,k=wallLight(a,b,f.inner),m=Math.hypot(a[0]-b[0],a[1]-b[1]);
  poly([P(...a,z0),P(...b,z0),P(...b,h),P(...a,h)],{fill:shadeColor(stone,k),stroke:"none"},g);
  if(arches&&m>12&&h-z0>8&&!mapFast&&detailScale()>.66){
   let n=Math.max(1,Math.floor(m/8)),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   for(let j=0;j<n;j++){let u=(j+.23)/n,v=(j+.77)/n,middle=(u+v)/2,aa=at(u),bb=at(v),cc=at(middle),low=z0+2.4,side=Math.min(h-3.4,z0+10.5),peak=side+2.2;
    let A=P(...aa,low),B=P(...bb,low),C=P(...bb,side),D=P(...cc,peak+1),E=P(...aa,side);
    path("M"+pt(A)+" L"+pt(B)+" L"+pt(C)+" Q"+pt(D)+" "+pt(E)+" Z",{fill:"#35596c",stroke:shadeColor("#b6aa8c",k),"stroke-width":.55},g);
   }
  }
  let trim=h-.7;line(P(...a,trim),P(...b,trim),{stroke:shadeColor("#f2e9d7",k),"stroke-width":1},g);
 }
 path(multiPath(outer,holes,h),{fill:top,"fill-rule":"evenodd",stroke:"#b1bcb6","stroke-width":.6,"stroke-linejoin":"round"},g);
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
function mosqueDome(cx,cy,r,z0,h,g,main=false,color="#398baa"){
 const low=mapFast||detailScale()<.48,n=low?12:main?40:r>8?28:18;
 const z=low?[0,.30,.64,.87,1]:[0,.1,.25,.42,.59,.75,.89,1],rs=low?[1,.92,.62,.25,0]:[1,.99,.95,.84,.66,.44,.22,0];
 circularMesh(cx,cy,z.map((a,i)=>[z0+h*a,r*rs[i]]),color,g,n,r>8?"dome":"");
 if(r>6){let q=P(cx,cy,z0+h),s=camera.scale;line(q,P(cx,cy,z0+h+2.1),{stroke:"#b59d63","stroke-width":.8*s},g);node("circle",{cx:q[0],cy:q[1]-2.1*s*Math.cos(camera.elev*Math.PI/180),r:1.05*s,fill:"#c2a76d"},g);}
 if(main){let q=P(cx,cy,z0+h+3.0),s=camera.scale;let rr=2.2*s;path("M"+(q[0]+rr*.65)+","+(q[1]-rr)+" A"+rr+","+rr+" 0 1 0 "+(q[0]+rr*.66)+","+(q[1]+rr)+" A"+rr*.73+","+rr*.73+" 0 0 1 "+(q[0]+rr*.65)+","+(q[1]-rr)+" Z",{fill:"#c3ae79",stroke:"none"},g);}
}
function drawMinaret(cap,base,g){
 if(base)mosquePrism(base.outer,[],30,g,0,false,"#d0d2c7","#e4dfcf");
 const [cx,cy]=cap.center,r=Math.sqrt(cap.area/Math.PI),shaft=Math.max(3.7,r*.86);
 // Four mapped towers: stepped stone shafts with the five architectural sections
 // indicated by restrained projecting balcony bands, and blue caps.
 circularMesh(cx,cy,[[28,shaft*1.05],[48,shaft],[49,shaft*1.16],[51,shaft*1.16],[52,shaft],[72,shaft*.94],[73,shaft*1.12],[75,shaft*1.12],[76,shaft*.92],[94,shaft*.86],[95,shaft*1.04],[97,shaft*1.04],[98,shaft*.84],[114,shaft*.76],[115,shaft*.96],[117,shaft*.96],[118,shaft*.68]],"#e3ded0",g,24);
 circularMesh(cx,cy,[[118,shaft*.73],[120,shaft*.72],[125,shaft*.46],[129,0]],"#387eae",g,24);
 let top=P(cx,cy,129);line(top,P(cx,cy,130),{stroke:"#bba371","stroke-width":1.2},g);
}
const minaretCapIds=["1373679768","1373679769","1373679770","1373679771"];
const minaretBaseIds=["1373679764","1373679765","1373679766","1373679767"];
function drawGrandMosque(){
 let g=node("g",{"data-mosque-building":"18901938",role:"button",tabindex:"0","aria-label":"Astana Grand Mosque",style:"cursor:pointer"},world);
 const md=mosqueGeo,shadow=multiPath(md.outer,md.holes,0);
 // Include the real courtyard as an invisible hit region, without changing the architecture.
 path(pd(md.outer,0),{fill:"transparent","pointer-events":"all",stroke:"none","data-mosque-hit":"1"},g);
 path(shadow,{fill:"#0a171c","fill-rule":"evenodd",transform:"translate(13 8)","fill-opacity":.43,filter:mapFast||detailScale()<.8?"none":"url(#geoShadow)"},g);
 // Actual mapped complex footprint and courtyard openings.
 mosquePrism(md.outer,md.holes,15,g,0,true,"#c4d0c7","#e1d9c5");
 const majors=md.parts.filter(b=>b.roof!=="dome"&&b.area>185&&b.id!=="1372024708"&&!minaretBaseIds.includes(b.id)&&!["1373716036","1373716037"].includes(b.id));
 majors.sort((a,b)=>a.height-b.height||P(...a.center)[1]-P(...b.center)[1]);
 for(const a of (mapFast||detailScale()<.66?majors.filter(a=>a.area>850):majors))mosquePrism(a.outer,[],Math.min(a.height,35),g,0,a.area>500,"#c0c9c0","#e8e1cf");
 // Main prayer-hall drum is aligned to mapped octagonal structure and official dome.
 const drum=mosqueParts.get("1373716036"),upper=mosqueParts.get("1373716037"),main=mosqueParts.get("1373716016");
 if(drum)mosquePrism(drum.outer,[],49,g,34,false,"#b6c2b9","#e1d9c5");
 if(upper)mosquePrism(upper.outer,[],53,g,49,false,"#b8c1b8","#e2d9c6");
 const domes=md.parts.filter(b=>b.roof==="dome"&&!minaretCapIds.includes(b.id)&&b.id!=="1373716016").sort((a,b)=>b.area-a.area);
 const chosen=[];
 for(let a of domes){if((mapFast||detailScale()<.66)&&a.area<100)continue;if(chosen.some(b=>b.area>a.area*1.25&&Math.hypot(a.center[0]-b.center[0],a.center[1]-b.center[1])<5.0))continue;chosen.push(a);}
 const structures=chosen.map(a=>({kind:"dome",a,p:a.center}));
 if(main)structures.push({kind:"main",a:main,p:main.center});
 for(let i=0;i<4;i++){let a=mosqueParts.get(minaretCapIds[i]);if(a)structures.push({kind:"minaret",a,base:mosqueParts.get(minaretBaseIds[i]),p:a.center});}
 structures.sort((a,b)=>P(...a.p)[1]-P(...b.p)[1]);
 for(let o of structures){
  if(o.kind==="minaret"){const min=node("g",{"data-mosque-minaret":o.a.id},g);drawMinaret(o.a,o.base,min);}
  else if(o.kind==="main"){const dome=node("g",{"data-mosque-main-dome":o.a.id},g);mosqueDome(...o.a.center,31,53,30,dome,true,"#3895b6");}
  else{let a=o.a,r=Math.sqrt(a.area/Math.PI),h=Math.min(r*.8,12),z=Math.max(15,a.height-h),color=a.color?"#428eaf":"#aab9b6";mosqueDome(...a.center,r,z,h,g,false,color);}
 }


return g;
}
const libCenter=average(LIBRARY_SITE.actual),libAngle=LIBRARY_SITE.alignmentDeg*Math.PI/180;
function chamferRect(c,w,d,angle,cut){const q=[[-w/2+cut,-d/2],[w/2-cut,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut],[w/2-cut,d/2],[-w/2+cut,d/2],[-w/2,d/2-cut],[-w/2,-d/2+cut]];return q.map(([x,y])=>[c[0]+x*Math.cos(angle)-y*Math.sin(angle),c[1]+x*Math.sin(angle)+y*Math.cos(angle)]);}
const libOuter=chamferRect(libCenter,155,142,libAngle,5),libUpper=chamferRect(libCenter,137,125,libAngle,12),libRoof=chamferRect(libCenter,126,116,libAngle,25),libraryModel={id:"plan-presidential-library",name:"Presidential Library",outer:libOuter,holes:[],center:libCenter,height:58,levels:"6 + technical",dept:null,main:false,type:"proposed",planned:true,planKind:"presidential-library",heightEstimated:true};
function libraryPrism(a,z0,z1,g,kind){let p=proj(a),r=signed(p)<0?[...a].reverse():a,faces=[];for(let i=0;i<r.length;i++){let q=r[i],t=r[(i+1)%r.length],A=P(...q),B=P(...t);if(B[0]>=A[0]-.005)continue;let len=Math.hypot(t[0]-q[0],t[1]-q[1]);if(len>.5)faces.push({q,t,len,depth:(A[1]+B[1])/2});}faces.sort((a,b)=>a.depth-b.depth);
 for(let {q,t,len} of faces){const k=wallLight(q,t),at=(u,z)=>P(q[0]+(t[0]-q[0])*u,q[1]+(t[1]-q[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);
  quad(0,1,z0,z1,kind==="roof"?"#7a8386":"#ded9ca");if(kind==="roof")continue;let n=Math.max(1,Math.round(len/(kind==="lower"?7:5.3))),glass="",white="";
  for(let i=0;i<n;i++){let u=(i+.14)/n,v=(i+.86)/n;glass+="M"+[at(u,z0+.6),at(v,z0+.6),at(v,z1-.65),at(u,z1-.65)].map(pt).join(" L")+"Z";if(kind==="lower")white+="M"+pt(at(i/n,z0+.6))+" L"+pt(at(i/n,z1-.3));}
  path(glass,{fill:shadeColor("#536779",k),stroke:shadeColor("#c4bfaf",k),"stroke-width":.35},g);
  if(kind==="lower")path(white,{fill:"none",stroke:shadeColor("#ede8da",k),"stroke-width":1.8,opacity:.95},g);
  if(kind==="upper"){line(at(0,z0+(z1-z0)/2),at(1,z0+(z1-z0)/2),{stroke:shadeColor("#e0dbcc",k),"stroke-width":.7},g);}
  quad(0,1,z0,z0+.38,"#bab5a8");quad(0,1,z1-.56,z1,"#e3ddcf");
 }
 path(pd(a,z1),{fill:kind==="roof"?"#7b8589":"#bbc3c1",stroke:"#8b9a9e","stroke-width":.55},g);}
function libraryDome(g,c,r,z,h){let rows=mapFast||detailScale()<.45?4:7,segments=mapFast?16:28,tris=[];function q(i,j){let theta=Math.PI/2*i/rows,phi=j*2*Math.PI/segments,shift=i%2?Math.PI/segments:0;return[c[0]+r*Math.cos(theta)*Math.cos(phi+shift),c[1]+r*Math.cos(theta)*Math.sin(phi+shift),z+h*Math.sin(theta)];}
 for(let i=0;i<rows;i++)for(let j=0;j<segments;j++){let a=q(i,j),b=q(i,j+1),d=q(i+1,j),e=q(i+1,j+1);for(let [s,t,u] of [[a,b,d],[b,e,d]])tris.push({pts:[s,t,u],depth:(P(...s)[1]+P(...t)[1]+P(...u)[1])/3,idx:i*segments+j});}
 tris.sort((a,b)=>a.depth-b.depth);for(let t of tris){let A=t.pts.map(p=>P(...p));poly(A,{fill:["#c8d5d6","#d4dad4","#aebfc4","#b6c8cc"][t.idx%4],stroke:"#dae1dc","stroke-width":mapFast?.1:.25},g);}
}
function drawLibrary(g){libraryPrism(libOuter,0,5,g,"plinth");libraryPrism(libOuter,5,23,g,"lower");libraryPrism(libUpper,23,32,g,"upper");libraryPrism(libRoof,32,37,g,"roof");let roof2=libRoof.map(p=>[libCenter[0]+(p[0]-libCenter[0])*.74,libCenter[1]+(p[1]-libCenter[1])*.74]);libraryPrism(roof2,37,40,g,"roof");libraryDome(g,libCenter,43,40,18);
 if(!mapFast&&detailScale()>.8){for(let i=0;i<libUpper.length;i++){let q=libUpper[i],r=libUpper[(i+1)%libUpper.length],n=Math.max(1,Math.floor(Math.hypot(q[0]-r[0],q[1]-r[1])/18));for(let j=0;j<n;j++){let u=(j+.5)/n,x=q[0]+(r[0]-q[0])*u,y=q[1]+(r[1]-q[1])*u,p=P(x,y,24);node("circle",{cx:p[0],cy:p[1],r:Math.max(.8,camera.scale*1.6),fill:"#71927a",stroke:"#536f62","stroke-width":.3},g);}}}}
// Three independent landmark models from public architectural references.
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
function drawTriumphalArch(b,g){const q=ring(b.outer),c=b.center,edges=q.map((a,i)=>[a,q[(i+1)%q.length],Math.hypot(a[0]-q[(i+1)%q.length][0],a[1]-q[(i+1)%q.length][1])]).sort((a,b)=>b[2]-a[2]),e=edges[0],L=e[2],u=[(e[1][0]-e[0][0])/L,(e[1][1]-e[0][1])/L],v=[-u[1],u[0]],w=L*.5,d=Math.max(2,Math.min(w*.58,edges[2][2]*.5)),rv=w*.40;const at=(x,z,h)=>[c[0]+u[0]*x+v[0]*z,c[1]+u[1]*x+v[1]*z,h];const vo=[[-w,0],[-w,20],[w,20],[w,0],[rv,0],[rv,8]];for(let i=0;i<=12;i++){let a=Math.PI*i/12;vo.push([rv*Math.cos(a),8+rv*Math.sin(a)]);}vo.push([-rv,0]);const front=vo.map(([x,h])=>at(x,d,h)),back=vo.map(([x,h])=>at(x,-d,h));let sides=[];for(let i=0;i<vo.length;i++){let j=(i+1)%vo.length,f=[front[i],front[j],back[j],back[i]];sides.push({f,y:f.reduce((x,p)=>x+P(...p)[1],0)/4});}const f1=front.reduce((x,p)=>x+P(...p)[1],0)/front.length,f2=back.reduce((x,p)=>x+P(...p)[1],0)/back.length;poly((f1<f2?front:back).map(p=>P(...p)),{fill:"#d1cdbd",stroke:"#a9aa9f","stroke-width":.5},g);sides.sort((a,b)=>a.y-b.y);for(let {f} of sides)poly(f.map(p=>P(...p)),{fill:"#a5afb0",stroke:"#929d9f","stroke-width":.30},g);const zz=f1>f2?d:-d;poly((f1>f2?front:back).map(p=>P(...p)),{fill:"#ded8c7",stroke:"#b7b8aa","stroke-width":.55},g);for(let z of [16,18.8,19.7])line(P(...at(-w,zz,z)),P(...at(w,zz,z)),{stroke:z===18.8?"#b69b54":"#b4b5a9","stroke-width":Math.max(.4,camera.scale*.55)},g);if(detailScale()>1.3&&!mapFast){for(let x of [-w*.67,w*.67]){poly([at(x-1.3,zz+.01,2),at(x+1.3,zz+.01,2),at(x+1.3,zz+.01,7),at(x-1.3,zz+.01,7)].map(p=>P(...p)),{fill:"#a3aaa4",stroke:"#e8e1cb","stroke-width":.6},g);node("circle",{cx:P(...at(x,zz+.05,6.8))[0],cy:P(...at(x,zz+.05,6.8))[1],r:camera.scale*.50,fill:"#c8b695"},g);}let p=P(...at(0,zz+.05,17.5));labelText(p[0],p[1],"MÄŊGILIK EL",{"text-anchor":"middle","font-size":Math.max(2,camera.scale*1.15),fill:"#8f7642","font-weight":700},g);}}
// Developer reference-based residential models. Per-section heights inferred from
// published aerials, overall mapped polygon and known programme retained.
function drawNationalBank(b,g){
 // Public Mabetex as-built exterior imagery: elevated silver-limestone fins,
 // deep continuous turquoise glass, recessed white portal, flat atrium roof.
 const base=ring(b.outer),sc=detailScale(),h=50.4,angle=-.221,c=[592,-757],q=chamferRect(c,44,42,angle,2.3);
 mosquePrism(base,[],2.8,g,0,false,"#a0aaa5","#b4c0ba");if(sc>.55&&!mapFast){let bb=[[631,-837,25,65],[553,-747,8,36],[626,-777,25,16]];for(let [x,y,w,d] of bb){let r=chamferRect([x,y],w,d,angle,1.4);if(r.every(z=>{let hit=false;for(let i=0,j=base.length-1;i<base.length;j=i++){let a=base[i],b=base[j];if((a[1]>z[1])!==(b[1]>z[1])&&z[0]<(b[0]-a[0])*(z[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}))mosquePrism(r,[],3.25,g,2.8,false,"#738d75","#c5ccc0");}}
 const p=proj(q),r=signed(p)<0?[...q].reverse():q;for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,a,b,color)=>poly([at(u,a),at(v,a),at(v,b),at(u,b)],{fill:shadeColor(color,k),stroke:"none"},g),len=Math.hypot(B[0]-A[0],B[1]-A[1]);quad(0,1,3.2,h,"#346f78");if(len<6){quad(0,1,3.2,h,"#c4c9c5");continue;}
 for(let [u,v,a,z] of [[0,.12,3.2,h],[.12,.25,3.2,h*.68],[.25,.31,3.2,h*.41],[.69,.75,3.2,h*.42],[.75,.88,3.2,h*.73],[.88,1,3.2,h]]){quad(u,v,a,z,"#c9cfc9");if(sc>.6&&!mapFast){let n=Math.max(2,Math.round((v-u)*len/.7));let lines="";for(let j=1;j<n;j++)lines+="M"+pt(at(u+(v-u)*j/n,a))+" L"+pt(at(u+(v-u)*j/n,z));path(lines,{fill:"none",stroke:shadeColor("#8fa3a6",k),"stroke-width":Math.max(.24,camera.scale*.09)},g);}}
 quad(.31,.69,3.2,13,"#2b5661");quad(.29,.31,3.2,14,"#e5e6d9");quad(.69,.71,3.2,14,"#e5e6d9");quad(.30,.70,12.1,14,"#e5e6d9");quad(0,1,h-.75,h+.1,"#d8ded7");if(sc>.65&&!mapFast){let d="",horiz="";for(let j=0;j<=10;j++){let u=.31+.38*j/10;d+="M"+pt(at(u,14))+" L"+pt(at(u,h));}for(let z=16;z<h;z+=4.1)horiz+="M"+pt(at(.31,z))+" L"+pt(at(.69,z));path(d,{stroke:shadeColor("#789b9f",k),"stroke-width":Math.max(.32,camera.scale*.15),fill:"none"},g);path(horiz,{stroke:shadeColor("#547d85",k),"stroke-width":Math.max(.25,camera.scale*.1),fill:"none"},g);}}
 poly(q.map(v=>P(...v,h)),{fill:"#c4ceca",stroke:"#dde2da","stroke-width":.6},g);let roof=chamferRect(c,20,21,angle,1);mosquePrism(roof,[],h+1.3,g,h,false,"#416d78","#c7d0ca");
}
function drawSanara(b,g){const q=ring(b.outer),edges=q.map((a,i)=>[a,q[(i+1)%q.length]]).sort((a,b)=>Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1])),e=edges[0],d=Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1]),axis=[(e[1][0]-e[0][0])/d,(e[1][1]-e[0][1])/d],val=p=>p[0]*axis[0]+p[1]*axis[1],lo=Math.min(...q.map(val)),hi=Math.max(...q.map(val)),program=b.sanaraProgram,parts=[];for(let i=0;i<program.length;i++){let poly=clipHome(clipHome(q,axis,lo+(hi-lo)*i/program.length,true),axis,lo+(hi-lo)*(i+1)/program.length,false);if(poly.length>3)parts.push({q:poly,h:program[i]*3.3,lv:program[i],c:average(poly)});}parts.sort((a,b)=>P(...a.c)[1]-P(...b.c)[1]);for(let o of parts){let {q,h,lv}=o,p=proj(q),r=signed(p)<0?[...q].reverse():q;for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);quad(0,1,0,h,"#b0aca0");quad(0,1,0,4.2,"#3d4d50");quad(0,1,h-3.4,h,"#a49d90");if(detailScale()>.55&&!mapFast){let bays=Math.max(2,Math.round(len/3.1)),wins="",vertical="",horizontal="";for(let j=0;j<bays;j++){for(let z=1;z<lv-1;z++){let u=(j+.18)/bays,v=(j+.79)/bays,y=z*h/lv+.55;wins+="M"+[at(u,y),at(v,y),at(v,y+2.12),at(u,y+2.12)].map(pt).join(" L")+"Z";}vertical+="M"+pt(at(j/bays,4.2))+" L"+pt(at(j/bays,h-2.2));}for(let j=2;j<lv-1;j++)horizontal+="M"+pt(at(0,j*h/lv))+" L"+pt(at(1,j*h/lv));path(wins,{fill:shadeColor("#415969",k),stroke:"none"},g);path(vertical,{fill:"none",stroke:shadeColor("#e4e2d7",k),"stroke-width":Math.max(.5,camera.scale*.51)},g);path(horizontal,{fill:"none",stroke:shadeColor("#e8e4db",k),"stroke-width":Math.max(.4,camera.scale*.33)},g);}quad(0,.045,4.2,h-1,"#e0ded3");quad(.955,1,4.2,h-1,"#d8d6cb");}poly(q.map(a=>P(...a,h)),{fill:"#909c9e",stroke:"#d3d1c7","stroke-width":.45},g);}}
function drawBankPodium(b,g){const h=5.5,q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q;for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),k=wallLight(A,B),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);quad(0,1,0,h,"#c4cec7");quad(.01,.99,.38,h-.95,"#315564");if(detailScale()>.6&&!mapFast){let n=Math.max(1,Math.round(len/3.8));for(let j=0;j<=n;j++){let u=j/n;quad(Math.max(0,u-.075/n),Math.min(1,u+.095/n),0,h-.65,"#e4e7dd");}quad(0,1,h-.82,h,"#dce2d7");}}poly(proj(q,h),{fill:"#bfcac4",stroke:"#e1e6dc","stroke-width":.6},g);if(detailScale()>1&&!mapFast){let c=b.center;for(let [dx,dy] of [[-6,-7],[8,-7],[-6,8],[8,8]]){let k=chamferRect([c[0]+dx,c[1]+dy],4.5,3.5,-.22,.5);if(k.every(v=>inside(v[0],v[1],q)))mosquePrism(k,[],h+.9,g,h,false,"#6c8386","#d9e2da");}}}
function drawBankOffice(b,g){
 // INK Architects 2017/2019 as-built imagery: blue/green glazed stepped
 // wings, irregular long pale fins, recessed dark base and pale roof trellis.
 const h=b.height,sc=detailScale(),raw=ring(b.outer),q=signed(proj(raw))<0?[...raw].reverse():raw,c=b.center;
 for(let i=0;i<q.length;i++){let A=q[i],B=q[(i+1)%q.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,color)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(color,k),stroke:"none"},g);
 quad(0,1,0,h,"#31566a");quad(0,1,0,4.1,"#203b47");quad(0,1,4.1,4.6,"#a7b5b4");let n=Math.max(2,Math.round(len/2.05)),floors=Number(b.levels),band="",mullions="";if(sc>.52&&!mapFast){for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;for(let z=1;z<floors;z++){let y=z*h/floors;quad(u+.04/n,v-.04/n,y+.12,Math.min(h,y+h/floors-.1),["#3e697a","#4d7788","#365f70","#57808d","#426e7d"][(j*7+z*2+i)%5]);}mullions+="M"+pt(at(u,0))+" L"+pt(at(u,h));if(j%2===0){let z=h*(.06+((j+i)%3)*.16),end=Math.min(h+.6,z+h*.58);quad(u-.06/n,u+.20/n,z,end,"#dfe5de");}else if(j%3===1){quad(u-.03/n,u+.08/n,h*.10,h*.88,"#c3c6be");}}
 for(let z=1;z<floors;z++){let y=z*h/floors;band+="M"+pt(at(0,y))+" L"+pt(at(1,y));}path(mullions,{stroke:shadeColor("#213b49",k),"stroke-width":Math.max(.22,camera.scale*.08),fill:"none"},g);path(band,{stroke:shadeColor("#263c48",k),"stroke-width":Math.max(.24,camera.scale*.08),fill:"none"},g);}
 quad(0,.028,0,h+1,"#c8d3d0");quad(.972,1,0,h+1,"#d2d7d1");quad(0,1,h-.32,h+1,"#c7d2d0");}
 poly(q.map(x=>P(...x,h)),{fill:"#9caaab",stroke:"#dce1d9","stroke-width":Math.max(.35,camera.scale*.23)},g);
 if(sc>.55&&!mapFast){let roof=q.map(a=>[c[0]+(a[0]-c[0])*.79,c[1]+(a[1]-c[1])*.79]),r=roof.map(a=>P(...a,h+1.8));path("M"+r.map(pt).join(" L")+"Z",{stroke:"#eef0e5","stroke-width":Math.max(.6,camera.scale*.55),fill:"none"},g);for(let i=0;i<roof.length;i++){line(P(...roof[i],h),P(...roof[i],h+1.8),{stroke:"#dce0d8","stroke-width":Math.max(.3,camera.scale*.35)},g);}for(let i=1;i<=4;i++){let t=i/5,A=roof[0],B=roof[1],E=roof[roof.length-2],F=roof[roof.length-1],a=[A[0]*(1-t)+B[0]*t,A[1]*(1-t)+B[1]*t],b=[F[0]*(1-t)+E[0]*t,F[1]*(1-t)+E[1]*t];line(P(...a,h+1.8),P(...b,h+1.8),{stroke:"#e3e8df","stroke-width":Math.max(.3,camera.scale*.32)},g);}}
}
function drawAraiTower(b,g){
 // NAK public developer exterior gallery gal1/06/10: silver-blue continuous glazing,
 // bronze-filled ribbed feature panels, dark vertical bays, thin champagne frames.
 const a=ring(b.outer),h=b.height,sc=detailScale(),p=proj(a),q=signed(p)<0?[...a].reverse():a,styleSeed=hash(b.id);
 for(let i=0;i<q.length;i++){let A=q[i],B=q[(i+1)%q.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,col)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(col,k),stroke:"none"},g),n=Math.max(3,Math.round(len/2.45));
  quad(0,1,0,h,"#6c9cb4");quad(0,1,0,5.5,"#527689");
  if(sc>.55&&!mapFast){let win="",mullions="",floors="";for(let j=0;j<n;j++){let u=j/n,v=(j+1)/n;quad(u,v,5.5,h-.2,["#6d99ad","#8ab1c3","#769fb5","#638da6","#93b6c4"][(j+i*2)%5]);if(j%4===1)quad(u+.14/n,v-.14/n,5.5,h-.2,"#769bad");for(let f=2;f<21;f++){let z=f*h/21;floors+="M"+pt(at(u,z))+" L"+pt(at(v,z));if((j*3+f+styleSeed)%13===0)win+="M"+[at(u+.22/n,z+.38),at(v-.2/n,z+.38),at(v-.2/n,z+1.92),at(u+.22/n,z+1.92)].map(pt).join(" L")+"Z";}mullions+="M"+pt(at(u,5.5))+" L"+pt(at(u,h));}path(floors,{fill:"none",stroke:shadeColor("#a3c2ce",k),"stroke-width":.38},g);path(mullions,{fill:"none",stroke:shadeColor("#42677d",k),"stroke-width":.45},g);if(win)path(win,{fill:shadeColor("#b7d0d6",k),opacity:.45,stroke:"none"},g);
   if(len>11){let spine=(i+styleSeed)%3===0?.13:.045;quad(spine,spine+.035,5.5,h,"#385569");quad(spine-.01,spine,5.5,h,"#d4b989");if(len>20&&i%2===0)quad(.49,.53,5.5,h,"#456477");
    const panels=len>27?[[.03,.22,.68,.83],[.68,.94,.35,.49],[.05,.23,.15,.27]]:[[.05,.41,.64,.78],[.54,.91,.15,.31]];for(let [u,v,z,w] of panels){let flip=(styleSeed+i)%2;if(flip){let tmp=u;u=1-v;v=1-tmp;}let zz=z*h,ww=w*h;quad(u,v,zz,ww,"#a78a61");let ribs="",N=Math.max(3,Math.round((v-u)*len/1.3));for(let j=1;j<N;j++){let x=u+(v-u)*j/N;ribs+="M"+pt(at(x,zz))+" L"+pt(at(x,ww));}path(ribs,{fill:"none",stroke:shadeColor("#d0b991",k),"stroke-width":.55},g);poly([at(u,zz),at(v,zz),at(v,ww),at(u,ww)],{fill:"none",stroke:shadeColor("#d8c6a1",k),"stroke-width":Math.max(.75,camera.scale*.43)},g);}}
  }
  quad(0,.018,5.5,h,"#d6cdb5");quad(.982,1,5.5,h,"#d6cdb5");quad(0,1,5.25,6,"#c2a77b");quad(0,1,h-.32,h+.38,"#d6dcd6");
 }
 poly(q.map(v=>P(...v,h)),{fill:"#b5c4c9",stroke:"#dbe0d8","stroke-width":.6},g);if(sc>.7&&!mapFast){let c=b.center,r=q.map(v=>[c[0]+(v[0]-c[0])*.93,c[1]+(v[1]-c[1])*.93]);for(let i=0;i<r.length;i++){line(P(...r[i],h+1.4),P(...r[(i+1)%r.length],h+1.4),{stroke:"#dde3dc","stroke-width":Math.max(.6,camera.scale*.53)},g);line(P(...r[i],h),P(...r[i],h+1.4),{stroke:"#dce2db","stroke-width":.5},g);}}
}
function drawAraiRetail(b,g){let q=ring(b.outer),r=signed(proj(q))<0?[...q].reverse():q,h=b.height;for(let i=0;i<r.length;i++){let A=r[i],B=r[(i+1)%r.length];if(P(...B)[0]>=P(...A)[0])continue;let len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),k=wallLight(A,B),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);quad(0,1,0,h,"#c6b38f");quad(.035,.965,.4,h-.85,"#638b9f");let n=Math.max(1,Math.round(len/3));for(let j=0;j<=n;j++){let u=j/n;line(at(u,.4),at(u,h-.85),{stroke:shadeColor("#b9c8ca",k),"stroke-width":.5},g);}line(at(.035,3.8),at(.965,3.8),{stroke:"#b5c5ca","stroke-width":.55},g);quad(0,1,h-.78,h,"#cdb48b");}poly(proj(q,h),{fill:"#c5c7bd",stroke:"#d7caa9","stroke-width":.55},g);}
function residenceTier(b,g,h,kind){const a=ring(b.outer),p=proj(a);let points=a;if(signed(p)<0)points=[...a].reverse();const sc=detailScale(),levels=Math.max(2,Math.round(h/3.3)),base=Math.min(6.6,h*.3);let faces=[];for(let i=0;i<points.length;i++){let A=points[i],B=points[(i+1)%points.length];if(P(...B)[0]>=P(...A)[0])continue;faces.push([A,B]);}for(let [A,B] of faces){let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);let white="#dcded7",dark="#38546a",terracotta="#a77c64";quad(0,1,0,h,white);quad(.018,.982,0,base,"#647c88");if(kind==="dnb"){quad(.035,.965,base,Math.max(base,h*.28),terracotta);quad(.035,.965,Math.max(base,h*.28),h-.7,"#aeb9b9");}else{quad(.035,.965,base,h*.40,"#d5c7ac");quad(.035,.965,h*.40,h*.83,"#a97f62");quad(.035,.965,h*.83,h-.7,"#d8d4c7");}let bays=Math.max(2,Math.round(len/3.2));if(sc>.65&&!mapFast){let glass="",frames="",bayshadow="";for(let J=0;J<bays;J++){let u=(J+.21)/bays,v=(J+.79)/bays;for(let i=2;i<levels;i++){let z=i*h/levels+.48,w=Math.min(h-.55,z+2.15);if(w>z){glass+="M"+[at(u,z),at(v,z),at(v,w),at(u,w)].map(pt).join(" L")+"Z";if(kind==="dnb"&&J%3===0)bayshadow+="M"+[at(u-.045/bays,z-.12),at(v+.045/bays,z-.12),at(v+.045/bays,w+.18),at(u-.045/bays,w+.18)].map(pt).join(" L")+"Z";}}frames+="M"+pt(at(J/bays,base))+" L"+pt(at(J/bays,h+1.3));}if(bayshadow)path(bayshadow,{fill:shadeColor("#455c63",k),stroke:"none"},g);path(glass,{fill:shadeColor(dark,k),stroke:"none"},g);path(frames,{stroke:shadeColor(white,k),"stroke-width":Math.max(.32,camera.scale*(kind==="dnb"?.34:.48)),fill:"none"},g);for(let j=1;j<bays;j++)line(at(j/bays,0),at(j/bays,base),{stroke:shadeColor("#a1b5bc",k),"stroke-width":Math.max(.3,camera.scale*.21)},g);}quad(0,.065,base,h+1.1,white);quad(.935,1,base,h+1.1,white);quad(0,1,h-.7,h+.5,white);}poly(points.map(q=>P(...q,h)),{fill:"#a9b4b8",stroke:"#e1e2d9","stroke-width":Math.max(.25,camera.scale*.18)},g);if(sc>.85&&!mapFast){let q=points.map(p=>[b.center[0]+(p[0]-b.center[0])*.5,b.center[1]+(p[1]-b.center[1])*.5]);mosquePrism(q,[],h+1.3,g,h,false,"#a7b3bb","#b4bec0");}}
function clipHome(q,axis,lim,lo){let r=[],a=q.at(-1),val=p=>p[0]*axis[0]+p[1]*axis[1],inside=x=>lo?val(x)>=lim:val(x)<=lim;for(let b of q){let ia=inside(a),ib=inside(b);if(ia!==ib){let t=(lim-val(a))/(val(b)-val(a));r.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}if(ib)r.push(b);a=b;}return r;}
function drawGardenView(b,g){if(b.modelParts?.length){for(let o of [...b.modelParts].sort((a,b)=>P(...a.center)[1]-P(...b.center)[1]))residenceTier({...b,...o},g,o.height,"garden");return;}const q=ring(b.outer),axis=[.98,-.199],val=p=>p[0]*axis[0]+p[1]*axis[1],lo=Math.min(...q.map(val)),hi=Math.max(...q.map(val)),program=b.homePhase===1?[20,12,9]:b.homePhase===2?[16,12,20]:[20,14,16,9],parts=[];for(let i=0;i<program.length;i++){let a=lo+(hi-lo)*i/program.length,z=lo+(hi-lo)*(i+1)/program.length,r=clipHome(clipHome(q,axis,a,true),axis,z,false);if(r.length<3)continue;parts.push({b:{...b,outer:r,center:average(r)},h:program[i]*3.3});}parts.sort((a,b)=>P(...a.b.center)[1]-P(...b.b.center)[1]);for(let o of parts)residenceTier(o.b,g,o.h,"garden");}
function drawBotanicheskiy(b,g){const q=ring(b.outer),axis=[.976,-.217],norm=[.217,.976],val=p=>p[0]*axis[0]+p[1]*axis[1],vval=p=>p[0]*norm[0]+p[1]*norm[1],lo=Math.min(...q.map(val)),hi=Math.max(...q.map(val)),vn=Math.max(...q.map(vval)),vs=Math.min(...q.map(vval)),u1=lo+(hi-lo)*.23,u2=lo+(hi-lo)*.77,v1=vn-(vn-vs)*.43,parts=[];const add=(r,lv)=>{if(r.length>2)parts.push({b:{...b,outer:r,center:average(r),levels:String(lv)},h:lv*3.3});};let west=clipHome(q,axis,u1,false),east=clipHome(q,axis,u2,true);add(clipHome(west,norm,v1,true),20);add(clipHome(west,norm,v1,false),16);add(clipHome(clipHome(q,axis,u1,true),axis,u2,false),12);add(clipHome(east,norm,v1,true),20);add(clipHome(east,norm,v1,false),16);parts.sort((a,b)=>P(...a.b.center)[1]-P(...b.b.center)[1]);for(let o of parts){const a=ring(o.b.outer),h=o.h,style={...o.b,height:h,archStyle:{wall:"#a78b76",glass:"#38515d",roof:"#9aa4a4",accent:"#e5d3ae",kind:"botanicheskiy"}};facade(style,g,h);const p=proj(a),rr=signed(p)<0?[...a].reverse():a;for(let i=0;i<rr.length;i++){let A=rr[i],B=rr[(i+1)%rr.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),n=Math.max(2,Math.round(len/3.4));if(detailScale()>.6&&!mapFast){let d="";for(let j=0;j<=n;j++){let u=j/n;d+="M"+pt(at(u,3.3))+" L"+pt(at(u,h-.8));}path(d,{fill:"none",stroke:shadeColor("#e5d5b6",k),"stroke-width":Math.max(.5,camera.scale*.48)},g);}for(let z of [6.6,h-3.2,h-.65])line(at(0,z),at(1,z),{stroke:shadeColor("#d6c7a8",k),"stroke-width":Math.max(.6,camera.scale*.5)},g);}if(detailScale()>.6&&!mapFast){let crown=a.map(v=>[o.b.center[0]+(v[0]-o.b.center[0])*.94,o.b.center[1]+(v[1]-o.b.center[1])*.94]);mosquePrism(crown,[],h+.65,g,h,false,"#b8c1ba","#e6d6b7");}}}
function homePlinth(g){let b=data.buildings.filter(b=>b.residentialModel==="DNB");if(b.length!==6)return;const q=hull(b.flatMap(v=>ring(v.outer)));if(!localVisible(q))return;mosquePrism(q,[],4.6,g,0,true,"#869b83","#667f8b");if(detailScale()>.8&&!mapFast){let c=average(q),r=q.map(p=>[c[0]+(p[0]-c[0])*.76,c[1]+(p[1]-c[1])*.76]);poly(r.map(p=>P(...p,4.7)),{fill:"#839479",stroke:"#c7c6ab","stroke-width":Math.max(.3,camera.scale*.4)},g);}}
function europeGallery(g){let b=['w1161754598','w1161754597','w1161754596','w1161754595'].map(id=>byGeo.get(id)).filter(Boolean);if(b.length!==4)return;for(let i=0;i<b.length-1;i++){let a=b[i].center,c=b[i+1].center,dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy),vx=-dy/l*9,vy=dx/l*9;let q=[[a[0]+vx,a[1]+vy],[c[0]+vx,c[1]+vy],[c[0]-vx,c[1]-vy],[a[0]-vx,a[1]-vy]];if(localVisible(q))mosquePrism(q,[],5.3,g,0,true,"#747d80","#465b61");}}
function drawEurope(b,g){const a=ring(b.outer),p=proj(a),pts=signed(p)<0?[...a].reverse():a,h=b.height,sc=detailScale(),levels=Number(b.levels),style=b.archStyle;for(let i=0;i<pts.length;i++){let A=pts[i],B=pts[(i+1)%pts.length];if(P(...B)[0]>=P(...A)[0])continue;let k=wallLight(A,B),len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),quad=(u,v,z,w,c)=>poly([at(u,z),at(v,z),at(v,w),at(u,w)],{fill:shadeColor(c,k),stroke:"none"},g);quad(0,1,0,h,style.wall);quad(.07,.93,0,5.4,style.base);quad(.1,.9,5.4,h-2.2,style.glass);quad(.08,.92,h-2.2,h,style.accent);quad(0,.09,5.4,h+1.2,style.accent);quad(.91,1,5.4,h+1.2,style.accent);if(sc>.65&&!mapFast){let n=Math.max(1,Math.round(len/3.4)),d="";for(let j=0;j<n;j++){let u=(j+.12)/n,v=(j+.85)/n;for(let f=2;f<levels;f++){let z=f*h/levels+.3,w=Math.min(h-2.2,z+2.35);if(w>z)d+="M"+[at(u,z),at(v,z),at(v,w),at(u,w)].map(pt).join(" L")+"Z";}quad(j/n,Math.min(1,(j+.16)/n),5.4,h,style.wall);}if(d)path(d,{fill:shadeColor("#567386",k),stroke:"none"},g);}}poly(pts.map(q=>P(...q,h)),{fill:style.roof,stroke:"#c5c6c0","stroke-width":Math.max(.22,camera.scale*.2)},g);if(sc>.7&&!mapFast){const c=b.center,r=pts.map(p=>[c[0]+(p[0]-c[0])*.62,c[1]+(p[1]-c[1])*.62]);mosquePrism(r,[],h+1.5,g,h,false,"#90999b","#bbc1bf");}}

function drawPyramid(b,g){const c=b.center,a=ring(b.outer);mosquePrism(a,[],15,g,0,false,"#b9c4c5","#a5aeb0");const top=[c[0],c[1],77];let n=mapFast||detailScale()<.55?3:7,faces=[];for(let i=0;i<a.length;i++){let A=[...a[i],15],B=[...a[(i+1)%a.length],15];let k=wallLight(a[i],a[(i+1)%a.length]);const at=(u,t)=>[A[0]*(1-u-t)+B[0]*u+top[0]*t,A[1]*(1-u-t)+B[1]*u+top[1]*t,15*(1-t)+77*t];let q=[];for(let y=0;y<n;y++)for(let x=0;x<n-y;x++){let t=y/n,u=x/n,v=[at(u,t),at(u+1/n,t),at(u,t+1/n)];q.push({v,blue:y>=n*.57,k});if(x<n-y-1)q.push({v:[at(u+1/n,t),at(u+1/n,t+1/n),at(u,t+1/n)],blue:y>=n*.57,k});}faces.push({v:q,depth:(P(...A)[1]+P(...B)[1])/2});}faces.sort((a,b)=>a.depth-b.depth);for(let f of faces)for(let q of f.v){poly(q.v.map(v=>P(...v)),{fill:shadeColor(q.blue?"#6594ae":"#bcc5c5",q.k),stroke:q.blue?"#c6d8db":"#88969e","stroke-opacity":.8,"stroke-width":Math.max(.26,camera.scale*.17)},g);}}
function drawNurAstana(b,g){const c=b.domeCenter||b.center,front=P(...c)[1],mins=b.minaretCenters||[];function tower(q){circularMesh(...q,[[0,2.5],[4,2.5],[5,1.69],[23,1.69],[24,2.2],[26,2.2],[27,1.55],[46,1.55],[47,2.1],[49,2.1],[50,1.5],[57,1.4]],"#e9e5d5",g,20);circularMesh(...q,[[57,1.4],[59,1.2],[62,.22],[63,.04]],"#c5a351",g,20);}for(let q of mins.filter(x=>P(...x)[1]<front))tower(q);mosquePrism(b.outer,b.holes||[],16.5,g,0,true,"#d8d9cf","#f0ecdf");cylinder(...c,9.7,16.5,25,"#e0ddcf","#e9e1ce",g);mosqueDome(...c,9.7,25,14.4,g,true,"#c6a447");line(P(...c,39.4),P(...c,40),{stroke:"#e3c775","stroke-width":Math.max(.7,camera.scale*.4)},g);for(let q of mins.filter(x=>P(...x)[1]>=front))tower(q);}
function drawHazret(b,g){const c=b.center,front=P(...c)[1],min=b.minaretCenters||[];function tower(q){const [x,y]=q;const r=2.3;circularMesh(x,y,[[0,3.8],[5,3.8],[6,2.8],[23,r],[24,3],[26,3],[27,r],[44,2.05],[45,2.8],[47,2.8],[48,2.05],[61,1.8],[62,2.4],[64,2.4],[65,1.7],[71,1.6]],"#e4dfce",g,20);circularMesh(x,y,[[71,1.6],[75,.6],[76,.15]],"#d9c786",g,18);let t=P(x,y,77);node("circle",{cx:t[0],cy:t[1],r:Math.max(.5,camera.scale*.35),fill:"#e5c76e"},g);}for(let q of min.filter(x=>P(...x)[1]<front))tower(q);mosquePrism(b.outer,[],18,g,0,true,"#dcded2","#e9e4d1");const d=[...c];cylinder(...d,14,18,32,"#e1ded0","#e8e0ce",g);mosqueDome(...d,14,32,19,g,true,"#e4e1d5");let tip=P(...d,51);line(tip,P(...d,53),{stroke:"#c6a959","stroke-width":Math.max(.6,camera.scale*.6)},g);let ds=[];for(let i=0;i<8;i++){let a=(i+.5)*Math.PI/4,q=[c[0]+Math.cos(a)*19,c[1]+Math.sin(a)*19];ds.push(q);}ds.sort((a,b)=>P(...a)[1]-P(...b)[1]);for(let q of ds){cylinder(...q,4.6,18,21.5,"#dfddd1","#e0dcca",g);mosqueDome(...q,4.6,21.5,5.7,g,false,"#e8e6db");}for(let q of min.filter(x=>P(...x)[1]>=front))tower(q);}
// Source-guided renderers for existing OSM footprints. Approximate silhouette, not surveyed geometry.
// Integrate before the map render function and dispatch sport-* / greenquarter-office.
function drawGreenArenaArchitecture(b,g){
 const s=b.archStyle,k=s.kind,h=b.height,a=ring(b.outer),c=b.center;
 g.setAttribute('data-green-arena-architecture',b.id);
 g.setAttribute('data-height-status','estimated');
 const inset=f=>a.map(p=>[c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f]);
 // Draw roof surfaces painter sorted and use same cached footprint boundary.
 const layer=(q,z,r,w)=>{let faces=[];for(let i=0;i<q.length;i++){let j=(i+1)%q.length;let p=[P(...q[i],z),P(...q[j],z),P(...r[j],w),P(...r[i],w)];faces.push([p,(p[0][1]+p[1][1])/2,wallLight(q[i],q[j])]);}faces.sort((u,v)=>u[1]-v[1]);for(const [p,_,v] of faces)poly(p,{fill:shadeColor(s.roof,v),stroke:'#536a76','stroke-width':.24},g);};
 const cover=(q,z,color=s.roof)=>poly(q.map(p=>P(...p,z)),{fill:color,stroke:s.accent,'stroke-width':.5},g);
 if(k==='greenquarter-office'){
  let rr=signed(proj(a))<0?[...a].reverse():a;
  for(let i=0;i<rr.length;i++){let A=rr[i],B=rr[(i+1)%rr.length];if(P(...B)[0]>=P(...A)[0])continue;let at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z),light=wallLight(A,B),n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/3.5));poly([at(0,0),at(1,0),at(1,h),at(0,h)],{fill:shadeColor(s.glass,light),stroke:'none'},g);if(detailScale()>.55&&!mapFast){let d='';for(let j=1;j<n;j++)d+='M'+pt(at(j/n,.6))+' L'+pt(at(j/n,h-.4));for(let f=1;f<Number(b.levels||16);f++)d+='M'+pt(at(0,f*h/Number(b.levels||16)))+' L'+pt(at(1,f*h/Number(b.levels||16)));path(d,{fill:'none',stroke:shadeColor(s.accent,light),opacity:.72,'stroke-width':.45},g);}}
  cover(a,h);return;
 }
 if(k==='greenquarter-residence'){facade(b,g,h);return;}
 // No floor counts inferred for long-span roofs. Use source-informed relative profile.
 const baseH=h*({ 'sport-barys':.79,'sport-astana':.60,'sport-saryarka':.38,'sport-alau':.53,'sport-martial':.42,'sport-qazaqstan':.59 }[k]||.65);
 // continuous long-span facades, with visible metallic shells rather than apartment window rows
 const x={...b,levels:'1'};facade(x,g,baseH);
 if(k==='sport-barys'){
  const r=inset(.97);layer(a,baseH,r,h*.91);layer(r,h*.91,inset(.90),h);cover(inset(.90),h);
  if(detailScale()>.45&&!mapFast){let rr=signed(proj(a))<0?[...a].reverse():a;for(let i=0;i<rr.length;i++){let A=rr[i],B=rr[(i+1)%rr.length];if(P(...B)[0]>=P(...A)[0])continue;let n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/12)),at=(u,z)=>P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,z);for(let j=0;j<n;j++){let u=(j+.5)/n;line(at(u,.4),at(u,baseH*.64),{stroke:s.accent,'stroke-width':1},g);line(at(u,baseH*.64),at(Math.max(0,u-.30/n),baseH),{stroke:s.accent,'stroke-width':1},g);line(at(u,baseH*.64),at(Math.min(1,u+.30/n),baseH),{stroke:s.accent,'stroke-width':1},g);}}}return;
 }
 if(k==='sport-astana'){
  const r=inset(.88),q=inset(.67);layer(a,baseH,r,h*.85);layer(r,h*.85,q,h);cover(q,h,'#b3c2cc');
  // Architect confirms east-west moving roof; seams express closed roof panels without fabricated opening.
  if(!mapFast&&detailScale()>.36){const xmin=Math.min(...q.map(p=>p[0])),xmax=Math.max(...q.map(p=>p[0])),ymin=Math.min(...q.map(p=>p[1])),ymax=Math.max(...q.map(p=>p[1]));let clip=node('clipPath',{id:'arena-roof-'+b.id},g);poly(q.map(p=>P(...p,h)),{},clip);let roof=node('g',{'clip-path':'url(#arena-roof-'+b.id+')'},g);for(let j=1;j<9;j++){let Y=ymin+(ymax-ymin)*j/9;line(P(xmin,Y,h),P(xmax,Y,h),{stroke:'#657e90','stroke-width':.7},roof);}line(P(c[0],ymin,h),P(c[0],ymax,h),{stroke:'#dce2e5','stroke-width':1.3},roof);}return;
 }
 if(k==='sport-saryarka'){
  const r=inset(.84),q=inset(.57),t=inset(.26);layer(a,baseH,r,h*.65);layer(r,h*.65,q,h*.88);layer(q,h*.88,t,h);cover(t,h);if(detailScale()>.4&&!mapFast){for(let f of [.84,.57]){let v=inset(f);path(pd(v,f>.7?h*.65:h*.88),{fill:'none',stroke:s.accent,'stroke-width':.9,opacity:.85},g);}}return;
 }
 if(k==='sport-alau'){
  const r=inset(.91),q=inset(.72),t=inset(.46);layer(a,baseH,r,h*.69);layer(r,h*.69,q,h*.89);layer(q,h*.89,t,h);cover(t,h);path(pd(r,h*.69),{fill:'none',stroke:s.accent,'stroke-width':1.2},g);return;
 }
 if(k==='sport-martial'||k==='sport-qazaqstan'){
  // Faceted roof uses actual OSM polygon edges; raised inner roof, not triangular replacement footprint.
  const q=inset(.56),r=inset(.19);layer(a,baseH,q,h*.80);layer(q,h*.80,r,h);cover(r,h);if(detailScale()>.55&&!mapFast){for(let i=0;i<a.length;i+=3)line(P(...a[i],baseH),P(...q[i],h*.80),{stroke:s.accent,'stroke-width':.65},g);}return;
 }
}
function drawAkorda(b,g){let style={...b,height:23.5,levels:"5",archStyle:{wall:"#e1d9c7",glass:"#57728a",roof:"#c4c9c6",accent:"#f4eddd",kind:"ballet"}};facade(style,g,23.5);const c=b.center;let upper=chamferRect(c,37,32,-.24,5);mosquePrism(upper,[],34,g,23.5,true,"#b5c0c2","#e4ddcc");cylinder(...c,15.5,34,43,"#b5c3ca","#d6d8d0",g);mosqueDome(...c,15.5,43,16,g,true,"#2f75a4");cylinder(...c,2.5,59,63,"#cfb779","#b6a067",g);let base=P(...c,63),tip=P(...c,86),l=P(c[0]-1.7,c[1],63),r=P(c[0]+1.7,c[1],63);poly([l,tip,r],{fill:"#d9ba65",stroke:"#987e48","stroke-width":.55},g);node("circle",{cx:tip[0],cy:tip[1],r:1.5,fill:"#d7c18c"},g);}
return {facade,fastFacade,drawSphere,drawKhan,drawBaiterek,drawPyramid,drawHazret,drawNurAstana,drawTriumphalArch,drawAkorda,drawBankPodium,drawBankOffice,drawNurzholPublic,drawCentralBuilding,drawGreenArenaArchitecture,drawAraiTower,drawAraiRetail,drawEurope,drawNationalBank,drawSanara,drawBotanicheskiy,drawGardenView,residenceTier,drawLibrary,drawGrandMosque,drawDiamondPodium,drawDiamondTower,waterTree:ctx.waterTree,roundedRect,shadeColor,wallLight,circularMesh,mosquePrism,cylinder};
}
