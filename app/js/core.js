// App shell: screen routing, tap handling, bottom sheets, toasts.
//
// A screen is an object: { nav, render(...args) => html, actions: { name(el, event) }, mount?(root), leave?() }
// Elements trigger actions with data-act="name" (tap), data-in="name" (typing) or data-ch="name" (change).
import { icon } from './icons.js';

const screens = {};
export const register = (name, screen) => { screens[name] = screen; };

let cur = null, curArgs = [], token = 0, replacing = false;
const hashStack = [];
const $view = () => document.getElementById('view');

export async function route() {
  const hash = location.hash || '#/';
  // track our own history so "back" buttons know where to go
  if (replacing) { hashStack[hashStack.length - 1] = hash; replacing = false; }
  else if (hashStack.length > 1 && hashStack[hashStack.length - 2] === hash) hashStack.pop();
  else if (hashStack[hashStack.length - 1] !== hash) hashStack.push(hash);

  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const name = screens[parts[0]] ? parts[0] : 'today';
  const next = screens[name];
  if (cur?.leave) cur.leave();
  cur = next;
  curArgs = name === parts[0] ? parts.slice(1) : [];
  await draw(true);
}

async function draw(top) {
  const my = ++token, y = window.scrollY;
  let html;
  const step = window.__growReady ? () => {} : (window.__growStep || (() => {}));
  step('drawing screen ' + (location.hash || '#/'));
  try {
    html = await Promise.race([cur.render(...curArgs),
      new Promise((_, rej) => setTimeout(() => rej(new Error('Screen took too long to load')), 12000))]);
  } catch (e) {
    console.error(e);
    if (my !== token) return;
    (window.__growErrors ||= []).push(String(e?.stack || e));
    html = `<div class="card warn-card"><span><b>Something went wrong on this screen.</b> <small>${String(e?.message || e).replace(/[<>&]/g, '')}</small></span></div>
      <button class="btn wide" onclick="window.__growRescue && window.__growRescue()">Repair options</button>`;
  }
  if (my !== token) return;
  $view().innerHTML = html;
  if (!window.__growReady) { step('screen drawn'); const r = document.getElementById('rescue'); if (r) r.hidden = true; }
  window.__growReady = true;
  drawNav(cur.nav);
  cur.mount?.($view(), ...curArgs);
  window.scrollTo(0, top ? 0 : y);
}
export const rerender = () => draw(false);

export const go = hash => { location.hash = hash; };
export const replaceRoute = hash => { replacing = true; location.replace(hash); };
export function goBack(fallback = '#/') {
  if (hashStack.length > 1) history.back();
  else replaceRoute(fallback);
}

const NAV = [['today', 'house', 'Today', '#/'], ['calendar', 'calendar-days', 'Calendar', '#/calendar'], ['goals', 'target', 'Goals', '#/goals'], ['money', 'wallet', 'Money', '#/money'], ['progress', 'chart-line', 'Progress', '#/progress']];
function drawNav(active) {
  document.body.classList.toggle('no-nav', !active);
  if (!active) return;
  document.getElementById('nav').innerHTML = NAV.map(([k, ic, label, href]) =>
    `<button class="${k === active ? 'on' : ''}" data-act="nav" data-go="${href}">${icon(ic)}<span>${label}</span></button>`).join('');
}

// ---- Bottom sheets --------------------------------------------------------
const sheets = [];
let closeWaiters = [];
export function openSheet({ html, actions = {}, mount }) {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
  document.getElementById('sheets').append(w);
  sheets.push({ w, actions });
  history.pushState({ sheet: sheets.length }, '');           // so the phone's back button closes the sheet
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('open')));
  const el = w.querySelector('.sheet');
  mount?.(el);
  return el;
}
export function closeSheet() {
  return new Promise(res => {
    if (!sheets.length) return res();
    closeWaiters.push(res);
    history.back();
  });
}
window.addEventListener('popstate', () => {
  if (!sheets.length) return;
  const { w } = sheets.pop();
  w.classList.remove('open');
  setTimeout(() => w.remove(), 260);
  closeWaiters.splice(0).forEach(r => r());
});

// ---- Toast ----------------------------------------------------------------
let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---- Event delegation -----------------------------------------------------
const globalActions = {
  go: el => go(el.dataset.go),
  nav: el => { if (location.hash !== el.dataset.go && !(el.dataset.go === '#/' && !location.hash)) go(el.dataset.go); else window.scrollTo({ top: 0, behavior: 'smooth' }); },
  back: el => goBack(el.dataset.fallback || '#/'),
  'sheet-close': () => closeSheet(),
  pick(el) {
    const g = el.closest('[data-group]');
    const same = g.dataset.v === el.dataset.v && g.classList.contains('toggle');
    g.querySelectorAll('.opt').forEach(o => o.classList.remove('on'));
    g.dataset.v = same ? '' : el.dataset.v;
    if (!same) el.classList.add('on');
    g.dispatchEvent(new Event('picked', { bubbles: true }));
  },
};
const find = name => sheets.at(-1)?.actions[name] || cur?.actions?.[name] || globalActions[name];

function delegate(type, attr) {
  document.addEventListener(type, async e => {
    const el = e.target.closest(`[${attr}]`);
    if (!el) return;
    const fn = find(el.getAttribute(attr));
    if (!fn) return;
    if (type === 'click' && el.tagName !== 'INPUT' && el.tagName !== 'LABEL') e.preventDefault();
    try { await fn(el, e); } catch (err) { console.error(err); toast('Error: ' + err.message); }
  });
}
delegate('click', 'data-act');
delegate('input', 'data-in');
delegate('change', 'data-ch');
