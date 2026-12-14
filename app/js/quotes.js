// Picks the quote shown on the Today screen. The quotes themselves live in quote-bank.js.
// Every quote shown is remembered, so nothing repeats until the whole bank has been shown once.
import { db } from './db.js';
import { today } from './util.js';
import { GENERAL, MORNING, NIGHT } from './quote-bank.js';

export const TOTAL_QUOTES = GENERAL.length + MORNING.length + NIGHT.length;
export const isNight = () => { const h = new Date().getHours(); return h >= 17 || h < 4; };

const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const parse = s => { const i = s.lastIndexOf(' — '); return i > 0 ? { text: s.slice(0, i), by: s.slice(i + 3) } : { text: s, by: '' }; };
const SESSION = Math.random().toString(36).slice(2);

// mode 'twice': one quote for the morning and another for the night
// mode 'open' : a new quote every time the app is opened
export async function getQuote(mode = 'twice', next = false) {
  const night = isNight();
  const slot = mode === 'open' ? 'open-' + SESSION : today() + (night ? '-n' : '-m');
  let st = await db.getKV('quoteState', null);
  if (!st || typeof st !== 'object' || !Array.isArray(st.seen)) st = { seen: [], slot: '', q: '' };
  if (!next && st.slot === slot && st.q) return parse(st.q);

  const pool = night ? [...NIGHT, ...GENERAL] : [...MORNING, ...GENERAL];
  const seen = new Set(st.seen);
  let unseen = pool.filter(q => !seen.has(hash(q)));
  if (!unseen.length) {
    // Every quote in this pool has been shown: start a new round.
    const ids = new Set(pool.map(hash));
    st.seen = st.seen.filter(h => !ids.has(h));
    unseen = pool.filter(q => q !== st.q);
  }
  const q = unseen[Math.floor(Math.random() * unseen.length)];
  st.seen.push(hash(q)); st.slot = slot; st.q = q;
  await db.setKV('quoteState', st);
  return parse(q);
}
