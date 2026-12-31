// Live clock, Bangladesh time
const clock = document.getElementById('clock');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const tick = () => { clock.textContent = `${fmt.format(new Date())} GMT+6`; };
tick();
setInterval(tick, 1000);

// Seamless carousel: repeat the cards (hidden from assistive tech) and slide by exactly one set
const track = document.querySelector('.track');
const cards = [...track.children];
for (let n = 0; n < 2; n++) {
  cards.forEach(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
    track.append(copy);
  });
}
const measure = () => track.style.setProperty('--set', `${track.children[cards.length].getBoundingClientRect().left - cards[0].getBoundingClientRect().left}px`);
measure();
addEventListener('resize', measure);

// Skill ruler: the red needle glides with the mouse, and the ticks and labels near it swell and darken.
// When the mouse leaves, everything returns to the resting position from the design.
const skills = document.querySelector('.skills');
const marker = skills.querySelector('.marker');
const rows = [...skills.querySelectorAll('h2, li')];
const rulerShown = matchMedia('(min-width: 1241px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const REST = 287;     // needle position in the design, px from the top of the ruler
const REACH = 46;     // how far the swell spreads from the needle, px
let labels = [], ticks = [];

const buildRuler = () => {
  ticks.forEach(tick => tick.el.remove());
  ticks = [];
  if (!rulerShown.matches) return;
  const addTick = (y, long) => {
    const el = document.createElement('i');
    el.className = long ? 'tick long' : 'tick';
    el.setAttribute('aria-hidden', 'true');
    el.style.top = `${y}px`;
    skills.append(el);
    ticks.push({ el, y });
  };
  labels = rows.map((el, i) => {
    const twoLines = i === 1 || i === 2;
    const top = el.offsetTop + (el.offsetParent === skills ? 0 : el.offsetParent.offsetTop);
    const y = top + 7;
    addTick(y, true);
    if (i < rows.length - 1) for (let n = 0; n < 5; n++) addTick(top + (twoLines ? 23 : 17) + n * 6, false);
    return { el, y };
  });
};

let needle = REST, target = REST, swell = 0, swellTarget = 0, frame = 0;
const nearness = y => swell * Math.max(0, 1 - Math.abs(y - needle) / REACH) ** 1.5;
const draw = () => {
  marker.style.transform = `translateY(${needle - 1}px)`;
  ticks.forEach(({ el, y }) => el.style.setProperty('--near', nearness(y).toFixed(3)));
  labels.forEach(({ el, y }) => el.style.setProperty('--near', nearness(y).toFixed(3)));
};
const step = () => {
  const ease = calm.matches ? 1 : 0.2;
  needle += (target - needle) * ease;
  swell += (swellTarget - swell) * ease;
  const settled = Math.abs(target - needle) < 0.1 && Math.abs(swellTarget - swell) < 0.005;
  if (settled) { needle = target; swell = swellTarget; }
  draw();
  frame = settled ? 0 : requestAnimationFrame(step);
};
const wake = () => { if (!frame) frame = requestAnimationFrame(step); };

skills.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || !rulerShown.matches) return;
  const mouse = event.clientY - skills.getBoundingClientRect().top;
  const nearest = labels.reduce((best, label) => Math.abs(label.y - mouse) < Math.abs(best.y - mouse) ? label : best);
  // Pull the needle gently onto a skill once the mouse is close to it
  target = Math.abs(nearest.y - mouse) < 9 ? nearest.y : Math.min(labels.at(-1).y, Math.max(labels[0].y, mouse));
  swellTarget = 1;
  wake();
});
skills.addEventListener('pointerleave', () => { target = REST; swellTarget = 0; wake(); });
rulerShown.addEventListener('change', () => { buildRuler(); draw(); });
buildRuler();
draw();
