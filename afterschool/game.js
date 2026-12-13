(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const view = $('game'),
    g = view.getContext('2d', { alpha: false }),
    sheet = $('sheet'),
    content = $('content');
  const images = {},
    keys = new Set(),
    clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const player = { x: 1664, y: 287, dir: 0, step: 0 },
    cam = { x: 0, y: 0 },
    stick = { x: 0, y: 0, id: null };
  let inside = false,
    dusk = false,
    t = 0,
    moving = false,
    stride = 0,
    trail = [],
    nearby = null,
    noticeUntil = 0,
    race = null;
  let tick = 0,
    lastStep = 0,
    activeGame = null,
    gameClock = 0,
    transition = 0,
    serial = 0,
    drawnTime = 0;
  const saves = 'after-school-xili-1';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(saves)) || {};
  } catch {}
  const earned = new Set(
    (Array.isArray(saved.pages) ? saved.pages : []).filter((i) => Number.isInteger(i) && i >= 0 && i < 6),
  );
  let mailed = earned.size === 6 && saved.mailed,
    muted = true,
    sound,
    beat = 0,
    nextBeat = 0;
  function store() {
    $('progress').textContent = `${earned.size}/6`;
    try {
      localStorage.setItem(saves, JSON.stringify({ pages: [...earned], mailed }));
    } catch {
      tip('浏览器无法保存，下次打开会重新开始。');
    }
  }
  function tip(s, sec = 2.4) {
    $('tip').textContent = s;
    $('tip').classList.add('show');
    noticeUntil = t + sec;
  }
  function tone(m, d = 0.19, vol = 0.08, kind = 'triangle', delay = 0) {
    if (!sound || muted) return;
    const o = sound.createOscillator(),
      a = sound.createGain(),
      now = sound.currentTime + delay;
    o.type = kind;
    o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    a.gain.setValueAtTime(0.00001, now);
    a.gain.exponentialRampToValueAtTime(vol, now + 0.014);
    a.gain.exponentialRampToValueAtTime(0.00001, now + d);
    o.connect(a).connect(sound.destination);
    o.start(now);
    o.stop(now + d + 0.03);
  }
  function listen() {
    try {
      sound ??= new AudioContext();
      if (sound.state === 'suspended') sound.resume();
    } catch {
      tip('当前浏览器暂不支持声音。');
    }
  }
  function music() {
    listen();
    if (!sound) return;
    muted = !muted;
    nextBeat = sound.currentTime + 0.1;
    $('sound').setAttribute('aria-pressed', String(!muted));
    $('sound').title = (muted ? '打开' : '关闭') + '音乐（N）';
    $('sound').firstElementChild.src = muted ? 'mute.png' : 'music.png';
    if (!muted) tone(76, 0.45);
  }
  const chords = [
    [48, 55, 64, 67],
    [47, 55, 62, 67],
    [45, 52, 60, 64],
    [43, 52, 59, 64],
    [41, 48, 57, 64],
    [40, 48, 55, 60],
    [41, 48, 57, 62],
    [43, 50, 59, 65],
  ];
  const tune = [
    76, 0, 74, 72, 0, 67, 69, 0, 71, 74, 0, 79, 0, 76, 74, 0, 72, 0, 69, 67, 0, 64, 67, 69, 71, 0, 0, 67, 0,
    0, 0, 0, 69, 0, 72, 76, 0, 79, 81, 0, 79, 0, 76, 72, 0, 67, 0, 0, 65, 69, 0, 72, 76, 0, 74, 0, 71, 0, 74,
    72, 0, 0, 0, 0,
  ];
  function score() {
    if (muted || !sound || document.hidden || activeGame?.name === 'piano') return;
    const now = sound.currentTime;
    if (nextBeat < now - 0.15) nextBeat = now;
    while (nextBeat < now + 0.12) {
      let n = beat % 64,
        ch = chords[Math.floor(n / 8)],
        delay = nextBeat - now;
      if (n % 4 === 0) tone(ch[0] - 12, 1.3, 0.066, 'sine', delay);
      tone(ch[[1, 2, 3, 2, 1, 2, 3, 2][n % 8]], 0.87, 0.034, 'triangle', delay);
      if (tune[n]) tone(tune[n], 0.65, 0.041, 'sine', delay);
      beat++;
      nextBeat += dusk ? 0.326 : 0.273;
    }
  }
  const places = [
    ['三实石广场', 1664, 287],
    ['教学楼', 1664, 212],
    ['图书馆', 1994, 220],
    ['园中园', 1134, 362],
    ['宿舍楼', 725, 241],
    ['篮球场', 293, 304],
    ['蓝跑道', 357, 544],
    ['游泳池', 810, 549],
    ['体育馆', 1156, 718],
    ['艺术楼', 1571, 737],
    ['东门', 2014, 712],
    ['毕业信箱', 1716, 312],
  ];
  const stories = [
    [
      '合照',
      'camera',
      0,
      '三实石广场',
      '三实石前，同桌举着相机喊：“靠近一点！”\n毕业照洗出来，大家的肩膀都挨着。',
    ],
    [
      '粉笔字',
      'paper',
      1,
      '教学楼的教室',
      '黑板擦已经洗干净了。值日生把“明天见”留在了最右边，谁也没舍得擦。',
    ],
    [
      '小橘',
      'cat',
      3,
      '园中园',
      '它听见校服口袋里塑料袋的声音就跑过来。今天没有小鱼干，它也陪我坐到了天黑。',
    ],
    ['空心球', 'ball', 5, '篮球场', '篮球穿过篮网。说好最后一球就回去，也不知道是谁，又把球传了回来。'],
    ['最后一圈', 'shoe', 6, '蓝跑道', '最后一圈，前面跑得最快的那个，忽然开始倒着跑。原来他在等我。'],
    ['下课铃', 'note', 9, '艺术楼琴房', '隔壁琴房把下课铃弹慢了半拍。楼道里的脚步声，也跟着慢了下来。'],
  ];
  const point = (x, y, label, run, who = -1, stamp = -1, range = 33) => ({
    x,
    y,
    label,
    run,
    who,
    stamp,
    range,
  });
  const outdoor = [
    point(1637, 282, '找同桌合照', photo, 1, 0, 40),
    point(1664, 201, '进教室', enter, -1, 1, 25),
    point(1158, 349, '摸摸小橘', () => award(2), -2, 2, 38),
    point(293, 276, '投一球', hoops, 2, 3, 46),
    point(338, 555, '跑一圈', startRun, 3, 4),
    point(1571, 711, '去琴房合奏', piano, 1, 5, 44),
    point(1716, 289, '毕业信箱', mail, -1, -1, 25),
    point(
      1996,
      209,
      '借一本书',
      () => say('图书管理员', '书里夹着一枚晒干的叶子，背面写着：“看完这本书的夏天，我十七岁。”', 4),
      4,
    ),
    point(
      722,
      213,
      '和室友聊天',
      () => say('上铺的阿浩', '你那件校服我收了啊，挂在你床头。明天早上记得叫我，别光拍床板。', 2),
      2,
    ),
    point(
      809,
      526,
      '和泳队同学聊天',
      () => say('泳队的阿澄', '摘了泳镜才发现，下雨了。要不要一起走？我书包里还有一把伞。', 3),
      3,
    ),
    point(
      1154,
      701,
      '听体育委员说',
      () => say('体育委员', '上学期借的那副球拍终于找到了，在器材室最后一排。要不，再打一局？', 4),
      4,
    ),
    point(
      2028,
      694,
      '和同学道别',
      () => say('骑车回家的同学', '走啦！明天早上我还在这儿等你。\n说好了，这回换你带早餐。', 3),
      3,
    ),
    point(
      1658,
      244,
      '读三实石',
      () => say('三实石', '真实，扎实，朴实。\n石头旁边有一排小字，是我们比身高时画下的横线。'),
      -1,
      -1,
      19,
    ),
    ...campus.objects
      .filter((o) => o[0] === 'soda')
      .map(([, x, y]) =>
        point(x, y, '买冰汽水', () => {
          tone(86, 0.08);
          tone(83, 0.26, 0.05, 'sine', 0.14);
          tip('咔哒！橘子汽水冰得刚刚好。');
        }),
      ),
  ];
  const indoor = [
    point(204, 99, '读黑板上的字', () => award(1), -1, 1, 44),
    point(203, 296, '走出教室', leave, -1, -1, 31),
    point(
      127,
      171,
      '和同学聊天',
      () => say('值日生', '你看，黑板上还有昨天的日期。今天谁也没想起来改。', 3),
      3,
    ),
  ];
  const walkers = [
    [1489, 263, 41, 2],
    [1789, 315, 37, 3],
    [1588, 369, 77, 4],
    [1834, 208, 23, 1],
    [1975, 312, 54, 2],
    [1564, 444, 120, 3],
    [1432, 442, 84, 1],
    [1925, 585, 60, 4],
    [1082, 455, 96, 2],
    [818, 271, 61, 3],
    [640, 363, 45, 1],
    [255, 449, 132, 4],
    [453, 309, 53, 3],
    [155, 288, 42, 1],
    [246, 807, 58, 2],
    [208, 715, 42, 4],
    [879, 456, 62, 1],
    [1094, 780, 75, 2],
    [538, 943, 108, 2],
    [1568, 810, 149, 4],
    [1853, 649, 30, 1],
  ];
  const roomWalls = [[161, 99, 88, 24]];
  for (let x of [33, 86, 163, 216, 292, 345]) for (let y of [146, 192, 238]) roomWalls.push([x, y, 40, 23]);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function nearest() {
    if (race) return null;
    return (inside ? indoor : outdoor)
      .filter((a) => dist(a, player) < a.range)
      .sort((a, b) => dist(a, player) - dist(b, player))[0];
  }
  function seek() {
    const next = nearest();
    if (next === nearby) return;
    nearby = next;
    $('action').hidden = !nearby;
    if (next) $('action').lastElementChild.textContent = next.label;
  }
  function interact() {
    if (!sheet.open && nearby) {
      stop();
      nearby.run();
    }
  }
  function enter() {
    inside = true;
    jump(204, 273, 2);
    tip('值日生还没走，去黑板前看看。');
  }
  function leave() {
    inside = false;
    jump(1664, 215, 0);
  }
  function stop() {
    keys.clear();
    trail = [];
    resetStick();
    player.step = 0;
    moving = false;
  }
  function jump(x, y, dir = 0) {
    stop();
    player.x = x;
    player.y = y;
    player.dir = dir;
    resize();
    transition = reduce ? 0 : 0.26;
    seek();
    locationLabel();
  }
  function travel(i) {
    hide();
    if (race) finishRun(false);
    inside = false;
    jump(places[i][1], places[i][2]);
    tip(places[i][0], 1.25);
  }
  function locationLabel() {
    let label = '高三教室';
    if (!inside) {
      const p = player;
      let shortest = Infinity;
      for (const [name, x, y] of places.slice(0, -1)) {
        const dd = Math.hypot(p.x - x, p.y - y);
        if (dd < shortest) {
          label = name;
          shortest = dd;
        }
      }
      if (p.x < 610 && p.y > 496) label = '蓝跑道';
      else if (p.y > 416 && p.y < 497) label = '林荫大道';
      else if (p.x > 1370 && p.x < 1900 && p.y > 235 && p.y < 416) label = '三实石广场';
    }
    if ($('where').textContent !== label) $('where').textContent = label;
  }
  function switchLight() {
    dusk = !dusk;
    drawnTime = -1;
    $('sun').src = dusk ? 'moon.png' : 'sun.png';
    $('weather').textContent = dusk ? '暮' : '晴';
    tone(dusk ? 60 : 72);
    tip(dusk ? '路灯亮了。' : '又是一个晴天。', 1.6);
  }
  // Navigation grid and the real-time controller share exactly the same foot box.
  const gridCache = {};
  function solid(x, y) {
    if (inside ? x < 14 || x > 394 || y < 100 || y > 297 : x < 34 || x > 2085 || y < 195 || y > 973)
      return true;
    return (inside ? roomWalls : campus.walls).some(
      ([a, b, w, h]) => x >= a - 5 && x <= a + w + 5 && y >= b - 1 && y <= b + h + 3,
    );
  }
  function grid() {
    const u = inside ? 0 : 1;
    if (gridCache[u]) return gridCache[u];
    const width = inside ? 103 : 531,
      height = inside ? 78 : 257,
      free = new Uint8Array(width * height);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) free[i + j * width] = +!solid(i * 4, j * 4);
    return (gridCache[u] = { width, height, free });
  }
  function pathTo(x, y) {
    const { width: w, free } = grid(),
      queue = new Int32Array(free.length),
      prev = new Int32Array(free.length).fill(-1);
    const src = Math.round(player.y / 4) * w + Math.round(player.x / 4);
    let head = 0,
      tail = 1,
      best = src,
      score = Infinity;
    prev[src] = src;
    queue[0] = src;
    while (head < tail) {
      let id = queue[head++],
        u = id % w,
        v = Math.floor(id / w),
        d = (u * 4 - x) ** 2 + (v * 4 - y) ** 2;
      if (d < score) {
        score = d;
        best = id;
        if (d <= 8) break;
      }
      for (const delta of [-w, w, -1, 1, -w - 1, -w + 1, w - 1, w + 1]) {
        let a = id + delta;
        if (!free[a] || prev[a] !== -1) continue;
        if (Math.abs(delta) > 1 && Math.abs(delta) !== w) {
          let dy = Math.sign(delta) * w;
          if (!free[id + dy] || !free[id + delta - dy]) continue;
        }
        prev[a] = id;
        queue[tail++] = a;
      }
    }
    const result = [];
    for (let k = best; k !== src; k = prev[k]) result.push({ x: (k % w) * 4, y: Math.floor(k / w) * 4 });
    return result;
  }
  function move(dt) {
    let x =
      stick.x +
      Number(keys.has('ArrowRight') || keys.has('KeyD')) -
      Number(keys.has('ArrowLeft') || keys.has('KeyA'));
    let y =
      stick.y +
      Number(keys.has('ArrowDown') || keys.has('KeyS')) -
      Number(keys.has('ArrowUp') || keys.has('KeyW'));
    const manual = x || y;
    if (manual) trail = [];
    let run =
      keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.78 || !manual;
    if (trail.length) {
      const p = trail.at(-1);
      x = p.x - player.x;
      y = p.y - player.y;
    }
    const len = Math.hypot(x, y),
      speed = run ? 128 : 75,
      delta = manual ? dt * speed : Math.min(len, dt * speed);
    moving = false;
    if (len > 0.02) {
      player.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 0 : 2;
      const n = Math.max(1, Math.ceil(delta / 1.8));
      for (let i = 0; i < n; i++) {
        const a = player.x + ((x / len) * delta) / n,
          b = player.y + ((y / len) * delta) / n;
        if (x && !solid(a, player.y)) {
          player.x = a;
          moving = true;
        }
        if (y && !solid(player.x, b)) {
          player.y = b;
          moving = true;
        }
      }
      if (moving) {
        stride += delta;
        player.step = Math.floor(stride / 6) % 4;
        if (stride - lastStep > 13) {
          lastStep = stride;
          tone(40 + (Math.floor(stride) % 4), 0.057, 0.028, 'triangle');
        }
      }
    }
    if (!moving) player.step = 0;
    if (trail.length) {
      if (dist(player, trail.at(-1)) < 0.6) trail.pop();
      else if (!moving) trail = [];
    }
    seek();
    if (race) updateRun(dt);
    locationLabel();
  }
  function resize() {
    let w = innerWidth,
      h = innerHeight,
      scale = Math.max(1.35, Math.min(w / 260, h / 380)),
      size = Math.max(scale, w / 940, h / 560);
    if (w / h < 0.85) size = Math.max(w / 265, h / 514);
    if (h < 520 && w > h) size = Math.max(w / 625, h / 290);
    if (inside) size = Math.max(w / 540, h / 415);
    if (!inside) size = Math.max(size, w / 1050, h / 630);
    view.width = Math.ceil(w / size);
    view.height = Math.ceil(h / size);
    g.imageSmoothingEnabled = false;
    follow(1);
  }
  function follow(f) {
    const w = view.width,
      h = view.height;
    const ax = inside && w >= 408 ? (408 - w) / 2 : clamp(player.x - w / 2, 0, (inside ? 408 : campus.w) - w);
    const ay =
      inside && h >= 306
        ? (306 - h) / 2
        : clamp(player.y - h * (inside ? 0.58 : race ? 0.5 : 0.737), 0, (inside ? 306 : campus.h) - h);
    cam.x += (ax - cam.x) * f;
    cam.y += (ay - cam.y) * f;
  }
  // Draw the world in pixel coordinates. Windows and street lamps light up at dusk.
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function shadow(x, y, w = 9) {
    rect(x - w, y - 3, w * 2, 3, '#452d4159');
    rect(x - w + 3, y, w * 2 - 5, 1, '#452d4145');
  }
  function mark(x, y, playerMark = false) {
    y = Math.round(y + (reduce ? 0 : Math.sin(t * 4) * 1.5));
    if (playerMark) {
      for (let i = 0; i < 6; i++) {
        rect(x - 6 + i, y + i, 13 - i * 2, 2, '#243248');
      }
      for (let i = 0; i < 4; i++) rect(x - 4 + i, y + i + 1, 9 - i * 2, 1, '#ffde4b');
    } else {
      rect(x - 4, y - 1, 10, 14, '#493449');
      rect(x - 6, y + 1, 14, 10, '#493449');
      rect(x - 3, y, 8, 12, '#fff3ad');
      rect(x - 5, y + 2, 12, 8, '#ffe164');
      rect(x - 1, y + 1, 3, 6, '#a8452a');
      rect(x - 1, y + 8, 3, 2, '#a8452a');
      rect(x, y + 12, 1, 2, '#493449');
    }
  }
  function halo(x, y, r, c) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, c);
    light.addColorStop(1, '#ff993000');
    g.fillStyle = light;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function render() {
    let w = view.width,
      h = view.height,
      cx = Math.round(cam.x),
      cy = Math.round(cam.y),
      objects = [];
    g.save();
    g.translate(-cx, -cy);
    const visible = (x, y, pad = 120) =>
      x >= cx - pad && x <= cx + w + pad && y >= cy - 5 && y <= cy + h + pad;
    if (inside) {
      rect(cx, cy, w, h, '#233248');
      g.drawImage(images.room, 0, 0);
    } else {
      g.drawImage(images.campus, 0, 0);
      if (!reduce) {
        for (let j = 0; j < 6; j++) {
          let a = Math.round((j * 39 + t * 13) % 2230),
            x = 1480 + (a % 420),
            y = 18 + Math.round(4 * Math.sin(t * 0.9 + j)) + j * 4;
          let f = Math.round(Math.sin(t * 5 + j));
          rect(x, y, 2, 1, '#394b62');
          rect(x + 2, y + f, 2, 1, '#394b62');
          rect(x - 2, y + f, 2, 1, '#394b62');
        }
        for (let k = 0; k < 87; k++) {
          let x = k % 2 ? 724 + ((k * 59 + t * 5) % 185) : 1090 + ((k * 63 + t * 6) % 133),
            y = k % 2 ? 589 + ((k * 37) % 304) : 247 + ((k * 43) % 53);
          rect(x, y, Math.max(1, Math.floor(5 + Math.sin(k + t) * 4)), 1, '#edffdbb0');
        }
      }
      for (const [key, x, y] of campus.objects) {
        if (!visible(x, y)) continue;
        objects.push({ x, y, key });
      }
      for (const [i, [a, y, range, who]] of walkers.entries()) {
        const v = (reduce ? 0 : t * 0.46) + i * 4.16,
          x = a + Math.round(Math.sin(v) * range),
          dir = Math.cos(v) > 0 ? 1 : 3;
        if (visible(x, y, 38)) objects.push({ x, y, dir, who, step: reduce ? 0 : Math.floor(t * 8 + i) % 4 });
      }
      if (race) {
        for (let i = 0; i < lap.length; i++) {
          const [x, y] = lap[i];
          rect(x - 11, y - 1, 23, 3, i < race.next ? '#4c6d7a' : '#fff6b9');
          if (i === race.next) {
            halo(x, y, 28, '#ffcf35d9');
            mark(x, y - 24);
          }
        }
      }
    }
    for (const p of inside ? indoor : outdoor) if (p.who !== -1 && visible(p.x, p.y)) objects.push(p);
    objects.push({ ...player, who: 0 });
    if (trail.length) {
      for (let i = 0; i < trail.length; i += 4) rect(trail[i].x - 1, trail[i].y - 1, 3, 3, '#fff4c6');
      mark(trail[0].x, trail[0].y - 10, true);
    }
    for (const o of objects.sort((a, b) => a.y - b.y)) {
      let { key, x, y } = o;
      if (key) {
        let [u, v, b, h] = campus.props[key];
        g.save();
        if (y > player.y && Math.abs(x - player.x) < b / 2 + 6 && y - player.y < h + 8) g.globalAlpha = 0.4;
        g.drawImage(images.props, u, v, b, h, x - Math.floor(b / 2), y - h, b, h);
        g.restore();
      } else {
        shadow(x, y);
        if (o.who === -2) art.cat(g, x, y, t);
        else art.person(g, x, y, o.who, o.dir || 0, o.step || 0, reduce ? 0 : t);
        if (o.stamp === 3) art.ball(g, x + 10, y - 6 - Math.abs(Math.sin(t * 4)) * 9);
        if (o.stamp === 0) {
          rect(x - 6, y - 14, 10, 6, '#1f3243');
          rect(x - 3, y - 13, 4, 4, '#95cbd7');
        }
      }
    }
    if (dusk) {
      rect(cx, cy, w, h, inside ? '#fc7b421e' : '#ed742235');
      rect(cx, cy, w, h, inside ? '#313e6137' : '#392d6668');
      if (!inside) {
        for (const [x, y] of campus.lights)
          if (visible(x, y) && x % 7 !== 0) {
            rect(x, y, 4, 9, '#ffd075b3');
            rect(x + 7, y, 4, 9, '#ffeb90ac');
          }
        for (const o of objects)
          if (o.key === 'lamp') {
            halo(o.x, o.y - 47, 34, '#ffba47a6');
            rect(o.x - 3, o.y - 51, 7, 8, '#fff8ac');
            halo(o.x, o.y, 28, '#ffce6244');
          }
      }
    }
    if (!reduce && !inside) {
      for (let i = 0; i < 65; i++) {
        const x =
          cx +
          ((((i * 113 + t * (5 + (i % 7)) + Math.sin(t * 1.67 + i) * 6 - cx * 0.3) % (w + 28)) + w + 28) %
            (w + 28)) -
          14;
        const y = cy + ((((i * 157 + t * (10 + (i % 7)) - cy * 0.37) % (h + 32)) + h + 32) % (h + 32)) - 16;
        if (y < 147) continue;
        if (dusk) rect(x, y, 2, 2, Math.sin(i + t * 2) > 0 ? '#fffa79' : '#ffffbb5e');
        else if (i % 4 === 0) {
          rect(x, y, 3, 1, '#f9c640');
          rect(x + 1, y - 1, 1, 1, '#c2972b');
        } else rect(x, y, 1, 1, '#fffccecf');
      }
    }
    for (const p of inside ? indoor : outdoor) {
      if (race || !visible(p.x, p.y, 56)) continue;
      if ((p.stamp >= 0 && !earned.has(p.stamp)) || (p.run === mail && earned.size === 6 && !mailed))
        mark(p.x, p.y - (p.who >= 0 ? 48 : p.who === -2 ? 33 : p.run === mail ? 49 : 36));
      else if (p === nearby) rect(p.x - 2, p.y - 33, 4, 4, '#fffaaf');
    }
    mark(Math.round(player.x), Math.round(player.y) - 40, true);
    if (race) {
      const [x, y] = lap[race.next];
      const a = Math.atan2(y - player.y, x - player.x);
      g.save();
      g.translate(Math.round(player.x + Math.cos(a) * 28), Math.round(player.y - 12 + Math.sin(a) * 28));
      g.rotate(a);
      g.fillStyle = '#fff093';
      g.strokeStyle = '#233248';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(6, 0);
      g.lineTo(-5, 6);
      g.lineTo(-3, 0);
      g.lineTo(-5, -6);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    if (transition > 0) rect(cx, cy, w, h, `rgba(255,245,191,${transition * 3.5})`);
    g.restore();
  }
  function openPanel(title, mode = '') {
    stop();
    noticeUntil = 0;
    $('tip').classList.remove('show');
    serial++;
    activeGame = null;
    sheet.className = 'panel ' + mode;
    $('heading').textContent = title;
    content.replaceChildren();
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  function hide() {
    activeGame = null;
    serial++;
    sheet.close();
    stop();
    view.focus({ preventScroll: true });
    seek();
  }
  function add(tag, txt, klass = '', parent = content) {
    const el = document.createElement(tag);
    el.className = klass;
    if (txt) el.textContent = txt;
    parent.append(el);
    return el;
  }
  function button(label, fn, parent = content, klass = '') {
    const el = add('button', label, 'opt ' + klass, parent);
    el.onclick = fn;
    return el;
  }
  function portrait(canvas, who) {
    canvas.width = 26;
    canvas.height = 26;
    art.person(canvas.getContext('2d'), 13, 42, who, 0, 0, 0, 1.45);
  }
  function say(name, text, who = -1) {
    openPanel(name, 'story');
    const msg = add('div', '', 'message');
    if (who >= 0) portrait(add('canvas', '', '', msg), who);
    add('p', text, '', msg).style.whiteSpace = 'pre-line';
    button('继续散步', hide, content, 'go').focus();
  }
  function collect(i) {
    const fresh = !earned.has(i);
    earned.add(i);
    store();
    [72, 76, 79, 84].forEach((n, j) => tone(n, 0.45, 0.08, 'triangle', j * 0.095));
    return fresh;
  }
  function award(i) {
    const fresh = collect(i),
      s = stories[i];
    openPanel((fresh ? '收进纪念册 · ' : '') + s[0]);
    const msg = add('div', '', 'message');
    add('img', '', '', msg).src = s[1] + '.png';
    add('p', s[4], '', msg);
    if (earned.size === 6 && !mailed) add('p', '六页都齐了，去三实石旁的绿色信箱寄信吧。', 'note');
    let row = add('div', '', 'rows');
    button('翻开纪念册', album, row);
    button('继续散步', hide, row, 'go').focus();
  }
  function card(final = false) {
    let canvas = add('canvas');
    canvas.id = 'card';
    canvas.setAttribute('aria-label', final ? '三实石前的毕业照' : '和同桌的合照');
    canvas.width = 360;
    canvas.height = 264;
    let c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#fffef1';
    c.fillRect(0, 0, 360, 264);
    c.drawImage(images.campus, 1492, 40, 344, 212, 8, 8, 344, 212);
    for (const [key, x, y] of campus.objects
      .filter((o) => o[1] > 1460 && o[1] < 1865 && o[2] < 253)
      .sort((a, b) => a[2] - b[2])) {
      let [u, v, b, h] = campus.props[key];
      c.drawImage(images.props, u, v, b, h, x - 1484 - Math.floor(b / 2), y - 32 - h, b, h);
    }
    for (let [i, who] of (final ? [2, 3, 4, 0, 1, 2, 3] : [1, 0]).entries())
      art.person(c, (final ? 108 : 167) + i * 24, 219, who);
    c.font = '16px Recess,monospace';
    c.fillStyle = '#274253';
    c.textAlign = 'center';
    c.fillText(final ? '深圳二高   ·   毕业快乐，明天见！' : '二高，放学后！   /   三实石广场', 180, 247);
    return canvas;
  }
  function saveCard(canvas) {
    const big = document.createElement('canvas');
    big.width = 1440;
    big.height = 1056;
    const c = big.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(canvas, 0, 0, big.width, big.height);
    const link = document.createElement('a');
    link.href = big.toDataURL('image/png');
    link.download = '二高放学后.png';
    link.click();
  }
  function photo() {
    openPanel('同桌 · 快站过来！');
    const canvas = card();
    add('p', '“一、二、三！别眨眼啊。”');
    let row = add('div', '', 'rows');
    button('保存合照', () => saveCard(canvas), row);
    button(earned.has(0) ? '再看留言' : '收进纪念册', () => award(0), row, 'go');
  }
  function mail() {
    if (earned.size !== 6) {
      openPanel('毕业信箱');
      add('p', `留给未来的自己。纪念册还缺 ${6 - earned.size} 页，找到头顶有叹号的同学和地点吧。`);
      button('看看还缺哪几页', album);
      button('继续散步', hide, content, 'go');
      return;
    }
    if (!mailed) {
      openPanel('写给未来的我');
      add('p', '信封上只写了一句话。你想把哪一句寄给以后的自己？');
      for (const line of ['有空就回来走走。', '还记得那天的晚霞吗？', '下一次，换我等你。'])
        button(line, () => {
          mailed = line;
          store();
          if (!dusk) switchLight();
          [60, 64, 67, 72, 76, 79].forEach((n, j) => tone(n, 0.7, 0.06, 'triangle', j * 0.15));
          mail();
        });
      add('p', '这封信留在游戏里，只保存在这台设备上。', 'note');
      return;
    }
    openPanel('毕业快乐，明天见！');
    let c = card(true);
    add('p', `“${mailed}”`);
    add('p', '信落进箱底的那一刻，身后有人喊了你的名字。回过头，大家还站在三实石前。');
    const row = add('div', '', 'rows');
    button('保存毕业照', () => saveCard(c), row);
    button('再逛一会儿', hide, row, 'go');
  }
  function album() {
    openPanel(`毕业纪念册  ${earned.size}/6`);
    const row = add('div', '', 'rows');
    stories.forEach(([title, icon, i, loc], j) => {
      const done = earned.has(j),
        el = button('', () => (done ? award(j) : travel(i)), row, 'stamp' + (done ? '' : ' empty'));
      const img = add('img', '', '', el);
      img.src = icon + '.png';
      img.alt = '';
      add('span', title, '', el);
      add('small', done ? '已收集 · 重读' : loc + ' →', '', el);
    });
    if (earned.size === 6)
      button(mailed ? '重读毕业信' : '去毕业信箱', mailed ? mail : () => travel(11), content, 'go');
    else add('p', '点灰色图案前往对应地点，靠近叹号互动。进度会自动保存在本机。', 'note');
  }
  function atlas() {
    openPanel('校园地图', 'atlas');
    let m = add('canvas');
    m.id = 'atlas';
    m.width = 848;
    m.height = 410;
    const c = m.getContext('2d');
    c.drawImage(images.map, 0, 0);
    const x = (inside ? 1664 : player.x) * 0.4,
      y = (inside ? 207 : player.y) * 0.4;
    for (let i = 0; i < 6; i++)
      if (!earned.has(i)) {
        const p = outdoor.find((point) => point.stamp === i);
        c.fillStyle = '#49323c';
        c.fillRect(p.x * 0.4 - 8, p.y * 0.4 - 20, 17, 21);
        c.fillStyle = '#ffda53';
        c.fillRect(p.x * 0.4 - 6, p.y * 0.4 - 18, 13, 17);
        c.fillStyle = '#512d29';
        c.fillRect(p.x * 0.4 - 1, p.y * 0.4 - 16, 3, 8);
        c.fillRect(p.x * 0.4 - 1, p.y * 0.4 - 6, 3, 3);
      }
    for (const [r, col] of [
      [11, '#203252'],
      [9, '#fff'],
      [6, '#167bea'],
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
    m.onclick = (e) => {
      const box = m.getBoundingClientRect();
      const a = ((e.clientX - box.left) / box.width) * campus.w,
        b = ((e.clientY - box.top) / box.height) * campus.h;
      let id = 0,
        short = Infinity;
      places.forEach(([, x, y], i) => {
        const dd = Math.hypot(a - x, b - y);
        if (dd < short) {
          short = dd;
          id = i;
        }
      });
      travel(id);
    };
    add('p', '蓝点是你，叹号是还没收集的回忆。点地图或地名直接前往。', 'note');
    let row = add('div', '', 'rows');
    places.forEach(([name], i) => button(name, () => travel(i), row));
  }
  function menu() {
    openPanel('二高，放学后！');
    add('p', '穿回蓝白校服，在深圳二高走一走。毕业前，给自己留六段回忆，再去三实石旁寄一封信。');
    add('p', '方向键或 WASD 移动，Shift 跑步，空格互动。也可以点地面自动行走，手机拖动左下角摇杆。', 'note');
    add('p', 'M 地图，B 纪念册，T 切换光线，N 音乐。Esc 打开或关闭菜单。', 'note');
    let row = add('div', '', 'rows');
    button('继续散步', hide, row, 'go');
    button('回到三实石', () => travel(0), row);
    button(
      dusk ? '切到白天' : '切到黄昏',
      () => {
        hide();
        switchLight();
      },
      row,
    );
    if (document.fullscreenEnabled)
      button(
        document.fullscreenElement ? '退出全屏' : '全屏漫游',
        () => {
          hide();
          (document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
          ).catch(() => tip('浏览器暂不支持全屏'));
        },
        row,
      );
    let a = add('a', '返回首页', 'opt', row);
    a.href = $('home').href;
    a = add('a', '去 3D 校园', 'opt', row);
    a.href = '../campus/index.html';
    add('p', '取景自西丽校区，地图比例与人物故事为游戏创作。', 'note');
  }
  // Small challenges can be replayed after graduation.
  const lap = [
    [491, 565],
    [555, 708],
    [483, 844],
    [319, 873],
    [163, 844],
    [86, 708],
    [161, 572],
    [342, 544],
  ];
  function startRun() {
    openPanel('蓝跑道 · 最后一圈');
    add('p', '跟着黄色箭头顺时针跑过 8 个标记，回到起点。没有时间限制，跑完就能拿到这一页。');
    add('p', '按住 Shift 或把摇杆推到最外圈就能跑。也可以直接点地面。', 'note');
    button(
      '预备，跑！',
      () => {
        hide();
        race = { next: 0, seconds: 0 };
        jump(351, 545, 1);
        $('task').hidden = false;
        noticeUntil = 0;
        tone(82, 0.33);
      },
      content,
      'go',
    );
  }
  function finishRun(done) {
    race = null;
    $('task').hidden = true;
    seek();
    if (done) award(4);
  }
  function updateRun(dt) {
    race.seconds += dt;
    const [x, y] = lap[race.next];
    if (Math.hypot(player.x - x, player.y - y) < 35) {
      tone(64 + race.next, 0.23);
      if (++race.next === lap.length) {
        finishRun(true);
        return;
      }
    }
    $('task').firstElementChild.textContent = `蓝跑道  ${race.next}/8   ${race.seconds.toFixed(1)} 秒`;
  }
  $('task').lastElementChild.onclick = () => finishRun(false);
  function hoops() {
    openPanel('篮球场 · 最后一球');
    const canvas = add('canvas');
    canvas.id = 'hoops';
    canvas.width = 252;
    canvas.height = 133;
    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    const text = add('p', '指针进入绿色区间时，按空格或点投篮。');
    let state = { name: 'ball', age: 0, power: 0, released: false, flight: 0 };
    const shoot = () => {
      if (!state.released) {
        state.released = true;
        tone(58, 0.22);
        launch.disabled = true;
      }
    };
    let launch = button('投篮', shoot, content, 'go');
    launch.focus();
    state.frame = (dt) => {
      if (!state.released) {
        state.age += dt;
        state.power = 1 - Math.abs(1 - ((state.age * 0.85) % 2));
      } else state.flight += dt;
      const p = state.power,
        q = Math.min(1, state.flight / 0.92),
        ok = p >= 0.5 && p <= 0.79;
      c.drawImage(images.campus, 166, 79, 252, 132, 0, 0, 252, 132);
      c.fillStyle = '#1e3d5866';
      c.fillRect(0, 0, 252, 133);
      c.fillStyle = '#213850';
      c.fillRect(209, 23, 5, 86);
      c.fillRect(197, 19, 16, 38);
      c.fillStyle = '#ffffd7';
      c.fillRect(198, 20, 12, 35);
      c.fillStyle = '#ff552f';
      c.fillRect(174, 49, 28, 3);
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#fffae3';
        c.fillRect(176 + i * 4, 52, 1, 10);
      }
      art.person(c, 42, 108, 0, 1);
      const x = 52 + q * (ok ? 134 : 99 + p * 52),
        y = 88 - 38 * q - 165 * q * (1 - q);
      const end = Math.max(0, state.flight - 0.92);
      art.ball(c, x + (ok ? 0 : 24 * end), y + end * (ok ? 143 : 330 * end - 36), 1.5);
      c.fillStyle = '#1e2e43';
      c.fillRect(14, 113, 224, 14);
      c.fillStyle = '#f4b770';
      c.fillRect(17, 116, 218, 8);
      c.fillStyle = '#48cb76';
      c.fillRect(126, 116, 64, 8);
      c.fillStyle = 'white';
      c.fillRect(Math.round(15 + p * 218), 112, 4, 16);
      if (state.flight > 1.34) {
        if (ok) {
          award(3);
          return;
        }
        state.released = false;
        state.flight = 0;
        state.age = 0;
        launch.textContent = '再投一次';
        launch.disabled = false;
        text.textContent = p < 0.5 ? '差一点！再用力些。' : '球飞过头了！早一点出手。';
      }
    };
    state.shoot = shoot;
    activeGame = state;
  }
  function piano() {
    openPanel('琴房 · 下课铃');
    listen();
    add('p', '跟着我弹一遍。先看亮起的琴键，再按相同顺序点四下。');
    const line = add('p', '听我弹…', 'note'),
      row = add('div', '', 'piano');
    const seq = [2, 4, 3, 0],
      notes = [60, 62, 64, 67, 69],
      buttons = [];
    let count = 0,
      waiting = false,
      seqId = 0;
    const mine = serial;
    function light(i) {
      let el = buttons[i];
      tone(notes[i], 0.46, 0.12, 'triangle');
      el.classList.add('lit');
      setTimeout(() => el.classList.remove('lit'), 285);
    }
    function play() {
      count = 0;
      waiting = true;
      line.textContent = '听我弹…';
      const current = ++seqId;
      seq.forEach((n, i) =>
        setTimeout(
          () => {
            if (current === seqId && serial === mine) light(n);
          },
          i * 510 + 320,
        ),
      );
      setTimeout(() => {
        if (current !== seqId || serial !== mine) return;
        waiting = false;
        line.textContent = '轮到你了！ 3  5  4  1';
      }, 2350);
    }
    function press(i) {
      if (waiting) return;
      light(i);
      if (i !== seq[count]) {
        count = 0;
        line.textContent = '从头再试试。 3  5  4  1';
        return;
      }
      count++;
      line.textContent = seq.map((v, j) => (j < count ? '✓' : v + 1)).join('   ');
      if (count === seq.length) {
        waiting = true;
        setTimeout(() => {
          if (mine === serial) award(5);
        }, 370);
      }
    }
    notes.forEach((n, i) => buttons.push(button(String(i + 1), () => press(i), row)));
    const controls = add('div', '', 'rows');
    button('再演示一次', play, controls);
    const audio = button(
      muted ? '打开琴声' : '关闭琴声',
      () => {
        music();
        audio.textContent = muted ? '打开琴声' : '关闭琴声';
        if (!muted) play();
      },
      controls,
    );
    activeGame = { name: 'piano', press };
    play();
  }
  function resetStick() {
    stick.x = stick.y = 0;
    stick.id = null;
    $('joystick').firstElementChild.style.transform = '';
  }
  function dragStick(e) {
    if (e.pointerId !== stick.id) return;
    let a = $('joystick').getBoundingClientRect(),
      dx = e.clientX - a.left - a.width / 2,
      dy = e.clientY - a.top - a.height / 2;
    const length = Math.max(1, Math.hypot(dx, dy)),
      fraction = clamp(length / (a.width * 0.33), 0, 1);
    stick.x = length > 6 ? (dx / length) * fraction : 0;
    stick.y = length > 6 ? (dy / length) * fraction : 0;
    $('joystick').firstElementChild.style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`;
  }
  $('joystick').onpointerdown = (e) => {
    e.preventDefault();
    trail = [];
    stick.id = e.pointerId;
    $('joystick').setPointerCapture(e.pointerId);
    dragStick(e);
  };
  $('joystick').onpointermove = dragStick;
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    $('joystick').addEventListener(event, (e) => {
      if (e.pointerId === stick.id) resetStick();
    });
  view.onpointerdown = (e) => {
    if (e.button !== 0 || sheet.open) return;
    view.focus({ preventScroll: true });
    let x = (e.clientX * view.width) / innerWidth + Math.round(cam.x),
      y = (e.clientY * view.height) / innerHeight + Math.round(cam.y);
    const p = (inside ? indoor : outdoor).find((a) => Math.abs(x - a.x) < 17 && y > a.y - 45 && y < a.y + 8);
    if (p && !race) {
      if (dist(p, player) <= p.range) {
        p.run();
        return;
      }
      x = p.x;
      y = p.y + 7;
    }
    if (!inside) y = Math.max(y, 202);
    trail = pathTo(x, y);
  };
  const bindings = {
    map: atlas,
    menu,
    action: interact,
    album,
    sound: music,
    time: switchLight,
    close: hide,
  };
  Object.entries(bindings).forEach(([id, fn]) => {
    $(id).onclick = () => {
      fn();
      if (!sheet.open) view.focus({ preventScroll: true });
    };
  });
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    hide();
  });
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      let r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
    }
  };
  const shortcuts = {
    KeyM: atlas,
    KeyB: album,
    KeyN: music,
    KeyT: switchLight,
    Escape: menu,
    Space: interact,
    KeyE: interact,
    Enter: interact,
  };
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (sheet.open) {
      if (e.repeat && ['Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
        return;
      }
      if (activeGame?.name === 'ball' && e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) activeGame.shoot();
      }
      if (activeGame?.name === 'piano' && /^[12345]$/.test(e.key) && !e.repeat) activeGame.press(+e.key - 1);
      if (
        (e.code === 'KeyM' && sheet.classList.contains('atlas')) ||
        (e.code === 'KeyB' && $('heading').textContent.includes('毕业纪念册'))
      ) {
        if (!e.repeat) hide();
      }
      return;
    }
    if (e.target.closest('button,a') && ['Enter', 'Space'].includes(e.code)) return;
    if (shortcuts[e.code]) {
      e.preventDefault();
      if (!e.repeat) shortcuts[e.code]();
      return;
    }
    if (/^(Arrow(Left|Right|Up|Down)|Key[WASD]|Shift(Left|Right))$/.test(e.code)) {
      e.preventDefault();
      keys.add(e.code);
      view.focus({ preventScroll: true });
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    stop();
    if (document.hidden) sound?.suspend();
    else sound?.resume();
  });
  window.addEventListener('resize', resize);
  function frame(now) {
    const dt = clamp((now - tick) * 0.001, 0, 0.05);
    tick = now;
    score();
    if (!sheet.open) {
      t += dt;
      gameClock += dt;
      transition = Math.max(0, transition - dt);
      move(dt);
      follow(reduce ? 1 : 1 - Math.exp(-dt * 12));
      render();
      if (t > noticeUntil) $('tip').classList.remove('show');
      let minute = (dusk ? 19 * 60 : 17 * 60 + 20) + (Math.floor(gameClock / 12) % 60);
      if (drawnTime !== minute) {
        drawnTime = minute;
        document.querySelector('time').textContent =
          `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`;
      }
    } else activeGame?.frame?.(dt);
    requestAnimationFrame(frame);
  }
  async function start() {
    await Promise.all(
      ['campus', 'props', 'room', 'map'].map(async (key) => {
        const image = new Image();
        image.src = key + (key === 'map' ? '.webp' : '.png');
        await image.decode();
        images[key] = image;
      }),
    );
    portrait($('portrait'), 0);
    resize();
    store();
    seek();
    render();
    $('loading').hidden = true;
    requestAnimationFrame(frame);
  }
  start().catch((e) => {
    console.error(e);
    $('loading').textContent = '校园地图没加载成功，请刷新重试。';
  });
})();
