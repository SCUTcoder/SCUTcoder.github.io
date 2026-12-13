import * as T from './vendor/three.module.min.js';

// Units are metres. North is -Z. A single frame transform places a wing, its
// collision boxes and its footprint on the map, even for the tilted track.
export const PI = Math.PI, half = PI / 2, tau = PI * 2;
export const bounds = [-250, 219, -141, 148];
export const stops = [
  ['三实石', 141.9,-50,half, .205], ['东门', 211,9, 1.29,.118],
  ['教学楼', 113,-46,1.72,.29], ['教室', 60.64,-29,1.57,-.08],
  ['园中园', 31,-109,-.94,.005], ['图书馆', 139,-73,-.05,.23],
  ['宿舍楼', -129,-4,-.69,.2], ['篮球场',-162,-94,.14,.04],
  ['田径场', -157,27,1.24,.075], ['游泳池',-104,17, -2.82, .02],
  ['体育馆', -51,-5,3.05,.34], ['艺术教育基地', -1,65,-1.03,.30],
];
export const scene = new T.Scene();
export const blocks = [], plan = [], animators = [];
export const skyTime = {value:0};
let seed=23319;
export function random(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
export function pick(items){return items[Math.floor(random()*items.length)]}
let X=0,Z=0,A=0,C=1,S=0;
export function frame(x,z,a,draw){
  const saved=[X,Z,A,C,S]; [X,Z]=world(x,z); A+=a; C=Math.cos(A); S=Math.sin(A);
  draw(); [X,Z,A,C,S]=saved;
}
export function world(x,z){return [X+x*C+z*S, Z+z*C-x*S]}
export function mark(x,z,w,d,color,r=0){plan.push([...world(x,z),A,w,d,color,r])}
export function block(x,z,w,d,height=30,bottom=0){
  const [cx,cz]=world(x,z);blocks.push({cx,cz,c:C,s:S,w:w/2,d:d/2,height,bottom});
}
// Spatial index shared by the walking capsule and the spring camera.
const grid=new Map(), cell=(x,z)=>Math.floor(x/10)*1000+Math.floor(z/10);
export function obstructed(x,z,r=.36,lo=.22,hi=1.78){
  const [l,rt,t,b]=bounds;
  if(x<l||x>rt||z<t||z>b || (z>72&&x<-229+(z-72)*.65) || (z< -82&&x < -248+(-82-z)*.3)) return true;
  const near=grid.get(cell(x,z));if(!near)return false;
  for(const o of near){
    if(o.height<lo||o.bottom>hi)continue;
    const dx=x-o.cx,dz=z-o.cz;
    const u=Math.max(0,Math.abs(dx*o.c-dz*o.s)-o.w), v=Math.max(0,Math.abs(dz*o.c+dx*o.s)-o.d);
    if(u*u+v*v<r*r)return true;
  }
  return false;
}
const unit={box:new T.BoxGeometry(),pole:new T.CylinderGeometry(.5,.5,1,12),
  ball:new T.DodecahedronGeometry(.5),round:new T.IcosahedronGeometry(.5,1),
  cone:new T.CylinderGeometry(.26,.5,1,8),plane:new T.PlaneGeometry(),disk:new T.CylinderGeometry(.5,.5,1,32)};
const batches=new Map(), matrix=new T.Matrix4(), up=new T.Vector3(0,1,0),
  pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(), orientation=new T.Quaternion();
export const lit = new T.MeshLambertMaterial();
export const windows = new T.MeshLambertMaterial({emissive:0xffb96a,emissiveIntensity:.04});
export const lamps = new T.MeshLambertMaterial({emissive:0xffde8e,emissiveIntensity:.2});
export function put(shape,x,y,z,w,h,d,col,ry=0,rx=0,rz=0,mat=lit,casts=true){
  const [px,pz]=world(x,z);
  pos.set(px,y,pz);scale.set(w,h,d);
  if(ry.isQuaternion) rot.setFromAxisAngle(up,A).multiply(ry);
  else rot.setFromEuler(new T.Euler(rx,A+ry,rz,'YXZ'));
  // Bin in neighbourhoods so the GPU skips wings behind the player.
  const key=`${shape}/${mat.id}/${casts}/${Math.floor(px/85)}/${Math.floor(pz/85)}`;
  if(!batches.has(key))batches.set(key,{shape,mat,casts,items:[]});
  batches.get(key).items.push([matrix.compose(pos,rot,scale).clone(),col]);
}
export function box(x,y,z,w,h,d,col,mat=lit,casts=true){put('box',x,y,z,w,h,d,col,0,0,0,mat,casts)}
export function solid(x,z,w,h,d,col,y=0){box(x,y+h/2,z,w,h,d,col);block(x,z,w,d,y+h,y)}
export function pole(x,y,z,w,h,col){put('pole',x,y,z,w,h,w,col)}
export function rod(x1,y1,z1,x2,y2,z2,w,col,shape='pole'){
  const v=new T.Vector3(x2-x1,y2-y1,z2-z1),l=v.length();
  put(shape,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,l,w,col,orientation.setFromUnitVectors(up,v.normalize()));
}
export function bake(){
  const color=new T.Color();
  for(const {shape,mat,casts,items} of batches.values()){
    const mesh=new T.InstancedMesh(unit[shape],mat,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m); mesh.setColorAt(i,color.set(c))});
    mesh.receiveShadow=true; mesh.castShadow=casts; mesh.computeBoundingSphere(); scene.add(mesh);
  }
  batches.clear();
  for(const o of blocks){
    const w=Math.abs(o.c)*o.w+Math.abs(o.s)*o.d+1, d=Math.abs(o.s)*o.w+Math.abs(o.c)*o.d+1;
    for(let x=Math.floor((o.cx-w)/10);x<=Math.floor((o.cx+w)/10);x++)
      for(let z=Math.floor((o.cz-d)/10);z<=Math.floor((o.cz+d)/10);z++){
        const k=x*1000+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o);
      }
  }
}
export function addMesh(geo,mat,x,y,z,ry=0,rx=0,cast=true){
  const m=new T.Mesh(geo,mat),[px,pz]=world(x,z);
  m.position.set(px,y,pz);m.rotation.set(rx,ry+A,0,'YXZ');m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;
}
const loader=new T.TextureLoader();
export const textures={};
export async function resources(){
  await Promise.all(['sky','leaves','plaza','lawn','stone','court','bark','day','branch','grain','grout','quartz','cast','ambient','ripples','skylight'].map(async n=>{
    const m=await loader.loadAsync(n==='quartz'?'quartz.jpg':`${n}.webp`);m.wrapS=m.wrapT=T.RepeatWrapping;
    if(!['sky','grout','day','ambient','ripples','skylight'].includes(n))m.colorSpace=T.SRGBColorSpace;
    if(['quartz','branch','bark'].includes(n))m.flipY=false;
    m.anisotropy=['day','sky'].includes(n)?1:['leaves','branch'].includes(n)?2:4;textures[n]=m;
  }));
  lit.map=textures.grain;
  windows.map=textures.cast;
  textures.ambient.channel=1;
  textures.ambient.wrapS=textures.ambient.wrapT=T.ClampToEdgeWrapping;
  textures.skylight.minFilter=T.LinearFilter;
  textures.skylight.generateMipmaps=false;
  lit.onBeforeCompile=windows.onBeforeCompile=applySkylight;
}
// Interpolate between 12 orthographic Cycles passes, spaced half a storey
// apart. The moving sun remains independent from this static sky visibility.
function applySkylight(shader){
  shader.uniforms.skyAtlas={value:textures.skylight};
  shader.vertexShader='varying vec3 campusPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 localPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      localPoint=instanceMatrix*localPoint;
    #endif
    campusPosition=(modelMatrix*localPoint).xyz;
  `);
  shader.fragmentShader=`varying vec3 campusPosition;
    uniform sampler2D skyAtlas;
    float visibilityAt(vec2 coords,float layer){
      vec2 cell=vec2(mod(layer,4.),2.-floor(layer*.25));
      return texture2D(skyAtlas,(cell+coords)/vec2(4.,3.)).r;
    }\n`+shader.fragmentShader.replace('#include <aomap_fragment>',`
    vec3 face=inverseTransformDirection(normal,viewMatrix);
    vec3 point=campusPosition+face*.38;
    vec2 atlasUV=vec2((point.x+276.)/512.,(160.-point.z)/320.);
    if(all(greaterThan(atlasUV,vec2(.002)))&&all(lessThan(atlasUV,vec2(.998)))){
      float layer=clamp(point.y/1.88-.5,0.,11.);
      float visibility=mix(visibilityAt(atlasUV,floor(layer)),visibilityAt(atlasUV,ceil(layer)),fract(layer));
      visibility=mix(visibility,1.,smoothstep(21.6,23.3,point.y));
      reflectedLight.indirectDiffuse*=mix(vec3(.32,.35,.4),vec3(1.),visibility);
    }
    reflectedLight.indirectDiffuse*=1.-.26*max(-face.y,0.);
  `);
}
// The orthographic Cycles pass has its own UVs. Tile scale and rotation can
// change independently of shadows, including on the rotated running track.
export function groundLight(mesh){
  mesh.updateMatrixWorld();
  const pos=mesh.geometry.attributes.position,uv=new T.BufferAttribute(new Float32Array(pos.count*2),2);
  const p=new T.Vector3();
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
    uv.setXY(i,(p.x+276)/512,(160-p.z)/320);
  }
  mesh.geometry.setAttribute('uv1',uv);
  mesh.material.aoMap=textures.ambient;
  mesh.material.aoMapIntensity=.84;
  return mesh;
}
export function surface(name,repeatX=1,repeatY=1){
  const map=textures[name].clone();map.repeat.set(repeatX,repeatY); map.needsUpdate=true;
  return new T.MeshLambertMaterial({map});
}
export function floor(x,z,w,d,name,y=.02,size=9.6,tint=0xffffff){
  let mat=surface(name,w/size,d/size);mat.color.set(tint);
  if(name==='plaza'){
    const normalMap=textures.grout.clone();normalMap.repeat.copy(mat.map.repeat);normalMap.needsUpdate=true;
    mat=new T.MeshPhongMaterial({map:mat.map,normalMap,normalScale:new T.Vector2(.61,.61),shininess:27,specular:0x38312b});
  }
  return groundLight(addMesh(new T.PlaneGeometry(w,d),mat,x,y,z,0,-half,false));
}
export function paint(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
export function sign(text,x,y,z,w,h,color,options={}){
  const {bg,vertical=false,brush=false,yaw=0}=options;
  const map=paint(vertical?128:Math.min(2048,Math.ceil(120*w/h)),vertical?Math.min(2048,112*text.length):120,(ctx,W,H)=>{
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    const size=vertical?Math.min(W*.9,H/text.length):Math.min(H*.91,W/text.length);
    ctx.font=`${brush?400:700} ${size*1.0}px ${brush?'Brush, ':''}sans-serif`;
    if(vertical)Array.from(text).forEach((letter,i)=>ctx.fillText(letter,W/2,(i+.53)*H/text.length));
    else ctx.fillText(text,W/2,H*.53,W*.99);
  });
  const m=new T.MeshLambertMaterial({map,alphaTest:.28,side:T.DoubleSide});
  return addMesh(new T.PlaneGeometry(w,h),m,x,y,z,yaw,0,false);
}
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.42,map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#181a2b');g.addColorStop(.65,'#171c3070');g.addColorStop(1,'#101c2900');c.fillStyle=g;c.fillRect(0,0,128,128);
})});
export function contact(x,z,w,d,y=.068){put('plane',x,y,z,w,d,1,0xffffff,0,-half,0,shade,false)}

export function environment(renderer){
  scene.fog=new T.FogExp2(0xfff0d4,.0039);
  const hemi=new T.HemisphereLight(0xfffaff,0xffd6b5,1.9),sun=new T.DirectionalLight(0xffedca,2.32);
  sun.castShadow=true;
  const resolution=Math.min(renderer.capabilities.maxTextureSize,matchMedia('(pointer:coarse)').matches?2048:4096);
  sun.shadow.mapSize.set(resolution,resolution);sun.shadow.normalBias=.066;sun.shadow.bias=-.00018;
  Object.assign(sun.shadow.camera,{near:8,far:790,left:-270,right:270,top:238,bottom:-238});
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false; scene.add(sun,sun.target,hemi);
  const sky=new T.Mesh(new T.SphereGeometry(630,48,36),new T.ShaderMaterial({
    uniforms:{day:{value:textures.day},cloud:{value:textures.sky},dusk:skyTime},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D cloud,day;uniform float dusk;varying vec3 ray;
    void main(){vec3 d=normalize(ray);float h=max(0.,d.y);float v=asin(h);
      float azimuth=atan(d.z,d.x)/6.283185+.5;
      vec3 cloudData=textureLod(cloud,vec2(azimuth,clamp((v+.12)/1.22,0.01,.99)),0.).rgb;
      vec3 horizon=mix(vec3(1.,.945,.81),vec3(1.,.585,.319),dusk);
      vec3 zenith=mix(vec3(.055,.402,.755),vec3(.101,.18,.355),dusk);
      vec3 base=mix(horizon,zenith,pow(1.-exp(-h*4.6),1.22));
      float glow=max(0.,dot(d,normalize(mix(vec3(.86,.85,.48),vec3(-1.,.26,.35),dusk))));
      float m=cloudData.r; vec3 cloudColor=mix(vec3(.72,.832,.911),vec3(1.,.996,.927),cloudData.g/max(m,.001));
      cloudColor=mix(cloudColor,mix(vec3(.51,.45,.54),vec3(1.,.782,.563),cloudData.g/max(m,.001)),dusk);
      base=mix(base,cloudColor,min(1.,m+cloudData.b*.65)*smoothstep(.015,.12,h)*(1.-smoothstep(.8,1.,h)));
      base+=vec3(1.,.8,.48)*(.4*pow(glow,12.)+1.3*pow(glow,470.)+.6*pow(glow,1850.));
      vec3 realSky=textureLod(day,vec2(azimuth+.04,clamp(v*.632,.012,.98)),0.).rgb;
      realSky=pow(realSky,vec3(1.48,1.21,.99));
      base=mix(realSky,base,.055+.945*dusk);
      gl_FragColor=vec4(base,1.);}`
  }));sky.renderOrder=-2;scene.add(sky);
  function light(evening){
    skyTime.value=+evening;
    scene.fog.color.set(evening?0xffb27e:0xfff4de);
    hemi.color.set(evening?0x9db7ee:0xdceaff);hemi.groundColor.set(evening?0xff8672:0xead9c0);hemi.intensity=evening?1.25:1.51;
    sun.color.set(evening?0xff9952:0xfff1d4);sun.intensity=evening?3:2.55;
    sun.target.position.set(-25,0,0);sun.position.set(...(evening?[-345,115,118]:[264,304,182]));
    windows.emissiveIntensity=evening?.94:.008;lamps.emissiveIntensity=evening?2:.08; renderer.shadowMap.needsUpdate=true;
  }
  light(false);return {sky,light};
}
