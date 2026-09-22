import * as THREE from './vendor/three.module.js';
import {clamp} from './data.js';
export {THREE};
const TAU=Math.PI*2;
export function seeded(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const palettes={desert:{sky:0xaaa38b,fog:0xb7a17b,ground:0x9e825b,rock:0x75654f,sun:0xffdeb0,ambient:0xcbd2ba,light:0xffae58},city:{sky:0x6b7a76,fog:0x778981,ground:0x545f58,rock:0x515b55,sun:0xf6e4bc,ambient:0xbac9c6,light:0xff9560},ice:{sky:0x849fae,fog:0xadc2cc,ground:0xc5d1d0,rock:0x839ca8,sun:0xe6f4ff,ambient:0xc4dfff,light:0x8ae0ff}};
function material(color,metalness=.15,roughness=.8){return new THREE.MeshStandardMaterial({color,metalness,roughness});}
function mesh(geo,mat,parent,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(parent,mat,w,h,d,x=0,y=0,z=0){return mesh(new THREE.BoxGeometry(w,h,d),mat,parent,x,y,z);}
function ball(parent,mat,r,x=0,y=0,z=0,detail=1){return mesh(new THREE.IcosahedronGeometry(r,detail),mat,parent,x,y,z);}
function cylinder(parent,mat,r1,r2,h,x=0,y=0,z=0,n=10){return mesh(new THREE.CylinderGeometry(r1,r2,h,n),mat,parent,x,y,z);}
function link(parent,mat,a,b,r){const v=new THREE.Vector3().subVectors(b,a);const m=cylinder(parent,mat,r,r,v.length());m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;}
function glow(color){return new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2,roughness:.35,metalness:.3});}
function surfaceTexture(kind='metal',seed=37){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=seeded(seed);x.fillStyle=kind==='metal'?'#c4c4c0':'#aaa9a0';x.fillRect(0,0,256,256);
 for(let i=0;i<9000;i++){const v=Math.floor(85+r()*150);x.fillStyle=`rgba(${v},${v},${v},${.04+r()*.18})`;x.fillRect(r()*256,r()*256,1+r()*3,1+r()*2);}
 if(kind==='metal'){x.strokeStyle='#383d3770';x.lineWidth=2;x.strokeRect(5,5,246,246);x.strokeRect(10,10,236,236);for(const a of [16,128,240])for(const b of [16,240]){x.fillStyle='#414942';x.beginPath();x.arc(a,b,3,0,7);x.fill();x.fillStyle='#e4e5d6';x.fillRect(a-1,b-2,2,1);}for(let i=0;i<80;i++){x.strokeStyle=r()>.5?'#ecece04b':'#242b2350';x.lineWidth=r()*1.2;x.beginPath();const a=r()*256,b=r()*256;x.moveTo(a,b);x.lineTo(a+r()*19,b+r()*3);x.stroke();}x.fillStyle='#eeeece35';x.fillRect(23,30,32,6);}
 else{for(let i=0;i<50;i++){const a=r()*256,b=r()*256;x.strokeStyle='#252d2440';x.lineWidth=.3+r();x.beginPath();x.moveTo(a,b);x.lineTo(a+r()*30-15,b+r()*35);x.lineTo(a+r()*50-25,b+r()*50);x.stroke();}}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;return tex;
}
function armor(parent,mat,w,h,d,y,z=0){const s=new THREE.Shape(),c=.4;s.moveTo(-w/2+c,-d/2);s.lineTo(w/2-c,-d/2);s.lineTo(w/2,-d/2+c);s.lineTo(w/2,d/2-c);s.lineTo(w/2-c,d/2);s.lineTo(-w/2+c,d/2);s.lineTo(-w/2,d/2-c);s.lineTo(-w/2,-d/2+c);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:1,steps:1});g.rotateX(-Math.PI/2);return mesh(g,mat,parent,0,y,z);}

export function buildTank(spec){
 const group=new THREE.Group(),hull=new THREE.Group();group.add(hull);const m=material(spec.color,.55,.65),dark=material(0x252e2a,.7,.65),edge=material(new THREE.Color(spec.color).multiplyScalar(.67),.55,.7),steel=material(0x87948b,.8,.4),light=glow(spec.id==='bastion'?0xffd48b:0xb7edee),red=glow(0xe0643f);
 const tankMap=surfaceTexture('metal');m.map=tankMap;edge.map=tankMap;steel.map=tankMap;dark.map=tankMap;
 armor(hull,m,4.7,.8,6.9,.85);armor(hull,edge,3.8,.5,5.7,1.62,-.25);box(hull,dark,3.4,.28,2.3,0,2,2);
 const wheels=[],legs=[];for(const side of [-1,1]){
  box(hull,dark,1.05,1.35,6.65,side*2.36,.88,0);
  if(spec.id==='bastion'){for(const z of [-1.9,1.9]){armor(hull,m,1.55,.9,2.7,.9,z).position.x=side*2.5;box(hull,light,1.1,.1,2.2,side*2.5,.3,z);}}
  else{for(let z=-2.6;z<=2.61;z+=1.04){const wheel=cylinder(hull,edge,.56,.56,1.17,side*2.4,.81,z,12);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=cylinder(hull,steel,.2,.2,1.2,side*2.4,.81,z,8);hub.rotation.z=Math.PI/2;}for(let z=-3.1;z<3.15;z+=.47){box(hull,edge,1.2,.16,.28,side*2.4,.12,z);box(hull,dark,1.2,.13,.28,side*2.4,1.56,z);}}
  for(let z=-2.6;z<3;z+=1.25){box(hull,m,.12,.8,1.08,side*2.98,1.5,z);for(const dz of [-.35,.35])ball(hull,steel,.065,side*3.05,1.7,z+dz,0);}
  box(hull,light,.55,.22,.13,side*1.65,1.56,-3.51);box(hull,red,.42,.18,.1,side*1.75,1.45,3.5);
  box(hull,edge,.8,.45,1.8,side*1.15,2.07,2.1);
  for(let z=1.45;z<2.8;z+=.25)box(hull,dark,.85,.05,.06,side*1.15,2.31,z);
  if(spec.id==='walker'){for(const z of [-2.3,2.3]){const leg=new THREE.Group();leg.position.set(side*2.1,1.6,z);hull.add(leg);link(leg,edge,new THREE.Vector3(0,0,0),new THREE.Vector3(side*1.5,-.2,z>0?.6:-.6),.3);link(leg,steel,new THREE.Vector3(side*1.5,-.2,z>0?.6:-.6),new THREE.Vector3(side*2,-1.5,z>0?1.2:-1.2),.2);box(leg,dark,1.2,.22,1.1,side*2,-1.5,z>0?1.2:-1.2);legs.push(leg);}}
 }
 const turret=new THREE.Group();turret.position.set(0,2.05,-.4);hull.add(turret);cylinder(turret,dark,1.55,1.55,.28,0,.1,0,18);armor(turret,m,3.15,.86,3.5,.22);armor(turret,edge,2.6,.2,2.2,1.16,.1);
 cylinder(turret,steel,.52,.52,.14,.55,1.43,.5,14);cylinder(turret,dark,.4,.4,.16,-.75,1.41,.7,12);
 const barrel=new THREE.Group();barrel.position.set(0,.8,-1.8);turret.add(barrel);const length=spec.id==='walker'?5.5:4.3;const tube=cylinder(barrel,steel,.19,.27,length,0,0,-length/2,12);tube.rotation.x=Math.PI/2;
 for(let i=0;i<4;i++){const collar=cylinder(barrel,i%2?m:edge,.3,.3,.32,0,0,-.5-i*.92,12);collar.rotation.x=Math.PI/2;}
 box(barrel,dark,.57,.5,.72,0,0,-length);box(barrel,light,.19,.1,.025,0,.12,-length-.37);const muzzle=new THREE.Object3D();muzzle.position.set(0,0,-length-.45);barrel.add(muzzle);
 for(const side of [-1,1]){box(turret,edge,.52,.65,2,side*1.58,.75,.15);box(turret,light,.14,.1,.9,side*1.88,.91,-.1);for(let i=0;i<3;i++){const smoke=cylinder(turret,dark,.11,.11,.55,side*1.32,.78,-1.5+i*.28,8);smoke.rotation.z=side*.7;}}
 box(turret,dark,.45,.5,.7,-.9,1.68,-.5);box(turret,light,.26,.12,.07,-.9,1.7,-.89);const mg=cylinder(turret,dark,.065,.065,1.6,-.9,1.82,-1.4,8);mg.rotation.x=Math.PI/2;
 cylinder(turret,steel,.025,.04,2.4,1.1,2.6,1,5);ball(turret,light,.055,1.1,3.83,1,0);
 const shield=mesh(new THREE.SphereGeometry(5.3,24,16),new THREE.MeshBasicMaterial({color:0x94dce0,transparent:true,opacity:.12,wireframe:true,depthWrite:false}),group,0,1.4,0);shield.visible=false;
 const lamp=new THREE.PointLight(0xc8eaff,2,16,2);lamp.position.set(0,2,-4);group.add(lamp);
 return {group,hull,turret,barrel,muzzle,wheels,legs,shield,lamp};
}

export function buildMonster(kind,boss=false){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);const p=palettes[kind],shell=material(kind==='ice'?0x9cbdc5:kind==='city'?0x57605a:0x756044,.5,.69),black=material(0x17211e,.6,.66),bone=material(kind==='ice'?0xd7ebee:0xbcaa81,.45,.4),core=glow(p.light),limbs=[];
 if(kind==='desert'){
  for(let i=0;i<7;i++){const s=ball(body,shell,2.7-i*.23,0,2.6+Math.sin(i*.5)*.7,i*1.7,1);s.scale.set(1,.86,1.2);const spine=cylinder(body,bone,0,.7,2.3-i*.16,0,5.25-i*.18,i*1.7,5);spine.rotation.x=.3;for(const side of [-1,1]){ball(body,core,.3,side*(2.3-i*.2),2.9,i*1.7);const leg=new THREE.Group();leg.position.set(side*(1.6-i*.13),2.1,i*1.7);body.add(leg);link(leg,shell,new THREE.Vector3(),new THREE.Vector3(side*2,-1,.7),.3);link(leg,bone,new THREE.Vector3(side*2,-1,.7),new THREE.Vector3(side*2.8,-2.2,-.4),.2);limbs.push(leg);}}
  const mouth=mesh(new THREE.TorusGeometry(1.75,.65,7,12),shell,body,0,2.7,-2.15);const inside=ball(body,black,1.75,0,2.7,-1.9);inside.scale.z=.3;ball(body,core,.76,0,2.7,-2.5);for(let j=0;j<12;j++){const a=j/12*TAU,tooth=cylinder(body,bone,0,.25,1.1,Math.cos(a)*1.35,2.7+Math.sin(a)*1.35,-2.65,5);tooth.rotation.z=a+Math.PI/2;}
 }else if(kind==='city'){
  armor(body,shell,5,3.3,3.2,3.5);box(body,black,2.7,2.6,.4,0,5.3,-1.85);const c=cylinder(body,core,1,1,.35,0,5.4,-2.13,12);c.rotation.x=Math.PI/2;
  for(let i=-1;i<=1;i++)box(body,bone,.17,1.5,.17,i*.43,5.4,-2.38);
  box(body,shell,2.4,1.9,2,0,7.65,-.6);box(body,core,1.6,.18,.1,0,7.82,-1.67);
  for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*3,6.5,0);body.add(arm);box(arm,shell,1.8,3.9,1.9,side*.5,-1.5,.1);box(arm,black,1.2,2.5,1.4,side*.65,-4,-.3);box(arm,shell,2,1.2,2.3,side*.65,-5,-.5);limbs.push(arm);const leg=new THREE.Group();leg.position.set(side*1.45,3.7,0);body.add(leg);box(leg,shell,1.8,3.5,1.8,0,-1.45,0);box(leg,black,2.2,.8,3,0,-3,-.5);limbs.push(leg);for(let j=0;j<4;j++)box(body,shell,1.1,.55,1.6,side*2.3,4.3+j*.7,.35);}
  for(let i=0;i<6;i++){const part=box(body,shell,1+Math.random(),1.5+Math.random()*2,.7,(i-2.5)*.8,7.2,1.2);part.rotation.z=(i-2.5)*.12;}
 }else{
  const torso=ball(body,shell,3.2,0,3.5,1);torso.scale.set(.85,.85,1.7);ball(body,black,2,0,4.4,-3);const head=ball(body,shell,1.9,0,4,-4.3);head.scale.set(.83,.8,1.7);
  for(const side of [-1,1]){for(const z of [-1.3,3.8]){const leg=new THREE.Group();leg.position.set(side*1.8,3.8,z);body.add(leg);link(leg,shell,new THREE.Vector3(),new THREE.Vector3(side*1.4,-1.4,-.9),.58);link(leg,bone,new THREE.Vector3(side*1.4,-1.4,-.9),new THREE.Vector3(side*1.9,-3.6,-.3),.3);box(leg,black,1.2,.4,1.8,side*1.9,-3.6,-.6);limbs.push(leg);}for(let i=0;i<3;i++)ball(body,core,.2,side*(.9+i*.15),4.4+i*.22,-5.2+i*.6);const horn=cylinder(body,bone,0,.45,4.5,side*1.2,6,-4,5);horn.rotation.z=-side*.35;horn.rotation.x=-.35;}
  for(let i=0;i<7;i++){const spine=cylinder(body,i%2?core:bone,0,.65,3.8-i*.23,0,6.5-i*.16,-1+i*1.1,5);spine.rotation.x=.35;}
  for(let i=0;i<5;i++){const tail=ball(body,shell,1.3-i*.2,Math.sin(i*.4),2.9-i*.35,6+i*1.45);tail.scale.z=1.6;}
 }
 const carapace=surfaceTexture(kind==='city'?'metal':'stone',78);shell.map=carapace;bone.map=carapace;
 const scale=boss?(kind==='desert'?1.25:1.4):kind==='desert'?.24:.29;group.scale.setScalar(scale);
 const coreLight=new THREE.PointLight(p.light,boss?10:2,boss?23:8,2);coreLight.position.set(0,4,-2);body.add(coreLight);
 return {group,body,limbs,scale,kind,boss,phase:Math.random()*TAU};
}

export class World {
 constructor(canvas,settings){
  this.settings=settings;this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.setSize(innerWidth,innerHeight);this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.3;this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.2,1100);this.scene=new THREE.Scene();this.root=new THREE.Group();this.scene.add(this.root);this.obstacles=[];this.effects=[];this.tracers=[];this.weather=null;this.ray=new THREE.Raycaster();this.groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-1.5);this.aim=new THREE.Vector3();this.targetPos=new THREE.Vector3();this.lookPos=new THREE.Vector3();this.cameraMode=0;this.t=0;this.applySettings();
 }
 applySettings(){const high=this.settings.quality==='high';this.renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.5:1));this.renderer.shadowMap.enabled=high;this.renderer.setSize(innerWidth,innerHeight);}
 resize(){this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix();this.renderer.setSize(innerWidth,innerHeight);}
 height(x,z){if(this.kind==='city')return 0;return Math.sin(x*.045)*Math.cos(z*.027)*1.1+Math.sin(z*.066+x*.012)*.45;}
 disposeLevel(){const geometries=new Set(),materials=new Set(),textures=new Set();this.scene.traverse(o=>{o.shadow?.map?.dispose();if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){materials.add(m);for(const key of ['map','alphaMap'])if(m[key])textures.add(m[key]);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());this.scene.clear();this.obstacles=[];this.effects=[];this.tracers=[];this.markers=[];this.renderer.renderLists.dispose();}
 build(planet,spec){
  this.disposeLevel();this.kind=planet.kind;this.p=palettes[this.kind];this.t=0;const p=this.p,r=seeded(101+['desert','city','ice'].indexOf(this.kind)*56);this.random=r;this.scene.background=new THREE.Color(p.sky);this.scene.fog=new THREE.FogExp2(p.fog,this.kind==='ice'?.006:.0045);this.root=new THREE.Group();this.scene.add(this.root);
  this.scene.add(new THREE.HemisphereLight(p.ambient,0x393e2c,2.1));const sun=new THREE.DirectionalLight(p.sun,3.2);sun.position.set(-85,120,-100);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-115,right:115,top:115,bottom:-115,near:1,far:360});sun.shadow.bias=-.0008;sun.shadow.normalBias=.08;this.scene.add(sun);this.sun=sun;
  const skyGeo=new THREE.SphereGeometry(750,24,12);const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(this.kind==='ice'?0x18354f:this.kind==='city'?0x31434b:0x3d636b)},bottom:{value:new THREE.Color(p.fog)}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bottom;varying vec3 v;void main(){float h=clamp(normalize(v).y*.9+.1,0.,1.);gl_FragColor=vec4(mix(bottom,top,pow(h,.7)),1.);}'});mesh(skyGeo,skyMat,this.root);
  const moonMat=new THREE.MeshBasicMaterial({color:this.kind==='ice'?0xc8d6d8:0xdbc7a4,fog:false});const moon=mesh(new THREE.SphereGeometry(42,32,20),moonMat,this.root,180,225,-500);const moonRing=mesh(new THREE.RingGeometry(50,68,64),new THREE.MeshBasicMaterial({color:0xbfcdb9,side:THREE.DoubleSide,transparent:true,opacity:.24,fog:false}),this.root,180,225,-500);moonRing.rotation.set(.9,.2,-.45);
  this.terrain(p,r);this.scenery(p,r,planet);
  this.tank=buildTank(spec);this.root.add(this.tank.group);this.tank.group.position.set(0,this.height(0,83),83);
  this.drone=new THREE.Group();const dm=material(0xa9b9ad,.75,.5),dg=glow(0x9eddcc);ball(this.drone,dm,.62);for(const s of [-1,1]){box(this.drone,dm,2.2,.12,.45,s*.65,0,0);const rotor=mesh(new THREE.TorusGeometry(.55,.06,4,16),dg,this.drone,s*1.3,.1,0);rotor.rotation.x=Math.PI/2;}ball(this.drone,dg,.18,0,-.2,-.55);this.root.add(this.drone);
  this.makeWeather(r);this.evac=this.makeBeacon(0,83,true);this.evac.visible=false;this.markers=planet.points.map(([x,z])=>this.makeBeacon(x,z));this.markers[1].visible=false;
  this.camera.position.set(0,14,105);this.lookPos.set(0,2,65);this.camera.lookAt(this.lookPos);this.scene.updateMatrixWorld(true);
 }
 terrain(p,r){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');const base=new THREE.Color(p.ground);c.fillStyle='#'+base.getHexString();c.fillRect(0,0,512,512);
  for(let i=0;i<26000;i++){const a=.03+r()*.13;c.fillStyle=r()>.5?`rgba(240,228,200,${a})`:`rgba(15,25,18,${a})`;const n=r()*2+1;c.fillRect(r()*512,r()*512,n,n);}
  c.lineWidth=1;for(let i=0;i<130;i++){c.strokeStyle=this.kind==='ice'?'#708f941f':this.kind==='city'?'#121b2055':'#d5b98820';let x=r()*512,y=r()*512;c.beginPath();c.moveTo(x,y);for(let j=0;j<6;j++){x+=r()*25-12;y+=r()*40;c.lineTo(x,y);}c.stroke();}
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(36,36);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
  const g=new THREE.PlaneGeometry(850,850,128,128);g.rotateX(-Math.PI/2);const pos=g.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,this.height(pos.getX(i),pos.getZ(i)));g.computeVertexNormals();const ground=mesh(g,new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:this.kind==='ice'?.5:.97,metalness:this.kind==='ice'?.18:.03}),this.root);ground.castShadow=false;
  if(this.kind==='city'){const road=box(this.root,material(0x303d39,.08,.98),38,.05,380,0,.04,-20);for(let z=-200;z<150;z+=12)box(this.root,material(0xa9a98a),.2,.03,5,0,.09,z);}
 }
 scenery(p,r,planet){
  const rock=material(p.rock,.06,.98),dark=material(this.kind==='ice'?0x789095:0x535b4d,.25,.93),panel=material(this.kind==='desert'?0x958468:0x929d91,.4,.8),lit=glow(p.light),structure=material(this.kind==='ice'?0x96adb2:0x626c61,.2,.93);
  const terrainMap=surfaceTexture('stone',54);rock.map=terrainMap;structure.map=terrainMap;dark.map=surfaceTexture('metal',23);panel.map=dark.map;
  // Continuous eroded ridges, with smooth silhouette changes rather than isolated cones.
  for(let layer=0;layer<2;layer++){const positions=[],indices=[],segments=200,rows=12;for(let row=0;row<=rows;row++)for(let i=0;i<=segments;i++){const a=i/segments*TAU,rad=220+layer*115+row*11;const ridge=22+Math.pow(Math.abs(Math.sin(a*3+layer)+Math.sin(a*7+.7)*.38+Math.sin(a*17)*.12),1.4)*63;const height=Math.pow(Math.sin(row/rows*Math.PI),1.3)*ridge-5;positions.push(Math.sin(a)*rad,height,Math.cos(a)*rad);if(row<rows&&i<segments){const k=row*(segments+1)+i;indices.push(k,k+segments+1,k+1,k+1,k+segments+1,k+segments+2);}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(geo,rock,this.root);}
  for(let i=0;i<175;i++){const x=(r()-.5)*470,z=(r()-.5)*460;if(Math.abs(x)<50&&z>-120&&z<105)continue;const size=1+r()*5;const geo=new THREE.SphereGeometry(size,10,7),points=geo.attributes.position;for(let j=0;j<points.count;j++){const a=points.getX(j),b=points.getY(j),c=points.getZ(j),factor=.86+Math.sin(a*2.1+b*1.7+c*.6)*.13;points.setXYZ(j,a*factor,b*factor,c*factor);}geo.computeVertexNormals();const b=mesh(geo,rock,this.root,x,this.height(x,z)+size*.2,z);b.scale.set(1+r(),.5+r(),1+r());b.rotation.set(r(),r()*6,r());if(Math.abs(x)<150&&Math.abs(z)<160)this.obstacles.push({x,z,r:size*.85,height:size*1.5});}
  if(this.kind==='city'){
    for(let row=-4;row<=4;row++)for(let col=-3;col<=3;col++){if(col===0)continue;const x=col*48+(r()-.5)*10,z=row*48,h=10+r()*54,w=16+r()*11,d=17+r()*9;const building=new THREE.Group();building.position.set(x,0,z);this.root.add(building);box(building,structure,w,h,d,0,h/2,0);this.obstacles.push({x,z,r:Math.max(w,d)*.62});
      this.obstacles[this.obstacles.length-1].height=h;for(let floor=4;floor<h-1;floor+=5){box(building,dark,w+.5,.34,d+.5,0,floor,0);for(let wx=-w/2+2;wx<w/2;wx+=3.8){if(r()>.22)box(building,r()>.9?lit:dark,1.5,2.3,.07,wx,floor+1.6,-d/2-.03);}}
      for(let j=0;j<3;j++){const ruin=box(building,structure,2+r()*5,3+r()*7,3,(r()-.5)*w,h+(r()-.3)*3,(r()-.5)*d);ruin.rotation.z=(r()-.5)*.3;}
    }
    for(const side of [-1,1])for(let z=-150;z<130;z+=25){const x=side*19;const post=cylinder(this.root,dark,.14,.18,9,x,4.5,z,6);box(this.root,dark,3,.12,.16,x-side*1.4,9,z);box(this.root,lit,.8,.1,.55,x-side*2.5,8.9,z);}
  }else{
    for(let i=0;i<22;i++){const side=i%2?1:-1,x=side*(68+r()*105),z=(r()-.5)*270;const camp=new THREE.Group();camp.position.set(x,this.height(x,z),z);camp.rotation.y=r()*.4;this.root.add(camp);box(camp,structure,11,4.4,7,0,2.2,0);box(camp,dark,11.5,.35,7.5,0,4.5,0);box(camp,dark,2.2,3,.08,0,1.55,-3.56);box(camp,lit,1,.16,.1,0,3.6,-3.58);for(const side of [-1,1])box(camp,dark,2,1.2,.09,side*3.5,2.65,-3.56);this.obstacles.push({x,z,r:7});}
    if(this.kind==='ice')for(let i=0;i<80;i++){const x=(r()-.5)*400,z=(r()-.5)*380;if(Math.abs(x)<55)continue;const h=5+r()*13,y=this.height(x,z);cylinder(this.root,dark,.15,.4,h,x,y+h/2,z,5);for(let j=0;j<3;j++)cylinder(this.root,j%2?structure:dark,0,(h*.21)*(1-j*.18),h*.5,x,y+h*.47+j*h*.15,z,6);}
  }
  // Distant communications array, visible throughout the approach.
  const tower=new THREE.Group();tower.position.set(48,this.height(48,-98),-98);this.root.add(tower);box(tower,structure,17,8,13,0,4,0);box(tower,dark,18,.6,14,0,8.4,0);for(const x of [-5,5])for(const z of [-4,4])cylinder(tower,dark,.22,.3,13,x,14,z,6);ball(tower,panel,6.6,0,21,0,2);const line=mesh(new THREE.IcosahedronGeometry(6.66,2),new THREE.MeshBasicMaterial({color:0x445957,wireframe:true}),tower,0,21,0);cylinder(tower,dark,.15,.3,33,-10,16.5,0,6);ball(tower,lit,.24,-10,33,0);this.obstacles.push({x:48,z:-98,r:12});
  for(const [x,z] of planet.points){const y=this.height(x,z);box(this.root,dark,3,2.3,2,x,y+1.15,z);box(this.root,panel,3.2,.3,2.3,x,y+2.5,z);box(this.root,lit,1.5,.6,.1,x,y+1.6,z+1.1);cylinder(this.root,panel,.06,.12,7,x+1,y+3.5,z,7);ball(this.root,lit,.19,x+1,y+7,z);for(let i=0;i<3;i++)box(this.root,panel,1.3,.7,1,x-3-i*1.7,y+.35,z+1);}
  // A real landing pad, shipping crates and the distant civilian dropship.
  cylinder(this.root,material(0x586557,.4,.8),12,12,.25,0,this.height(0,83)+.1,83,32);const ring=mesh(new THREE.RingGeometry(10,10.2,48),new THREE.MeshBasicMaterial({color:0xcec9a1,side:THREE.DoubleSide}),this.root,0,this.height(0,83)+.3,83);ring.rotation.x=-Math.PI/2;
  for(let i=0;i<8;i++){const x=-17+(i%4)*3,z=92+Math.floor(i/4)*3;box(this.root,panel,2.5,1.8,2.3,x,this.height(x,z)+.9,z);}
  this.ship=new THREE.Group();this.ship.position.set(-16,this.height(-16,110)+5,115);this.root.add(this.ship);armor(this.ship,panel,10,2,19,1);box(this.ship,dark,24,.55,7,0,1.5,2);for(const s of [-1,1]){const eng=cylinder(this.ship,dark,1.8,1.8,7,s*8,2,3,12);eng.rotation.x=Math.PI/2;const thrust=cylinder(this.ship,lit,1.2,1.2,.2,s*8,2,6.6,12);thrust.rotation.x=Math.PI/2;}box(this.ship,material(0x385c62,.8,.2),5,1.2,5,0,3,-4);
 }
 makeBeacon(x,z,evac=false){const g=new THREE.Group();g.position.set(x,this.height(x,z),z);this.root.add(g);const color=evac?0xb9e3b4:0xe9bc79;const ring=mesh(new THREE.RingGeometry(evac?10:5,evac?10.25:5.15,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false}),g,0,.25,0);ring.rotation.x=-Math.PI/2;const beam=cylinder(g,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}),.5,evac?3:1,45,0,22,0,12);const gem=mesh(new THREE.OctahedronGeometry(.65),glow(color),g,0,8,0);g.userData={gem,ring};return g;}
 makeWeather(r){const count=this.kind==='ice'?1500:500;const a=new Float32Array(count*3);for(let i=0;i<count;i++){a[i*3]=(r()-.5)*260;a[i*3+1]=r()*60;a[i*3+2]=(r()-.5)*260;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const c=document.createElement('canvas');c.width=c.height=32;const cx=c.getContext('2d'),grad=cx.createRadialGradient(16,16,0,16,16,16);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#fff0');cx.fillStyle=grad;cx.fillRect(0,0,32,32);this.weather=new THREE.Points(g,new THREE.PointsMaterial({color:this.kind==='ice'?0xf1f7f7:0xe4c992,size:this.kind==='ice'?.21:.27,transparent:true,opacity:this.kind==='ice'?.65:.36,map:new THREE.CanvasTexture(c),depthWrite:false}));this.root.add(this.weather);}
 collision(x,z,r=3){if(Math.abs(x)>185||Math.abs(z)>180)return true;return this.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+r);}
 groundAim(mx,my,enemies){this.ray.setFromCamera(new THREE.Vector2(mx*2-1,1-my*2),this.camera);let closest=null,best=Infinity;for(const e of enemies){if(e.hp<=0)continue;const sphere=new THREE.Sphere(e.model.group.position.clone().add(new THREE.Vector3(0,e.boss?5:1,0)),e.radius);const hit=this.ray.ray.intersectSphere(sphere,new THREE.Vector3());if(hit){const d=hit.distanceTo(this.camera.position);if(d<best){best=d;closest={enemy:e,point:hit};}}}if(closest){this.aim.copy(closest.enemy.model.group.position).add(new THREE.Vector3(0,closest.enemy.boss?5:1.5,0));return closest.enemy;}const point=this.ray.ray.intersectPlane(this.groundPlane,this.aim);if(!point||this.aim.distanceTo(this.tank.group.position)>200){this.ray.ray.at(120,this.aim);this.aim.y=2;}return null;}
 shot(a,b,color=0xffd993,width=.11){const line=link(this.root,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.94}),a,b,width);this.tracers.push({mesh:line,life:.14,max:.14});}
 burst(pos,color=0xffb366,count=22,power=10){const geo=new THREE.IcosahedronGeometry(.14,0),mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:1}),resource={geo,mat,remaining:count};for(let i=0;i<count;i++){const m=mesh(geo,mat,this.root,pos.x,pos.y,pos.z);m.castShadow=false;const vel=new THREE.Vector3((Math.random()-.5)*power,Math.random()*power*.75,(Math.random()-.5)*power);this.effects.push({mesh:m,vel,life:.45+Math.random()*.55,max:1,resource});}}
 pulse(pos,radius,color=0x9fdfd5,duration=1){const m=mesh(new THREE.RingGeometry(.95,1,64),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}),this.root,pos.x,this.height(pos.x,pos.z)+.3,pos.z);m.rotation.x=-Math.PI/2;this.effects.push({mesh:m,life:duration,max:duration,radius,type:'ring'});}
 warningRing(x,z,r){const m=mesh(new THREE.RingGeometry(r-.18,r,64),new THREE.MeshBasicMaterial({color:0xff6038,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),this.root,x,this.height(x,z)+.3,z);m.rotation.x=-Math.PI/2;const fill=mesh(new THREE.CircleGeometry(r,48),new THREE.MeshBasicMaterial({color:0xff552b,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),m);return m;}
 removeObject(m){if(!m)return;m.parent?.remove(m);const textures=new Set();m.traverse(o=>{o.geometry?.dispose();if(o.material)for(const mat of [].concat(o.material)){if(mat.map)textures.add(mat.map);mat.dispose();}});textures.forEach(t=>t.dispose());}
 animate(dt,player,enemies,shake=0){
  this.t+=dt;const t=this.t,tk=this.tank,pg=tk.group;pg.position.set(player.x,this.height(player.x,player.z),player.z);pg.rotation.y=player.angle;
  const forwardH=this.height(player.x-Math.sin(player.angle)*3,player.z-Math.cos(player.angle)*3),backH=this.height(player.x+Math.sin(player.angle)*3,player.z+Math.cos(player.angle)*3);tk.hull.rotation.x=(backH-forwardH)*.08;tk.hull.position.y=player.spec.id==='bastion'?.25+Math.sin(t*3)*.07:Math.sin(t*18)*Math.min(.035,Math.abs(player.speed)*.002);
  tk.turret.rotation.y=player.turret-player.angle;tk.barrel.position.z=-1.8+Math.max(0,player.recoil)*.55;tk.shield.visible=player.shield>0;tk.shield.rotation.y=t*.3;
  tk.legs.forEach((l,i)=>{l.rotation.z=player.siege>0?(i<2?-.1:.1):Math.sin(t*5+i*Math.PI)*Math.min(.15,Math.abs(player.speed)*.01);});tk.wheels.forEach(w=>w.rotation.y+=player.speed*dt*.5);
  const droneTarget=new THREE.Vector3(player.x+Math.cos(t*.35)*7,pg.position.y+5+Math.sin(t*2)*.5,player.z+7);this.drone.position.lerp(droneTarget,1-Math.exp(-dt*2));this.drone.rotation.y=t*.8;
  for(const e of enemies){const m=e.model;m.group.position.y=this.height(m.group.position.x,m.group.position.z);m.body.position.y=Math.sin(t*(e.boss?2:7)+m.phase)*(e.boss?.15:.24);m.limbs.forEach((l,i)=>{l.rotation.x=Math.sin(t*(e.boss?2:7)+i*Math.PI*.8+m.phase)*.22;});}
  for(const m of [...this.markers,this.evac]){m.userData.gem.rotation.y=t;m.userData.gem.position.y=8+Math.sin(t*2)*.6;m.userData.ring.material.opacity=.45+Math.sin(t*2)*.15;}
  const weather=this.weather.geometry.attributes.position;for(let i=0;i<weather.count;i++){weather.setX(i,weather.getX(i)+dt*(this.kind==='ice'?4:1.5));weather.setY(i,weather.getY(i)-dt*(this.kind==='ice'?3.5:.2));if(weather.getY(i)<0)weather.setY(i,60);if(weather.getX(i)>130)weather.setX(i,-130);}weather.needsUpdate=true;this.weather.position.set(player.x,0,player.z);
  for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.life-=dt;if(e.life<=0){this.root.remove(e.mesh);if(e.resource){if(--e.resource.remaining===0){e.resource.geo.dispose();e.resource.mat.dispose();}}else this.removeObject(e.mesh);this.effects.splice(i,1);continue;}if(e.type==='ring'){e.mesh.scale.setScalar((1-e.life/e.max)*e.radius);e.mesh.material.opacity=e.life/e.max*.6;}else{e.vel.y-=dt*10;e.mesh.position.addScaledVector(e.vel,dt);e.mesh.scale.setScalar(e.life/e.max);}}
  for(let i=this.tracers.length-1;i>=0;i--){const e=this.tracers[i];e.life-=dt;e.mesh.material.opacity=Math.max(0,e.life/e.max);if(e.life<=0){this.removeObject(e.mesh);this.tracers.splice(i,1);}}
  const dir=new THREE.Vector3(Math.sin(player.angle),0,Math.cos(player.angle));const base=new THREE.Vector3(player.x,pg.position.y,player.z);
  if(this.cameraMode===0){this.targetPos.copy(base).addScaledVector(dir,19).add(new THREE.Vector3(0,10,0));this.lookPos.copy(base).addScaledVector(dir,-12).add(new THREE.Vector3(0,2,0));}
  else if(this.cameraMode===1){this.targetPos.copy(base).addScaledVector(dir,22).add(new THREE.Vector3(0,44,0));this.lookPos.copy(base).addScaledVector(dir,-9);}
  else{this.targetPos.copy(base).add(new THREE.Vector3(0,4,0)).addScaledVector(dir,-.8);this.lookPos.copy(base).add(new THREE.Vector3(-Math.sin(player.turret)*45,4,-Math.cos(player.turret)*45));}
  const blend=this.cameraMode===2?1:1-Math.exp(-dt*5);this.camera.position.lerp(this.targetPos,blend);if(!this.settings.reduceMotion&&shake>0){this.camera.position.x+=(Math.random()-.5)*shake;this.camera.position.y+=(Math.random()-.5)*shake*.6;}this.camera.lookAt(this.lookPos);tk.group.visible=this.cameraMode!==2;this.scene.updateMatrixWorld(true);
 }
 project(x,y,z){const v=new THREE.Vector3(x,y,z).project(this.camera);return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2,visible:v.z<1&&v.z>-1};}
 render(){this.renderer.render(this.scene,this.camera);}
}
