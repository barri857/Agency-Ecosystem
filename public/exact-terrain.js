/* Exact original geometry-only terrain, visibility, spatial index, culling. */
export function terrainRenderer(ctx){
const {P,pt,proj,poly,path,line,node,pd,multiPath,ring,signed,circle,roundedRect,camera,detailScale,geo,centerSphere}=ctx; const mapFast=Boolean(ctx.mapFast),zoom=ctx.zoom||1,panX=ctx.panX||0,panY=ctx.panY||0;
function screenPoint(p){return [600+(p[0]-600)*zoom+panX,380+(p[1]-380)*zoom+panY];}
function pointVisible(p,m=80){let q=screenPoint(p);return q[0]>-m&&q[0]<1200+m&&q[1]>-m&&q[1]<760+m;}
const boundsCache=new WeakMap();let worldCull=null;
function boundsFor(q){let bb=boundsCache.get(q);if(!bb){let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;for(let p of q){x1=Math.min(x1,p[0]);y1=Math.min(y1,p[1]);x2=Math.max(x2,p[0]);y2=Math.max(y2,p[1]);}bb=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];boundsCache.set(q,bb);}return bb;}
function updateWorldCull(){let pts=[],a=camera.yaw*Math.PI/180,s=camera.scale,ev=Math.sin(camera.elev*Math.PI/180),margin=mapFast?150:120;for(let x of [-margin,1200+margin])for(let y of [-margin,760+margin]){let sx=600+(x-600-panX)/zoom,sy=380+(y-380-panY)/zoom,dx=(sx-600)/s,dy=(389-sy)/(s*ev);pts.push([camera.cx+Math.cos(a)*dx+Math.sin(a)*dy,camera.cy-Math.sin(a)*dx+Math.cos(a)*dy]);}worldCull=[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];}
function localVisible(q){if(!q.length)return false;let bb=boundsFor(q),w=worldCull;if(w&&(bb[0][0]>w[2]||bb[2][0]<w[0]||bb[0][1]>w[3]||bb[2][1]<w[1]))return false;if(w&&detailScale()<.17)return true;let a=bb.map(p=>screenPoint(P(...p))),margin=mapFast?150:120;return Math.max(...a.map(p=>p[0]))>-margin&&Math.min(...a.map(p=>p[0]))<1200+margin&&Math.max(...a.map(p=>p[1]))>-margin&&Math.min(...a.map(p=>p[1]))<760+margin;}
function buildingVisible(b,height){let q=b?.outer;if(!q?.length)return false;const bb=boundsFor(q);let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(let p of bb)for(let z of [0,height]){let k=screenPoint(P(...p,z));minX=Math.min(minX,k[0]);maxX=Math.max(maxX,k[0]);minY=Math.min(minY,k[1]);maxY=Math.max(maxY,k[1]);}const m=mapFast?145:105;return maxX>-m&&minX<1200+m&&maxY>-m&&minY<760+m;}

const WEST_SPATIAL=new WeakMap(),WEST_CELL=450;
function spatialVisible(list,shape,margin=80){if(!worldCull)return list;let ix=WEST_SPATIAL.get(list);if(!ix){let cells=new Map(),wide=[];for(let o of list){let pts=shape(o);if(!pts?.length)continue;let b=boundsFor(pts),x0=Math.floor(b[0][0]/WEST_CELL),x1=Math.floor(b[2][0]/WEST_CELL),y0=Math.floor(b[0][1]/WEST_CELL),y1=Math.floor(b[2][1]/WEST_CELL);if((x1-x0+1)*(y1-y0+1)>16){wide.push(o);continue;}for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){let k=x+','+y;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o);}}ix={cells,wide};WEST_SPATIAL.set(list,ix);}let x0=Math.floor((worldCull[0]-margin)/WEST_CELL),x1=Math.floor((worldCull[2]+margin)/WEST_CELL),y0=Math.floor((worldCull[1]-margin)/WEST_CELL),y1=Math.floor((worldCull[3]+margin)/WEST_CELL);if((x1-x0+1)*(y1-y0+1)>ix.cells.size*.8)return list;let found=new Set(ix.wide);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let o of ix.cells.get(x+','+y)||[])found.add(o);return [...found];}
function drawGround(g){
 const ground=geo;
 node("rect",{x:-2800,y:-2000,width:6800,height:5100,fill:"#233b41"},g);
 // Roads and plazas continue off screen; no raised island or fabricated block boundaries.
 // Real OSM land-use areas, paved courtyards and fountains.
 const visibleAreas=spatialVisible(ground.areas,o=>o.pts).filter(a=>localVisible(a.pts));const areaBatches=new Map();for(let a of visibleAreas){if(detailScale()<.15&&a.area&&a.area*detailScale()**2<2&&!a.name)continue;let key=a.type;if(key==='water'||key==='water-observed'||key==='mapped-basin'){continue;}areaBatches.set(key,(areaBatches.get(key)||"")+pd(a.pts,0)+(a.holes||[]).map(h=>pd(h,0)).join(""));}
 for(let [k,shape] of [...areaBatches].sort((a,b)=>Number(a[0]==="water")-Number(b[0]==="water"))){let style=k==="grass"?{fill:"#23453d",stroke:"#2b4c41","stroke-width":.55}:k==="water"?{fill:"#304e5f",stroke:"#7b999b","stroke-width":.85}:k==="parking"?{fill:"#394e56",stroke:"#475e61","stroke-width":.7}:{fill:"#455d61",stroke:"#51676a","stroke-width":.55};path(shape,style,g);}
 // Draw mapped basin as natural background, separately from observed open-water cells.
 const visibleWater=visibleAreas.filter(a=>a.type==='water'||a.type==='mapped-basin'||a.type==='water-observed');
 for(let a of visibleWater)if(a.type==='mapped-basin')path(multiPath(a.pts,a.holes||[],0),{fill:'#395047','fill-opacity':.23,stroke:'#789080','stroke-opacity':.20,'stroke-width':.35,'fill-rule':'evenodd'},g);
 for(let a of visibleWater)if(a.type==='water')path(multiPath(a.pts,a.holes||[],0),{fill:'#36566b',stroke:'#7b999b','stroke-width':.75,'fill-rule':'evenodd'},g);
 const observedWater=visibleWater.filter(a=>a.type==='water-observed');if(observedWater.length)path(observedWater.map(a=>pd(a.pts,0)).join(''),{fill:'#365b72',stroke:'none','fill-rule':'nonzero','data-layer':'satellite-water','aria-label':'Copernicus Sentinel-2 open water, 28 October 2026; not a live shoreline'},g);
 // Confirmed Nexpo development areas, not an invented single Bigville boundary.
 for(const a of (geo.districts||[])){if(!localVisible(a.pts))continue;path(pd(a.pts,0),{fill:a.type==="construction"?"#5a5144":"#3a5552","fill-opacity":.37,stroke:"#8f9f8e","stroke-opacity":.63,"stroke-width":1.15,"stroke-dasharray":a.type==="construction"?"5 5":"none"},g);}
 for(const q of (geo.grandGardens||[])){if(localVisible(q))path(pd(q,.04),{fill:"#385b43",stroke:"#718574","stroke-width":.75,"data-planned-landscape":"Nexpo Grand","aria-label":"Illustrative planned green courtyard; not surveyed"},g);}
 const second=(geo.plannedParcels||[]).find(p=>p.id==="1420202495");if(second&&localVisible(second.pts))path(pd(second.pts,0),{fill:"#5a5144","fill-opacity":.33,stroke:"#919584","stroke-opacity":.58,"stroke-width":1.05,"stroke-dasharray":"5 5"},g);
 // Illustrative planted courtyard within the proposed Aura development.
 if(camera.focus==="aura"||camera.focus==="nexpo"){
  const court=roundedRect(479,-51,10,95,-13,3);
  path(pd(court,0),{fill:"#2f5447",stroke:"#587a64","stroke-width":.55},g);
  path(pd([[469,-6],[490,-96]],0,false),{fill:"none",stroke:"#759181","stroke-width":1.25,"stroke-opacity":.75},g);
 }
 // Explicit fictional overlay reduces the visible park/campus frontage, while retaining true OSM beneath.

 if(localVisible((geo.librarySite||[])))path(pd((geo.librarySite||[])),{fill:"#596052","fill-opacity":.42,stroke:"#809291","stroke-width":.7},g);
 // Diamond actual commercial landuse perimeter (OSM w1457450148), site surfaces reconstructed from published render, no fabricated wider parcel.
 if(localVisible((geo.diamondParcel||[]))){path(pd((geo.diamondParcel||[]),0),{fill:'#526155',stroke:'#80918a','stroke-width':.60,'fill-opacity':.78},g);if(detailScale()>.7&&!mapFast){let plaza=[[503,-178],[520,-181],[483,-337],[461,-334],[468,-301],[481,-239]];path(pd(plaza,.02),{fill:'#a5a29a',stroke:'#aab4a8','stroke-width':.4},g);let west=[[318,-183],[352,-207],[375,-211],[368,-255],[323,-247],[291,-225]];path(pd(west,.02),{fill:'#36564a',stroke:'#657c6b','stroke-width':.4},g);let parking=[[385,-285],[407,-290],[397,-338],[370,-331]];path(pd(parking,.03),{fill:'#56636a',stroke:'#8f9b9c','stroke-width':.3},g);for(let k=0;k<9;k++){let x=384-k*1.05,y=-291-k*4.7;path(pd([[x,y],[x+11,y-2.4]],.04,false),{stroke:'#9eabac','stroke-opacity':.7,'stroke-width':.5,fill:'none'},g);}path(pd([[315,-211],[350,-224],[385,-227],[425,-238],[470,-245],[502,-252]],.045,false),{fill:'none',stroke:'#b7ab91','stroke-width':Math.max(.8,camera.scale*3.6),'stroke-opacity':.8},g);}}
 if(localVisible((geo.araiParcel||[]))){path(pd((geo.araiParcel||[]),.01),{fill:'#41574f',stroke:'#6f8a7c','stroke-width':.5},g);if(detailScale()>.75&&!mapFast){const axis=[-.215,-.977],norm=[.977,-.215],at=(r,t)=>[axis[0]*r+norm[0]*t,axis[1]*r+norm[1]*t];for(let [a,b] of [[225,325],[351,455]]){let q=[at(a,672),at(b,672),at(b,698),at(a,698)];path(pd(q,.025),{fill:'#50765d',stroke:'#74917a','stroke-width':.5},g);let center=(a+b)/2;path(pd([at(a,685),at(b,685)],.05,false),{stroke:'#a7b3a6','stroke-width':Math.max(1,camera.scale*2.4),fill:'none'},g);path(pd([at(center,672),at(center,698)],.05,false),{stroke:'#a7b3a6','stroke-width':Math.max(1,camera.scale*2.4),fill:'none'},g);for(let r=a+8;r<b-7;r+=12)for(let t of [676,694]){let p=P(...at(r,t),.10);node('circle',{cx:p[0],cy:p[1],r:Math.max(.70,camera.scale*1.7),fill:'#79977c',opacity:.94},g);}}}}
 // Actual mapped road centerlines. Widths are scaled by road classification and illustrative.
 const s=camera.scale*Math.sqrt(Math.sin(camera.elev*Math.PI/180));
 const isMinor=r=>["footway","cycleway","path","pedestrian","steps"].includes(r.type),low=detailScale()<.17;const roadData=spatialVisible(ground.roads,r=>r.pts).filter(r=>(!low||!isMinor(r))&&localVisible(r.pts));
 const minor=roadData.filter(r=>["footway","cycleway","path","pedestrian","steps"].includes(r.type));
 const major=roadData.filter(r=>!["footway","cycleway","path","pedestrian","steps"].includes(r.type));
 const roadBatches=(list,getKey)=>{const m=new Map();for(let r of list){const k=getKey(r),d=pd(r.pts,0,false);m.set(k,(m.get(k)||"")+d);}return m;};
 for(let [type,d] of roadBatches(detailScale()<.17?[]:minor,r=>r.type)){let wide=type==="pedestrian"?4.7:type==="cycleway"?2.35:type==="steps"?2.4:1.9;path(d,{fill:"none",stroke:type==="cycleway"?"#547a70":"#58756c","stroke-width":wide*s,"stroke-linecap":"round","stroke-linejoin":"round","stroke-opacity":type==="cycleway"?.55:.57},g);}
 for(let [type,d] of roadBatches(major,r=>r.type)){let width=type==="service"?4.5:type==="tertiary_link"?5.5:type==="primary"?12:type==="secondary"?10:type==="tertiary"?8:6.6;path(d,{fill:"none",stroke:"#4a636b","stroke-width":(width+2.2)*s,"stroke-linecap":"round","stroke-linejoin":"round"},g);path(d,{fill:"none",stroke:"#344b5a","stroke-width":width*s,"stroke-linecap":"round","stroke-linejoin":"round","data-road-class":type},g);}
 if(detailScale()>.62&&!mapFast){const d=major.filter(r=>r.type!=="service"&&r.pts.length>2).map(r=>pd(r.pts,0,false)).join("");path(d,{fill:"none",stroke:"#b5c8c9","stroke-opacity":.49,"stroke-width":.75,"stroke-dasharray":"5 9","stroke-linejoin":"round"},g);}
 // Plaza highlighted by the existing mapped radial footpaths; subtle painted paving texture.
 let plaza=P(...centerSphere);if(pointVisible(plaza,200))node("ellipse",{cx:plaza[0],cy:plaza[1],rx:98*camera.scale,ry:98*camera.scale*Math.sin(camera.elev*Math.PI/180),fill:"#c5a572",opacity:.025},g);
 // Street labels are rendered in the counter-scaled screen label layer.
}
updateWorldCull(); return {drawGround,spatialVisible,buildingVisible,localVisible,pointVisible,screenPoint};
}
