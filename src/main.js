import '@fontsource/inter-tight/200.css';
import '@fontsource/inter-tight/300.css';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/taviraj/300.css';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Smooth scroll ---------- */

let lenis = null;
if (!reducedMotion.matches) {
  lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const scrollToSection = (el) => (lenis ? lenis.scrollTo(el) : el.scrollIntoView());

/* ---------- Scroll motion ---------- */

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('[data-intro]', { y: 28, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', clearProps: 'all' });
  gsap.from('[data-hero-image]', { scale: 1.06, duration: 1.8, ease: 'power2.out', transformOrigin: '50% 100%' });

  gsap.fromTo('[data-word]', { opacity: 0.33 }, {
    opacity: 1,
    ease: 'none',
    stagger: 1,
    scrollTrigger: { trigger: '[data-manifesto]', start: 'top 88%', end: 'bottom 50%', scrub: true },
  });

  gsap.set('[data-reveal]', { y: 32, opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out' }),
  });

  gsap.fromTo('[data-parallax]', { scale: 1.08 }, {
    scale: 1,
    ease: 'none',
    scrollTrigger: { trigger: '[data-parallax]', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  gsap.from('[data-wordmark]', {
    yPercent: 60,
    ease: 'none',
    scrollTrigger: { trigger: '[data-footer-stage]', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
});

/* ---------- Mobile menu ---------- */

const menu = $('#menu');
const menuButton = $('[data-menu-button]');
const setMenu = (open) => {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
};
menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

/* ---------- Featured home hotspots ---------- */

const spots = $$('[data-spot]');
spots.forEach((spot) => {
  spot.addEventListener('click', () => {
    spots.forEach((other) => other.setAttribute('aria-pressed', String(other === spot)));
    $('[data-spot-text]').textContent = spot.dataset.spot;
  });
});

/* ---------- Saved homes ---------- */

$$('[data-save]').forEach((button) => {
  button.addEventListener('click', () => {
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${button.dataset.save}`);
  });
});

/* ---------- Rentals rail ---------- */

const rail = $('[data-rail]');
const railMin = () => {
  const box = rail.parentElement;
  const { paddingLeft, paddingRight } = getComputedStyle(box);
  return Math.min(0, box.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) - rail.scrollWidth);
};
const railStep = () => {
  const card = $$('[data-home]:not([hidden])', rail)[0];
  return card ? card.offsetWidth + parseFloat(getComputedStyle(rail).columnGap) : 1;
};
const clampX = (x) => gsap.utils.clamp(railMin(), 0, x);
// Snap to whole cards, but always allow resting flush with the last one.
const snapX = (x) => {
  const min = railMin();
  return x < min + railStep() / 2 ? min : clampX(Math.round(x / railStep()) * railStep());
};
const railX = () => Number(gsap.getProperty(rail, 'x'));
let railTarget = 0;
const moveRail = (x) => {
  railTarget = clampX(x);
  gsap.to(rail, { x: railTarget, duration: reducedMotion.matches ? 0 : 0.6, ease: 'power3.out', overwrite: true });
};

const [drag] = Draggable.create(rail, {
  type: 'x',
  bounds: { minX: railMin(), maxX: 0 },
  edgeResistance: 0.65,
  inertia: !reducedMotion.matches,
  snap: { x: snapX },
  onPress() { gsap.killTweensOf(rail); },
  onDragEnd() { railTarget = snapX(this.endX); if (!this.vars.inertia) moveRail(railTarget); },
});

const updateRail = (x = railTarget) => {
  drag.applyBounds({ minX: railMin(), maxX: 0 });
  moveRail(x);
};

$('[data-rail-prev]').addEventListener('click', () => moveRail((Math.floor(railTarget / railStep() + 0.01) + 1) * railStep()));
$('[data-rail-next]').addEventListener('click', () => moveRail((Math.ceil(railTarget / railStep() - 0.01) - 1) * railStep()));

rail.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  gsap.killTweensOf(rail);
  railTarget = clampX(railX() - e.deltaX);
  gsap.set(rail, { x: railTarget });
}, { passive: false });

rail.addEventListener('focusin', (e) => {
  if (!e.target.matches(':focus-visible')) return;
  const card = e.target.closest('[data-home]');
  moveRail(-(card.offsetLeft - rail.offsetLeft));
});

window.addEventListener('resize', () => updateRail());

/* ---------- Search and filters ---------- */

const cards = $$('[data-home]');

// filter === null shows every home of that mode.
const applyFilter = (mode, filter) => {
  let shown = 0;
  cards.filter((card) => card.dataset.mode === mode).forEach((card) => {
    const { place, kind, beds } = card.dataset;
    const match = !filter
      || ((!filter.place || place === filter.place)
        && (!filter.kind || kind === filter.kind)
        && Number(beds) >= filter.beds);
    card.hidden = !match;
    if (match) shown += 1;
  });
  $(`[data-empty="${mode}"]`).hidden = shown > 0;
  $(`[data-clear="${mode}"]`).hidden = !(filter && (filter.place || filter.kind || filter.beds));
  if (mode === 'rent') updateRail(0);
  ScrollTrigger.refresh();
  lenis?.resize();
};

$('[data-search]').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const mode = data.get('mode');
  applyFilter(mode === 'buy' ? 'rent' : 'buy', null);
  applyFilter(mode, { place: data.get('place'), kind: data.get('kind'), beds: Number(data.get('beds')) });
  scrollToSection($(mode === 'buy' ? '#latest' : '#rentals'));
});

$$('[data-clear]').forEach((button) => {
  button.addEventListener('click', () => applyFilter(button.dataset.clear, null));
});

/* ---------- Questions ---------- */

const faqs = $$('[data-faq]');
faqs.forEach((faq) => {
  $('button', faq).addEventListener('click', () => {
    const open = !faq.hasAttribute('data-open');
    faqs.forEach((other) => {
      const isThis = other === faq && open;
      other.toggleAttribute('data-open', isThis);
      $('button', other).setAttribute('aria-expanded', String(isThis));
    });
  });
  faq.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh();
  });
});

/* ---------- Contact form (front end only, nothing is sent yet) ---------- */

$('[data-contact]').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const { name, email, note } = Object.fromEntries(new FormData(form));
  const problem = !name.trim() ? 'Please add your name.'
    : !/^\S+@\S+\.\S+$/.test(email) ? 'Please check your email address.'
    : !note.trim() ? 'Please tell us what you are looking for.'
    : '';
  if (!problem) form.reset();
  $('[data-form-note]').textContent = problem || 'Thank you. We have your message.';
});

$('[data-contact]').addEventListener('input', () => { $('[data-form-note]').textContent = ''; });
