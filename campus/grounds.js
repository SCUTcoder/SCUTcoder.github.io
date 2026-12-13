import {specimen,plant} from './modeled.js';
import * as T from './vendor/three.module.min.js';
import {PI,half,tau,frame,mark,put,box,solid,block,pole,rod,contact,sign,surface,floor,paint,addMesh,random,pick,animators,lit,lamps,textures,groundLight,skyTime} from './world.js';
const metal=0x385260,cream=0xf4ead0;
let leaf,spray;
function tree(x,z,size=1,kind=0){
  if(kind===1 || (x>12&&z<0&&kind!==2)){
    specimen(x,z,size*(kind===1?.77:.66),random()*tau);return;
  }
  const h=(kind===1?5.9:4.75)*size,r=3.2*size;
  const trunk=pick([0x674e38,0x7f6950,0x8d7659]);
  contact(x,z,2.8*r,2.6*r);block(x,z,.44*size,.44*size,h);
  put('cone',x,h*.54,z,.54*size,h*1.12,.54*size,trunk);
  const base=kind===2?0xdd715c:pick([0x508947,0x559549,0x96ae44,0x789438,0x598743,0x77a24b]);
  const top=kind===2?0xff9471:pick([0x95bb40,0xaabd38,0x72b446,0xa4c449,0xa9bf3f]);
  for(let k=0;k<7;k++){
    const a=k*2.4+x,reach=r*(k===6?.17:.69+random()*.39),dx=reach*Math.sin(a),dz=reach*Math.cos(a),y=h*(.8+k*.11+random()*.15);
    const px=x+dx,pz=z+dz;
    rod(x,h*(.49+k*.061),z,px,y,pz,.14*size,trunk,'cone');
    const w=r*(1.41+random()*.69),t=(kind===1?.47:.79)*r;
    put('ball',px,y,pz,w*.38,t*.53,w*.37,k<3?0x477845:base,a,.1,.05);
    put('plane',px,y-.24*t,pz,w*.94,w*.96,1,k<3?0x528940:base,a,1.21,.08,leaf,true);
    for(let j=0;j<3;j++){
      put('plane',px,y+t*(j===2?.28:0),pz,w,j===2?w:t*1.57,1,j===2?top:base,a+j*half,j===2?-1.32:-.38,.11,leaf,false);
    }
  }
}
function palm(x,z,h){
  put('cone',x,h/2,z,.69,h,.64,0x85654c);block(x,z,.62,.62,h);contact(x,z,5,5);
  for(let j=0;j<17;j++){
    frame(x,z,j*2.4,()=>{
      const l=2+random()*1.4,a=.72+j*.07,green=pick([0x40804a,0x729238,0x457938,0x91ad40]);
      let px=0,py=h;
      for(let k=1;k<=5;k++){
        const u=k/5,nx=u*l,ny=h+u*3-(1.2+a)*u*u*1.31;
        rod(px,py,0,nx,ny,0,.054,0x7c8a3b);
        for(const s of [-1,1])put('ball',(px+nx)*.5,(py+ny)*.5-.13,s*.19,l*.28,.092,.67*(1-u*.64),green,0,s*.54,Math.atan2(ny-py,nx-px));
        px=nx;py=ny;
      }
    });
  }
}
function bush(x,z,w=2,flowers=false){
  contact(x,z,w*1.55,w*1.48);
  if(x>100||w<1){
    for(let j=0;j<15;j++){
      const a=2.4*j,dx=.25*w*Math.cos(a),dz=.25*w*Math.sin(a);
      put('plane',x+dx,.62+Math.cos(j*7)*.061,z+dz,w*.92,1.25,1,0xdeffcc,a,-.39,.21,spray,false);
    }
    return;
  }
  put('round',x,.41,z,w,.96,w,0x50813d);
  for(let j=0;j<6;j++){
    const a=2.4*j,dx=.33*w*Math.cos(a),dz=.33*w*Math.sin(a);
    put('plane',x+dx,.62,z+dz,w*.8,1.21,1,pick([0x719d4c,0x77ae46,0x709848]),-a,-.51,.1,leaf,false);
    if(flowers)put('ball',x+dx,.67+random()*.33,z+dz,.32,.21,.23,pick([0xff9498,0xe94a55,0xff6a74]),a);
  }
}
function grove(x,z,w,d,n){
  for(let j=0;j<n;j++)tree(x+(random()-.5)*w,z+(random()-.5)*d,.8+random()*.91);
}
function bench(x,z,a){
  frame(x,z,a,()=>{
    block(0,0,2.35,.76,.94);contact(0,0,3.65,1.75);
    for(const s of [-1,1]){box(s*.93,.29,0,.1,.46,.58,metal);box(s*.93,.72,-.29,.08,.62,.1,metal)}
    for(let j=0;j<4;j++)box(0,.56,.25-j*.17,2.38,.074,.15,0xaf6232);
    for(let j=0;j<3;j++)box(0,.72+j*.14,-.32,2.38,.125,.074,0xce804b);
  });
}
function lamp(x,z){
  pole(x,2.42,z,.116,4.82,metal);pole(x,.53,z,.23,1.02,metal);block(x,z,.19,.19,5);
  pole(x,4.86,z,.64,.09,metal);put('pole',x,5.09,z,.42,.43,.42,0xffefcc,0,0,0,lamps);
  put('cone',x,5.39,z,.85,.19,.85,metal);
}
function stone(x,z,a,w,h,d,text,col,vert=false){
  frame(x,z,a,()=>{
    const geo=new T.IcosahedronGeometry(1,3),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      let u=p.getX(i),v=p.getY(i),k=p.getZ(i);
      const b=.023*Math.sin(8*u+4*v)*Math.cos(8*k+2*v)+.032*Math.cos(5*v-4*u+2*k);
      u*=1.03-v*.29+b;
      p.setXYZ(i,u*w*.5,h*(.19+.88*v+.043*Math.cos(5*u)+b+.13*u),d*.5*(Math.min(.56,k)+b*.32));
    }
    geo.computeVertexNormals();const rock=surface('stone',2.4,1.2);rock.flatShading=true;
    addMesh(geo,rock,0,0,0);block(0,0,w,d*.86,h);contact(0,0,w*1.6,d*1.8);
    sign(text,0,h*.49,d*.29,vert?w*.53:w*.64,h*(vert?.78:.37),col,{brush:true,vertical:vert});
    for(let j=0;j<11;j++){const t=random()*tau,s=.12+random()*.55; put('ball',Math.cos(t)*w*.55,.13,Math.sin(t)*d*.5,s*2,s,s,0xe2b07a,t)}
  });
}
function plaza(){
  floor(135,-50,88,102,'plaza',.037,9.4);
  // Diagonal paving and inlaid bands on the approach to the stone.
  const tiles=floor(155,-50,46,22,'plaza',.045,9.4);
  const uv=tiles.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const x=uv.getX(i)-.5,y=uv.getY(i)-.5;
    uv.setXY(i,.5+(x+y*22/46)*Math.SQRT1_2,.5+(y-x*46/22)*Math.SQRT1_2);
  }
  for(const z of [-8.8,-4.4,0,4.4,8.8])box(155,.046,-50+z,46,.009,.145,0xab9f91,lit,false);
  frame(126,-50,half,()=>{
    put('disk',0,.069,0,17,.115,5.6,0x928776);put('disk',0,.14,0,16.67,.08,5.3,0x77953c);
    for(let i=0;i<125;i++){
      const a=i*2.4,dx=Math.cos(a)*(6.9+.73*Math.sin(i)),dz=Math.sin(a)*2.39;
      put('plane',dx,.279,dz,.71,.36,1,0xbed584,a,-.35,0,spray,false);
    }
    for(let i=0;i<18;i++){
      const t=random()*tau,s=.12+random()*.36;
      put('round',Math.cos(t)*6.42,.16,Math.sin(t)*1.66,s*2,s*.79,s,0xe2b184,t);
    }
    for(const s of [1,-1])for(let i=0;i<4;i++)bush(s*(6.4+.29*i),i*.38-.54,.83,true);
  });
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const x=102+i*12,z=-50+side*14.5;
      solid(x,z,3.75,.45,3.75,0x918a7e);box(x,.48,z,3.99,.13,3.99,0xd1c5b1);box(x,.56,z,3.35,.07,3.35,0x7c9040);
      tree(x,z,(i===3?1.46:1.02)+random()*.31,1);
      if(i%2===1)bench(x-4,z,side===1?PI:0);else lamp(x+4,z+side*1.65);
      if(i!==3)bush(x+2,z+.42,2.9,i%3===0);
      if(i<5)for(let j=0;j<4;j++)box(x+j*3,.047,z-side*3.1,3,.014,.19,0x998c7e,lit,false);
    }
  }
  floor(131,-9,78,18,'court',.038,11);
  for(let i=0;i<7;i++){
    const x=106+i*9;
    tree(x,-25,1.5,i===3?2:0);bush(x+2.6,-25,4,true);bush(x+5,-22,3.4);
    if(i===3||i===4||i===5){random();continue}
    tree(x,-79,1+random()*.5);bush(x+3,-78,3);
  }
  stone(142,-21.5,-.38,4.5,2.45,2.7,'尊重','#194483');
  for(let j=0;j<5;j++){
    if(j===2||j===3)continue;
    const x=117+j*9;box(x,1.64,-71,7.5,2.2,.22,0xabcad0);box(x,2.89,-71,8.52,.18,1.21,slateBlue);
    block(x,-71,7.62,.3,3);
    for(const s of [-1,1]){box(x+3.74*s,1.37,-71,.22,2.8,.34,cream);box(x+1.9*s,1.65,-70.87,3.21,1.87,.06,0xeee8d5)}
    for(let k=0;k<4;k++)box(x+2.63-k*1.75,1.68,-70.82,1.38,1.16,.06,pick([0xe8b075,0xcbdcb7,0x90bbc8]));
  }
  for(let i=0;i<9;i++){bush(178,-32-i*2.4,3.3,i%2===0);bush(179,3+i*2.5,3.7,true)}
  for(let i=0;i<5;i++)tree(166,4+i*6,1.36);
  for(let i=0;i<14;i++)bush(175.4,5+i*1.54,2.35);
}
const slateBlue=0x446374;
// Two travelling wave fields disturb the reflected sky independently.
function waterSurface(color,w,d){
  const mat=new T.MeshPhongMaterial({color,shininess:72,specular:0xb8dce2});
  const time={value:0};
  animators.push(t=>{time.value=t%3600});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{waterClock:time,waterTide:{value:textures.ripples},waterSky:{value:textures.day},waterDusk:skyTime,waterSize:{value:new T.Vector2(w,d)}});
    shader.vertexShader='varying vec2 waveUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nwaveUV = uv;');
    shader.fragmentShader=`varying vec2 waveUV;
      uniform float waterClock,waterDusk;
      uniform sampler2D waterTide, waterSky;
      uniform vec2 waterSize;\n`+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec2 st = waveUV*waterSize;
        vec2 waves=texture2D(waterTide,st*.112+waterClock*vec2(.012,.013)).rg
          +texture2D(waterTide,st.yx*.172-waterClock*vec2(.016,.026)).gr-1.;
        normal=normalize(normal+mat3(viewMatrix)*vec3(waves.x,0.,waves.y)*.38);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        vec2 skyUV=vec2(atan(ray.z,ray.x)/6.283185+.54,clamp(asin(clamp(ray.y,0.,1.))*.632,.012,.98));
        vec3 sky=pow(texture2D(waterSky,skyUV).rgb,vec3(2.2))*mix(vec3(1.),vec3(.94,.49,.29),waterDusk);
        float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
        outgoingLight=mix(outgoingLight,sky,.055+fresnel*.65);
        #include <opaque_fragment>
      `);
  };
  return mat;
}
function park(){
  floor(20,-117,170,44,'lawn',.025,12);floor(24,-120,135,5,'plaza',.04);floor(27,-111,7,28,'plaza',.046);
  floor(70,-112,5,25,'plaza',.047);floor(65,-103,82,4,'plaza',.039);
  stone(31.8,-105.5,.31,1.6,2.72,1.41,'園中園','#294d50',true);
  for(let i=0;i<8;i++){palm(-7+i*10,-126,4.3+random()*3);if(i<4)palm(36+i*7,-108,4.1+random()*2.2)}
  for(let i=0;i<14;i++){tree(-54+5*i,-114,1.03);bush(-56+5*i,-110,3,true)}
  const water=waterSurface(0x287976,30,16);
  const pond=addMesh(new T.CylinderGeometry(1,1,.074,52),water,60,.049,-125);pond.scale.set(15,1,8);
  mark(60,-125,30,16,'#62abae',7);
  for(let i=-6;i<=6;i++){const u=i*2.2;block(60+u,-125,2.3,15.3*Math.sqrt(1-u*u/225),.9)}
  for(let k=0;k<61;k++){
    const a=k*tau/61;put('ball',60+14.93*Math.sin(a),.16,-125+7.92*Math.cos(a),1.99,.6+random()*.49,1.64,pick([0xd7be9e,0xab9173,0xb7a28a]),a);
  }
  for(let i=0;i<18;i++){
    const fish=addMesh(new T.SphereGeometry(.17,8,6),new T.MeshLambertMaterial({color:pick([0xff6925,0xfbf4dc,0xffae2d])}),0,.081,0,0,0,false);
    fish.scale.set(.59,.24,1.82);
    const a=i*2.6,r=2.1+random()*8.1;
    animators.push(t=>{const k=a+t*(.22+r*.008);fish.position.x=60+Math.cos(k)*r;fish.position.z=-125+Math.sin(k)*r*.55;fish.rotation.y=Math.atan2(-Math.sin(k),.55*Math.cos(k))});
  }
  frame(44,-116,0,()=>{
    mark(0,0,10,7,'#a15b3a');box(0,.13,0,10,.19,7,0xaa8c6c);
    for(let s of [-1,1]){
      for(let k=-1;k<=1;k++)solid(k*4.28,s*2.96,.32,3.87,.32,0x853621);
      box(0,3.5,s*2.96,10,.44,.4,0xa54825);
      put('box',0,4.25,2.06*s,11.44,.23,4.64,0x374955,0,s*.36);
      for(let i=-19;i<=19;i++)put('box',i*.29,4.4,2.06*s,.092,.12,4.78,0x647984,0,s*.36);
      bench(s*4.12,0,-s*half);
    }
    box(0,5.25,0,12,.3,.32,0x35464d);
  });
  for(const z of [-75,-44])for(let i=0;i<4;i++){
    const x=22+13*i;tree(x,z,1.05,i===1?2:0);bush(x+2,z,3);bench(x,z+2.2,0);
    if(i===2)lamp(x-3.8,z);
  }
}
function stripes(ctx,x,y,w,h){ctx.strokeRect(x,y,w,h)}
function sportsSurface(map){
  const mat=new T.MeshLambertMaterial({map,alphaTest:.5});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fiber={value:textures.lawn};
    shader.fragmentShader='uniform sampler2D fiber;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 grain=texture2D(fiber,vMapUv*vec2(15.,30.)).rgb;
      float tuft=clamp(.68+grain.g*2.35,.72,1.46);
      diffuseColor.rgb*=mix(1.,tuft,diffuseColor.g>diffuseColor.r*1.3&&diffuseColor.g>diffuseColor.b*1.35?.92:.37);
    `);
  };
  return mat;
}
function sporting(){
  frame(-188,-1,.205,()=>{
    mark(0,0,91,175,'#4187ae',45);mark(0,0,65,107,'#66934f');
    const track=paint(1024,2048,c=>{
      c.fillStyle='#388ed0';c.beginPath();c.roundRect(0,46,1024,1956,512);c.fill();
      c.strokeStyle='#cce4f1';c.lineWidth=1.65;
      for(let i=0;i<9;i++){c.beginPath();c.roundRect(5+i*13,51+i*13,1014-26*i,1946-26*i,507-13*i);c.stroke()}
      for(let i=0;i<8;i++){
        c.font='bold 18px Arial';c.fillStyle='white';c.fillText(8-i,5+i*13,1537);c.fillRect(4,1511,107,2);c.fillRect(912,532,107,2);
      }
      c.translate(512,1024);for(let i=0;i<14;i++){c.fillStyle=i%2?'#48753f':'#65893d';c.fillRect(-374,-602+i*86,748,86)}
      c.strokeStyle='#fff9dc';c.lineWidth=2.4;stripes(c,-362,-579,724,1158);c.beginPath();c.arc(0,0,99,0,tau);c.stroke();c.fillStyle='white';c.fillRect(-362,-1,724,2);
      for(let s of [-1,1]){stripes(c,-216,s*579,432,-177*s);stripes(c,-96,s*579,192,-60*s);c.beginPath();c.arc(0,s*457,94,s===1?3.76:.62,s===1?5.67:2.52);c.stroke()}
    });
    groundLight(addMesh(new T.PlaneGeometry(92,184),sportsSurface(track),0,.05,0,0,-half,false));
    for(const s of [-1,1]){
      for(const p of [-1,1]){pole(p*3.66,1.26,s*52,.12,2.44,cream);block(p*3.66,s*52,.17,.17,2.48);rod(p*3.66,.13,s*54.1,p*3.66,2.46,s*52,.08,cream)}
      box(0,2.46,s*52,7.48,.12,.12,cream);
      for(let j=-10;j<=10;j++)rod(j*.35,.14,s*54.1,j*.35,2.44,s*52,.016,cream);
      for(let j=0;j<8;j++)box(0,.16+j*.29,(54.1-j*.264)*s,7.38,.02,.02,cream);
      for(const x of [-36,36]){
        pole(x,11,s*70,.28,22,metal);block(x,s*70,.3,.3,22);
        for(let j=-3;j<=3;j++)for(let i=0;i<2;i++)box(x+j*.69,21+i*.74,s*70,.61,.69,.4,0xf6f2d9,lamps);
      }
    }
    for(let i=0;i<10;i++){
      box(-47.7-i*.78,i*.4+.22,0,.82,.52,98,0xc8bfb0);
      for(let j=0;j<6;j++){
        const color=[0xc5caca,0xdde0d9,0xf3af81,0xe88873,0x8badbd,0xabc2c5][j];
        for(let seat=-13;seat<=13;seat++){
          const x=-47.7-i*.78,z=-40+j*16+seat*.55;
          box(x,i*.4+.599,z,.46,.16,.51,color,lit,false);
          box(x-.19,i*.4+.78,z,.08,.38,.51,color,lit,false);
        }
      }
    }
    block(-51,0,9.6,99,5);mark(-51,0,10,99,'#eed2ba');
    for(let j=-4;j<=4;j++){
      pole(-55,5.2,j*11.9,.46,10.62,0xe5e1cd);rod(-55,7.2,j*11.9,-41.2,11.65,j*11.9,.24,cream);
    }
    put('box',-48,11,0,16,.43,103,0xe8ecde,0,0,.098);
    for(let j=-8;j<=8;j++)put('box',-48,10.59,j*6.25,16,.61,.2,0x83909a,0,0,.098);
    for(let j=-24;j<=24;j++)put('box',-48,10.73,j*2.1,15.93,.14,.15,0xcdd3d6,0,0,.098);
  });
  frame(-105,48,0,()=>{
    floor(0,0,36,61,'plaza',.035);mark(0,0,24,50,'#58b7d2');block(0,0,24,50,1);
    addMesh(new T.PlaneGeometry(24,50),waterSurface(0x1085b1,24,50),0,.076,0,0,-half,false);
    for(let x=-4;x<=4;x++){
      box(x*3,.113,0,.093,.073,50,x%2?0xfff0bd:0xdf453b);
      if(x<4)box(x*3+1.5,.083,0,.25,.01,47,0x135b87);
      if(x<4)for(const s of [1,-1]){
        const lane=x*3+1.5;
        box(lane,.33,25.44*s,.56,.56,.54,0xf2f0db);
        put('box',lane,.65,25.44*s,.8,.095,.8,0x2984ab,0,-.09*s);
        sign(String(x+5),lane,.36,25.72*s,.29,.28,'#184377',{yaw:s===1?0:PI});
      }
    }
    for(let i=-3;i<=3;i++){pole(-15,2.44,i*8,.17,4.89,cream);block(-15,i*8,.24,.24,5);put('box',-13,4.8,i*8,8,.13,7.94,0xa9dbdf,0,0,-.16)}
  });
  const court=paint(512,952,c=>{
    c.fillStyle='#b76144';c.fillRect(0,0,512,952);c.fillStyle='#559486';c.fillRect(10,14,492,924);
    c.strokeStyle='#fce7c4';c.lineWidth=3;stripes(c,10,14,492,924);c.fillStyle='#fce7c4';c.fillRect(10,474,492,3);
    c.beginPath();c.arc(256,476,59,0,tau);c.stroke();
    for(const s of [-1,1]){c.save();c.translate(256,476);c.scale(1,s);c.fillStyle='#b75940';c.fillRect(-79,270,158,192);stripes(c,-79,270,158,192);
      c.beginPath();c.arc(0,270,59,0,tau);c.stroke();c.beginPath();c.arc(0,410,217,PI,tau);c.stroke();c.restore()}
  });
  const mat=sportsSurface(court);
  for(let i=0;i<6;i++)frame(-192+i*20,-117,0,()=>{
    mark(0,0,17,31,'#bd7655');groundLight(addMesh(new T.PlaneGeometry(17,31),mat,0,.048,0,0,-half,false));
    for(const s of [-1,1]){
      solid(0,s*15.8,.23,3.45,.25,metal);box(0,3.42,s*14.99,.16,.16,1.81,metal);
      box(0,3.51,s*14.11,1.8,1.08,.094,cream);box(0,3.31,s*14.04,.58,.39,.056,0x495d78);
      addMesh(new T.TorusGeometry(.24,.023,6,16),new T.MeshLambertMaterial({color:0xdc5429}),0,3.05,s*13.78,0,half);
    }
  });
}
function routes(){
  // Paving, lanes and the public streets along the south and east of the campus.
  for(const [x,z,w,d] of [[-69,-48,155,6],[45,-44,70,6],[45,-75,70,6],[135,-12,101,11],[100,-46,7,78],[0,125,14,53],[-139,-14,7,146],[-110,10,51,7],[26,-109,7,30],[11,-120,123,5]])mark(x,z,w,d,'#f3e2c8');
  for(let i=0;i<6;i++)for(const s of [-1,1])mark(102+i*12,-50+14.5*s,6,6,'#65a057',3);
  mark(126,-50,5,14,'#aa7944',2.3);
  for(const [x,z,w,d,a] of [[212,0,370,23,half],[0,160,510,21,0],[-2,-152,464,14,0]])frame(x,z,a,()=>{
    box(0,-.023,0,w,.06,d,0x748080,lit,false);
    for(const k of [-1,0,1])for(let i=-w*.5+4;i<w*.5;i+=9)box(i,.013,k*4.8,5,.014,.13,k===0?0xe8bc56:0xf8f8e2,lit,false);
  });
  for(const [x,z,w,d] of [[195,62,7,107],[195,-87,7,102],[161,100,30,6],[-52,90,162,5],[-134,0,5,163],[-66,-48,144,8],[-62,-82,140,6],[-143,-94,132,5]])floor(x,z,w,d,'plaza',.016);
  for(let i=0;i<18;i++){
    for(const side of [-1,1]){
      const z=side*8+i*6*side-13;
      if(z < -33 || z > 29){box(187,.83,z,.22,1.32,6.16,0xb8b9a6);box(187,1.85,z,.1,.76,6,0x57746e);box(187,1.26,z-3,.49,2.53,.49,cream);block(187,z,.3,6.1,2.29)}
    }
  }
  for(const z of [-33,29]){box(179,1.04,z,16,2,.43,0xbcbba8);block(179,z,16,.44,2.1)}
  for(let j=0;j<13;j++)for(const s of [-1,1]){
    const x=25+j*10;
    if(s===1){tree(x,94,1.02);lamp(x,100);bush(x,97,3,true)}else{tree(-x,94,1.12);bush(-x,96,3)}
  }
}
function outskirts(){
  // Broken skyline beyond the grove, kept less contrasty than the campus.
  for(let i=0;i<54;i++){
    const a=i*tau/54,r=365+random()*159,x=Math.sin(a)*r-24,z=Math.cos(a)*r;
    if(x<-260&&Math.abs(z)<165){put('round',x,-14,z,232,85,189,0x75957f);continue}
    const h=40+random()*86,w=27+random()*22,tint=pick([0xbdc2c1,0xead1af,0xc1c5c8,0xb8b2a9]);
    frame(x,z,a+PI,()=>{
      box(0,h/2,0,w,h,31,tint,lit,false);box(0,h+2,0,w*.62,4,21,tint,lit,false);
      for(let j=2;j<h-2;j+=3.46)box(0,j,0,w+.51,2.1,31.52,0x8097a9,lit,false);
      for(let j=-2;j<=2;j++)box(j*w*.217,h/2,0,1.04,h+2,32.1,tint,lit,false);
    });
  }
  grove(-20,123,413,42,65);grove(-20,-150,414,16,48);grove(166,73,31,115,32);grove(-257,-8,23,230,30);
  for(let i=0;i<18;i++){tree(-226+23*i,145,1.27);tree(-196+21*i,-138,1.29)}
  for(let i=0;i<11;i++){tree(181,-127+i*8,1.63);tree(-137,83-i*7,1.12)}
  for(let i=0;i<10;i++){
    tree(-128+i*13,-9.2,1.1);if(i!==5&&i!==6)tree(-128+i*13,8.7,1.15);lamp(-124+i*13,6.1);bench(-124+i*13,-9,0);
    tree(-9,18+i*9,1.21);if(i!==3&&i!==4&&i!==5)tree(11,18+i*9,1.31);lamp(9,13+i*9);
    for(const s of [-1,1])bush(s*11,21+i*9,2.75,true);
  }
  for(const x of [-19,17])for(let i=0;i<5;i++)tree(x+i*4,-85,1.12);
  for(let i=0;i<13;i++){
    const x=-130+i*10;tree(x,-81,1.04);bush(x,-78.5,3);
  }
}
export function grounds(){
  spray=surface('branch');spray.alphaTest=.41;spray.side=T.DoubleSide;
  leaf=surface('leaves');leaf.alphaTest=.49;leaf.side=T.DoubleSide;
  floor(-25,0,1520,1320,'lawn',-.05,29,0xc9e4c6);
  floor(-20,-38,228,84,'plaza',.011);floor(-7,-120,359,39,'court',.008);
  floor(0,0,24,292,'court',.021);floor(15,0,316,16,'plaza',.024);
  floor(-59,42,66,71,'court',.019);floor(85,50,146,91,'court',.015);
  floor(193,-13,53,65,'plaza',.026);floor(139,-105,70,67,'court',.019);
  floor(-100,-66,77,52,'court',.021);
  mark(0,0,19,292,'#faf1d7');mark(15,0,316,13,'#fff1da');mark(135,-50,88,102,'#f6e5ce');
  routes();plaza();park();sporting();outskirts();plant();
}
