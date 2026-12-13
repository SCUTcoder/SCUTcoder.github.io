const header = document.querySelector('.mast');
const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-button');
const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const contact = document.querySelector('#contact');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'));
  if (menu.classList.contains('open')) links[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

let active;
function syncHeader() {
  const line = header.offsetHeight + innerHeight * .24;
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });
  if (contact.getBoundingClientRect().top <= line || scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = -1;
  header.classList.toggle('raised', scrollY > 5);
  if (current === active) return;
  active = current;
  links.forEach((link, i) => {
    if (current === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', syncHeader, { passive: true });
window.addEventListener('resize', syncHeader);
syncHeader();

const faces = document.querySelectorAll('.face');
const greetings = ["Hello, world!", "你好，朋友！", "早点下班喵～"];
let expression = 0;
document.querySelector('.computer').addEventListener('click', () => {
  expression = (expression + 1) % greetings.length;
  faces.forEach((face, i) => face.hidden = expression !== i+1);
  document.querySelector('#greeting').textContent = greetings[expression];
});

const copy = document.querySelector('#copy-email');
const address = document.querySelector('.mail a');
const statusText = document.querySelector('.mail [role=status]');
let reset;
copy.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(address.textContent);
    statusText.textContent = '邮箱已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = '已选中，请手动复制';
  }
  reset = setTimeout(() => { statusText.textContent = ''; }, 2500);
});

const theme = document.querySelector('.light');
function setNight(night) {
  document.documentElement.toggleAttribute('data-night', night);
  theme.setAttribute('aria-pressed', String(night));
  theme.querySelector('use').setAttribute('href', night ? '#sun' : '#moon');
  document.querySelector('meta[name="theme-color"]').content = night ? '#0e202b' : '#f7efd9';
}
try { setNight(localStorage.getItem('train-night') === 'yes'); } catch { setNight(false); }
theme.addEventListener('click', () => {
  const night = !document.documentElement.hasAttribute('data-night');
  setNight(night);
  try { localStorage.setItem('train-night', night ? 'yes' : 'no'); } catch { /* Private browsing */ }
});

const memory = document.querySelector('#memory');
const jobs = [...document.querySelectorAll('.jobs details')];
let currentJob = jobs[0];
jobs.forEach(job => {
  job.addEventListener('toggle', () => {
    if (!job.open && job !== currentJob) return;
    currentJob = job.open ? job : jobs.find(item => item.open) || job;
    const { scene, description } = currentJob.dataset;
    const src = `assets/journey/${scene}.webp`;
    if (memory.getAttribute('src') === src) return;
    memory.src = src;
    memory.alt = description;
  });
});

// Keep the 1080p film off the network until a visitor actually requests it.
const cinema = document.querySelector('#cinema');
const player = cinema.querySelector('video');
const errorText = document.querySelector('#video-error');
const watch = document.querySelector('.watch');
const sound = document.querySelector('#film-sound');
const share = document.querySelector('#film-copy');
const filmHash = '#film';
let previousHash = '';
let shareTimer;

async function openFilm() {
  if (cinema.open) return;
  if (!cinema.showModal) {
    location.replace(watch.href);
    return;
  }
  cinema.showModal();
  errorText.hidden = true;
  sound.hidden = true;
  player.muted = false;
  if (!player.src || player.error) player.src = player.dataset.src;
  try {
    await player.play();
  } catch (error) {
    if (!cinema.open || error.name !== 'NotAllowedError') return;
    player.muted = true;
    try {
      await player.play();
    } catch {
      if (cinema.open && !player.error) player.focus();
    }
  }
}

function updateSound() {
  sound.hidden = !player.muted || !!player.error;
  sound.textContent = player.paused ? '点击播放' : '开启声音';
}
for (const event of ['volumechange', 'playing', 'pause', 'error']) {
  player.addEventListener(event, updateSound);
}
sound.addEventListener('click', () => {
  player.muted = false;
  if (!player.volume) player.volume = 1;
  player.play().catch(() => player.focus());
});
share.hidden = location.protocol === 'file:';
share.addEventListener('click', async () => {
  const link = new URL('./', location.href);
  link.hash = filmHash;
  try {
    await navigator.clipboard.writeText(link.href);
    clearTimeout(shareTimer);
    share.textContent = '已复制';
    shareTimer = setTimeout(() => { share.textContent = '复制链接'; }, 2000);
  } catch {
    window.prompt('复制短片分享链接', link.href);
  }
});

watch.addEventListener('click', event => {
  if (!cinema.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  previousHash = location.hash;
  history.replaceState(history.state, '', filmHash);
  openFilm();
});
player.addEventListener('error', () => { errorText.hidden = false; });
cinema.addEventListener('close', () => {
  if (cinema.open) return;
  player.pause();
  if (location.hash === filmHash) {
    const page = new URL(location.href);
    page.hash = previousHash;
    history.replaceState(history.state, '', page.href);
  }
  previousHash = '';
});
document.querySelector('#dismiss').addEventListener('click', () => cinema.close());
cinema.addEventListener('click', event => {
  if (event.target === cinema) cinema.close();
});
function syncFilm() {
  if (location.hash === filmHash) openFilm();
  else if (cinema.open) cinema.close();
}
window.addEventListener('hashchange', syncFilm);
syncFilm();
