import {terrainRenderer} from './exact-terrain.js?v=4cd0110';
import {exactBuildingRenderer} from './exact-building-renderer.js?v=4cd0110';
const NS='http://www.w3.org/2000/svg', $=s=>document.querySelector(s);
const ring=a=>{let b=[...a];if(b.length>1&&b[0][0]===b.at(-1)[0]&&b[0][1]===b.at(-1)[1])b.pop();return b;};
const signed=a=>a.reduce((s,p,i)=>s+p[0]*a[(i+1)%a.length][1]-a[(i+1)%a.length][0]*p[1],0);
const inside=(x,y,a)=>{let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const u=a[i],v=a[j];if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])c=!c;}return c;};
const pt=a=>a.map(n=>Number(n.toFixed(2))).join(','), circle=(cx,cy,r,n=80)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(2*Math.PI*i/n),cy+r*Math.sin(2*Math.PI*i/n)]);
export class ExactMap {
 constructor({onSelect=()=>{},onOffice=()=>{},onTower=()=>{},offices=[]}={}){this.onSelect=onSelect;this.onOffice=onOffice;this.onTower=onTower;this.offices=offices;this.world=$('#world');this.svg=$('#cityMap');this.camera={yaw:14,elev:43,scale:.089,cx:-900,cy:3400,focus:'overview'};this.zoomFactor=1;this.panX=0;this.panY=0;this.moved=false;this.renderQueued=false;this.dragMode='orbit';this.wheelMode='zoom';this.bind();}
 async loadMap(){this.geo=await (await fetch('./exact-render-list-plus.json?v=4cd0110')).json();this.buildings=this.geo.buildings;this.byGeo=new Map(this.buildings.map(b=>[b.id,b]));this.byGeo.set('w454857501',{id:'w454857501',outer:this.geo.sphere.baseOuter,holes:[],center:this.geo.sphere.center,height:6,main:true,archStyle:{wall:'#a99e86',roof:'#526a7b',glass:'#394d61',accent:'#dedbd0',kind:'expo-pavilion'}});this.camera={...this.geo.camera.overview};this.render();return this.geo;}
 queue(){if(this.renderQueued)return;this.renderQueued=true;requestAnimationFrame(()=>{this.renderQueued=false;this.render();});}
 bind(){
  const pointers=new Map();let gesture=null;
  const toSvg=(x,y)=>{const p=this.svg.createSVGPoint();p.x=x;p.y=y;return p.matrixTransform(this.svg.getScreenCTM().inverse());};
  const make=()=>{let a=[...pointers.values()];if(a.length===2)return {kind:'pan',x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};if(a.length===1)return {kind:a[0].orbit?'orbit':'pan',x:a[0].x,y:a[0].y};return null;};
  const pan=(x1,y1,x2,y2)=>{let u=toSvg(x1,y1),v=toSvg(x2,y2),dx=v.x-u.x,dy=v.y-u.y,C=this.camera,a=C.yaw*Math.PI/180,s=C.scale,e=Math.sin(C.elev*Math.PI/180);C.cx-=(Math.cos(a)*dx-Math.sin(a)*dy/e)/s;C.cy+=Math.sin(a)*dx/s+Math.cos(a)*dy/(s*e);this.queue();};
  this.svg.addEventListener('contextmenu',e=>e.preventDefault());this.svg.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();});this.svg.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault();});
  this.svg.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&![0,1,2].includes(e.button))return;if(e.pointerType==='mouse'&&e.button===1)e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,orbit:this.dragMode!=='pan'&&(e.pointerType==='touch'||e.button===0&&!e.shiftKey&&!e.altKey)});if(pointers.size===1)this.moved=false;if(pointers.size>1){this.moved=true;for(const id of pointers.keys())try{this.svg.setPointerCapture(id);}catch{}}gesture=make();});
  this.svg.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;const prev=gesture,old=pointers.get(e.pointerId);pointers.set(e.pointerId,{...old,x:e.clientX,y:e.clientY});const next=make();if(!next||next.kind!==prev.kind){gesture=next;return;}const dx=next.x-prev.x,dy=next.y-prev.y;if(!this.moved&&Math.hypot(dx,dy)<4)return;if(!this.moved){this.moved=true;try{this.svg.setPointerCapture(e.pointerId);}catch{}}if(next.kind==='orbit')this.rotateTilt((this.dragMode==='reverse'?-dx:dx)*.30,dy*.25);else pan(prev.x,prev.y,next.x,next.y);gesture=next;});
  const finish=e=>{pointers.delete(e.pointerId);gesture=make();if(!pointers.size)setTimeout(()=>{this.moved=false;},70);};
  this.svg.addEventListener('pointerup',finish);this.svg.addEventListener('pointercancel',finish);
  this.svg.addEventListener('wheel',e=>{e.preventDefault();if(!e.ctrlKey&&this.wheelMode==='pan'){const unit=e.deltaMode===1?16:e.deltaMode===2?this.svg.getBoundingClientRect().height:1;pan(e.clientX,e.clientY,e.clientX-e.deltaX*unit,e.clientY-e.deltaY*unit);return;}const p=toSvg(e.clientX,e.clientY),unit=e.deltaMode===1?40:e.deltaMode===2?400:1;this.zoom(Math.exp(-e.deltaY*unit*(e.ctrlKey?.002:.0018)),p.x,p.y);},{passive:false});
 }
 home(){this.focusDistrict('overview');}
 reset(){this.home();}
 toggleDrag(){const modes=['orbit','reverse','pan'];this.dragMode=modes[(modes.indexOf(this.dragMode)+1)%modes.length];return this.dragMode;}
 toggleWheel(){this.wheelMode=this.wheelMode==='zoom'?'pan':'zoom';return this.wheelMode;}
 focusDistrict(kind){
  if(!this.geo)return;
  if(kind==='city')kind='overview';
  const C=this.camera,orientation={yaw:C.yaw,elev:C.elev};
  if(kind!=='overview'&&C.focus==='overview')this.overviewMemory={...C};
  if(kind==='overview'){this.camera=this.overviewMemory||{...this.geo.camera.overview};this.overviewMemory=null;this.render();return;}
  const m=this.geo.mosque?.center||[0,0],abu=[852.681,3643.431];
  const conf={arena:{scale:1.32,cx:-1550,cy:2080},rivergap:{scale:.48,cx:3200,cy:1900},capitalpark:{scale:.93,cx:2100,cy:1390},novacity:{scale:1.17,cx:2530,cy:30},nuracomfort:{scale:1,cx:2150,cy:-100},mod:{scale:1.2,cx:1200,cy:-1150},greenline:{scale:.7,cx:-1900,cy:4950},lakes:{scale:.17,cx:-4200,cy:2700},smalltaldykol:{scale:.47,cx:-2319,cy:2633},river:{scale:.16,cx:1294,cy:5789},abu:{scale:.88,cx:abu[0],cy:abu[1]+75},expo:{scale:1.92,cx:46,cy:-2},nexpo:{scale:.68,cx:-260,cy:-330},global:{scale:1.75,cx:-95,cy:-365},aura:{scale:2.1,cx:490,cy:-50},mega:{scale:1.7,cx:-605,cy:-15},education:{scale:2,cx:260,cy:-301.78},diamond:{scale:1.95,cx:470,cy:-245},mosque:{scale:2.15,cx:m[0],cy:m[1]}};
  if(kind==='landmark-grand-mosque'||kind==='18901938')kind='mosque';
  if(conf[kind]){Object.assign(C,conf[kind],orientation,{focus:kind});this.render();return;}
  if(kind==='khan')return this.focus('w460703779');if(kind==='baiterek')return this.focus('landmark-baiterek');
  this.focus(kind);
 }
 showCity(){this.home();}
 zoom(f,cx=600,cy=380){const C=this.camera,old=C.scale,next=Math.max(.045,Math.min(7.5,old*f)),ratio=next/old,panX=cx-600-(cx-600)*ratio,panY=cy-380-(cy-380)*ratio,a=C.yaw*Math.PI/180,e=C.elev*Math.PI/180,dx=panX/next,dy=-(panY+9*(ratio-1))/(Math.sin(e)*next);C.cx-=Math.cos(a)*dx+Math.sin(a)*dy;C.cy-=-Math.sin(a)*dx+Math.cos(a)*dy;C.scale=next;this.queue();}
 rotateTilt(dYaw,dElev){this.camera.yaw=((this.camera.yaw+dYaw+180)%360+360)%360-180;this.camera.elev=Math.max(17,Math.min(80,this.camera.elev+dElev));this.queue();}
 rotate(dir){this.rotateTilt(Number(dir)*15,0);}
 tilt(dir){this.rotateTilt(0,Number(dir)*7);}
 focus(id){if(id==='expo'||id==='w454857501')return this.focusDistrict('expo');if(id==='landmark-grand-mosque'||id==='18901938'||id==='mosque')return this.focusDistrict('mosque');let b=this.byGeo.get(id);if(!b)b=this.buildings.find(x=>x.landmarkKind===id||x.name?.toLowerCase()===String(id).toLowerCase());if(b){if(this.camera.focus==='overview')this.overviewMemory={...this.camera};this.camera.cx=b.center[0];this.camera.cy=b.center[1];this.camera.scale=b.height>100?1:2.8;this.camera.focus='architecture:'+b.id;this.render();}}
 render(){
  if(!this.geo||!this.world)return;
  const C=this.camera,world=this.world,geo=this.geo,scale=C.scale,yaw=C.yaw*Math.PI/180,elev=C.elev*Math.PI/180,cos=Math.cos(yaw)*scale,sin=Math.sin(yaw)*scale,ev=Math.sin(elev),ez=Math.cos(elev)*scale;
  const P=(x,y,z=0)=>{let X=x-C.cx,Y=y-C.cy;return [600+cos*X-sin*Y,389-(sin*X+cos*Y)*ev-z*ez];};
  const node=(name,attrs={},parent=world)=>{let e=document.createElementNS(NS,name);for(let [k,v] of Object.entries(attrs)){if(v===undefined||v===null)continue;e.setAttribute(k,v);}parent.append(e);return e;};
  const poly=(a,attrs={},g)=>node('polygon',{points:a.map(pt).join(' '),...attrs},g),path=(d,attrs={},g)=>node('path',{d,...attrs},g),line=(a,b,attrs={},g)=>node('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs},g),proj=(a,z=0)=>a.map(([x,y])=>P(x,y,z)),pd=(a,z=0,close=true)=>'M'+proj(a,z).map(pt).join(' L')+(close?' Z':''),multiPath=(a,h=[],z=0)=>pd(a,z)+h.map(x=>pd(x,z)).join('');
  world.replaceChildren();const defs=this.svg.querySelector('defs')||node('defs',{},this.svg);
  let old=defs.querySelector('#geoMaterials');if(old)old.remove();const mats=node('g',{id:'geoMaterials'},defs);
  const gradient=(id,stops,rad=false)=>{let el=node(rad?'radialGradient':'linearGradient',rad?{id,cx:'24%',cy:'17%',r:'88%'}:{id,x1:'0',y1:'0',x2:'1',y2:'1'},mats);for(let [offset,c] of stops)node('stop',{offset,'stop-color':c},el);};
  gradient('geoRoof',[['0%','#667b8c'],['100%','#435a6c']]);gradient('geoRoofDark',[['0%','#526a7c'],['100%','#344d62']]);gradient('geoResidentialRoof',[['0%','#7a8992'],['100%','#566b7b']]);gradient('geoSphere',[['0%','#adb9c2'],['18%','#879ba9'],['43%','#647e91'],['69%','#435c73'],['90%','#2e4862'],['100%','#253d55']],true);gradient('geoTree',[['0%','#62866d'],['35%','#365c4b'],['100%','#1d4034']],true);
  if(!$('#sphereClipCircle'))node('circle',{id:'sphereClipCircle'},node('clipPath',{id:'sphereClip'},defs));
  const filter=node('filter',{id:'geoShadow',x:'-15%',y:'-25%',width:'140%',height:'150%'},mats);node('feGaussianBlur',{stdDeviation:'2.5'},filter);
  const ctx={P,pt,proj,poly,path,line,node,pd,multiPath,ring,signed,circle,inside,world,camera:C,detailScale:()=>scale,centerSphere:geo.sphere.center,byGeo:this.byGeo,$,mapFast:false,geo,zoom:1,panX:0,panY:0,LIBRARY_SITE:geo.librarySite,mosqueGeo:geo.mosque,mosqueParts:new Map((geo.mosque?.parts||[]).map(x=>[x.id,x])),data:{buildings:this.buildings}};
  let r=exactBuildingRenderer(ctx);let t=terrainRenderer({...ctx,roundedRect:r.roundedRect});ctx.localVisible=t.localVisible;r=exactBuildingRenderer(ctx);
  t.drawGround(node('g',{},world));
  const list=t.spatialVisible(this.buildings,b=>b.outer,450).map(b=>({b,p:b.center,type:'building'}));list.push({b:this.byGeo.get('w454857501'),p:geo.sphere.center,type:'sphere'});for(const tr of t.spatialVisible(geo.trees,x=>[x.p],50))list.push({p:tr.p,sc:tr.sc,type:'tree'});for(let o of list)o.depth=P(...o.p)[1];list.sort((a,b)=>a.depth-b.depth);
  const g=node('g',{},world),coarse=scale<.7;
  if(coarse){let dots='';for(let o of list)if(o.type==='tree'){let p=P(...o.p,3);if(!t.pointVisible(p,20))continue;let rad=Math.max(.55,2.7*scale*o.sc);dots+='M'+pt([p[0]-rad,p[1]])+'a'+rad+','+rad+' 0 1 0 '+(2*rad)+',0a'+rad+','+rad+' 0 1 0 '+(-2*rad)+',0z';}if(dots)path(dots,{fill:'#41634d',stroke:'none'},g);}
  const renderB=(b,parent,type)=>{let group=node('g',{'data-map-building':b.id,role:'button',tabindex:'0','aria-label':b.name||'Building'},parent);const select=()=>{if(!this.moved){if(b.planKind?.startsWith('abu'))this.onTower();else this.onSelect(b);}};group.addEventListener('click',e=>{e.stopPropagation();select();});group.addEventListener('dblclick',e=>{e.stopPropagation();if(!this.moved){const o=this.offices.find(x=>x.buildingId===b.id);if(o)this.onOffice(o.id);}});group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});let h=b.renderHeight||b.height;
   try{if(type==='sphere')r.drawSphere(group);else if(b.id.startsWith('arai-retail-reference'))r.drawAraiRetail(b,group);else if(b.forteMassing||b.concertMassing||b.cultureMassing||b.referenceMassing||/^(retail-|civic-)/.test(b.archStyle?.kind||''))r.drawNurzholPublic(b,group);else if(b.centralReference)r.drawCentralBuilding(b,group);else if(/^(sport-|greenquarter-)/.test(b.archStyle?.kind||''))r.drawGreenArenaArchitecture(b,group);else if(b.nationalBankReference)r.drawNationalBank(b,group);else if(b.sanaraProgram)r.drawSanara(b,group);else if(b.archStyle?.kind==='bank-podium')r.drawBankPodium(b,group);else if(b.archStyle?.kind==='bank-office')r.drawBankOffice(b,group);else if(b.araiReference)r.drawAraiTower(b,group);else if(b.residentialModel==='DNB')r.residenceTier(b,group,h,'dnb');else if(b.residentialModel==='Botanicheskiy')r.drawBotanicheskiy(b,group);else if(b.residentialModel)r.drawGardenView(b,group);else if(b.archStyle?.kind==='europe-city')r.drawEurope(b,group);else if(b.landmarkKind){const m={'landmark-baiterek':'drawBaiterek','landmark-khan':'drawKhan','landmark-pyramid':'drawPyramid','landmark-hazret':'drawHazret','landmark-nur-astana':'drawNurAstana'};r[m[b.landmarkKind]||'drawTriumphalArch'](b,group);}else if(b.id==='plan-presidential-library')r.drawLibrary(group);else if(b.id==='w166198046')r.drawAkorda(b,group);else r.facade({...b,holes:b.holes||[],planned:b.proposed},group,h);}
   catch(e){group.replaceChildren();r.fastFacade(b,group,h);console.warn('Architecture fallback',b.id,String(e));}
  };
  if(geo.podium&&t.localVisible(geo.podium.outer))r.mosquePrism(geo.podium.outer,[],geo.podium.height,g,0,false,'#79939b','#889eaa');
  for(let o of list.filter(o=>o.b?.renderOrder==='podium'))if(t.localVisible(o.b.outer))renderB(o.b,g,o.type);
  let walls='',roofs='';
  for(let o of list){if(o.b?.renderOrder==='podium')continue;if(o.type==='tree'){if(!coarse&&t.pointVisible(P(...o.p),24)){let p=P(...o.p,4.2),rad=3.15*scale*o.sc;node('circle',{cx:p[0],cy:p[1],r:rad,fill:'url(#geoTree)',stroke:'#2e5141','stroke-width':.45},g);}continue;}const b=o.b;if(!t.buildingVisible(b,o.type==='sphere'?80:b.renderHeight||b.height||12))continue;
   if(scale<.19&&o.type!=='sphere'&&!b.landmarkKind&&!b.main&&!b.archStyle&&!b.proposed&&!b.planKind){let q=ring(b.outer),h=b.renderHeight||b.height||9.6;roofs+=multiPath(q,b.holes||[],h);let R=signed(proj(q))<0?[...q].reverse():q;for(let i=0;i<R.length;i++){let A=R[i],B=R[(i+1)%R.length];if(P(...B)[0]<P(...A)[0])walls+='M'+[P(...A),P(...B),P(...B,h),P(...A,h)].map(pt).join(' L')+'Z';}continue;}
   renderB(b,g,o.type);
  }if(walls)path(walls,{fill:'#657983',stroke:'none'},g);if(roofs)path(roofs,{fill:'#526c78',stroke:'none','fill-rule':'evenodd'},g);
  if(geo.mosque&&t.buildingVisible(geo.mosque,130))try{r.drawGrandMosque();}catch(e){console.warn('Mosque fallback',String(e));}
  // Empty office markers only. Public ID and point are neutral and contain no allocation identity.
  const markers=node('g',{id:'publicOfficeMarkers'},world);
  for(const o of this.offices||[]){
    const b=this.byGeo.get(o.buildingId),q=Array.isArray(o.point)?o.point:b?.center;if(!q||q.length!==2)continue;
    const h=o.buildingId==='w454857501'?89:o.buildingId==='landmark-grand-mosque'||o.buildingId==='18901938'?85:b?.renderHeight||b?.height||4;
    const p=P(q[0],q[1],h+1);if(!t.pointVisible(p,0))continue;
    const marker=node('g',{'data-office-id':o.id,role:'button',tabindex:'0','aria-label':o.label||'Available office',style:'cursor:pointer'},markers);
    node('circle',{cx:p[0],cy:p[1],r:8,fill:'#253b43',stroke:'#d7c7a5','stroke-width':1.1},marker);
    node('text',{x:p[0],y:p[1]+3.3,'text-anchor':'middle','font-size':8.5,'font-weight':700,fill:'#e9e6d9'},marker).textContent=String(o.number||'');
    const click=e=>{e.stopPropagation();if(!this.moved)this.onOffice(o.id);};
    marker.addEventListener('click',click);marker.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click(e);}});
  }
 }
}
