import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/gltf.js';
import {scene,textures,block,contact,mark,half} from './world.js';

// Trunks, layered tree crowns and the two-sided sculpt are exported from Blender.
// Instances share geometry and use a local atlas to avoid reloading the same maps.
const variants=[];
export async function loadSculpt(){
  const gltf=await new GLTFLoader().loadAsync('plaza.glb');
  const model=gltf.scene;
  const rock=model.getObjectByName('MottoStone');
  for(const [i,mesh] of rock.children.entries()){
    const tex=i?textures.stone:textures.quartz;
    mesh.material=new T.MeshStandardMaterial({map:tex,roughness:.83,side:T.DoubleSide,bumpMap:tex,bumpScale:.19});
    mesh.receiveShadow=mesh.castShadow=true;
  }
  rock.position.set(126,.18,-50);rock.rotation.y=half;scene.add(rock);
  block(126,-50,3,12.52,3.24);contact(126,-50,6.3,18,.193);
  const bark=new T.MeshLambertMaterial({map:textures.bark,side:T.DoubleSide});
  const leaves=new T.MeshLambertMaterial({map:textures.branch,alphaTest:.43,side:T.DoubleSide,emissiveMap:textures.branch,emissive:0x68694d});
  for(let i=0;i<2;i++)variants.push({
    wood:model.getObjectByName(`Trunk${i}`).geometry,crown:model.getObjectByName(`Canopy${i}`).geometry,
    bark,leaves,instances:[]
  });
}
export function specimen(x,z,size,angle){
  const variant=variants[Math.abs(Math.round(x*11+z*5))%2];
  const m=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(size,size,size)).setPosition(x,0,z);
  variant.instances.push(m);block(x,z,.46*size,.46*size,10*size);contact(x,z,8*size,8*size);
  mark(x,z,5,5,'#78a468',2.5);
}
export function plant(){
  for(const {wood,crown,bark,leaves,instances} of variants){
    for(const [geometry,material] of [[wood,bark],[crown,leaves]]){
      const mesh=new T.InstancedMesh(geometry,material,instances.length);
      instances.forEach((m,i)=>mesh.setMatrixAt(i,m));
      mesh.receiveShadow=mesh.castShadow=true;mesh.name=geometry===wood?'Terminalia / wood':'Terminalia / crown';scene.add(mesh);
    }
  }
}
