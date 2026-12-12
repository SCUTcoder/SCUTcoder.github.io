const canvas = document.querySelector('canvas');
const screenCtx = canvas.getContext('2d', { alpha: false });
const scene = document.createElement('canvas');
const ctx = scene.getContext('2d', { willReadFrequently: true, alpha: false });
const root = document.documentElement;
const chapters = [...document.querySelectorAll('section')];
const last = chapters.length - 1;
const next = document.querySelector('#next');
const motion = document.querySelector('#motion');
const music = document.querySelector('#music');
const san = document.querySelector('.san span');
const clock = document.querySelector('time');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const art = {};
const clamp = x => Math.min(1, Math.max(0, x));
function ramp(a, b, x) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}
let width, height, tall, horizon, home, size, backdrop, depth = 0;
let quiet = still.matches, sound, playing = false, cursorX = 0, cursorY = 0;
let frame = 0, previous = -100;
function resize() {
  const ratio = innerWidth / innerHeight;
  tall = ratio < 0.8;
  width = tall ? 240 : 640;
  height = tall ? 400 : 360;
  horizon = Math.round(height * 0.61);
  home = width / 2 + (tall ? 64 : 127);
  size = tall ? 85 : 120;
  scene.width = width;
  scene.height = height;
  ctx.imageSmoothingEnabled = false;
  canvas.width = Math.min(width, Math.max(tall ? 213 : 462, Math.round(height * ratio)));
  canvas.height = Math.min(height, Math.max(tall ? 345 : 285, Math.round(width / ratio)));
  screenCtx.imageSmoothingEnabled = false;
  root.style.height = `${innerHeight * (last + 1)}px`;
  backdrop = ctx.createLinearGradient(0, 0, 0, height);
  ['#354f90','#546ea9','#968fc1','#eb9299','#ffae6c','#fff3ad'].forEach((c,i) => backdrop.addColorStop(i * 0.114, c));
  update();
}
function update() {
  depth = clamp(scrollY / (root.scrollHeight - innerHeight));
  const position = depth * last;
  chapters.forEach((chapter,i) => {
    const distance = Math.abs(position - i);
    chapter.style.opacity = 1 - ramp(0.35, 0.55, distance);
    chapter.inert = distance > 0.5;
  });
  next.hidden = position > last - 0.55;
  next.firstChild.nodeValue = position < 0.5 ? '向下滚动' : '继续走';
  const sanity = Math.round(100 * (1 - depth ** 1.85));
  san.textContent = sanity;
  const minutes = Math.floor(6 + depth * 46);
  clock.textContent = depth > 0.88 ? '18:66' : `18:${String(minutes).padStart(2, '0')}`;
  sound?.setDepth(depth);
  requestDraw();
}
function setMotion(value) {
  quiet = value;
  motion.setAttribute('aria-pressed', quiet);
  motion.title = quiet ? '恢复画面动画' : '关闭晃动与动态干扰';
  motion.textContent = quiet ? '恢复动效' : '减弱动效';
  root.classList.toggle('quiet', quiet);
  requestDraw();
}
function walk(to) {
  window.scrollTo({ top: to * (root.scrollHeight - innerHeight) / last, behavior: quiet ? 'instant' : 'smooth' });
}
next.onclick = () => walk(Math.min(last, Math.round(depth * last) + 1));
document.querySelector('#replay').onclick = event => {
  event.preventDefault();
  window.scrollTo(0, 0);
};
motion.onclick = () => setMotion(!quiet);
still.onchange = () => setMotion(still.matches);
music.onclick = async () => {
  try {
    sound ??= musicBox();
    sound.setDepth(depth);
    await sound.play(!playing);
    playing = !playing;
    music.setAttribute('aria-pressed', playing);
    music.querySelector('span').textContent = playing ? '关闭音乐' : '开启音乐';
  } catch {
    music.querySelector('span').textContent = '音乐不可用';
    music.disabled = true;
  }
};
window.addEventListener('pointermove', e => {
  cursorX = e.clientX / innerWidth * 2 - 1;
  cursorY = e.clientY / innerHeight * 2 - 1;
});
document.addEventListener('visibilitychange', () => {
  if (playing) sound.play(!document.hidden);
  if (!document.hidden) requestDraw();
});

function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function disc(x,y,r,color) {
  for (let i = -r; i <= r; i++) {
    const a = Math.round(Math.sqrt(r*r - i*i));
    box(x-a,y+i,2*a+1,1,color);
  }
}
function glow(x,y,r,color) {
  const light = ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);
  light.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle = light;
  ctx.fillRect(x-r,y-r,2*r,2*r);
}
function eye(x, y, scale, t, seed) {
  const blink = quiet ? 1 : 1 - ramp(0.987, 1, Math.sin(seed + t*1.9));
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(scale,scale * Math.max(0.04,blink));
  ctx.drawImage(art.eye,-32,-20);
  const dx = quiet ? 0 : Math.round(cursorX*9 + Math.sin(t * 1.4 + seed)*1.5);
  const dy = quiet ? 0 : Math.round(cursorY*4);
  disc(dx,dy,11,'#22030a');
  disc(dx,dy,8,'#960e0c');
  disc(dx,dy,6,'#070207');
  box(dx-4,dy-5,3,3,'#fff7eb');
  ctx.restore();
}
function landscape(t) {
  const mid = width/2, tag = tall ? '-tall' : '';
  const dusk = ramp(0.03,0.58,depth);
  const sun = mid - (tall ? 23 : 31), sy = height*(0.45+dusk*0.13);
  box(0,0,width,height,backdrop);
  glow(sun,sy,104,'#ffe977dd');
  disc(sun,sy,tall ? 19 : 22,'#fffbd1');
  ctx.drawImage(art['clouds'+tag],Math.round(Math.sin(t*0.07)*6),0);
  if (depth < 0.36) {
    for (let i=0;i<5;i++) {
      const x = mid + 24 + i*10 + Math.sin(t*0.1)*17, y = height*0.38 + Math.sin(i*5+t*0.4)*4;
      const a = Math.round(Math.sin(t*4+i)*1.4);
      box(x-2,y+a,2,1,'#59324b');box(x,y,1,1,'#59324b');box(x+1,y+a,2,1,'#59324b');
    }
  }
  ctx.drawImage(art['valley'+tag],0,0);
  const h = Math.round(size * 103/124), left = home - Math.floor(size/2), top = horizon-h+4;
  ctx.drawImage(art.house,left,top,size,h);
  const wx = left + Math.round(size*0.31), wy = top + Math.round(h*0.45);
  glow(wx,wy,22,'#ffbd4fa6');glow(home+size*0.21,horizon-17,24,'#ffb93690');
  if (depth > 0.29) {
    ctx.globalAlpha = ramp(.29,.46,depth);
    disc(wx,wy-1,3,'#1a0a18');box(wx-2,wy,5,5,'#1a0a18');box(wx-4,wy+3,9,3,'#1a0a18');
    box(wx-1,wy-1,1,1,'#ffefbd');box(wx+1,wy-1,1,1,'#ffefbd');
    ctx.globalAlpha = 1;
  }
  ctx.drawImage(art['grass'+tag],0,0);
  if (depth < .45) {
    ctx.globalAlpha = 1-ramp(.33,.45,depth);
    const y = horizon + (tall ? 53 : 48) - Math.round(ramp(.02,.14,depth)*25);
    glow(mid,y+20,33,'#ffcd5277');
    for (let i=0;i<24;i++) {
      const v = y+14+Math.sin(i/5+t*2)*i*.22;
      box(mid+7+i,v,3,6,'#381c31');box(mid+7+i,v+1,2,4,i>16?'#fff3b1':'#f68c37');
    }
    ctx.drawImage(art.cat,mid-19,y-23+Math.round(Math.sin(t*2)*.6));
    ctx.globalAlpha = 1;
  }
  for (let i=0;i<60;i++) {
    const x = (i*107.31)%width + Math.sin(i+t*.42)*9, y = horizon-30 + (i*73)%167+Math.sin(t*.73+i)*8;
    ctx.globalAlpha = .5+.5*Math.sin(t*1.6+i);
    glow(x,y,5,'#ffdd4ea0');box(x,y,2,2,'#fff4ac');
  }
  ctx.globalAlpha = 1;
}

// Re-map the same pixels from amber to moonlight and finally to a red negative.
function develop() {
  if (depth < .015) return;
  const night = ramp(.015,.47,depth), red = ramp(.46,.76,depth);
  const photo = ctx.getImageData(0,0,width,height), pixels = photo.data;
  for(let i=0;i<pixels.length;i+=4) {
    const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
    const l = r*.3+g*.5+b*.2;
    const dark = Math.max(0, l-76);
    pixels[i] = (r+(dark*.38-r)*night)*(1-red) + red*(l-82)*1.65;
    pixels[i+1] = (g+(dark*.68-g)*night)*(1-red) + red*dark*.045;
    pixels[i+2] = (b+(dark*.78+18-b)*night)*(1-red) + red*(dark*.055+5);
  }
  ctx.putImageData(photo,0,0);
}
function haunting(t) {
  const mid = width/2;
  // Watchers spread through the trees before the final close-up.
  for(let i=0;i<36;i++) {
    const a = ramp(.44+i*.009,.53+i*.009,depth);
    if (a<=0) continue;
    const x = (Math.sin(i*71.3)*.47+.5)*width, y = 30+(i*97.3)%(height-54);
    ctx.globalAlpha = a*.87;
    eye(x,y,.16+(i%7)*.051,t,i*112);
  }
  ctx.globalAlpha=1;
  if (depth<.71) return;
  const appear = ramp(.71,.91,depth);
  ctx.globalAlpha = appear;
  box(0,0,width,height,'#090206');
  const scale = (tall ? .84 : 1) * (0.68 + .83*ramp(.72,1,depth));
  ctx.save();
  ctx.translate(mid,height*(.45-.14*appear));
  ctx.scale(scale,scale);
  ctx.drawImage(art.visitor,-130,-115);
  eye(-42,0,.82,t,3);eye(42,0,.82,t,3);
  ctx.restore();
  ctx.globalAlpha=1;
}
function draw(ms) {
  frame=0;
  if (!quiet && ms-previous<40) return requestDraw();
  previous=ms;
  const t = quiet ? 0 : ms/1000;
  const zoom = quiet ? 1 : 1+.11*ramp(0,.42,depth)+.48*ramp(.39,.7,depth)-.59*ramp(.72,.92,depth);
  const shake = quiet ? 0 : ramp(.52,1,depth);
  ctx.save();
  const anchor = home - size*.19;
  ctx.translate(anchor*(1-zoom),height*.48*(1-zoom));
  ctx.scale(zoom,zoom);
  if (depth < .91) landscape(t);
  ctx.restore();
  if (depth < .91) develop();
  haunting(t);
  const w = canvas.width, h = canvas.height;
  const offset = Math.round((width-w)/2), top = Math.round((height-h)*.48);
  screenCtx.fillStyle='#090206';screenCtx.fillRect(0,0,w,h);
  screenCtx.drawImage(scene,-offset,-top);
  if (shake>0) {
    for(let i=0;i<16;i++) {
      const y = Math.floor((Math.sin(i*3.1+t*3.7)+1)*h*.5);
      const dx = Math.round(Math.sin(t*19+i*2)*shake*12);
      screenCtx.drawImage(scene,offset,top+y,w,2+i%4,dx,y,w,2+i%4);
    }
  }
  const shade = screenCtx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#10091f88');shade.addColorStop(.18,'transparent');
  shade.addColorStop(.58,'transparent');shade.addColorStop(.83,`rgba(12,3,18,${.22+.56*ramp(0,.09,depth)})`);
  shade.addColorStop(1,'#100613ce');
  screenCtx.fillStyle=shade;screenCtx.fillRect(0,0,w,h);
  if (!quiet) requestDraw();
}
function requestDraw() {
  if (!frame && width && !document.hidden) frame = requestAnimationFrame(draw);
}
async function start() {
  const names = ['cat','house','eye','visitor','valley','clouds','grass','valley-tall','clouds-tall','grass-tall'];
  await Promise.all(names.map(async name => {
    const image = new Image();
    image.src = `${name}.png`;
    await image.decode();
    art[name]=image;
  }));
  root.classList.add('playing');
  setMotion(quiet);
  resize();
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',update,{passive:true});
}
start();
