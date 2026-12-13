import * as T from './vendor/three.module.min.js';
import {scene,paint} from './world.js';

// The figure faces -Z. The arms and calves rotate at their own joints, not
// around the centres of the meshes. A small counter-rotation keeps the head level.
export function student(){
  const skin=0xeeb080,white=0xfffdf2,navy=0x1c3554,blue=0x4d99cc,hair=0x282025,leather=0x6c3725,bag=0xd58138;
  const materials=new Map();
  const round=new T.SphereGeometry(1,12,9),cube=new T.BoxGeometry(),taper=new T.CylinderGeometry(.8,1,1,12);
  function joint(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function part(g,geo,c,x,y,z,w,h,d,angle=0){
    if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
    const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;g.add(m);m.receiveShadow=true;return m;
  }
  const avatar=joint(scene,0,0,0), body=joint(avatar,0,.87,0),chest=joint(body,0,.02,0);
  part(body,round,navy,0,.013,0,.196,.137,.133);
  part(chest,taper,white,0,.248,0,.224,.479,.143);
  part(chest,round,white,0,.424,0,.245,.121,.144);
  part(chest,round,blue,0,.455,-.002,.248,.105,.15);
  part(chest,taper,white,0,.48,-.074,.089,.095,.097);
  part(chest,taper,skin,0,.541,0,.083,.122,.082);
  const head=joint(chest,0,.557,-.018);
  part(head,round,skin,0,.12,-.014,.157,.18,.15);
  part(head,round,hair,0,.18,.016,.178,.167,.173);
  part(head,round,hair,0,.107,.082,.158,.109,.111);
  for(let i=0;i<13;i++){
    const a=i*2.4;part(head,round,i%3?hair:0x342728,Math.sin(a)*.119,.195+.024*Math.cos(a*3),Math.cos(a)*.116,.075,.121,.069,.28*Math.sin(a));
  }
  part(head,round,hair,.06,.325,.014,.022,.065,.015,-1.05);
  for(const s of [-1,1]){
    part(head,round,skin,s*.155,.09,-.008,.027,.047,.026);
    part(head,round,hair,s*.059,.113,-.156,.012,.018,.008);
    part(head,round,0x51362c,s*.064,.152,-.154,.023,.005,.006);
    part(chest,round,leather,s*.143,.37,-.014,.033,.167,.169,s*.13);
  }
  part(head,round,0x964e36,0,.049,-.153,.021,.004,.004);
  const pack=joint(chest,0,.261,.159);
  part(pack,round,leather,0,.226,0,.063,.045,.018);part(pack,round,bag,0,0,0,.184,.246,.11);
  part(pack,cube,bag,0,-.021,.024,.337,.316,.161);part(pack,cube,leather,0,-.175,.028,.339,.056,.164);
  part(pack,cube,0xf1a74c,0,.068,.1,.322,.118,.043);part(pack,cube,0xb6632c,0,-.089,.107,.274,.108,.06);
  part(pack,cube,0xffebba,0,.064,.124,.079,.051,.008);
  for(const s of [-1,1]){part(pack,cube,leather,s*.103,.029,.131,.024,.105,.016);part(pack,cube,creamColor,s*.103,.026,.145,.028,.02,.008)}
  const limbs=[-1,1].map(s=>{
    const arm=joint(chest,s*.229,.443,0),elbow=joint(arm,0,-.276,0);
    part(arm,round,white,0,-.081,0,.086,.159,.093);part(arm,round,blue,s*.037,-.068,.002,.057,.138,.087);
    part(arm,taper,white,0,-.134,0,.079,.153,.079);part(arm,taper,blue,0,-.198,0,.081,.028,.081);
    part(arm,round,skin,0,-.249,0,.053,.09,.052);part(elbow,round,skin,0,-.096,0,.048,.155,.05);part(elbow,round,skin,0,-.248,0,.048,.077,.061);
    const hip=joint(body,s*.102,0,0),knee=joint(hip,0,-.396,0);
    for(const g of [hip,knee]){
      part(g,taper,navy,0,-.191,0,.098,.4,.102);part(g,round,navy,0,-.014,0,.091,.086,.093);
      part(g,cube,white,s*.086,-.19,0,.012,.391,.034);part(g,cube,blue,s*.084,-.19,.035,.012,.397,.02);
    }
    part(knee,round,white,0,-.402,-.051,.093,.084,.155);part(knee,round,0x38485f,0,-.448,-.056,.095,.041,.159);
    part(knee,cube,blue,0,-.39,.081,.101,.042,.015);
    return {arm,elbow,hip,knee,s};
  });
  const shadow=new T.Mesh(new T.PlaneGeometry(1.18,1.53),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#192032ca');g.addColorStop(1,'#1b122000');c.fillStyle=g;c.fillRect(0,0,64,64);
  })}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.026;avatar.add(shadow);
  return {avatar,update(t,phase,motion,fast){
    const step=Math.sin(phase)*motion;
    for(const {arm,elbow,hip,knee,s} of limbs){
      arm.rotation.x=-s*step*.56+.08;arm.rotation.z=s*(.105+.064*motion);
      elbow.rotation.x=.13+motion*(fast?.93:.28);
      hip.rotation.x=s*step*.64+.08*motion;knee.rotation.x=-Math.max(0,s*Math.cos(phase))*(fast?1.04:.65)*motion;
    }
    body.position.y=.888+Math.abs(step)*.04;chest.position.y=.02+.004*Math.sin(2.1*t);
    chest.rotation.set(-motion*(fast?.24:.079),step*.126,.03*step);head.rotation.y=.07*Math.sin(t*.82)-.08*step;
    pack.rotation.x=.055*step;
  }};
}
const creamColor=0xf9ce8d;
