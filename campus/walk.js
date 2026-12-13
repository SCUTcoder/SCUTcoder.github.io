import * as T from './vendor/three.module.min.js';
import {scene,resources,environment,bake,animators,obstructed,stops,plan,PI,tau} from './world.js';
import {loadSculpt} from './modeled.js';
import {grounds} from './grounds.js';
import {buildings} from './buildings.js';
import {student} from './student.js';

const $=s=>document.querySelector(s),canvas=$('#view'),atlas=$('#atlas'),manual=$('#manual');
const clamp=T.MathUtils.clamp, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const keys=new Set(),pointers=new Map(),stick=new T.Vector2();
const camera=new T.PerspectiveCamera(58,1,.065,850), player=new T.Vector3(), direction=new T.Vector3();
let mode='eyes',groundMode='eyes',yaw=0,pitch=0,zoom=6.55,flightYaw=.46,elevation=.71,distance=326;
let renderer,lights,character,phase=0,pace=0,facing=0,evening=false,toastTimer,lastMap='',dirty=true;
let stickID=null;
function hint(text){
  const h=$('#hint');h.textContent=text;h.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>h.classList.remove('show'),2600);
}
function icon(el,id,label){
  el.querySelector('use').setAttribute('href','#'+id);el.title=label;el.setAttribute('aria-label',label);
}
function setMode(to){
  mode=to;document.body.dataset.mode=mode;reset();resize();dirty=true;
  if(mode!=='air')groundMode=mode;
  const first=groundMode==='eyes';
  $('#eyes span').textContent=first?'第三人称':'第一人称';
  icon($('#eyes'),first?'person':'eye',`切换${$('#eyes span').textContent}（V）`);
  $('#aerial span').textContent=mode==='air'?'回到地面':'俯瞰';
  icon($('#aerial'),mode==='air'?'person':'fly',mode==='air'?'回到地面（F）':'俯瞰校园（F）');
  if(mode==='air')hint('拖动旋转 · 滚轮或双指缩放');
  if(mode==='eyes')pitch=clamp(pitch,-.45,.38);
}
function visit(i){
  const [name,x,z,a,p]=stops[i];
  player.set(x,.073,z);yaw=facing=a;pitch=p;phase=pace=0;zoom=6.55;
  setMode(i===3?'eyes':groundMode);atlas.close();
  if(i!==0||document.body.classList.contains('ready'))hint(name);
  if(document.body.classList.contains('ready'))canvas.focus({preventScroll:true});
}
function locationName(){
  const {x,z}=player;
  if(x>48.5&&x<61.5&&z>-33.4&&z<-24.6)return '教室';
  if(x>164&&z>-37&&z<23)return '东门';
  if(x>99&&z<-72)return '图书馆';
  if(x>98&&x<115&&z<-29)return '教学楼';
  if(x>99&&z<-29)return '三实石';
  if(x>100&&z<4)return '尊重石';
  if(x>8&&z<-101)return '园中园';
  if(z<-90&&x<-63)return '篮球场';
  if(x<-137)return '田径场';
  if(z>14&&x<-88)return '游泳池';
  if(z>=-5&&z<79&&x<-11&&x>-87)return '体育馆';
  if(z>9&&x>=-3)return '艺术教育基地';
  if(z<-3&&x<0)return '宿舍楼';
  if(z<-15)return '教学楼';
  return '林荫道';
}
function drawMap(cv,small){
  const c=cv.getContext('2d'),w=cv.width,h=cv.height,s=small?1.52:2.06;
  const x=small?player.x:-27,z=small?player.z:0;
  c.fillStyle='#a4c789';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(s,s);c.translate(-x,-z);
  for(const [cx,cz,a,b,d,col,r] of plan){
    c.save();c.translate(cx,cz);c.rotate(-a);c.fillStyle=col;c.strokeStyle='#445a483b';c.lineWidth=.7;
    c.beginPath();c.roundRect(-b/2,-d/2,b,d,r||1);c.fill();c.stroke();c.restore();
  }
  c.restore();c.font=`bold ${small?24:28}px Georgia`;c.fillStyle='#354937';c.textAlign='center';c.fillText('N',small?w/2:w-31,small?38:40);
  if(!small){
    const pin=$('#position');
    pin.style.left=`${50+(player.x-x)*s*100/w}%`;
    pin.style.top=`${50+(player.z-z)*s*100/h}%`;
    pin.style.transform=`translate(-50%,-50%) rotate(${-yaw}rad)`;
    // Keep the active number legible when the player stands on the marker.
    const markers=atlas.querySelectorAll('.plan button');
    markers.forEach(el=>{
      const dx=(parseFloat(el.style.left)-parseFloat(pin.style.left))*w/100;
      const dy=(parseFloat(el.style.top)-parseFloat(pin.style.top))*h/100;
      el.style.translate=Math.hypot(dx,dy)<47?`${dx>0?10:-10}px ${dy>0?9:-9}px`:'';
    });
    return;
  }
  c.save();c.translate(w/2,h/2);c.rotate(-yaw);
  c.beginPath();c.moveTo(0,-23);c.lineTo(15,15);c.lineTo(0,9);c.lineTo(-15,15);c.closePath();c.fillStyle='#135795';c.fill();c.lineWidth=4;c.strokeStyle='white';c.lineJoin='round';c.stroke();c.restore();
}
function mapControls(){
  stops.forEach(([name,x,z],i)=>{
    for(const selector of ['.plan','#places']){
      const button=document.createElement('button');button.title=`前往${name}`;button.setAttribute('aria-label',button.title);
      if(selector==='.plan'){
        button.textContent=i+1;
        const [mx,mz]=[[128,-50],[180,-13],[83,-51],[44,-29],[36,-117],[143,-108],[-90,-38],[-147,-116],[-185,-4],[-107,46],[-54,44],[73,50]][i];
        button.style.left=`${50+(mx+27)*206/1056}%`;button.style.top=`${50+mz*206/638}%`;
      }else button.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b>${name}`;
      button.onclick=()=>visit(i);$(selector).append(button);
    }
  });
  for(const dialog of [manual,atlas]){
    dialog.querySelector('.title button').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
    dialog.onclose=()=>{reset();dirty=true};
  }
  $('#location').onclick=$('#showmap').onclick=()=>{
    reset();drawMap($('#overview'),false);atlas.showModal();
    atlas.querySelectorAll('button[title]').forEach(el=>el.classList.toggle('active',el.title==='前往'+locationName()));
  };
  $('#help').onclick=()=>{reset();manual.showModal()};
}
function reset(){
  keys.clear();stickID=null;stick.set(0,0);pointers.clear();$('#joystick i').style.transform='';
}
function controls(){
  mapControls();
  $('#light').onclick=()=>{
    evening=!evening;lights.light(evening);dirty=true;
    icon($('#light'),evening?'dusk':'day',evening?'切换到白天':'切换到黄昏');
  };
  $('#eyes').onclick=()=>setMode(groundMode==='eyes'?'follow':'eyes');
  $('#aerial').onclick=()=>setMode(mode==='air'?groundMode:'air');
  if(!document.fullscreenEnabled)$('#expand').hidden=true;
  $('#expand').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{hint('当前窗口不支持全屏')}
  };
  document.addEventListener('fullscreenchange',()=>icon($('#expand'),'full',document.fullscreenElement?'退出全屏':'全屏'));
  $('#sound').onclick=toggleSound;
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||manual.open)return;
    if(atlas.open){if(e.code==='KeyM'&&!e.repeat)atlas.close();return}
    if(e.code.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    keys.add(e.code);dirty=true;
    if(e.code==='KeyM')$('#location').click();
    if(e.code==='KeyV')$('#eyes').click();
    if(e.code==='KeyF')$('#aerial').click();
    if(e.code==='KeyH')document.body.classList.toggle('clear');
    if(e.code==='Escape')document.body.classList.remove('clear');
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',reset);
  const joy=$('#joystick');
  function drag(e){
    if(e.pointerId!==stickID)return;
    const b=joy.getBoundingClientRect();stick.set((e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5).multiplyScalar(3.12).clampLength(0,1);
    $('#joystick i').style.transform=`translate(${stick.x*36}px,${stick.y*36}px)`;dirty=true;
  }
  joy.onpointerdown=e=>{stickID=e.pointerId;joy.setPointerCapture(e.pointerId);drag(e)};
  joy.onpointermove=drag;
  joy.onlostpointercapture=e=>{if(e.pointerId===stickID){stickID=null;stick.set(0,0);$('#joystick i').style.transform=''}};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
  canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,e);dirty=true;
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY;
    if(pointers.size===2){
      const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
      const range=p=>Math.hypot(other.clientX-p.clientX,other.clientY-p.clientY);
      adjustZoom((range(prev)-range(e))*.003);return;
    }
    const v=e.pointerType==='touch'?.005:.004;
    if(mode==='air'){flightYaw-=dx*v;elevation=clamp(elevation+dy*v,.26,1.52)}
    else{yaw-=dx*v;pitch=clamp(pitch-dy*v,-1.04,mode==='eyes'?1.14:.69)}
  };
  function adjustZoom(factor){
    if(mode==='air')distance=clamp(distance*Math.exp(factor),136,470);
    else zoom=clamp(zoom*Math.exp(factor),3.6,9);dirty=true;
  }
  canvas.addEventListener('wheel',e=>{e.preventDefault();adjustZoom(clamp(e.deltaY*.0015,-.35,.35))},{passive:false});
}
// All sounds are synthesised locally. Never create an audio context before a gesture.
let audio,muted=true,noise,chirps;
function burst(t,frequency,amplitude,duration,chirp=false){
  const v=audio.createGain();v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(amplitude,t+.013);v.gain.exponentialRampToValueAtTime(.0001,t+duration);v.connect(audio.destination);
  let src;
  if(chirp){src=audio.createOscillator();src.frequency.setValueAtTime(frequency,t);src.frequency.exponentialRampToValueAtTime(frequency*1.38,t+.09);src.frequency.exponentialRampToValueAtTime(frequency*.96,t+duration);src.connect(v)}
  else{src=audio.createBufferSource();src.buffer=noise;const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=frequency;src.connect(f).connect(v)}
  src.start(t);src.stop(t+duration+.01);
}
function birds(){
  if(muted)return;
  const t=audio.currentTime; for(let i=0;i<3;i++)burst(t+i*.18,1900+Math.random()*500,.017,.2,true);
  chirps=setTimeout(birds,4000+Math.random()*5500);
}
async function toggleSound(){
  if(!audio){
    audio=new AudioContext();noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
    const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    const air=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
    air.buffer=noise;air.loop=true;filter.type='lowpass';filter.frequency.value=560;gain.gain.value=.066;
    air.connect(filter).connect(gain).connect(audio.destination);air.start();
  }
  muted=!muted;clearTimeout(chirps);
  if(muted)await audio.suspend();else{await audio.resume();birds()}
  icon($('#sound'),muted?'mute':'volume',muted?'开启环境声':'关闭环境声');
}
function walk(dt,t){
  const down=(...codes)=>Number(codes.some(c=>keys.has(c)));
  const turn=down('ArrowLeft')-down('ArrowRight');
  if(mode==='air'){flightYaw+=turn*dt;return}
  yaw+=turn*dt*1.92;
  const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-stick.y, r=down('KeyD')-down('KeyA')+stick.x;
  const fast=!!down('ShiftLeft','ShiftRight')||stick.length()>.94;
  direction.set(r*Math.cos(yaw)-f*Math.sin(yaw),0,-f*Math.cos(yaw)-r*Math.sin(yaw)).clampLength(0,1);
  const speed=direction.length()*(fast?9.15:4.05);
  let moved=false;
  if(speed>.13){
    const to=Math.atan2(-direction.x,-direction.z);
    facing+=Math.atan2(Math.sin(to-facing),Math.cos(to-facing))*(1-Math.exp(-dt*16));
    const n=Math.ceil(dt*speed/.14);direction.normalize().multiplyScalar(dt*speed/n);
    for(let i=0;i<n;i++){
      for(const k of ['x','z']){
        if(Math.abs(direction[k])<.00001)continue;
        player[k]+=direction[k];
        if(obstructed(player.x,player.z))player[k]-=direction[k];else moved=true;
      }
    }
    if(moved){const last=Math.floor(phase/PI);phase+=dt*(fast?13.3:9.2);if(!muted&&Math.floor(phase/PI)>last)burst(audio.currentTime,fast?630:475,.27,.16)}
  }
  pace+=((moved?1:0)-pace)*(1-Math.exp(-dt*14));
  character.avatar.position.copy(player);character.avatar.rotation.y=facing;character.update(t,phase,pace,fast);
}
function placeCamera(){
  const air=mode==='air';scene.fog.density=air?.00094:.0039;character.avatar.visible=mode==='follow';
  if(air){
    const d=distance*Math.max(1,.84/camera.aspect)**.64;
    const radius=Math.min(d,535)*Math.cos(elevation);
    camera.position.set(-27+Math.sin(flightYaw)*radius,Math.min(d,535)*Math.sin(elevation),Math.cos(flightYaw)*radius);
    camera.lookAt(-27,0,0);return;
  }
  if(mode==='eyes'){
    camera.position.set(player.x,1.66+(reduced?0:pace*.024*Math.sin(phase*2)),player.z);
    camera.rotation.set(pitch,yaw,0,'YXZ');return;
  }
  // Sweep from the shoulders to the camera, stopping in front of walls and decks.
  const rise=.143-Math.sin(pitch)*.975, dx=Math.sin(yaw),dz=Math.cos(yaw);
  let d=0;
  for(let i=.16;i<=zoom+.001;i+=.16){
    const y=1.49+rise*i;
    if(y<.37||obstructed(player.x+dx*i,player.z+dz*i,.19,y-.21,y+.21))break;
    d=i;
  }
  character.avatar.visible=d>2.8;
  camera.position.set(player.x+dx*d,1.49+rise*d,player.z+dz*d);
  camera.rotation.set(pitch,yaw,0,'YXZ');
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  // Keep both ends of the inscription in the frame on narrow phones.
  camera.fov=camera.aspect<.78?Math.min(99,Math.max(74,2*Math.atan(.475/camera.aspect)*180/PI)):mode==='eyes'?61:58;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2350000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
let last=0;
function draw(ms){
  requestAnimationFrame(draw);
  if(document.hidden||atlas.open||manual.open)return;
  const elapsed=ms-last;
  if(!dirty&&!keys.size&&!stick.length()&&pace<.01&&(reduced||elapsed<64))return;
  last=ms;dirty=false;walk(Math.min(.08,elapsed*.001),ms*.001);placeCamera();
  const key=[Math.round(player.x*4),Math.round(player.z*4),Math.round(yaw*60)].join('/');
  if(key!==lastMap){drawMap($('#mini'),true);$('#location b').textContent=locationName();lastMap=key}
  lights.sky.position.copy(camera.position);
  if(!reduced)for(const update of animators)update(ms*.001);
  renderer.render(scene,camera);
}
export async function start(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  await Promise.all([resources(),document.fonts.load('32px Brush')]);
  await loadSculpt();lights=environment(renderer);grounds();buildings();bake();character=student();
  resize();window.addEventListener('resize',resize);controls();visit(0);
  document.addEventListener('visibilitychange',()=>{reset();dirty=true;if(audio&&!muted)document.hidden?audio.suspend():audio.resume()});
  canvas.addEventListener('webglcontextrestored',()=>{dirty=true;renderer.shadowMap.needsUpdate=true});
  draw(performance.now());document.body.classList.add('ready');
  if(matchMedia('(pointer:coarse)').matches)hint('左手推摇杆，右手滑动看四周');
}
