// Small helpers: dates, formatting, escaping.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = n => String(n).padStart(2, '0');

// Dates are stored as 'YYYY-MM-DD' strings in local time.
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
export const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const diffDays = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
export const thisMonth = () => today().slice(0, 7);
export const addMonths = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
export const weekStart = s => { const d = parseYmd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };

export const fmtDay = (s, o) => parseYmd(s).toLocaleDateString('en-IN', o || { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtLong = s => parseYmd(s).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
export const fmtMonth = (ym, short) => new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1).toLocaleDateString('en-IN', { month: short ? 'short' : 'long', year: 'numeric' });
export const relDay = s => { const n = diffDays(s, today()); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : fmtDay(s); };

export const inr = n => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN');
export const fmtMins = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? `${h}h ${pad(m % 60)}m` : `${m} min`; };
export const fmtClock = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
export const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
export const sum = (a, f = x => x) => a.reduce((s, x) => s + (f(x) || 0), 0);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function debounce(fn, ms = 400) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); return fn(...a); };
  return d;
}

// Read a value from a form-like container
export const val = (root, name) => root.querySelector(`[name="${name}"]`)?.value?.trim() ?? '';
// Read the selected option of a [data-group] (set by the global "pick" action)
export const pick = (root, name) => root.querySelector(`[data-group="${name}"]`)?.dataset.v || '';

// Markup helpers
export const options = (name, list, value, cls = '') =>
  `<div class="opts ${cls}" data-group="${name}" data-v="${esc(value ?? '')}">${list.map(o => {
    const [v, label] = Array.isArray(o) ? o : [o, o];
    return `<button type="button" class="opt ${String(v) === String(value) ? 'on' : ''}" data-act="pick" data-v="${esc(v)}">${label}</button>`;
  }).join('')}</div>`;
export const rating = (name, value, n = 5) => options(name, Array.from({ length: n }, (_, i) => [i + 1, i + 1]), value, 'rate');
