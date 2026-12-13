// Calendar: dots for what you logged each day; tap a day to see it.
// (Discipline entries are never shown here — they live only behind the Discipline password.)
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, replaceRoute, go } from '../core.js';
import { WTYPES, woSummary } from '../data.js';
import { esc, today, thisMonth, addMonths, fmtMonth, fmtDay, fmtMins, inr, sum, pad } from '../util.js';

let ym = thisMonth(), sel = null;

export const calendarScreen = {
  nav: 'calendar',
  async render(m) {
    ym = m || thisMonth();
    if (!sel || !sel.startsWith(ym)) sel = ym === thisMonth() ? today() : `${ym}-01`;
    const [days, wos, money, photoDates, speech] = await Promise.all([db.all('days'), db.all('workouts'), db.all('money'), db.indexKeys('photos', 'date'), db.all('speech')]);
    const dayMap = Object.fromEntries(days.map(d => [d.date, d]));
    const woDates = new Set(wos.map(w => w.date)), photoSet = new Set(photoDates), speakSet = new Set(speech.map(x => x.date));

    const first = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const nDays = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const t = today();
    let cells = '<div></div>'.repeat(offset);
    for (let i = 1; i <= nDays; i++) {
      const d = `${ym}-${pad(i)}`, rec = dayMap[d] || {};
      const dots = [woDates.has(d) && 'k1', rec.meditation > 0 && 'k2', rec.journal?.trim() && 'k3', photoSet.has(d) && 'k4', speakSet.has(d) && 'k5'].filter(Boolean);
      cells += `<button class="d ${d === sel ? 'sel' : ''} ${d === t ? 'today' : ''} ${d > t ? 'fut' : ''}" data-act="sel" data-d="${d}">${i}<span class="dt">${dots.map(k => `<i class="${k}"></i>`).join('')}</span></button>`;
    }

    // summary of selected day
    const rec = dayMap[sel] || {};
    const dw = wos.filter(w => w.date === sel), dm = money.filter(x => x.date === sel);
    const spent = sum(dm.filter(x => x.kind === 'expense'), x => x.amount), earned = sum(dm.filter(x => x.kind === 'income'), x => x.amount);
    const meals = ['breakfast', 'lunch', 'dinner', 'snacks'].filter(k => rec.food?.[k]?.trim()).length;
    const L = (ic, label, v) => `<div class="dl">${icon(ic)} ${label}<span>${v}</span></div>`;
    const lines = [
      ...dw.map(w => L(WTYPES[w.type][1], WTYPES[w.type][0], woSummary(w))),
      meals && L('utensils', 'Food', `${meals} of 4 meals`),
      rec.sleep && L('moon', 'Sleep', fmtMins(rec.sleep.mins)),
      rec.weight && L('scale', 'Weight', `${rec.weight} kg`),
      rec.meditation && L('brain', 'Meditation', `${rec.meditation} min`),
      rec.screen != null && L('smartphone', 'Screen time', fmtMins(rec.screen)),
      spent && L('wallet', 'Spent', inr(spent)),
      earned && L('trending-up', 'Earned', inr(earned)),
      photoSet.has(sel) && L('camera', 'Photo', 'Added'),
      speakSet.has(sel) && L('mic', 'Speaking practice', fmtMins(sum(speech.filter(x => x.date === sel), x => x.secs) / 60 || 1)),
      rec.journal?.trim() && L('notebook-pen', 'Journal', `“${esc(rec.journal.trim().slice(0, 28))}${rec.journal.trim().length > 28 ? '…' : ''}”`),
      rec.wins?.length && L('trophy', 'Wins', rec.wins.length),
      rec.newThings?.length && L('sparkles', 'New things', rec.newThings.length),
    ].filter(Boolean);

    return `
      <div class="hdr"><h1>Calendar</h1><div class="month">
        <button class="iconbtn sm" data-act="month" data-n="-1">${icon('chevron-left')}</button><span>${fmtMonth(ym, true)}</span>
        <button class="iconbtn sm" data-act="month" data-n="1">${icon('chevron-right')}</button></div></div>
      <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(h => `<div class="h">${h}</div>`).join('')}${cells}</div>
      <div class="legend"><span><i class="k1"></i>Workout</span><span><i class="k2"></i>Meditation</span><span><i class="k3"></i>Journal</span><span><i class="k4"></i>Photo</span><span><i class="k5"></i>Speak</span></div>
      <div class="card"><h3>${fmtDay(sel, { weekday: 'long', day: 'numeric', month: 'short' })} <button class="link-btn" data-act="open">${sel > t ? '' : lines.length ? 'Open' : 'Add'} ${icon('chevron-right')}</button></h3>
        ${lines.join('') || `<div class="empty">${sel > t ? 'This day is still ahead of you.' : 'Nothing logged this day.'}</div>`}</div>`;
  },
  actions: {
    sel(el) { sel = el.dataset.d; rerender(); },
    month: el => { sel = null; replaceRoute(`#/calendar/${addMonths(ym, +el.dataset.n)}`); },
    open: () => go(sel === today() ? '#/' : `#/day/${sel}`),
  },
};
