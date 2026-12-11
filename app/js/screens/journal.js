// Daily journal + "New today" + "Wins". Saves automatically while you type.
import { icon } from '../icons.js';
import { rerender, goBack } from '../core.js';
import { getDay, patchDay } from '../data.js';
import { esc, today, relDay, debounce } from '../util.js';

const PROMPTS = ['What went well today?', 'What did I learn?', 'What will I do better tomorrow?', 'What am I grateful for?', 'How do I feel right now?'];
let date = null, text = '';

const save = debounce(async () => {
  await patchDay(date, { journal: text.trim() ? text : null });
  const s = document.getElementById('saved');
  if (s) s.textContent = 'Saved ✓';
}, 600);

function list(key, title, ic, items, placeholder) {
  return `<div class="card"><h3><span class="h-ic">${icon(ic)}${title}</span></h3>
    ${items.map((t, i) => `<div class="li"><span>${esc(t)}</span><button class="iconbtn sm" data-act="li-del" data-k="${key}" data-i="${i}" aria-label="Remove">${icon('x')}</button></div>`).join('')}
    <div class="frow add-row"><input class="input" id="add-${key}" placeholder="${placeholder}" autocomplete="off" data-enter="${key}">
      <button class="btn sm" data-act="li-add" data-k="${key}" aria-label="Add">${icon('plus')}</button></div></div>`;
}

export const journalScreen = {
  nav: null,
  async render(d = today()) {
    date = d;
    const day = await getDay(d);
    text = day.journal || '';
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div><div class="sub">${relDay(d)} · <span id="saved">saves automatically</span></div><h1>Journal</h1></div></div>
      <div class="prompts">${PROMPTS.map(p => `<button data-act="prompt">${p}</button>`).join('')}</div>
      <div class="card"><textarea class="input plain journal" id="jtext" data-in="jt" placeholder="Write anything… how was your day?">${esc(text)}</textarea></div>
      ${list('newThings', 'New today', 'sparkles', day.newThings || [], 'Something you tried or learned for the first time')}
      ${list('wins', 'Wins', 'trophy', day.wins || [], 'An accomplishment, big or small')}
      <div class="footer"><div><button class="btn wide" data-act="done">Done</button></div></div>`;
  },
  mount(root) {
    const ta = root.querySelector('#jtext');
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(160, ta.scrollHeight) + 'px'; };
    ta.addEventListener('input', grow); grow();
    root.querySelectorAll('[data-enter]').forEach(i => i.addEventListener('keydown', e => {
      if (e.key === 'Enter') root.querySelector(`[data-act=li-add][data-k=${i.dataset.enter}]`).click();
    }));
  },
  leave() { save.flush(); },
  actions: {
    jt(el) { text = el.value; document.getElementById('saved').textContent = 'Saving…'; save(); },
    prompt(el) {
      const ta = document.getElementById('jtext');
      ta.value = (ta.value.trim() ? ta.value.replace(/\s*$/, '\n\n') : '') + el.textContent + '\n';
      ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    },
    async 'li-add'(el) {
      const k = el.dataset.k, input = document.getElementById('add-' + k), v = input.value.trim();
      if (!v) return;
      await save.flush();
      const day = await getDay(date);
      await patchDay(date, { [k]: [...(day[k] || []), v] });
      await rerender();
      document.getElementById('add-' + k)?.focus();
    },
    async 'li-del'(el) {
      await save.flush();
      const k = el.dataset.k, day = await getDay(date);
      const arr = (day[k] || []).filter((_, i) => i !== +el.dataset.i);
      await patchDay(date, { [k]: arr.length ? arr : null });
      rerender();
    },
    async done() { await save.flush(); goBack(); },
  },
};
