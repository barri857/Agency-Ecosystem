/* Pure public building facade pattern from original geographic renderer. */
export function facadeRenderer(ctx){
const {P,pt,proj,poly,path,line,node,pd,multiPath,ring,signed,inside,camera,detailScale,shadeColor,wallLight,fastFacade,$}=ctx; const mapFast=Boolean(ctx.mapFast);
return function facade(b,g,zOverride){const h=zOverride??b.height;if(mapFast||detailScale()<.55){fastFacade(b,g,h);return;}
 const outer=ring(b.outer),holes=(b.holes||[]).map(ring),main=false;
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
 const masonry=b.archStyle?.wall||(main?"#d6c7ab":b.planKind==="global-pale"?"#bfcbd1":b.planKind==="global-dark"?"#52667c":b.planKind==="aura"?"#d3d4c9":b.planKind==="global-low"?"#87959d":b.planKind==="global-podium"?"#627482":b.planKind==="diamond-podium"?"#93a6a5":b.planKind==="diamond-residential"?"#9baab6":b.planKind==="diamond-office"?"#536c81":b.planKind?"#89939c":"#506779");
 const strip=b.archStyle?.glass||(main?"#394d61":b.planKind==="global-dark"?"#253d50":b.planKind==="global-pale"?"#536a7b":b.planKind==="aura"?"#53697a":b.planKind?.startsWith("diamond")?"#314c61":b.planKind?"#465963":"#273d51");
 let levels=main?(small?2:3):Math.min(10,Math.max(1,Math.round((parseInt(b.levels)||h/3.4)/1.4)));
 if(b.archStyle)levels=Math.min(b.planKind==="abu-main"?75:30,Math.max(1,parseInt(b.levels)||3));if(b.proposed)levels=Math.min(b.planKind==="abu-main"?75:22,Math.max(2,parseInt(b.levels)||3));if(b.type==="construction")levels=0; if(mapFast)levels=Math.min(levels,main?2:3);else if(detailScale()<.75)levels=Math.min(levels,main?3:6);else if(detailScale()<1.15)levels=Math.min(levels,main?3:12);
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
 path(roofD,{fill:b.archStyle?.roof||(main?"url(#geoRoof)":b.type==="construction"?"#615e52":b.planKind==="global-dark"?"#41586e":b.planKind==="global-pale"?"#80939e":b.planKind==="aura"?"#819398":b.planKind?"url(#geoResidentialRoof)":"url(#geoRoofDark)"),"fill-rule":"evenodd",stroke:main?"#7a8b92":"#526875","stroke-width":main?.70:.5,"stroke-linejoin":"round"},g);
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
};
}
