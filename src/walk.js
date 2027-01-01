import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {loadHouse} from './house.js';
import {buildSite} from './site.js';
const $=i=>document.getElementById(i);
/* ---------- everything about the house comes from house.json ---------- */
const HOUSE=await loadHouse(),{H,W,D,T}=HOUSE,ST=H.heights.storey,DOOR=H.heights.door,RX=W-T,RZ=D-T;
const rc=([x,z,w,d])=>[x,z,x+w,z+d],item=id=>H.furniture.find(f=>f.id==id);
const STAIRS=HOUSE.stairs.map(s=>({base:s.base,r:s.rise,n:s.risers,pz:s.turn,end:s.start,tread:s.tread,k:s.straight}));
const[SX0,SX1]=HOUSE.stairs[0].x,SZ=HOUSE.stairs[0].end,HE=H.openings.attic[1]+H.openings.atticLeaves;/* HE: where the leaves of the hatch end */
const ROOF=HOUSE.roof,TAN=ROOF.tan,RV=ROOF.vertical,EAVES=ROOF.eaves,PITCH=H.roof.pitch*Math.PI/180,{under,outer}=ROOF;
/* ---------- state ---------- */
const def={mode:'orbit',cut:0,month:5,time:16,ceil:H.heights.ceiling,sill:H.heights.sill,head:H.heights.windowTop,slide:true,furn:true,ext:false,bed:false,hatch:true,tt:true,gdoor:true,made:true,lines:true,future:false,p:null};
/* windows that can be switched on and off; "show" in house.json says how they start */
const OPTIONAL=H.levels.flatMap(l=>l.windows||[]).filter(w=>w.optional).map(w=>w.optional);for(const o of OPTIONAL)def[o.id]=o.show;
let S={...def};
/* ---------- scene ---------- */
const R=new THREE.WebGLRenderer({antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
R.toneMapping=THREE.ACESFilmicToneMapping;$('view').append(R.domElement);
const small=matchMedia('(pointer:coarse)').matches;R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.05,600);cam.rotation.order='YXZ';
const orb=new OrbitControls(cam,R.domElement);orb.maxPolarAngle=1.5;orb.minDistance=4;orb.maxDistance=140;orb.enableDamping=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const sun=new THREE.DirectionalLight('#fff',3),hemi=new THREE.HemisphereLight('#eaf3ff','#e4dccf',1.6),fill=new THREE.DirectionalLight('#fff',.35);
sun.castShadow=true;sun.shadow.mapSize.setScalar(small?2048:4096);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:200});sun.shadow.normalBias=.03;sun.shadow.bias=-.00015;
sun.target.position.set(W/2,3,D/2);fill.position.set(-3,2,1);scene.add(sun,sun.target,hemi,fill);
function tex(draw,s){const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.setScalar(1/s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
/* click PVC, drawn here: planks of 18 x 144 cm in one calm oak tone, with a fine grain and a thin joint */
const pvc=tex(g=>{let q=5;const rnd=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<8;i++){const o=(i*197)%512,x=i*64,k=[0,2,-2,1,-1,2,0,-2][i];g.fillStyle=`rgb(${162+k},${128+k},${91+k})`;g.fillRect(x,0,64,512);
 for(let n=0;n<26;n++){const u=x+2+rnd()*60;g.fillStyle=rnd()>.5?'rgba(112,82,52,.07)':'rgba(205,172,132,.07)';g.fillRect(u,0,.8+rnd()*2,512)}
 g.fillStyle='rgba(92,66,42,.5)';g.fillRect(x,o,64,1.5);g.fillRect(x,0,1.2,512)}},1.44);
const L=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const M={wall:L('#f4f1ea'),plinth:L('#8d8983'),ext:L('#c9a58c'),pvc:L('#fff',{map:pvc}),roof:L('#565b60'),frame:L('#33393d'),oak:L('#b98d5b'),white:L('#fbfaf7'),dark:L('#3b4246'),cloth:L('#6f8791'),linen:L('#e9e4d8'),blanket:L('#a65a45'),steel:L('#aab2b6'),water:L('#9ccbd8'),leaf:L('#9c7248'),
 glass:new THREE.MeshLambertMaterial({color:'#cfe6ee',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),line:new THREE.LineBasicMaterial({color:'#5e6263',transparent:true,opacity:.55})};
{const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const P=(c,ro,me=0,e=.5,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:me,envMap:env,envMapIntensity:e,...o});
let q=9;const rnd=()=>(q=q*16807%2147483647)/2147483647;
const weave=tex(g=>{g.fillStyle='#ececec';g.fillRect(0,0,512,512);for(let i=0;i<26000;i++){const v=205+rnd()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd()*512,rnd()*512,rnd()>.5?5:1.5,rnd()>.5?1.5:5)}},.5);
const grain=tex(g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<150;i++){const x=rnd()*512,a=rnd()*7,v=185+rnd()*60|0;g.strokeStyle=`rgba(${v},${v-14},${v-30},.55)`;g.lineWidth=.6+rnd()*2.4;g.beginPath();for(let y=0;y<=512;y+=32)g.lineTo(x+Math.sin(y/512*Math.PI*2+i)*a,y);g.stroke()}},1);
const speck=tex(g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'60,60,60'},.25)`;g.fillRect(rnd()*512,rnd()*512,2,2)}},1);
const net=tex(g=>{g.clearRect(0,0,512,512);g.strokeStyle='#e8ecec';g.lineWidth=5;for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke()}},.5);
const ao=tex(g=>{const im=g.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const e=v=>Math.min(1,Math.min(v,511-v)/70),a=e(x)*e(y);im.data[(y*512+x)*4+3]=a*a*(3-2*a)*105}g.putImageData(im,0,0)},1);
const ash=tex(g=>{g.fillStyle='#70594a';g.fillRect(0,0,512,512);for(let i=0;i<330;i++){const x=rnd()*512,a=2+rnd()*9,d=rnd()>.45,ph=rnd()*6;g.strokeStyle=d?`rgba(52,38,29,${.06+rnd()*.17})`:`rgba(148,120,98,${.06+rnd()*.15})`;g.lineWidth=.5+rnd()*2.2;for(const o of[-512,0,512]){g.beginPath();for(let y=0;y<=512;y+=16)g.lineTo(x+o+Math.sin(y/512*Math.PI*2+ph)*a+Math.sin(y/512*Math.PI*4+ph*2)*a*.35,y);g.stroke()}}},1);
const hide=tex(g=>{g.fillStyle='#64473a';g.fillRect(0,0,512,512);const wrap=(x,y,r,c)=>{for(const a of[-512,0,512])for(const b of[-512,0,512]){if(x+a<-r||x+a>512+r||y+b<-r||y+b>512+r)continue;const q=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);q.addColorStop(0,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(x+a-r,y+b-r,2*r,2*r)}};
 for(let i=0;i<170;i++)wrap(rnd()*512,rnd()*512,30+rnd()*80,rnd()>.5?'rgba(52,34,27,.09)':'rgba(130,92,70,.09)');for(let i=0;i<5200;i++){const x=rnd()*512,y=rnd()*512,a=rnd()*6.3;g.strokeStyle=rnd()>.5?'rgba(42,28,22,.22)':'rgba(150,112,90,.16)';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);g.lineTo(x+Math.cos(a+1)*9,y+Math.sin(a+1)*9);g.stroke()}},1);
/* dark stone tile of 60 x 60 cm, drawn here: four by four tiles, each a different cut, with a light joint */
const floorT=(()=>{const N=1024,Q=N/4,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),smooth=t=>t*t*(3-2*t);
 const field=n=>{const v=Float32Array.from({length:n*n},rnd);return(x,y)=>{const X=x/N*n,Y=y/N*n,i=Math.floor(X),j=Math.floor(Y),a=smooth(X-i),b=smooth(Y-j),p=(q,r)=>v[(r%n)*n+q%n];return(p(i,j)*(1-a)+p(i+1,j)*a)*(1-b)+(p(i,j+1)*(1-a)+p(i+1,j+1)*a)*b-.5}};
 const oct=[[field(14),7],[field(38),8],[field(110),10],[field(330),12]],hue=field(20),shift=Array.from({length:16},()=>[rnd()*N,rnd()*N,(rnd()-.5)*5]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const[sx,sy,l]=shift[(y/Q|0)*4+(x/Q|0)],u=(x+sx)%N,v=(y+sy)%N,k=(y*N+x)*4;let t=l+(rnd()-.5)*13;for(const[f,a]of oct)t+=f(u,v)*a;const h=hue(u,v)*2.5,e=Math.min(x%Q,y%Q);
  if(e<2)t=t*.3+27;im.data[k]=95+t-h;im.data[k+1]=97+t;im.data[k+2]=100+t+h;im.data[k+3]=255}
 g.putImageData(im,0,0);g.lineCap='round';for(let i=0;i<620;i++){const x=rnd()*N,y=rnd()*N,a=rnd()*6.3,r=.6+rnd()*rnd()*4;g.strokeStyle=`rgba(172,178,184,${.12+rnd()*.33})`;g.lineWidth=.5+rnd()*.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a+.9)*r*1.6,y+Math.sin(a+.9)*r*1.6);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.setScalar(1/2.4);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
const cl=(c)=>P(c,1,0,.3,{map:weave,bumpMap:weave,bumpScale:.6});
Object.assign(M,{floor:P('#ffffff',.62,0,.12,{map:floorT}),ash:P('#ffffff',.55,0,.3,{map:ash}),ashred:P('#ffd9c2',.5,0,.3,{map:ash}),black:P('#1a1b1c',.6,0,.35),wtop:P('#141516',.38,0,.5),anthra:P('#2a2d30',.7,0,.3),bsteel:P('#54595d',.4,.55,.75),hide:P('#ffffff',.52,0,.35,{map:hide,bumpMap:hide,bumpScale:.5}),shell:P('#4d5154',.5,0,.4),legw:P('#5f4434',.5,0,.35),blue:P('#2f4a7a',.25,0,.5),terra:P('#b06a42',.6,0,.3),ceramic:P('#fbfbf9',.12,0,.55),ceramic2:P('#d9d2c3',.45),enamel:P('#f3f3f0',.35,0,.4),front:P('#e6e3da',.55,0,.4),steel:P('#c3c8cb',.38,.5,.8),chrome:P('#e6eaec',.1,1,1.1),chrome2:P('#9aa1a5',.3,.9,.9),copper:P('#c47a4e',.3,.9,.9),dark2:P('#25292b',.55,.1,.4),gloss:P('#0c0f11',.06,.1,.9),screen:P('#9fd4e0',.4,0,.3,{emissive:'#3d8796',emissiveIntensity:.7}),mark:P('#8d9498',.5),
 stone:P('#3a3d3f',.32,0,.5,{map:speck}),stone2:P('#e8e5df',.3,0,.5,{map:speck}),slab:P('#c8c5be',.6,0,.3,{map:speck}),oakp:P('#c7a071',.55,0,.35,{map:grain}),cloth:cl('#7d939b'),cloth2:cl('#8b8579'),linen2:cl('#f1ece1'),accent:cl('#b5563d'),duvet:cl('#b98a72'),duvet2:cl('#7f9fae'),duvet3:cl('#a9b08a'),towel:cl('#d8c7b2'),basket:cl('#b3926a'),card:P('#c3a27c',.9,0,.2),
 jar1:P('#c98b3a',.3,0,.5),jar2:P('#8f3b2a',.3,0,.5),jar3:P('#7f8b4a',.3,0,.5),apple:P('#b03a2c',.35,0,.5),bottle:P('#2f4a35',.12,0,.7),stem:P('#5d7046',.8),leafg:P('#6f8757',.8),mirror:P('#cfdde2',.18,.25,.9,{emissive:'#7f9097',emissiveIntensity:.35}),
 lamp:P('#fff3d8',.5,0,.3,{emissive:'#ffe2a8',emissiveIntensity:.9}),ttop:P('#1f5a86',.5,0,.35),line2:P('#f6f6f2',.6),net:P('#ffffff',.9,0,.3,{map:net,transparent:true,side:THREE.DoubleSide}),ao:new THREE.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,toneMapped:false})});}
const SITE=buildSite(HOUSE),GROUND=HOUSE.ground;SITE.group.position.y=GROUND;scene.add(SITE.group);scene.fog=new THREE.Fog('#c9dbe6',110,310);
/* ---------- geometry collector ---------- */
let bag,G,solids,cells;
const put=(g,m,pos,nor,uv)=>{const k=g+'|'+m,b=bag[k]??={p:[],n:[],u:[]};b.p.push(...pos);b.n.push(...nor);b.u.push(...uv)};
const seg=(g,a,b)=>{(bag[g+'|line']??={p:[]}).p.push(...a,...b)};
function geom(g,m,ge,edges=true){const q=ge.index?ge.toNonIndexed():ge;put(g,m,q.attributes.position.array,q.attributes.normal.array,q.attributes.uv.array);
 if(edges){const e=new THREE.EdgesGeometry(ge,30).attributes.position.array;const b=bag[g+'|line']??={p:[]};for(const v of e)b.p.push(v)}}
function box(g,m,x0,y0,z0,x1,y1,z1,o={}){const b=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);geom(g,m,b,!o.plain);if(o.solid)solids.push([x0,y0,z0,x1,y1,z1])}
function prism(g,m,poly,y0,y1){const s=new THREE.Shape(poly.map(([x,z])=>new THREE.Vector2(x,-z)));const e=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});e.rotateX(-Math.PI/2);e.translate(0,y0,0);geom(g,m,e)}
function profile(g,m,poly,x0,x1,edges=true){const e=new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(p=>new THREE.Vector2(...p))),{depth:x1-x0,bevelEnabled:false});
 e.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0),new THREE.Vector3(-1,0,0)));e.translate(x1,0,0);geom(g,m,e,edges)}
function quad(g,m,a,b,c,d,n){const t=[a,b,c,a,c,d],uv=t.flatMap(v=>n[1]?[v[0],v[2]]:n[0]?[v[2],v[1]]:[v[0],v[1]]);put(g,m,t.flat(),t.flatMap(()=>n),uv)}
/* faces and edges of a set of solid blocks on an uneven grid: no seams between blocks */
function carve(g,xs,ys,zs,solid,lines){
 const s=(i,j,k)=>i>=0&&j>=0&&k>=0&&i<xs.length-1&&j<ys.length-1&&k<zs.length-1&&solid(i,j,k);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++)for(let k=0;k<zs.length-1;k++){if(!s(i,j,k))continue;
  const[a,b,c,d,e,f]=[xs[i],xs[i+1],ys[j],ys[j+1],zs[k],zs[k+1]],mt=o=>o?'ext':'wall';
  if(!s(i-1,j,k))quad(g,mt(a<.001),[a,c,e],[a,c,f],[a,d,f],[a,d,e],[-1,0,0]);
  if(!s(i+1,j,k))quad(g,mt(b>W-.001),[b,c,f],[b,c,e],[b,d,e],[b,d,f],[1,0,0]);
  if(!s(i,j,k-1))quad(g,mt(e<.001),[b,c,e],[a,c,e],[a,d,e],[b,d,e],[0,0,-1]);
  if(!s(i,j,k+1))quad(g,mt(f>D-.001),[a,c,f],[b,c,f],[b,d,f],[a,d,f],[0,0,1]);
  if(!s(i,j-1,k))quad(g,'wall',[a,c,e],[b,c,e],[b,c,f],[a,c,f],[0,-1,0]);
  if(!s(i,j+1,k))quad(g,'wall',[a,d,f],[b,d,f],[b,d,e],[a,d,e],[0,1,0]);}
 if(!lines)return;
 const hit=(a,b,c,d)=>{const n=a+b+c+d;return n==1||n==3||(n==2&&a==d)},top=ys.at(-1);
 for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length;j++)for(let k=0;k<zs.length;k++){
  const x=xs[i],z=zs[k],y=j?ys[j]-(j==ys.length-1?.004:0):ys[0]+.012,out=x<.001||x>W-.001||z<.001||z>D-.001,lg=ys[j]==top&&out?g+'cap':g;
  if(j<ys.length-1&&hit(s(i-1,j,k-1),s(i,j,k-1),s(i-1,j,k),s(i,j,k)))seg(g,[x,ys[j],z],[x,ys[j+1],z]);
  if(i<xs.length-1&&hit(s(i,j-1,k-1),s(i,j,k-1),s(i,j-1,k),s(i,j,k)))seg(lg,[x,y,z],[xs[i+1],y,z]);
  if(k<zs.length-1&&hit(s(i-1,j-1,k),s(i,j-1,k),s(i-1,j,k),s(i,j,k)))seg(lg,[x,y,z],[x,y,zs[k+1]]);}
}
const uniq=a=>[...new Set(a.map(v=>+v.toFixed(4)))].sort((p,q)=>p-q);
function rail(g,x0,y0,z0,x1,y1,z1,cap=99){const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/.12));for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t;if(y<cap-.05)box(g,'frame',x-.008,y,z-.008,x+.008,Math.min(y+.95,cap),z+.008,{plain:1})}
 if(y1+1>cap){const t=(cap-1-y0)/(y1-y0);x1=x0+(x1-x0)*t;z1=z0+(z1-z0)*t;y1=cap-1}
 const v=new THREE.Vector3(x1-x0,y1-y0,z1-z0),b=new THREE.BoxGeometry(.05,.04,v.length()+.05);const o=new THREE.Object3D();o.position.set((x0+x1)/2,(y0+y1)/2+.96,(z0+z1)/2);o.lookAt(o.position.clone().add(v));o.updateMatrix();b.applyMatrix4(o.matrix);geom(g,'oak',b,false)}
/* ---------- build ---------- */
/* the half of the garden doors that slides open */
const GD=H.levels[0].windows.find(w=>w.toFloor&&w.wall=='garden'),DOORWAY=GD&&[GD.from,GD.from+GD.width/2];
function level(l){const F=H.levels[l],{xs,ys:zs,cells:all}=HOUSE.grids[l],c=all.map(q=>q.map(o=>o.optional&&!S[o.optional]?{...o,t:'w'}:o)),base=l*ST,ceil=base+S.ceil,g='w'+l;
 const wins=F.windows.filter(w=>!w.optional||S[w.optional.id]).map(w=>({r:rc(HOUSE.windowRect(w)),floor:!!w.toFloor&&S.slide,id:w,v:w.wall=='left'||w.wall=='right'})),doors=F.doors.map(d=>rc(d.rect));
 const head=Math.min(S.head,S.ceil),ys=uniq([0,S.sill,head,DOOR,S.ceil,...F.lowWalls.map(w=>w.height)]).map(y=>y+base);
 cells[l]={xs,zs,c};const low=o=>o.t=='n'&&o.toFloor&&S.slide;
 const solid=(i,j,k)=>{const o=c[i][k],y=(ys[j]+ys[j+1])/2-base;return o.t=='w'||(o.t=='l'&&y<o.h)||(o.t=='d'&&y>DOOR)||(o.t=='n'&&(y>head||(y<S.sill&&!low(o))))};
 carve(g,xs,ys,zs,solid,true);
 carve('s'+l,xs,[ceil,base+ST],zs,(i,j,k)=>!c[i][k].open,false);
 for(let i=0;i<xs.length-1;i++)for(let k=0;k<zs.length-1;k++){const o=c[i][k],[a,b,e,f]=[xs[i],xs[i+1],zs[k],zs[k+1]];
  if(o.t!='r'&&!low(o))solids.push([a,o.t=='d'?base+DOOR:base,e,b,o.t=='l'?base+o.h:ceil,f]);else if(o.t=='n'&&!(S.gdoor&&DOORWAY&&a>=DOORWAY[0]-.01&&b<=DOORWAY[1]+.01))solids.push([DOORWAY&&S.gdoor&&a<DOORWAY[1]&&b>DOORWAY[1]?DOORWAY[1]:a,base,e,b,ceil,f]);
  if((o.t=='r'||o.t=='d'||o.t=='n')&&!o.void){const y=base+.006;quad(g,o.t=='r'?o.room.floor:o.t=='n'?'floor':o.finish||'pvc',[a,y,f],[b,y,f],[b,y,e],[a,y,e],[0,1,0])}}
 for(const w of wins){const[a,b,cx,d]=w.r,y0=base+(w.floor?0:S.sill),y1=base+head,t=.035,u=w.v?[b,d]:[a,cx],m=w.v?(a+cx)/2:(b+d)/2,n=Math.max(1,Math.round((u[1]-u[0])/1.15));
  const bx=(mt,p,q,r,s,h=t)=>w.v?box(g,mt,m-h,r,p,m+h,s,q,{plain:1}):box(g,mt,p,r,m-h,q,s,m+h,{plain:1});
  bx('frame',u[0],u[1],y0,y0+.06);bx('frame',u[0],u[1],y1-.06,y1);const open=w.floor&&S.gdoor&&!w.v;for(let i=0;i<=n;i++){const p=u[0]+(u[1]-u[0]-.06)*i/n;bx('frame',p,p+.06,y0,y1)}bx('glass',open?(u[0]+u[1])/2:u[0],u[1],y0,y1,.005);
  if(open){const p=(u[0]+u[1])/2+.09,e=u[1]-.02,z=m-.09,f=(a,b,c,d)=>box(g,'frame',a,c,z-.03,b,d,z+.03,{plain:1});f(p,e,y0+.01,y0+.08);f(p,e,y1-.08,y1-.01);f(p,p+.07,y0+.01,y1-.01);f(e-.07,e,y0+.01,y1-.01);box(g,'glass',p,y0+.05,z-.005,e,y1-.05,z+.005,{plain:1})}}
 for(const r of doors){const v=r[2]-r[0]<r[3]-r[1],ex=r[3]>D-.1,j=.03,e=.012;/* linings */
  if(ex)continue;if(v){for(const z of[r[1],r[3]-j])box(g,'leaf',r[0]-e,base,z,r[2]+e,base+DOOR,z+j);box(g,'leaf',r[0]-e,base+DOOR-j,r[1],r[2]+e,base+DOOR,r[3])}
  else{for(const x of[r[0],r[2]-j])box(g,'leaf',x,base,r[1]-e,x+j,base+DOOR,r[3]+e);box(g,'leaf',r[0],base+DOOR-j,r[1]-e,r[2],base+DOOR,r[3]+e)}}
}
const LOW=(r=>r[1]+r[3])(H.levels[0].lowWalls[0].rect);/* the rail starts where the wall under the stair ends */
function stairs(){STAIRS.forEach((s,l)=>{const g='w'+l,t=.12,q=Math.tan(Math.PI/8);
 const P=[SX0,s.pz],dz=s.end-s.pz,v=[[SX0,s.end],[SX0+q*dz,s.end],[SX1,s.pz+1],[SX1,s.pz+q],[SX1,s.pz]];
 for(let i=0;i<4;i++){const h=s.base+s.r*(i+1);prism(g,'oak',[P,v[i],...(i==1&&dz>1.01?[[SX1,s.end]]:[]),v[i+1]],Math.max(h-s.r-t,s.base?0:.0),h)}
 for(let i=0;i<s.k;i++){const h=s.base+s.r*(5+i);box(g,'oak',SX0,Math.max(0,h-s.r-t),s.pz-s.tread*(i+1),SX1,h,s.pz-s.tread*i)}
 const y=z=>s.base+s.r*(4.6+(s.pz-z)/s.tread),zt=l?SZ:LOW;rail(g,SX0+.03,y(s.pz-.05),s.pz-.05,SX0+.03,y(zt),zt,l?ST+S.ceil:99)});
 rail('w1',SX0-.03,ST,SZ,SX0-.03,ST,STAIRS[1].pz);}
/* roof windows on the garden slope, equal gaps left, between and right */
const VX=ROOF.windows,VZ=ROOF.windowY,VW=H.roof.roofWindows.width,VL=H.roof.roofWindows.length,GW=ROOF.side;
function holed(g,m,poly,h,x0,x1){const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));const p=new THREE.Path();[[h[0],h[1]],[h[0],h[3]],[h[2],h[3]],[h[2],h[1]]].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();sh.holes.push(p);
 const e=new THREE.ExtrudeGeometry(sh,{depth:x1-x0,bevelEnabled:false});e.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0),new THREE.Vector3(-1,0,0)));e.translate(x1,0,0);geom(g,m,e)}
function attic(){const H=D/2,E=-.04,sl=(z0,z1,x0,x1)=>{const lo=z=>z<0?EAVES-RV-.02:under(z);profile('roof','roof',[[z0,outer(z0)],[z1,outer(z1)],[z1,lo(z1)],...(z0<0?[[0,lo(0)]]:[]),[z0,lo(z0)]],x0,x1,false)};
 profile('roof','roof',[[H,outer(H)],[D+.04,EAVES+E*TAN],[D+.04,EAVES-RV-.02],[D,EAVES-RV],[H,under(H)]],E,W+.04,false);
 const edges=(p,q)=>[p,...VX.flat(),q].flatMap((v,i,l)=>i%2?[]:[[v,l[i+1]]]),cols=edges(E,W+.04);for(const c of cols)sl(E,H,...c);for(const c of VX){sl(E,VZ[0],...c);sl(VZ[1],H,...c)}
 for(const x of[E,W+.04]){for(const[p,q]of[[E,H],[D+.04,H]])seg('roof',[x,EAVES+E*TAN,p],[x,outer(H),q])}seg('roof',[E,outer(H)+.004,H],[W+.04,outer(H)+.004,H]);
 const n=new THREE.Vector3(0,-1,TAN).normalize(),lin=(x0,x1,z0,z1)=>quad('roof','white',[x0,under(z0)-.006,z0],[x1,under(z0)-.006,z0],[x1,under(z1)-.006,z1],[x0,under(z1)-.006,z1],[0,n.y,n.z]);
 for(const[p,q]of edges(T,RX))lin(p,q,T,H);for(const[p,q]of VX){lin(p,q,T,VZ[0]);lin(p,q,VZ[1],H)}
 quad('roof','white',[T,under(H)-.006,H],[RX,under(H)-.006,H],[RX,under(T)-.006,RZ],[T,under(T)-.006,RZ],[0,n.y,-n.z]);
 for(const[a,b]of VX){const m=.004,o=z=>outer(z)-.02,i=z=>under(z)-.006,[p,q]=VZ;
  for(const[x,d]of[[a+m,1],[b-m,-1]]){const t=[[x,i(p),p],[x,i(q),q],[x,o(q),q],[x,o(p),p]];if(d>0)t.reverse();quad('roof','white',...t,[d,0,0])}
  quad('roof','white',[a,i(p),p+m],[b,i(p),p+m],[b,o(p),p+m],[a,o(p),p+m],[0,0,1]);quad('roof','white',[b,i(q),q-m],[a,i(q),q-m],[a,o(q),q-m],[b,o(q),q-m],[0,0,-1]);
  const zm=(p+q)/2;TF={g:'roof',m:new THREE.Matrix4().makeTranslation((a+b)/2,outer(zm),zm).multiply(new THREE.Matrix4().makeRotationX(-PITCH))};const w=VW/2,l=VL/2;
  for(const[k,x0,z0,x1,z1]of[[0,-w-.05,-l-.07,-w+.05,l+.05],[0,w-.05,-l-.07,w+.05,l+.05],[0,-w-.05,-l-.07,w+.05,-l+.06],[0,-w-.05,l-.06,w+.05,l+.05]]){rb('dark2',x0,-.01,z0,x1,.07,z1,.008);rb('enamel',Math.max(x0,-w+.005),-.11,Math.max(z0,-l+.03),Math.min(x1,w-.005),.0,Math.min(z1,l-.03),.006)}
  ps('glass',new THREE.BoxGeometry(VW-.08,.012,VL-.1).translate(0,.02,0));rb('chrome',-.2,-.135,l-.1,.2,-.115,l-.075,.006);TF=null}
 /* side windows, same sill and top as the other floors */
 const y0=EAVES+Math.max(.05,S.sill),y1=EAVES+S.head,h=[GW[0],y0,GW[1],y1],tri=[[T,EAVES],[RZ,EAVES],[H,under(H)-.002]];
 for(const x of[0,1]){if(!HOUSE.H.roof.sideWindows.walls.includes(x?'right':'left'))continue;const u=(a,b)=>x?[W-b,W-a]:[a,b];holed('roof','ext',tri,h,...u(.01,.06));holed('roof','white',tri,h,...u(.06,T+.004));
  const m=x?W-.2:.2,f=(mt,p,q,s0,s1,t=.035)=>box('roof',mt,m-t,s0,p,m+t,s1,q,{plain:1});f('frame',h[0],h[2],y0,y0+.06);f('frame',h[0],h[2],y1-.06,y1);f('frame',h[0],h[0]+.06,y0,y1);f('frame',h[2]-.06,h[2],y0,y1);f('glass',h[0],h[2],y0,y1,.005);solids.push(x?[RX,EAVES,0,W,EAVES+3,D]:[0,EAVES,0,T,EAVES+3,D])}
 for(const[a,b,c,d]of[[T,T,RX,SZ],[T,SZ,SX0,RZ],[SX1,SZ,RX,RZ],[SX0,HE,SX1,RZ]])quad('a','pvc',[a,EAVES+.006,d],[c,EAVES+.006,d],[c,EAVES+.006,b],[a,EAVES+.006,b],[0,1,0])}
/* props: every piece keeps the footprint drawn on the plan. Local axes: back at z=0, front toward +z */
let TF=null;
const ps=(m,ge)=>{if(TF)ge.applyMatrix4(TF.m);geom(TF.g,m,ge,false)};
const obj=(g,x,y,z,rot,fn)=>{TF={g,m:new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeRotationY(rot))};fn();TF=null};
const rb=(m,x0,y0,z0,x1,y1,z1,r=.012,tilt=0)=>{const w=x1-x0,h=y1-y0,d=z1-z0,b=new RoundedBoxGeometry(w,h,d,r>.03?4:2,Math.min(r,w/2.01,h/2.01,d/2.01));if(tilt)b.rotateX(tilt);b.translate(x0+w/2,y0+h/2,z0+d/2);if(m=='ash'||m=='ashred')boardUV(b,w>=d);if(m=='hide')hideUV(b);ps(m,b)};
const hideUV=b=>{const p=b.attributes.position,n=b.attributes.normal,u=b.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),c=Math.abs(n.getY(i)),X=p.getX(i),Y=p.getY(i),Q=p.getZ(i);u.setXY(i,(a>.6?Q:X)/.9,(c>.6?Q:Y)/.9)}};
let bs=0;const boardUV=(b,ax)=>{const p=b.attributes.position,n=b.attributes.normal,u=b.attributes.uv,o=(bs=(bs+.377)%1);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Q=p.getZ(i),a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];const v=a[2]>.6?X:a[1]>.6?(ax?X:Q):Q,c=a[1]>.6?(ax?Q:X):Y;u.setXY(i,c/.75+o,v/1.9+o*3.1)}};
const cy=(m,x,y,z,r,h,o={})=>{const c=new THREE.CylinderGeometry(o.r1??r,r,h,o.s??20);if(o.ax=='z')c.rotateX(Math.PI/2);if(o.ax=='x')c.rotateZ(Math.PI/2);c.translate(x,y,z);ps(m,c)};
const leg=(m,a,b,r0,r1)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),c=new THREE.CylinderGeometry(r1,r0,v.length(),10);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()));c.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);ps(m,c)};
const tube=(m,pts,r,n=20)=>ps(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.3),n,r,10));
const ring=(m,x,y,z,r,t,ax)=>{const c=new THREE.TorusGeometry(r,t,10,36);if(ax=='y')c.rotateX(Math.PI/2);c.translate(x,y,z);ps(m,c)};
const lathe=(m,pts,x,y,z,sx=1,sz=1)=>{const c=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),36);c.scale(sx,1,sz);c.computeVertexNormals();c.translate(x,y,z);ps(m,c)};
const flat=(m,shape,y,h,bev=0)=>{const e=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:!!bev,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:24});e.rotateX(-Math.PI/2);e.translate(0,y,0);ps(m,e)};
const oval=(rx,rz,cz,C=THREE.Shape)=>{const s=new C();s.absellipse(0,-cz,rx,rz,0,Math.PI*2);return s};
const blob=(l,r,e=.14)=>{const[a,b,c,d]=rc(r),q=new THREE.PlaneGeometry(c-a+2*e,d-b+2*e);q.rotateX(-Math.PI/2);q.translate((a+c)/2,l*ST+.0085,(b+d)/2);geom('f'+l,'ao',q,false)};
const block=(l,r,h,y0=0)=>{const[a,b,c,d]=rc(r);solids.push([a,l*ST+y0,b,c,l*ST+h,d])};
/* put a piece in its plan rectangle; dir = side the front faces: s street, n garden, e right, w left */
const ROT={s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2};
function piece(l,r,dir,fn,h,o={}){const[a,b,c,d]=rc(r),v=dir=='e'||dir=='w',w=v?d-b:c-a,dp=v?c-a:d-b,x=dir=='e'?a:dir=='w'?c:(a+c)/2,z=dir=='s'?b:dir=='n'?d:(b+d)/2;
 obj('f'+l,x,l*ST+(o.y||0),z,ROT[dir],()=>fn(w,dp));if(h)block(l,r,h);if(!o.nb)blob(l,r)}
const handle=(x0,x1,y,z)=>{rb('chrome',x0,y-.006,z+.022,x1,y+.006,z+.034,.005);for(const x of[x0+.02,x1-.02])cy('chrome',x,y,z+.013,.004,.026,{ax:'z',s:8})};
const vhandle=(x,y0,y1,z)=>{cy('chrome',x,(y0+y1)/2,z+.035,.009,y1-y0,{s:12});for(const y of[y0+.05,y1-.05])cy('chrome',x,y,z+.017,.006,.036,{ax:'z',s:8})};
function fronts(m,w,y0,y1,z,n,o={}){const u=w/n;for(let i=0;i<n;i++){const x=-w/2+u*i;if(o.drawers){const k=o.drawers,h=(y1-y0)/k;for(let j=0;j<k;j++){rb(m,x+.002,y0+h*j+.002,z-.019,x+u-.002,y0+h*(j+1)-.002,z,.003);handle(x+u*.3,x+u*.7,y0+h*(j+1)-.05,z)}}else{rb(m,x+.002,y0,z-.019,x+u-.002,y1,z,.003);if(o.v)vhandle(i%2?x+.05:x+u-.05,(y0+y1)/2-.25,(y0+y1)/2+.05,z);else handle(x+u*.25,x+u*.75,y1-.05,z)}}}
function toilet(w){const cz=.33;
 lathe('ceramic',[[.06,.1],[.1,.12],[.135,.2],[.165,.3],[.178,.38],[.176,.4],[.15,.402],[.135,.385],[.115,.31],[.075,.24],[0,.225]],0,0,cz,1,1.22);
 rb('ceramic',-.15,.14,0,.15,.395,.2,.05);lathe('water',[[.088,0],[0,0]].reverse(),0,.262,cz,1,1.22);
 const s=oval(.182,.215,cz);s.holes.push(oval(.125,.155,cz+.005,THREE.Path));flat('ceramic',s,.408,.012,.005);
 const e=new THREE.ExtrudeGeometry(oval(.18,.21,0),{depth:.012,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2,curveSegments:24});e.translate(0,.215,0);e.rotateX(-.13);e.translate(0,.43,.085);ps('ceramic',e);
 for(const x of[-.08,.08])cy('chrome',x,.425,.1,.012,.03,{ax:'x',s:12});
 rb('steel',-.12,.93,.001,.12,1.09,.014,.006);rb('chrome',-.1,.95,.014,.005,1.07,.019,.004);rb('chrome',.02,.95,.014,.1,1.07,.019,.004);
 cy('chrome',.28,.72,.05,.008,.12,{ax:'z',s:8});cy('ceramic',.28,.72,.075,.055,.1,{ax:'z',s:24})}
function tap(x,y,z,h=.12,reach=.12){cy('chrome',x,y+h*.4,z,.013,h*.8,{s:14});tube('chrome',[[x,y+h*.7,z],[x,y+h,z+.012],[x,y+h*1.02,z+reach*.6],[x,y+h*.86,z+reach]],.009);rb('chrome',x-.007,y+h*.95,z-.03,x+.007,y+h*1.06,z+.02,.004)}
function basin(x,y,z,rx,rz,h){lathe('ceramic',[[.55,0],[.82,.25],[.97,.75],[1,1],[.95,1.01],[.9,.9],[.75,.4],[.4,.18],[0,.14]].map(([a,b])=>[a,b*h]),x,y,z,rx,rz);cy('chrome',x,y+h*.16,z,.02,.012,{s:16})}
function fridge(w,d){const h=1.9,z=d-.05,m=.72;rb('dark2',-w/2+.005,.03,.02,w/2-.005,h-.01,z-.004,.01);
 for(const[a,b]of[[-w/2,-.002],[.002,w/2]])rb('bsteel',a,m+.004,z,b,h,d,.012);rb('bsteel',-w/2,.39,z,w/2,m-.004,d,.012);rb('bsteel',-w/2,.06,z,w/2,.382,d,.012);
 vhandle(-.045,1,1.55,d);vhandle(.045,1,1.55,d);for(const y of[.66,.33])handle(-w/2+.12,w/2-.12,y,d);
 rb('gloss',-w/4-.09,1.18,d-.004,-w/4+.09,1.5,d+.003,.008);rb('dark2',-w/4-.065,1.2,d,-w/4+.065,1.36,d+.005,.006);rb('screen',-w/4-.05,1.42,d+.002,-w/4+.05,1.47,d+.005,.003)}
function washer(w,d,dry){const h=.85,R=.165,y=.4;rb('enamel',-w/2+.004,.015,0,w/2-.004,h,d-.02,.015);rb('enamel',-w/2+.004,.7,d-.03,w/2-.004,h-.02,d-.008,.008);
 rb('gloss',-.02,.735,d-.01,.2,.805,d-.004,.005);cy('chrome',-.07,.77,d,.028,.03,{ax:'z',s:28});if(!dry)rb('enamel',-w/2+.03,.725,d-.012,-.12,.815,d-.003,.006);
 ring('chrome',0,y,d-.012,R,.018);cy('dark2',0,y,d-.018,R,.012,{ax:'z',s:40});const s=new THREE.SphereGeometry(R*.86,28,14,0,Math.PI*2,0,Math.PI/2);s.rotateX(Math.PI/2);s.scale(1,1,.3);s.translate(0,y,d-.012);ps('gloss',s);rb('chrome',R-.005,y-.05,d-.004,R+.022,y+.05,d+.01,.006)}
/* dark ash drawers in two rows with a full-width profile handle, like the reference kitchen */
function ashFronts(w,n){const u=w/n;for(let i=0;i<n;i++)for(const[y0,y1]of[[.105,.478],[.484,.86]]){const x=-w/2+u*i+.0015,X1=x+u-.003;rb('ash',x,y0,-.019,X1,y1-.05,0,.002);rb('ash',x,y1-.04,-.019,X1,y1,0,.002);rb('black',x,y1-.052,-.019,X1,y1-.038,-.008,.001);rb('ash',x,y1-.052,-.012,X1,y1-.04,.02,.004)}}
/* moulded one-piece shell on four round, splayed wooden legs: 54 x 48 x 79 cm, seat at 45 cm */
const shellGeo=(()=>{const c=new THREE.CatmullRomCurve3([[.45,.235],[.452,.19],[.442,.08],[.437,-.03],[.455,-.12],[.52,-.178],[.63,-.208],[.79,-.24]].map(([y,z])=>new THREE.Vector3(0,y,z))),wc=new THREE.CatmullRomCurve3([[0,.225],[.18,.24],[.36,.236],[.52,.212],[.66,.208],[.82,.206],[1,.19]].map(([t,w])=>new THREE.Vector3(t,w,0)));
 const U=22,V=40,pt=(u,t)=>{const p=c.getPointAt(t),e=Math.min(t/.2,1),f=Math.min((1-t)/.14,1),rd=k=>Math.pow(1-Math.pow(1-k,2.6),1/2.6),k=(.42+.58*rd(e))*(.55+.45*rd(f)),w=wc.getPoint(t).y*k,b=THREE.MathUtils.smoothstep(t,.42,.72);return new THREE.Vector3(u*w,p.y+(1-b)*.03*u*u*k*k,p.z+b*.05*u*u*k*k)};
 const A=[],B=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=-1+2*i/U,t=j/V,e=.004,p=pt(u,t),du=pt(Math.min(1,u+e),t).sub(pt(Math.max(-1,u-e),t)),dv=pt(u,Math.min(1,t+e)).sub(pt(u,Math.max(0,t-e))),n=dv.cross(du).normalize();if(n.y+n.z<0)n.negate();A.push(p);B.push(p.clone().addScaledVector(n,-.011))}
 const ix=[],N=A.length,W1=U+1,q=(a,b,c,d,f)=>f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*W1+i;q(a,a+1,a+1+W1,a+W1,1);q(a+N,a+1+N,a+1+W1+N,a+W1+N,0)}
 for(let j=0;j<V;j++)for(const i of[0,U]){const a=j*W1+i;q(a,a+W1,a+W1+N,a+N,i>0)}for(let i=0;i<U;i++)for(const j of[0,V]){const a=j*W1+i;q(a,a+1,a+1+N,a+N,j==0)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...A,...B].flatMap(v=>[v.x,v.y,v.z]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(2*N*2).fill(0),2));g.setIndex(ix);g.computeVertexNormals();return g})();
function chairP(){ps('shell',shellGeo.clone());rb('shell',-.15,.408,-.13,.15,.436,.13,.012);for(const x of[-1,1])for(const z of[-1,1]){leg('shell',[x*.178,.372,z*.152],[x*.165,.432,z*.14],.021,.023);leg('legw',[x*.255,0,z*.21-.005],[x*.178,.374,z*.152],.0115,.0195);leg('shell',[x*.165,.42,z*.14],[x*.08,.422,z*.07],.016,.016)}}
/* U-shaped sofa bed, 3.25 x 1.56 x 0.83 m: a chaise at each end, two seats between. bed = middle pulled out, loose cushions off */
let CH=.95;
function sofaU(w,d,bed){const e=w/2,i=e-CH,A=.15;
 for(const x of[-1,1]){const a=x<0?-e:i,b=x<0?-i:e;rb('hide',a,.07,.03,b,.292,d-.012,.018);
  const o=.02,s=new THREE.Shape(),P=[[x*(i+.004+o),-.17],[x*(i+.004+o),-d+o],[x*(e-o),-d+o],[x*(e-o),-.83],[x*(e-A-o),-.83],[x*(e-A-o),-.17]];P.forEach((p,k)=>k?s.lineTo(...p):s.moveTo(...p));s.closePath();flat('hide',s,.315,.115,o);
  const pr=new THREE.ExtrudeGeometry(new THREE.Shape([[.015,.085],[.8,.085],[.8,.47],[.755,.61],[.015,.61]].map(p=>new THREE.Vector2(...p))),{depth:A-.03,bevelEnabled:true,bevelSize:.013,bevelThickness:.015,bevelSegments:3});pr.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0),new THREE.Vector3(-1,0,0)));pr.translate(x<0?-e+A-.015:e-.015,0,0);ps('hide',pr);
  for(const z of[.1,d-.1])for(const q of[a+.1,b-.1])rb('legw',q-.06,0,z-.06,q+.06,.072,z+.06,.004);
  rb('hide',(a+b)/2-.018,.255,d-.014,(a+b)/2+.018,.32,d+.004,.004);
  if(!bed){const c=new RoundedBoxGeometry(.2,.4,.5,4,.075);hideUV(c);c.rotateZ(x*-.2);c.translate(x*(e-A-.1),.625,.56);ps('hide',c)}}
 rb('hide',-e+.02,.07,0,e-.02,.623,.17,.03);rb('hide',-i+.004,.05,.03,i-.004,.292,.86,.015);
 for(const x of[-1,1])rb('hide',x<0?-i+.004:.003,.295,.16,x<0?-.003:i-.004,.45,.9,.035);
 if(bed){rb('hide',-i+.006,.05,.88,i-.006,.285,d-.03,.018);rb('hide',-i+.004,.295,.905,i-.004,.45,d-.01,.035);rb('hide',-.02,.12,d-.034,.02,.33,d-.016,.005)}
 else{const u=(w-2*A)/4;for(let k=0;k<4;k++)rb('hide',-e+A+u*k+.006,.44,.13,-e+A+u*(k+1)-.006,.845,.34,.085,-.17)}}
function bedP(w,len,pil,m){/* head at back */rb('oakp',-w/2,.14,.02,w/2,.3,len,.02);for(const x of[-1,1])for(const z of[.1,len-.1])cy('oakp',x*(w/2-.08),.07,z,.02,.14,{r1:.028,s:12});
 rb('cloth2',-w/2-.0,.12,0,w/2,1.02,.07,.03);rb('linen2',-w/2+.03,.29,.08,w/2-.03,.51,len-.03,.05);
 rb(m,-w/2+.005,.33,.62,w/2-.005,.565,len-.005,.075);rb('linen2',-w/2+.012,.4,.56,w/2-.012,.583,.86,.07);
 const pw=(w-.12)/pil;for(let i=0;i<pil;i++){const s=new THREE.SphereGeometry(1,28,18),p=s.attributes.position;for(let k=0;k<p.count;k++){const f=v=>Math.sign(v)*Math.abs(v)**.55;p.setXYZ(k,f(p.getX(k))*pw*.47,p.getY(k)*.085,f(p.getZ(k))*.2)}s.computeVertexNormals();s.rotateX(.28);s.translate(-w/2+.06+pw*(i+.5),.585,.31);ps('linen2',s)}}
function shelfP(w,d,food){for(const y of[.1,.55,1,1.45,1.9])rb('oakp',-w/2,y,0,w/2,y+.022,d,.003);for(const x of[-w/2,w/2-.022])rb('oakp',x,0,0,x+.022,2.05,d,.003);
 let sd=food?7:3;const rn=()=>(sd=sd*16807%2147483647)/2147483647;for(const y of[.122,.572,1.022,1.472]){let x=-w/2+.05;while(x<w/2-.12){const t=rn();if(!food||t<.25){const q=Math.min(.24+rn()*.12,w/2-.04-x);if(q>.12){rb(t<.12||t>.6?'basket':'card',x,y,.03,x+q,y+.16+rn()*.12,d-.03,.015);x+=q+.025}else break}
  else if(t<.6){const r=.038+rn()*.012,h=.12+rn()*.05;cy(['jar1','jar2','jar3'][Math.floor(rn()*3)],x+r,y+h/2,d-.1,r,h,{s:18});cy('steel',x+r,y+h+.009,d-.1,r*.92,.018,{s:18});x+=2*r+.02}
  else if(t<.8){lathe('bottle',[[0,0],[.036,0],[.038,.18],[.014,.25],[.014,.3],[0,.3]],x+.04,y,d-.11);x+=.095}
  else{const q=.08+rn()*.05,h=.19+rn()*.1;rb(['jar1','accent','card','jar3'][Math.floor(rn()*4)],x,y,d-.2,x+q,y+h,d-.05,.004);x+=q+.012}}}}
/* One model per furniture type. Each reads its place, size and front from house.json, so a piece moved there
   moves here and on the 2D plan. A type without a model below is shown as a plain box (give it a "height"). */
const MODELS={
/* counter run on the garden wall, corner, side run with hob and oven */
kitchen(f,l){const g='f'+l,Y=l*ST,B=()=>new THREE.Matrix4().makeTranslation(0,Y,0),sk=rc(f.sink),top=(m,y0,y1,A,o=0)=>{const[a,b,c,d]=A;TF={g,m:B()};rb(m,a,y0,b,sk[0],y1,d+o,.004);rb(m,sk[2],y0,b,c,y1,d+o,.004);rb(m,sk[0]-.004,y0,b,sk[2]+.004,y1,sk[1],.002);rb(m,sk[0]-.004,y0,sk[3],sk[2]+.004,y1,d+o,.004);TF=null};
 const K1=rc(f.garden),K2=rc(f.side);top('black',.64,.868,[K1[0],K1[1],K1[2],K1[3]-.04]);top('wtop',.872,.9,K1);
 TF={g,m:B()};rb('black',K1[0],0,K1[1],K1[2],.1,K1[3]-.08,.004);rb('black',K1[0],.1,K1[1],K1[2],.65,K1[3]-.04,.004);rb('black',K2[0],0,K2[1]-.1,K2[2]-.08,.1,K2[3]-.02,.004);rb('black',K2[0],.1,K2[1]-.1,K2[2]-.04,.868,K2[3]-.02,.004);rb('wtop',K2[0],.872,K2[1]-.01,K2[2],.9,K2[3],.003);rb('ash',K2[0],0,K2[3]-.02,K2[2]-.02,.87,K2[3]-.002,.002);
 rb('anthra',sk[0],.7,sk[1],sk[2],.71,sk[3],.003);for(const q of[[sk[0],sk[1],sk[0]+.008,sk[3]],[sk[2]-.008,sk[1],sk[2],sk[3]],[sk[0],sk[1],sk[2],sk[1]+.008],[sk[0],sk[3]-.008,sk[2],sk[3]]])rb('anthra',q[0],.7,q[1],q[2],.902,q[3],.003);cy('chrome',(sk[0]+sk[2])/2,.713,(sk[1]+sk[3])/2,.035,.008);
 {const x=(sk[0]+sk[2])/2,z=sk[1]-.045;cy('black',x,.96,z,.016,.12,{s:16});tube('black',[[x,.98,z],[x,1.2,z],[x,1.3,z+.045],[x,1.3,z+.15],[x,1.21,z+.2],[x,1.18,z+.2]],.011,32);rb('black',x+.015,.985,z-.006,x+.085,.997,z+.006,.005)}
 TF=null;const w1=K1[2]-K2[2];obj(g,(K2[2]+K1[2])/2,Y,K1[3]-.022,0,()=>ashFronts(w1,4));
 const hob=rc(f.hob),hz=(hob[1]+hob[3])/2;
 for(const[a,b,n]of[[K2[1],hz-.3,1],[hz+.3,K2[3],1]])if(b-a>.12)obj(g,K2[2]-.022,Y,(a+b)/2,Math.PI/2,()=>ashFronts(b-a,n));
 obj(g,K2[2]-.022,Y,hz,Math.PI/2,()=>{rb('gloss',-.297,.25,-.019,.297,.72,.002,.006);rb('anthra',-.297,.725,-.019,.297,.862,.002,.004);rb('ash',-.297,.105,-.019,.297,.245,0,.002);rb('black',-.24,.672,.026,.24,.688,.04,.006);for(const x of[-.22,.22])rb('black',x-.008,.674,0,x+.008,.686,.03,.003);rb('screen',-.06,.77,.001,.06,.81,.004,.002);for(const x of[-.2,-.13,.13,.2])cy('chrome',x,.79,.012,.017,.022,{ax:'z'})});
 obj(g,(hob[0]+hob[2])/2,Y+.9,hz,Math.PI/2,()=>{rb('gloss',-.4,.0,-.25,.4,.007,.25,.003);for(const[x,z,r]of[[-.21,-.1,.09],[.2,-.1,.075],[-.21,.12,.065],[.2,.11,.1]])ring('mark',x,.0072,z,r,.0012,'y');cy('steel',.2,.075,-.1,.09,.13,{s:32});cy('dark2',.2,.143,-.1,.088,.006,{s:32});cy('dark2',.2,.155,-.1,.014,.02)});
 for(const r of[f.garden,f.side]){block(l,r,.9);blob(l,r,.1)}
 /* black hood and open anthracite shelves on the storage wall, tableware on them */
 {const wx=K1[0];obj(g,wx,Y,hz,Math.PI/2,()=>{rb('anthra',-.4,1.55,0,.4,1.62,.5,.006);rb('anthra',-.16,1.62,0,.16,S.ceil-.003,.28,.004);rb('screen',-.05,1.575,.499,.05,1.59,.502,.001)});
  const sh=(z0,z1,sd)=>obj(g,wx,Y,(z0+z1)/2,Math.PI/2,()=>{const w=z1-z0,y0=1.38,y1=2.13,k=3;for(const x of[-w/2,w/2-.018])rb('anthra',x,y0,0,x+.018,y1,.3,.002);if(w>.6)rb('anthra',-.009,y0,0,.009,y1,.3,.002);for(let i=0;i<=k;i++)rb('anthra',-w/2,y0+(y1-y0-.018)*i/k,0,w/2,y0+(y1-y0-.018)*i/k+.018,.3,.002);
   for(let i=0;i<k;i++){const y=y0+(y1-y0-.018)*i/k+.018;for(let x=-w/2+.09,j=0;x<w/2-.07;x+=.145,j++){if(Math.abs(x)<.06&&w>.6)continue;const t=(i*2+j+sd)%5;if(t==0)for(let q=0;q<4;q++)cy('ceramic2',x,y+.008+q*.013,.16,.06,.01,{s:28});else if(t==1)lathe('blue',[[0,0],[.03,0],[.05,.05],[.04,.12],[.022,.14],[.028,.155],[0,.15]],x,y,.16);else if(t==2)for(let q=0;q<3;q++)lathe('terra',[[.02,0],[.045,.02],[.055,.045],[.05,.045],[0,.012]],x,y+q*.022,.16);else if(t==3)lathe('ceramic2',[[0,0],[.028,0],[.045,.06],[.03,.13],[.034,.16],[0,.155]],x,y,.16);else for(const q of[-.03,.03])cy('ceramic',x+q,y+.045,.15,.026,.09)}}});
  sh(K1[1]+.03,hz-.43,0);sh(hz+.43,K2[3],2);}},
fridge(f,l){piece(l,f.rect,f.front,fridge,1.9)},
island(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('black',-w/2+.08,0,.08,w/2-.08,.1,d-.08,.004);rb('black',-w/2+.03,.1,.04,w/2-.03,.868,d-.041,.004);TF.m.multiply(new THREE.Matrix4().makeTranslation(0,0,d-.022));ashFronts(w-.05,3);TF.m.multiply(new THREE.Matrix4().makeTranslation(0,0,-(d-.022)));
  for(const x of[-1,1])rb('ash',x<0?-w/2+.006:w/2-.025,.0,.02,x<0?-w/2+.025:w/2-.006,.87,d-.02,.002);rb('ash',-w/2+.025,.0,.02,w/2-.025,.87,.039,.002);rb('wtop',-w/2,.872,0,w/2,.9,d,.003);
  cy('oakp',.45,.912,d/2,.15,.018,{s:40});lathe('bottle',[[0,0],[.03,0],[.032,.15],[.012,.2],[.012,.25],[0,.25]],.4,.921,d/2+.03);lathe('blue',[[0,.006],[.03,0],[.065,.035],[.07,.055],[.066,.055],[.03,.015],[0,.014]],.5,.921,d/2+.05);cy('ceramic2',.5,.96,d/2-.06,.03,.08);cy('jar1',.43,.955,d/2-.07,.024,.07)},.9);
  /* white bar with four spots over the island; hangs on the ceiling, so it lifts off with it */
  const[a,b,c,d]=rc(f.rect),y=S.ceil,zc=(b+d)/2,xc=(a+c)/2;TF={g:'s'+l,m:new THREE.Matrix4().makeTranslation(0,l*ST,0)};rb('ceramic',xc-.42,y-.03,zc-.03,xc+.42,y-.002,zc+.03,.006);for(let i=0;i<4;i++){const x=xc-.36+.24*i;cy('ceramic',x,y-.05,zc,.008,.05,{s:10});cy('ceramic',x,y-.115,zc,.032,.1,{s:24});cy('lamp',x,y-.166,zc,.026,.004,{s:24})}TF=null},
dining(f,l){const L=S.ext?f.extended:f.rect[3],TW=f.rect[2],cx=f.rect[0]+TW/2,cz=f.rect[1]+f.rect[3]/2,px=[cx-TW/2,cz-L/2,TW,L];
  piece(l,px,'e',(w,d)=>{const e=w/2,cuts=S.ext?[-e,-.25,.25,e]:[-e,0,e];for(let i=0;i<cuts.length-1;i++)rb('ashred',cuts[i]+(i?.001:0),.728,0,cuts[i+1]-.001,.75,d,.002);
   for(const x of[-e+.012,e-.085])for(const z of[.012,d-.085])rb('black',x,0,z,x+.073,.728,z+.073,.003);for(const z of[.02,d-.042])rb('black',-e+.08,.635,z,e-.08,.727,z+.022,.002);for(const x of[-e+.02,e-.042])rb('black',x,.635,.08,x+.022,.727,d-.08,.002);
   lathe('water',[[0,0],[.05,0],[.056,.1],[.05,.2],[.048,.2],[.052,.1],[.046,.008],[0,.008]],0,.75,d/2);for(let i=0;i<8;i++){const a=i*2.4,q=.09+.05*(i%3),h=1.08+.07*(i%4);tube('stem',[[0,.77,d/2],[Math.cos(a)*.03,.95,d/2+Math.sin(a)*.03],[Math.cos(a)*q,h,d/2+Math.sin(a)*q]],.0025,8);for(let k=0;k<5;k++){const s=new THREE.SphereGeometry(.022,8,6);s.scale(1.2,.25,.7);s.rotateY(a+k);s.rotateZ(.5-k*.25);const f=.45+k*.13;s.translate(Math.cos(a)*q*f+.012*(k%2?1:-1),.95+(h-.95)*f,d/2+Math.sin(a)*q*f);ps('leafg',s)}}},.75);
  const ch=(x,z,a)=>{obj('f'+l,x,l*ST,z,a,chairP);solids.push([x-.2,l*ST,z-.2,x+.2,l*ST+.79,z+.2]);blob(l,[x-.23,z-.23,.46,.46],.05)};
  for(const z of S.ext?[-.64,0,.64]:[-.34,.34]){ch(cx-TW/2-.15,cz+z,Math.PI/2);ch(cx+TW/2+.15,cz+z,-Math.PI/2)}if(!S.ext){ch(cx,cz-L/2-.15,0);ch(cx,cz+L/2+.15,Math.PI)}},
sofa(f,l){CH=f.chaise;const[x,y,w,d]=f.rect,m=d-2*CH;piece(l,f.rect,f.front,(w,d)=>sofaU(w,d,S.bed));
 block(l,[x,y,w,CH],.6);block(l,[x,y+d-CH,w,CH],.6);block(l,S.bed?[x,y+CH,w,m]:[x+w-.92,y+CH,.92,m],.6)},
'coffee-table'(f,l){const[x,y,w,d]=f.rect;piece(l,[S.bed?f.asideX:x,y,w,d],f.front,(w,d)=>{const a=w/2,k=.045;rb('oakp',-a,.37,0,a,.4,d,.006);rb('oakp',-a+.03,.315,.03,a-.03,.37,d-.03,.004);for(const x of[-a+.02,a-.02-k])for(const z of[.02,d-.02-k])rb('oakp',x,0,z,x+k,.37,z+k,.005);
 rb('blue',-.24,.4,d/2-.11,-.02,.422,d/2+.05,.003);rb('linen2',-.22,.422,d/2-.09,-.03,.44,d/2+.04,.003);cy('ceramic2',.18,.442,d/2,.04,.085,{s:24})},.4)},
/* low cabinet with three wooden doors without handles, on small feet; the TV stands on it */
tv(f,l){piece(l,f.rect,f.front,(w,d)=>{const h=.38,u=(w-.008)/3;rb('black',-w/2,.02,0,w/2,h,d-.02,.003);for(let i=0;i<3;i++){const x=-w/2+.004+u*i;rb('ash',x+.0015,.024,d-.019,x+u-.0015,h-.018,d,.002)}rb('black',-w/2,h-.016,0,w/2,h,d,.002);for(const x of[-1,1])for(const z of[.05,d-.06])cy('dark2',x*(w/2-.05),.01,z,.02,.02,{s:14});
 const z=d/2-.02,b=h+.06;for(const s of[-1,1]){rb('dark2',s*.42-.012,h,z-.11,s*.42+.012,h+.012,z+.13,.004);rb('dark2',s*.42-.012,h,z-.012,s*.42+.012,b+.02,z+.012,.004)}
 rb('dark2',-.62,b,z-.018,.62,b+.71,z+.012,.006);rb('dark2',-.3,b+.08,z-.045,.3,b+.4,z-.015,.01);rb('gloss',-.612,b+.015,z+.01,.612,b+.702,z+.015,.003)},.38);
 {const[a,b,c,d]=rc(f.rect);solids.push([a,l*ST,b,c,l*ST+1.15,d])}},
freezer(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('enamel',-w/2+.004,.02,0,w/2-.004,.85,d-.055,.01);rb('enamel',-w/2+.004,.06,d-.05,w/2-.004,.845,d-.005,.014);vhandle(w/2-.06,.45,.75,d-.005);rb('screen',-w/2+.05,.79,d-.007,-w/2+.13,.81,d-.002,.002)},.85)},
'heat-pump'(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('enamel',-w/2+.004,.03,0,w/2-.004,1.9,d-.02,.02);rb('enamel',-w/2+.004,.05,d-.02,w/2-.004,1.17,d-.002,.01);rb('enamel',-w/2+.004,1.18,d-.02,w/2-.004,1.88,d-.002,.01);rb('gloss',-.11,1.42,d-.003,.11,1.56,d+.004,.008);rb('screen',-.07,1.45,d+.003,.07,1.53,d+.006,.003);for(let i=0;i<4;i++)cy('copper',-.18+.12*i,2.24,.16,.014,.7,{s:12})},1.9)},
/* worktop on a black steel frame, no leg in front of the knees, with a screen, keyboard, lamp and one chair */
desk(f,l){const[a,b,c,d]=rc(f.rect),[u,v]=DIR[f.front],mid=u?(b+d)/2:(a+c)/2,at=f.seat??mid,o=(at-mid)*(u?-u:v);piece(l,f.rect,f.front,(w,d)=>{rb('oakp',-w/2+.003,.712,.003,w/2-.003,.74,d,.003);const n=Math.max(1,Math.round(w/1.5));for(let i=0;i<=n;i++){const x=-w/2+.03+(w-.1)*i/n;for(const z of i%n?[.05]:[.05,d-.09])rb('black',x,0,z,x+.04,.712,z+.04,.003);rb('black',x,.672,.05,x+.04,.712,d-.05,.003)}rb('black',-w/2+.03,.64,.05,w/2-.03,.7,.07,.003);
  rb('dark2',o-.12,.74,.14,o+.12,.752,.32,.004);rb('dark2',o-.02,.752,.19,o+.02,.9,.215,.004);rb('dark2',o-.35,.86,.215,o+.35,1.27,.24,.006);rb('gloss',o-.342,.868,.239,o+.342,1.262,.243,.003);rb('black',o-.21,.74,.46,o+.21,.755,.59,.004);rb('black',o+.27,.74,.48,o+.33,.768,.58,.01);
  const q=o+.62<w/2-.1?o+.62:o-.62;cy('black',q,.75,.2,.075,.02,{s:28});tube('black',[[q,.76,.2],[q,1.02,.17],[q+.02,1.16,.24],[q+.05,1.17,.36]],.008,24);cy('black',q+.05,1.15,.38,.055,.05,{s:28});cy('lamp',q+.05,1.123,.38,.045,.004,{s:24});const e=o-.95>-w/2+.1?o-.95:o+.75;rb('blue',e,.74,.16,e+.24,.765,.33,.003);rb('linen2',e+.02,.765,.17,e+.22,.785,.32,.003)},.75);
 const x=u?(a+c)/2+u*((c-a)/2+.2):at,z=u?at:(b+d)/2+v*((d-b)/2+.2);obj('f'+l,x,l*ST,z,Math.atan2(-u,-v),chairP);solids.push([x-.2,l*ST,z-.2,x+.2,l*ST+.79,z+.2]);blob(l,[x-.23,z-.23,.46,.46],.05)},
shelves(f,l){piece(l,f.rect,f.front,(w,d)=>shelfP(w,d,f.food),2)},
/* round tank with insulation, the pipes go up */
'water-tank'(f,l){piece(l,f.rect,f.front,(w,d)=>{const r=Math.min(w,d)/2-.01,h=f.height;cy('dark2',0,.04,d/2,r-.04,.08,{s:40});cy('enamel',0,.08+(h-.1)/2,d/2,r,h-.1,{s:40});cy('dark2',0,h-.01,d/2,r-.02,.02,{s:40});rb('screen',-.05,1.3,d/2+r-.004,.05,1.36,d/2+r+.004,.003);for(const x of[-.12,.12])cy('copper',x,h+.3,d/2,.014,.6,{s:12})},f.height)},
'electrical-board'(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('enamel',-w/2,.9,0,w/2,1.8,d-.03,.008);rb('dark2',-w/2+.05,1.05,d-.032,w/2-.05,1.7,d-.027,.003);for(let r=0;r<3;r++){rb('linen2',-w/2+.07,1.1+.2*r,d-.028,w/2-.07,1.22+.2*r,d-.016,.003);for(let i=0;i<9;i++)rb('dark2',-w/2+.09+i*.047,1.145+.2*r,d-.017,-w/2+.112+i*.047,1.18+.2*r,d-.004,.002)}},0,{nb:1});block(l,f.rect,1.8,.9)},
toilet(f,l){piece(l,f.rect,f.front,toilet,.43)},
'small-basin'(f,l){piece(l,f.rect,f.front,(w,d)=>{basin(0,.74,d/2+.01,w/2,d/2-.01,.13);tap(-.12,.86,.03,.1,.1);tube('chrome',[[0,.75,d/2],[0,.6,d/2],[0,.56,d/2-.05],[0,.6,.03],[0,.6,0]],.014)},.87,{nb:1})},
bed(f,l){piece(l,f.rect,f.front,(w,d)=>bedP(w,d,f.pillows,f.cover),.55)},
wardrobe(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('enamel',-w/2,0,0,w/2,2.3,d-.025,.004);fronts('front',w-.01,.07,2.29,d,4,{v:1})},2.3)},
'corner-tub'(f,l){const[x0,z0,w,d]=f.rect,e=f.straight,q=[[0,0],[w,0],[w,e],[e,d],[0,d]].map(([x,z])=>[x0+x,z0+z]),tx=x0+.13,tz=z0+.86,m=[(q[0][0]*1.2+q[3][0])/2.2,(q[0][1]*1.2+q[3][1])/2.2],V=p=>new THREE.Vector2(p[0],-p[1]),sh=k=>q.map(p=>[m[0]+(p[0]-m[0])*k,m[1]+(p[1]-m[1])*k]);
  const soft=(k,C)=>{const p=sh(k).map(V),s=new C();p.forEach((a,i)=>{const b=p[(i+1)%5],z=p[(i+4)%5],r=.12,u=z.clone().sub(a).setLength(r).add(a),v=b.clone().sub(a).setLength(r).add(a);i?s.lineTo(u.x,u.y):s.moveTo(u.x,u.y);s.quadraticCurveTo(a.x,a.y,v.x,v.y)});s.closePath();return s};
  TF={g:'f'+l,m:new THREE.Matrix4().makeTranslation(0,l*ST,0)};const s=soft(.985,THREE.Shape);s.holes.push(soft(.78,THREE.Path));flat('ceramic',s,0,.56,.012);flat('ceramic',soft(.8,THREE.Shape),0,.12);flat('water',soft(.79,THREE.Shape),0.44,.004);
  for(let i=0;i<5;i++){const a=sh(.775)[i],b=sh(.775)[(i+1)%5];for(const t of[.35,.65]){const g=new THREE.SphereGeometry(.022,12,8);g.translate(a[0]+(b[0]-a[0])*t,0.49,a[1]+(b[1]-a[1])*t);ps('chrome',g)}}
  cy('chrome',tx,0.62,tz,.014,.11);tube('chrome',[[tx,0.66,tz],[tx,0.71,tz],[tx+.11,0.72,tz],[tx+.16,0.67,tz]],.011);cy('chrome',tx,0.59,tz+.14,.018,.04);cy('chrome',tx,0.59,tz-.14,.018,.04);TF=null;
  block(l,[x0,z0,w*.76,d],.6);block(l,[x0+w*.76,z0,w*.24,e+.17],.6)},
'false-wall'(f,l){const[a,b,c,d]=rc(f.rect),y=l*ST,z=y+S.ceil-.002,m=f.finish||'wall',g='f'+l;solids.push([a,y,b,c,z,d]);/* quads, so the tiles keep their real size */
 quad(g,m,[c,y,d],[c,y,b],[c,z,b],[c,z,d],[1,0,0]);quad(g,m,[c,y,b],[a,y,b],[a,z,b],[c,z,b],[0,0,-1]);quad(g,m,[a,y,d],[c,y,d],[c,z,d],[a,z,d],[0,0,1])},
shower(f,l){const[a,b,c,d]=rc(f.rect);TF={g:'f'+l,m:new THREE.Matrix4().makeTranslation(0,l*ST,0)};rb('slab',a,0.005,b,c,0.02,d,.004);rb('dark2',a+.04,0.018,d-.09,c-.04,0.022,d-.03,.001);
  for(const[o,oz]of f.heads){const x=a+o,z=b+oz,w=o<(c-a)/2?a:c,s=o<(c-a)/2?1:-1;cy('chrome',x,2.11,z,.1,.012,{s:36});cy('chrome',x,2.135,z,.018,.04);tube('chrome',[[w,2.16,z],[x-s*.03,2.16,z],[x,2.155,z]],.011);rb('chrome',Math.min(w,w+s*.012),2.12,z-.03,Math.max(w,w+s*.012),2.2,z+.03,.004)}
  for(const z of f.taps.map(v=>b+v)){cy('chrome',a+.02,1.1,z,.045,.02,{ax:'x',s:28});cy('chrome',a+.045,1.1,z,.022,.05,{ax:'x'});rb('chrome',a+.06,1.095,z-.006,a+.075,1.18,z+.006,.005)}TF=null
 const y=l*ST,e=a+f.glass;box('f'+l,'glass',a,y,b-.01,e,y+2,b,{plain:1});box('f'+l,'chrome2',e-.012,y,b-.014,e,y+2,b+.004,{plain:1});solids.push([a,y,b-.02,e,y+2,b+.02])},
'double-basin'(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('oakp',-w/2,.42,0,w/2,.82,d-.03,.005);fronts('oakp',w-.01,.425,.815,d-.008,2,{drawers:2});rb('stone2',-w/2,.82,0,w/2,.845,d,.005);for(const x of[-.3,.3]){basin(x,.845,d/2+.03,.2,.15,.12);tap(x,.845,.06,.2,.13)}rb('chrome2',-w/2+.04,1.1,0,w/2-.04,1.95,.02,.004);rb('mirror',-w/2+.05,1.11,.018,w/2-.05,1.94,.023,.002);rb('towel',w/2-.02,.35,.12,w/2+.02,.75,.4,.015)},.9)},
'washer-dryer'(f,l){piece(l,f.rect,f.front,(w,d)=>washer(w,d),1.74);piece(l,f.rect,f.front,(w,d)=>{rb('enamel',-w/2+.004,-.03,0,w/2-.004,.012,d-.02,.004);washer(w,d,1)},0,{y:.88,nb:1})},
'laundry-cupboard'(f,l){piece(l,f.rect,f.front,(w,d)=>{rb('dark2',-w/2+.01,0,.01,w/2-.01,.09,d-.06,.004);rb('enamel',-w/2+.003,.09,0,w/2-.003,.86,d-.022,.003);TF.m.multiply(new THREE.Matrix4().makeTranslation(0,0,d-.003));fronts('front',w-.01,.095,.855,0,2);TF.m.multiply(new THREE.Matrix4().makeTranslation(0,0,-(d-.003)));rb('oakp',-w/2,.86,0,w/2,.89,d,.004);
  rb('basket',-.42,.89,.12,-.04,1.1,.48,.04);rb('towel',-.38,1.03,.16,-.08,1.14,.44,.04);for(let i=0;i<3;i++)rb(['linen2','towel','duvet2'][i],.1,.892+.045*i,.16,.4,.934+.045*i,.42,.018)},.89)},
'table-tennis'(){},
};
const plain=(f,l)=>piece(l,f.rect,f.front||'s',(w,d)=>rb('front',-w/2,0,0,w/2,f.height||.8,d),f.height||.8);
function furniture(){for(const f of H.furniture)(MODELS[f.type]||plain)(f,HOUSE.levelIndex(f.level))}
/* door leaves, swung as drawn; one with "restsAt" is folded back so the way stays clear */
const DIR={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
function swings(){H.levels.forEach((L,l)=>{for(const d of L.doors||[]){if(!d.swing)continue;
 const s=d.swing,len=s.closed=='e'||s.closed=='w'?d.rect[2]:d.rect[3],y=l*ST,[hx,hz]=s.hinge,o=DIR[s.restsAt||s.open],c=DIR[s.restsAt?s.open:s.closed],g='w'+l;
 const q=s.restsAt?.01:0,t=.05,p=[hx+c[0]*q,hz+c[1]*q],e=[hx+o[0]*len+c[0]*t,hz+o[1]*len+c[1]*t];
 box(g,'leaf',Math.min(p[0],e[0]),y+.01,Math.min(p[1],e[1]),Math.max(p[0],e[0]),y+DOOR,Math.max(p[1],e[1]));
 if(d.entrance){const m=[hx+o[0]*len,hz+o[1]*len];obj(g,m[0]+c[0]*t,y,m[1]+c[1]*t,Math.atan2(c[0],c[1]),()=>{for(const[x,z,k]of[[-.07,0,1],[-.07,-t,-1]]){cy('chrome',x,1.05,z+k*.025,.009,.05,{ax:'z',s:12});rb('chrome',x-.12,1.04,z+k*.05-.008,x+.012,1.06,z+k*.05+.008,.007)}})}}})}
/* attic: table tennis table at real size, 2.74 x 1.525 x 0.76 m, clear of the place where the stair arrives */
function tennis(f){const TT=rc(f.rect),cx=(TT[0]+TT[2])/2,cz=(TT[1]+TT[3])/2;obj('tt',cx,EAVES,cz,0,()=>{for(const s of[-1,1]){const a=s<0?-1.37:.003,b=s<0?-.003:1.37;rb('ttop',a,.735,-.7625,b,.76,.7625,.004);rb('dark2',a+.03,.69,-.72,b-.03,.735,.72,.004);
  for(const z of[-.6,.6]){leg('dark2',[s*1.08,.04,z],[s*1.02,.7,z],.018,.018);leg('dark2',[s*.3,.04,z],[s*.3,.7,z],.018,.018);cy('dark2',s*1.08,.035,z,.035,.03,{ax:'z'});cy('dark2',s*.3,.035,z,.035,.03,{ax:'z'})}rb('dark2',s*1.04-.015,.3,-.6,s*1.04+.015,.33,.6,.004);
  rb('line2',s*1.37-(s>0?.02:0),.7605,-.7625,s*1.37+(s<0?.02:0),.7615,.7625,.0004)}
 for(const z of[-.7625,.7425])rb('line2',-1.37,.7605,z,1.37,.7615,z+.02,.0004);rb('line2',-1.37,.7605,-.0015,1.37,.7615,.0015,.0004);
 rb('net',-.003,.76,-.915,.003,.9,.915,.001);rb('line2',-.005,.9,-.915,.005,.9125,.915,.002);for(const z of[-1,1])rb('dark2',-.012,.7,z*.915-.012,.012,.915,z*.915+.012,.003);
 for(const[x,z,r,m]of[[-.95,.35,.5,'accent'],[.98,-.3,-2.3,'dark2']]){const h=new THREE.Matrix4().makeTranslation(x,.77,z).multiply(new THREE.Matrix4().makeRotationY(r)),k=TF.m;TF.m=k.clone().multiply(h);cy(m,0,0,0,.078,.014,{s:32});rb('oakp',-.014,-.01,.07,.014,.012,.18,.006);TF.m=k}const b=new THREE.SphereGeometry(.02,18,14);b.translate(-.75,.782,.2);ps('ceramic',b)});
 solids.push([TT[0],EAVES,TT[1],TT[2],EAVES+.76,TT[3]]);const q=new THREE.PlaneGeometry(2.9,1.7);q.rotateX(-Math.PI/2);q.translate(cx,EAVES+.0085,cz);geom('tt','ao',q,false)}
/* attic hatch: two narrow leaves, because one 1 m leaf would hit the sloping roof when it swings up */
function hatch(){const m=(SX0+SX1)/2,z0=SZ+.006,z1=HE-.006,[a,b,c,d]=rc(HOUSE.hatch.panel);
 /* the fixed panel beyond the leaves: thin, for headroom on the first steps */
 box('a','white',a,EAVES-.05,b,c,EAVES+.003,d,{plain:1});
 for(const[a,b]of[[SX0+.005,m-.002],[m+.002,SX1-.005]]){box('hc','leaf',a,EAVES-.05,z0,b,EAVES+.003,z1,{plain:1});quad('hc','pvc',[a,EAVES+.0065,z1],[b,EAVES+.0065,z1],[b,EAVES+.0065,z0],[a,EAVES+.0065,z0],[0,1,0]);const x=a<m-.1?b-.09:a+.09;obj('hc',x,EAVES+.007,SZ+.35,0,()=>{cy('dark2',0,0,0,.035,.002,{s:28});ring('chrome',0,.002,0,.026,.003,'y')})}
 for(const x of[SX0-.03,SX1-.02])box('ho','leaf',x,EAVES+.004,z0,x+.05,EAVES+.5,z1);
 for(const x of[SX0-.03,SX1+.03])for(const z of[SZ+.6,HE-.56])box('ho','chrome2',x-.03,EAVES+.004,z,x+.03,EAVES+.02,z+.08,{plain:1})}
function build(){if(G){scene.remove(G);G.traverse(o=>o.geometry?.dispose())}
 bag={};solids=[];cells=[];box('w0','plinth',0,GROUND-.06,0,W,-.001,D,{plain:1});level(0);level(1);stairs();attic();hatch();if(S.furn)furniture();swings();for(const f of H.furniture)if(f.type=='table-tennis'&&S.tt)tennis(f);
 G=new THREE.Group();const sub={};
 for(const k in bag){const[g,m]=k.split('|'),b=bag[k],ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
  let o;if(m=='line')o=new THREE.LineSegments(ge,M.line);else{ge.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));o=new THREE.Mesh(ge,M[m]);o.castShadow=!['glass','ao','net'].includes(m);o.receiveShadow=true;if(m=='glass')o.renderOrder=2;if(m=='ao')o.renderOrder=1}
  o.name=k;(sub[g]??=Object.assign(new THREE.Group(),{name:g})).add(o)}
 G.add(...Object.values(sub));G.sub=sub;scene.add(G);show()}
/* sharp sun patches inside the house, a wider shadow map outside */
let SB=0;function shadowBox(){const w=S.mode=='walk'?(P.x>-1&&P.x<W+1&&P.z>-1&&P.z<D+1?9:34):S.cut==4?60:S.cut==3?26:14;if(w==SB)return;SB=w;const c=sun.shadow.camera;c.left=c.bottom=-w;c.right=c.top=w;c.updateProjectionMatrix();sun.shadow.normalBias=.03*Math.max(1,w/14);R.shadowMap.needsUpdate=true;dirty=true}
function show(){const c=S.mode=='walk'?3:S.cut,v={w0:1,w0cap:c==0,s0:c>0,f0:1,w1:c>0,w1cap:c==1,s1:c>1,f1:c>0,f2:c>1,a:c>1,hc:c>1&&S.hatch,ho:c>1&&!S.hatch,tt:c>1,roof:c>2};for(const k in G.sub)G.sub[k].visible=!!v[k];for(const k of['made','lines','future'])SITE.layers[k].visible=S[k];shadowBox();labels.forEach(l=>l.visible=S.mode=='orbit'&&(l.userData.l==c||(l.userData.l==9&&c<4)));R.shadowMap.needsUpdate=true;dirty=true}
/* ---------- labels ---------- */
const labels=[];
function label(t,x,y,z,l,s=.42){const c=document.createElement('canvas'),g=c.getContext('2d'),f='600 44px "Hanken Grotesk",sans-serif';g.font=f;c.width=g.measureText(t).width+36;c.height=68;g.font=f;g.fillStyle='#fffffff0';g.beginPath();g.roundRect(0,0,c.width,68,14);g.fill();g.fillStyle='#1c2327';g.textBaseline='middle';g.fillText(t,18,36);
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:l==9,toneMapped:false}));m.material.map.colorSpace=THREE.SRGBColorSpace;m.scale.set(s*c.width/68,s,1);m.position.set(x,y,z);m.userData.l=l;m.renderOrder=5;labels.push(m);scene.add(m)}
H.levels.forEach((L,l)=>L.labels.forEach(t=>label(t.short||t.text,t.at[0],l*ST+(l>1?.6:1.5),t.at[1],l)));
label('Street',5,.4,14,9,.6);label('Garden',5,.4,-6,9,.6);
if(HOUSE.site){const q=HOUSE.site.plan,mid=c=>c.reduce((a,p)=>[a[0]+p[0]/c.length,a[1]+p[1]/c.length],[0,0]);label(q.plot.name,6,1.5,-18,4,2);for(const o of q.lots)label(o.name,o.zone[0]+4,1.5,-18,4,1.6);label(q.street.name,-6,1,24,4,1.6);label(q.street.bikePath.name,3,1,19.4,4,1.3);label(q.behind.name,-2,1.5,-58,4,1.6);for(const b of q.buildings){const[x,z]=mid(b.blocks[0].corners);label(b.name,x,(b.blocks[0].ridge||4)+1.5,z,4,1.5)}}
/* ---------- sun: central Belgium, 50.9 N 4.4 E ---------- */
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function sunpos(m,h){const d=Math.floor(30.44*m+20.5),B=2*Math.PI*(d-81)/364,dec=23.45*Math.PI/180*Math.sin(2*Math.PI*(d-80.5)/365),eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),tz=m>2&&m<10?2:1;
 const H=((h-tz+4.4/15+eot/60)-12)*Math.PI/12,la=50.9*Math.PI/180,alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H)),n=Math.cos(la)*Math.sin(dec)-Math.sin(la)*Math.cos(dec)*Math.cos(H),e=-Math.cos(dec)*Math.sin(H);return{alt,n,e,az:(Math.atan2(e,n)*180/Math.PI+360)%360}}
function light(){const p=sunpos(S.month,S.time),[x,z]=HOUSE.compass.toPlan(p.e,p.n),y=Math.sin(p.alt),k=THREE.MathUtils.clamp(p.alt*180/Math.PI/12,0,1);
 sun.position.set(W/2+x*100,3+y*100,D/2+z*100);sun.intensity=p.alt>0?.5+3.2*k:0;sun.color.set('#ff9d55').lerp(new THREE.Color('#fff4e2'),k);
 const day=THREE.MathUtils.clamp((p.alt*180/Math.PI+6)/14,0,1);hemi.intensity=1.2+1.5*day;hemi.color.set('#ffdcae').lerp(new THREE.Color('#eef5ff'),day);fill.intensity=.2+.3*day;for(const k in M)if(M[k].envMap){M[k].userData.e??=M[k].envMapIntensity;M[k].envMapIntensity=M[k].userData.e*(.35+.65*day)}
 scene.background=new THREE.Color('#26313f').lerp(new THREE.Color('#c9dbe6'),day);
 scene.fog.color.copy(scene.background);const n=['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(p.az/45)%8];
 $('suno').textContent=p.alt>0?`Sun in the ${n}, ${Math.round(p.alt*180/Math.PI)}° high. The trees are made up, so their shade is too.`:'The sun is below the horizon.';R.shadowMap.needsUpdate=true;dirty=true}
/* ---------- walking ---------- */
const P={x:7.32,z:7.32,y:0,ey:1.65,yaw:.35,pitch:-.05};let dirty=true;
function stairH(s,x,z){if(x<SX0||x>SX1||z<SZ||z>s.end)return null;if(z<s.pz)return s.base+s.r*(4.5+(s.pz-z)/s.tread);return s.base+s.r*(.5+4*Math.atan2(x-SX0,z-s.pz)/(Math.PI/2))}
function floorAt(x,z,y){const c=[x>0&&x<W&&z>0&&z<D?0:GROUND],inn=x>T&&x<RX&&z>T&&z<RZ,inX=x>SX0&&x<SX1;
 if(inn&&!(inX&&z>SZ))c.push(ST);if(inn&&(S.hatch||!(inX&&z>SZ&&z<HE)))c.push(EAVES);
 const st=STAIRS.map(s=>stairH(s,x,z)).filter(h=>h!=null);let best=-9;for(const h of[...c,...st])if(h<=y+.45&&h>best)best=h;
 if(st.some(h=>h>y+.45&&h<y+1.7))return null;return best<y-.6?null:best}
function ok(x,z,y){if(x<-60||x>60||z<-105||z>45)return null;const f=floorAt(x,z,y);if(f==null)return null;if(f<.01&&(x<-.3||x>W+.3||z<-.3||z>D+.3)&&SITE.blocked(x,z,.2,S))return null;if(f>EAVES-.1&&under(z)-EAVES<1.3)return null;const r=.2;
 for(const b of solids)if(x>b[0]-r&&x<b[3]+r&&z>b[2]-r&&z<b[5]+r&&b[4]>f+.3&&b[1]<f+1.7)return null;return f}
function step(dx,dz){for(const[a,b]of[[dx,dz],[dx,0],[0,dz]]){if(!a&&!b)continue;const f=ok(P.x+a,P.z+b,P.y);if(f!=null){P.x+=a;P.z+=b;P.y=f;if(S.hatch&&f>ST+.3&&f<EAVES-.5)setHatch(false);return true}}return false}
const onHatch=()=>P.x>SX0-.15&&P.x<SX1+.15&&P.z>SZ-.15&&P.z<HE+.15;
function setHatch(c){if(!c&&P.y>EAVES-.05&&onHatch())place(SX0-.6,SZ+.3,2);if(c&&P.y>ST+1&&P.y<EAVES-.05)return;S.hatch=c;sync();show()}
const lev=()=>P.y>EAVES-.6?2:P.y>ST-.6?1:0;
function place(x,z,l,yaw){const y=l?l*ST:x>0&&x<W&&z>0&&z<D?0:GROUND;let best;for(let r=0;r<1.6&&!best;r+=.08)for(let a=0;a<12;a++){const u=x+r*Math.cos(a*Math.PI/6),v=z+r*Math.sin(a*Math.PI/6);if(ok(u,v,y)===y){best=[u,v];break}}
 if(!best)return;[P.x,P.z]=best;P.y=y;P.ey=y+1.65;if(yaw!=null){P.yaw=yaw;P.pitch=-.06}mode('walk')}
const GO=H.visits.map(v=>[v.name,...v.at,HOUSE.levelIndex(v.level),v.look]);
$('goto').innerHTML='<option value="">Choose a room</option>'+GO.map((g,i)=>`<option value="${i}">${g[0]}</option>`).join('');
$('goto').onchange=e=>{const g=GO[e.target.value];if(g)place(g[1],g[2],g[3],g[4]);e.target.value='';$('view').focus()};
const keys={},MAP={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'L',ArrowRight:'R'};
/* physical key positions, so WASD on QWERTY is ZQSD on AZERTY */
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||S.mode!='walk'||e.ctrlKey||e.metaKey)return;if(e.code=='KeyE'&&!e.repeat&&P.y>ST+.3)setHatch(!S.hatch);if(MAP[e.code]){keys[MAP[e.code]]=1;e.preventDefault()}keys.run=e.shiftKey});
addEventListener('keyup',e=>{if(MAP[e.code])keys[MAP[e.code]]=0;keys.run=e.shiftKey});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let look=null;const V=R.domElement;
V.addEventListener('pointerdown',e=>{$('view').focus({preventScroll:true});if(S.mode=='walk'&&!look){look=[e.pointerId,e.clientX,e.clientY];V.setPointerCapture(e.pointerId)}});
V.addEventListener('pointermove',e=>{if(!look||look[0]!=e.pointerId)return;P.yaw+=(e.clientX-look[1])*.0042;P.pitch=THREE.MathUtils.clamp(P.pitch+(e.clientY-look[2])*.0042,-1.4,1.4);look=[e.pointerId,e.clientX,e.clientY];dirty=true});
for(const t of['pointerup','pointercancel'])V.addEventListener(t,()=>look=null);
const J={x:0,y:0},sk=$('stick'),kn=sk.firstElementChild;const jm=e=>{const r=sk.getBoundingClientRect();let x=(e.clientX-r.left-56)/45,y=(e.clientY-r.top-56)/45;const n=Math.max(1,Math.hypot(x,y));J.x=x/n;J.y=y/n;kn.style.transform=`translate(${J.x*34}px,${J.y*34}px)`};
sk.onpointerdown=e=>{sk.setPointerCapture(e.pointerId);jm(e)};sk.onpointermove=e=>{if(sk.hasPointerCapture(e.pointerId))jm(e)};sk.onpointerup=sk.onpointercancel=()=>{J.x=J.y=0;kn.style.transform=''};
/* ---------- plan inset ---------- */
const mc=$('mini'),mg=mc.getContext('2d'),K=Math.min(400/W,340/D),ox=(424-W*K)/2,oz=(364-D*K)/2;
function roomAt(){const l=lev();if(l==2)return['Attic',`${(under(P.z)-EAVES).toFixed(2)} m headroom here`];if(P.x<T||P.x>RX||P.z<T||P.z>RZ)return SITE.where(P.x,P.z);
 const c=cells[l],i=c.xs.findLastIndex(v=>v<=P.x),k=c.zs.findLastIndex(v=>v<=P.z),o=c.c[i]?.[k];if(o?.open&&P.y%ST>.1)return['Stairs',`${STAIRS[l].n} risers of ${(STAIRS[l].r*100).toFixed(1)} cm`];
 return o?.room?[o.room.name,`${HOUSE.area(l,o.room.name).toFixed(1)} m²${o.room.note?' '+o.room.note:''}, ceiling ${S.ceil.toFixed(2)} m`]:null}
let last='';
/* outside, the inset shows the plot and the street instead of one floor */
const outside=()=>S.mode=='walk'?P.y<1&&(P.x<-.3||P.x>W+.3||P.z<-.3||P.z>D+.3):S.cut==4,SM=5.3,sx=212-5*SM,sy=182+1*SM;
function miniSite(){const q=HOUSE.site,l=q.lines,poly=(p,f,s,w=1)=>{mg.beginPath();p.forEach((c,i)=>mg[i?'lineTo':'moveTo'](sx+c[0]*SM,sy+c[1]*SM));mg.closePath();if(f){mg.fillStyle=f;mg.fill()}if(s){mg.strokeStyle=s;mg.lineWidth=w;mg.stroke()}};
 const ends=p=>[[-50,p[0][1]],...p,[50,p.at(-1)[1]]],band=(a,b,f)=>poly([...ends(a),...ends(b).reverse()],f);
 mg.save();mg.fillStyle='#dfe7d2';mg.fillRect(0,0,424,364);band(l.plotLine,l.nearVerge,'#c98f7c');band(l.nearEdge,l.farEdge,'#a9abad');for(const o of q.plan.lots)poly(o.corners,'#eef1e6','#7a837b');poly(q.plot,'#bfd6a4','#c23b22',3);for(const h of q.hedges)poly([...h.sides[0],...[...h.sides[1]].reverse()],'#5d7f45');for(const b of q.plan.buildings)for(const k of b.blocks)poly(k.corners,'#9c7f74');poly(q.driveway.shape,'#a9a59b');mg.fillStyle=q.pathPaving=='grass-tiles'?'#aab894':'#c9c3b6';for(const[a,b,c,d]of q.housePath)mg.fillRect(sx+a*SM,sy+b*SM,c*SM,d*SM);mg.fillStyle='#c9c3b6';for(const[a,b,c,d]of q.frontPath)mg.fillRect(sx+a*SM,sy+b*SM,c*SM,d*SM);mg.fillStyle='#33393d';mg.fillRect(sx,sy,W*SM,D*SM);
 const[nx,ny]=HOUSE.compass.toPlan(0,1);mg.translate(392,32);mg.strokeStyle=mg.fillStyle='#1c2327';mg.lineWidth=3;mg.beginPath();mg.moveTo(-nx*20,-ny*20);mg.lineTo(nx*12,ny*12);mg.stroke();mg.beginPath();mg.moveTo(nx*22,ny*22);mg.lineTo(nx*8-ny*8,ny*8+nx*8);mg.lineTo(nx*8+ny*8,ny*8-nx*8);mg.fill();mg.restore()}
function mini(){const o=outside(),kx=o?sx:ox,kz=o?sy:oz,k=o?SM:K;const l=S.mode=='walk'?lev():Math.min(S.cut,2);mg.clearRect(0,0,424,364);
 if(o)miniSite();else if(l<2){const{xs,zs,c}=cells[l];for(let i=0;i<xs.length-1;i++)for(let k=0;k<zs.length-1;k++){const o=c[i][k];mg.fillStyle={w:'#33393d',l:'#33393d',r:(o.open||o.void)&&!o.room?.nested?'#d9b98f':'#f4f1ea',d:'#f4f1ea',n:'#7fb9d6'}[o.t];mg.fillRect(ox+xs[i]*K-.3,oz+zs[k]*K-.3,(xs[i+1]-xs[i])*K+.6,(zs[k+1]-zs[k])*K+.6)}}
 else{mg.fillStyle='#33393d';mg.fillRect(ox,oz,W*K,D*K);mg.fillStyle='#b9b4a8';mg.fillRect(ox+T*K,oz+T*K,(W-2*T)*K,(D-2*T)*K);const h=ROOF.headroomFrom(2);mg.fillStyle='#f4f1ea';mg.fillRect(ox+T*K,oz+h*K,(W-2*T)*K,(D-2*h)*K);mg.fillStyle='#7fb9d6';for(const x of[0,RX])mg.fillRect(ox+x*K,oz+GW[0]*K,T*K,(GW[1]-GW[0])*K);for(const[x]of VX)mg.fillRect(ox+x*K,oz+VZ[0]*K,VW*K,(VZ[1]-VZ[0])*K);const tt=H.furniture.find(f=>f.type=='table-tennis');if(S.tt&&tt){const[a,b,c,d]=tt.rect;mg.fillStyle='#1f5a86';mg.fillRect(ox+a*K,oz+b*K,c*K,d*K)}mg.fillStyle='#d9b98f';mg.strokeStyle='#a5835a';mg.lineWidth=2;S.hatch?mg.strokeRect(ox+SX0*K,oz+SZ*K,K,(HE-SZ)*K):mg.fillRect(ox+SX0*K,oz+SZ*K,K,(HE-SZ)*K)}
 if(S.mode=='walk'){mg.save();mg.translate(THREE.MathUtils.clamp(kx+P.x*k,10,414),THREE.MathUtils.clamp(kz+P.z*k,10,354));mg.rotate(-P.yaw);mg.fillStyle='#d1492c';mg.strokeStyle='#fff';mg.lineWidth=3;mg.beginPath();mg.moveTo(0,-17);mg.lineTo(12,13);mg.lineTo(0,7);mg.lineTo(-12,13);mg.closePath();mg.stroke();mg.fill();mg.restore()}
 const r=S.mode=='walk'?roomAt():[['Ground floor','First floor','Attic','Whole house','The plot'][S.cut],l==2&&S.cut==2?'Light area: over 2 m headroom':'Click the plan to walk there'];if(r&&r.join()!=last){last=r.join();$('where').textContent=r[0];$('what').textContent=r[1]}}
mc.onclick=e=>{const r=mc.getBoundingClientRect(),o=outside(),x=((e.clientX-r.left)/r.width*424-(o?sx:ox))/(o?SM:K),z=((e.clientY-r.top)/r.height*364-(o?sy:oz))/(o?SM:K);place(x,z,o?0:S.mode=='walk'?lev():Math.min(S.cut,2));$('view').focus()};
/* ---------- controls ---------- */
function orbitCam(){if(S.cut==4){const n=innerWidth<760?1.7:1;orb.target.set(3,0,-4);cam.position.set(3+22*n,46*n,-4+52*n);return}
 const y=[1,4,6,3.5][S.cut],n=innerWidth<760?1.9:1.12;orb.target.set(W/2,y,D/2);cam.position.set(W/2+7*n,y+(S.cut==3?6:12)*n,D/2+(S.cut==3?16:9.5)*n)}
function mode(m){const ch=S.mode!=m;S.mode=m;orb.enabled=m=='orbit';if(m=='orbit'){cam.fov=42;if(ch)orbitCam()}else cam.fov=64;cam.near=m=='orbit'?.8:.05;cam.updateProjectionMatrix();sync();show()}
function sync(){for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m==S.mode);for(const b of $('cuts').children)b.setAttribute('aria-pressed',b.dataset.c==S.cut);
 $('cuts').hidden=S.mode=='walk';sk.classList.toggle('on',S.mode=='walk');
 $('hint').textContent=S.mode=='walk'?'Drag to look. Arrow keys or WASD to walk, Shift to go faster.':'Drag to turn, scroll to zoom.';
 for(const k of['ceil','sill','head']){$(k).value=S[k];$(k+'o').textContent=S[k].toFixed(2)+' m'}$('month').value=S.month;$('time').value=S.time;$('timeo').textContent=`${Math.floor(S.time)}:${String(S.time%1*60).padStart(2,'0')}`;$('slide').checked=S.slide;for(const k of['gdoor','made','lines','future'])$(k).checked=S[k];for(const o of OPTIONAL)$(o.id).checked=S[o.id];$('furn').checked=S.furn;$('tt').checked=S.tt;$('ext').checked=S.ext;$('bed').checked=S.bed;hbtn()}
function hbtn(){const v=S.mode=='walk'?P.y>ST+.3:S.cut==2;$('hatch').hidden=!v;$('hatch').textContent=(S.hatch?'Open':'Close')+' attic hatch'+(S.mode=='walk'&&!small?' (E)':'')}
$('month').innerHTML=MON.map((m,i)=>`<option value="${i}">${m}</option>`).join('');
$('modes').onclick=e=>{const m=e.target.dataset.m;if(m){mode(m);if(m=='walk')$('view').focus()}};
$('cuts').onclick=e=>{const c=e.target.dataset.c;if(c!=null){S.cut=+c;orbitCam();sync();show()}};
for(const k of['month','time'])$(k).addEventListener('input',e=>{S[k]=+e.target.value;sync();light()});
let tb;for(const k of['ceil','sill','head'])$(k).addEventListener('input',e=>{S[k]=+e.target.value;sync();clearTimeout(tb);tb=setTimeout(build,60)});
$('glb').onclick=async e=>{const b=e.target,t=b.textContent;b.disabled=true;b.textContent='Preparing the file…';
 try{const{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js'),vis=Object.entries(G.sub).map(([k,o])=>[o,o.visible]);for(const k in G.sub)G.sub[k].visible=k!='ho';
  let d;try{d=await new GLTFExporter().parseAsync(G,{binary:true})}finally{for(const[o,v]of vis)o.visible=v}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d],{type:'model/gltf-binary'}));a.download=`house-${H.version}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);b.textContent=t}catch(x){console.error(x);b.textContent='The export failed. Try again.'}b.disabled=false};
$('hatch').onclick=()=>{setHatch(!S.hatch);$('view').focus()};
for(const k of['made','lines','future'])$(k).addEventListener('change',e=>{S[k]=e.target.checked;show()});
for(const o of OPTIONAL){const l=document.createElement('label'),i=document.createElement('input');l.className='chk';i.type='checkbox';i.id=o.id;l.append(i,o.name);$('optional').append(l)}
for(const k of[...OPTIONAL.map(o=>o.id),'slide','gdoor','furn','ext','bed','tt'])$(k).addEventListener('change',e=>{S[k]=e.target.checked;build()});
function size(){const w=innerWidth,h=innerHeight,p=w>760?284:0,q=p?0:Math.min(200,h*.25);R.setSize(w,h);cam.aspect=(w+p)/(h+q);cam.setViewOffset(w+p,h+q,0,0,w,h);dirty=true}
addEventListener('resize',size);
/* ---------- run ---------- */
let t0=performance.now();
function frame(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;
 if(S.mode=='walk'){const turn=(keys.L||0)-(keys.R||0);if(turn){P.yaw+=turn*1.9*dt;dirty=true}
  let f=(keys.f||0)-(keys.b||0)-J.y,s=(keys.r||0)-(keys.l||0)+J.x;const n=Math.hypot(f,s);if(n>.05){const v=(keys.run?3.2:1.6)*dt/Math.max(1,n),c=Math.cos(P.yaw),q=Math.sin(P.yaw);step((-q*f+c*s)*v,(-c*f-q*s)*v);dirty=true}
  const e=P.y>EAVES-.1?Math.min(1.65,under(P.z)-EAVES-.12):1.65,g=P.y+e;if(Math.abs(g-P.ey)>.002){P.ey+=(g-P.ey)*Math.min(1,dt*10);dirty=true}
  cam.position.set(P.x,P.ey,P.z);cam.rotation.set(P.pitch,P.yaw,0)}
 else if(orb.update())dirty=true;
 if(dirty){dirty=false;if(S.mode=='walk')shadowBox();R.render(scene,cam);mini();hbtn()}
 requestAnimationFrame(frame)}
orb.addEventListener('change',()=>dirty=true);
for(const e of document.querySelectorAll('[data-version]'))e.textContent=H.version;
size();{const m=S.mode;S.mode='';build();light();mode(m)}if(innerWidth>=760&&innerHeight>640)$('sunbox').open=true;$('load').remove();window.houseReady=true;requestAnimationFrame(frame);
window.house={P,S:()=>S,ok,step,place,mode,scene,get G(){return G},set(o){Object.assign(S,o);build();light();sync();show();if(S.mode=='orbit')orbitCam()},THREE};
