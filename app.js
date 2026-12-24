// Puddleduck Cafe home page: design demo. The basket and email sign-up store nothing.
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const PLAY = 'M6 4l14 8-14 8z';
const PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z';
const CLUB = 'Mouse Mail Club';
const FREE_DELIVERY = 10;
const MESSAGES = ['Add some mousey magic to your home', 'Free UK delivery over £10', 'Mouse Mail Club: a letter every month'];
const BATH = ['Bath Mouse sticker', 6.5];
const CHEESY = ['Cheesy Mouse sticker', 6.5];
const STAR = ['Star Gazing Mouse sticker', 6.5];

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const money = (n) => '£' + n.toFixed(2);
const text = (name, value) => $$(`[data-text="${name}"]`).forEach((el) => { el.textContent = value; });
const label = (name, value) => $(`[data-label="${name}"]`).setAttribute('aria-label', value);
const icon = (name, path) => $(`[data-icon="${name}"]`).setAttribute('d', path);
const show = (name, on) => $$(`[data-if="${name}"]`).forEach((el) => { el.hidden = !on; });

/* Announcement bar */
let message = 0;
let paused = false;
function step(by) {
  message = (message + by + MESSAGES.length) % MESSAGES.length;
  text('msg', MESSAGES[message]);
}
setInterval(() => { if (!paused && !reduced.matches && !document.hidden) step(1); }, 5000);

/* Menu and basket */
let menuOpen = false;
let basketOpen = false;
let hideTimer;
const cart = [];
function setMenu(on) {
  menuOpen = on;
  show('menuOpen', on);
  $('.burger').setAttribute('aria-expanded', on);
}
function setBasket(on) {
  clearTimeout(hideTimer);
  basketOpen = on;
  show('basketOpen', on);
}
function add(...items) {
  cart.push(...items);
  const groups = new Map();
  cart.forEach(([name, price]) => groups.set(name, { price, qty: (groups.get(name)?.qty || 0) + 1 }));
  const goods = cart.filter(([name]) => name !== CLUB).reduce((sum, [, price]) => sum + price, 0);
  $('[data-lines]').replaceChildren(...[...groups].map(([name, { price, qty }]) => {
    const row = document.createElement('div');
    row.className = 'line';
    row.append(...[qty > 1 ? `${qty} × ${name}` : name, money(price * qty)].map((value) => {
      const span = document.createElement('span');
      span.textContent = value;
      return span;
    }));
    return row;
  }));
  text('count', cart.length);
  text('basketTitle', 'In your basket');
  label('basketLabel', `Basket, ${cart.length} items`);
  show('hasItems', true);
  show('hasGoods', goods > 0);
  text('delivery', goods >= FREE_DELIVERY ? 'You’ve got free UK delivery.' : `Add ${money(FREE_DELIVERY - goods)} more for free UK delivery.`);
  $('[data-progress]').style.transform = `scaleX(${Math.min(1, goods / FREE_DELIVERY)})`;
  setMenu(false);
  setBasket(true);
  hideTimer = setTimeout(() => setBasket(false), 6000);
}

/* Video */
const video = $('video');
let userStopped = false;
video.muted = true;
function videoState() {
  label('videoLabel', video.paused ? 'Play video' : 'Pause video');
  icon('videoIcon', video.paused ? PLAY : PAUSE);
}
video.addEventListener('play', videoState);
video.addEventListener('pause', videoState);

/* Buttons */
const actions = {
  prevMsg: () => step(-1),
  nextMsg: () => step(1),
  togglePause: () => {
    paused = !paused;
    label('pauseLabel', paused ? 'Play messages' : 'Pause messages');
    icon('pauseIcon', paused ? PLAY : PAUSE);
  },
  toggleMenu: () => setMenu(!menuOpen),
  toggleBasket: () => setBasket(!basketOpen),
  addBath: () => add(BATH),
  addCheesy: () => add(CHEESY),
  addStar: () => add(STAR),
  addAll: () => add(BATH, CHEESY, STAR),
  addBall: () => add(['Playing with a Ball Mice stickers', 12]),
  addClub: () => add([CLUB, 12]),
  pBath: () => add(['Bath Mouse print', 8]),
  pCheesy: () => add(['Cheesy Mouse print', 8]),
  pStar: () => add(['Star Gazing Mouse print', 8]),
  pBall: () => add(['Playing with a Ball Mice print', 8]),
  toggleVideo: () => {
    userStopped = !video.paused;
    if (video.paused) video.play().catch(() => {}); else video.pause();
  },
};
$$('[data-click]').forEach((el) => el.addEventListener('click', actions[el.dataset.click]));

/* Try them on a wall */
const stage = $('.stage');
$$('.sw').forEach((swatch) => swatch.addEventListener('click', () => {
  stage.style.background = swatch.dataset.wall;
  $$('.sw').forEach((el) => el.setAttribute('aria-pressed', el === swatch));
}));
const small = window.innerWidth < 640;
const maxX = small ? 66 : 84;
const start = small ? [[3, 56], [4, 10], [56, 57]] : [[3, 47], [37, 14], [70, 50]];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
let topLayer = 3;
$$('.stk').forEach((sticker, i) => {
  let [x, y] = start[i];
  let drag = null;
  const put = (nx, ny) => {
    x = clamp(nx, -4, maxX);
    y = clamp(ny, -4, 82);
    sticker.style.left = x + '%';
    sticker.style.top = y + '%';
  };
  put(x, y);
  sticker.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sticker.focus({ preventScroll: true });
    sticker.setPointerCapture(e.pointerId);
    sticker.style.zIndex = ++topLayer;
    drag = { sx: e.clientX, sy: e.clientY, x, y };
  });
  sticker.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const box = stage.getBoundingClientRect();
    put(drag.x + (e.clientX - drag.sx) / box.width * 100, drag.y + (e.clientY - drag.sy) / box.height * 100);
  });
  ['pointerup', 'pointercancel'].forEach((type) => sticker.addEventListener(type, () => { drag = null; }));
  sticker.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (!move) return;
    e.preventDefault();
    put(x + move[0], y + move[1]);
  });
});

/* Email sign-up (demo: nothing is sent) */
$('.form').addEventListener('submit', (e) => {
  e.preventDefault();
  show('notJoined', false);
  show('joined', true);
  $('.peek').classList.add('out');
});

/* Play entrances and the video when they scroll into view */
if ('IntersectionObserver' in window) {
  if (!reduced.matches) {
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.s = '1';
      reveal.unobserve(entry.target);
    }), { threshold: 0.3 });
    $$('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      el.dataset.s = '0';
      reveal.observe(el);
    });
  }
  new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (userStopped) return;
    if (entry.isIntersecting && !reduced.matches) video.play().catch(() => {}); else video.pause();
  }), { threshold: 0.4 }).observe(video);
}
