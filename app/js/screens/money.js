// Money: income, spending and monthly surplus (₹).
import { db } from '../db.js';
import { icon } from '../icons.js';
import { openSheet, closeSheet, rerender, toast, replaceRoute } from '../core.js';
import { esc, inr, today, thisMonth, addMonths, fmtMonth, relDay, num, sum, val, pick, options } from '../util.js';

// To add a category: add it to the list.
export const CATS = {
  expense: ['Food', 'Rent & bills', 'Travel', 'Shopping', 'Fun', 'Health', 'Fitness', 'Education', 'Family', 'Other'],
  income: ['Salary', 'Freelance', 'Business', 'Gift', 'Other'],
};
const CAT_ICON = { Food: 'utensils', Travel: 'footprints', Health: 'brain', Fitness: 'dumbbell', Education: 'notebook-pen', Salary: 'wallet', Freelance: 'trending-up', Business: 'trending-up' };

export async function txSheet(tx) {
  const t = { kind: 'expense', date: today(), amount: '', category: '', note: '', ...tx };
  const catOpts = kind => options('cat', CATS[kind], t.kind === kind ? t.category : '', 'wrap');
  openSheet({
    html: `<h2 class="sh-title">${t.id ? 'Edit entry' : t.kind === 'income' ? 'Add income' : 'Add expense'}</h2>
      <div class="seg" id="kind">${['expense', 'income'].map(k => `<button class="${t.kind === k ? 'on' : ''}" data-act="kind" data-v="${k}">${k === 'income' ? 'Income' : 'Expense'}</button>`).join('')}</div>
      <div class="big-input money"><span>₹</span><input class="input" name="amount" inputmode="decimal" placeholder="0" value="${t.amount}"></div>
      <div class="flabel">Category</div><div id="cats">${catOpts(t.kind)}</div>
      <div class="frow">
        <label><div class="flabel">Date</div><input class="input" type="date" name="date" value="${t.date}"></label>
      </div>
      <div class="flabel">Note</div><input class="input" name="note" placeholder="optional (e.g. Lunch with friends)" value="${esc(t.note || '')}" autocomplete="off">
      <div class="sh-actions">${t.id ? `<button class="btn ghost danger" data-act="del">${icon('trash-2')}</button>` : ''}<button class="btn" data-act="save">Save</button></div>`,
    mount: el => { if (!t.id) setTimeout(() => el.querySelector('[name=amount]').focus(), 250); },
    actions: {
      kind(el) {
        t.kind = el.dataset.v;
        el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
        el.closest('.sheet').querySelector('#cats').innerHTML = catOpts(t.kind);
        el.closest('.sheet').querySelector('.sh-title').textContent = t.id ? 'Edit entry' : t.kind === 'income' ? 'Add income' : 'Add expense';
      },
      async save(el) {
        const s = el.closest('.sheet');
        const amount = num(val(s, 'amount'));
        if (!amount || amount <= 0) return toast('Enter an amount');
        const rec = { id: t.id, kind: t.kind, amount, category: pick(s, 'cat') || 'Other', date: val(s, 'date') || today(), note: val(s, 'note') };
        await db.put('money', rec);
        await closeSheet();
        toast(t.kind === 'income' ? 'Income added' : 'Expense added');
        rerender();
      },
      async del() {
        if (!confirm('Delete this entry?')) return;
        await db.del('money', t.id);
        await closeSheet(); toast('Deleted'); rerender();
      },
    },
  });
}

let ym = thisMonth();

export const moneyScreen = {
  nav: 'money',
  async render(m) {
    ym = m || thisMonth();
    const all = await db.all('money');
    const tx = all.filter(t => t.date.startsWith(ym)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const inc = sum(tx.filter(t => t.kind === 'income'), t => t.amount);
    const exp = sum(tx.filter(t => t.kind === 'expense'), t => t.amount);
    const surplus = inc - exp;

    const cats = {};
    for (const t of tx) if (t.kind === 'expense') cats[t.category] = (cats[t.category] || 0) + t.amount;
    const catList = Object.entries(cats).sort((a, b) => b[1] - a[1]);
    const max = catList[0]?.[1] || 1;

    // last 6 months surplus
    const months = Array.from({ length: 6 }, (_, i) => addMonths(ym, i - 5));
    const ms = months.map(mm => {
      const t = all.filter(x => x.date.startsWith(mm));
      return sum(t, x => x.kind === 'income' ? x.amount : -x.amount);
    });
    const mMax = Math.max(1, ...ms.map(Math.abs));

    let lastDate = '';
    const rows = tx.map(t => {
      const head = t.date !== lastDate ? `<div class="day-h">${relDay(t.date)}</div>` : '';
      lastDate = t.date;
      return `${head}<button class="tx" data-act="edit" data-id="${t.id}"><span class="ib">${icon(CAT_ICON[t.category] || (t.kind === 'income' ? 'trending-up' : 'wallet'))}</span>
        <span>${esc(t.note || t.category)}<small>${esc(t.category)}</small></span><b class="${t.kind === 'income' ? 'in' : ''}">${t.kind === 'income' ? '+' : '−'}${inr(t.amount).replace('−', '')}</b></button>`;
    }).join('');

    return `
      <div class="hdr"><h1>Money</h1><div class="month">
        <button class="iconbtn sm" data-act="month" data-n="-1">${icon('chevron-left')}</button><span>${fmtMonth(ym, true)}</span>
        <button class="iconbtn sm" data-act="month" data-n="1">${icon('chevron-right')}</button></div></div>
      <div class="sum ${surplus < 0 ? 'neg' : ''}"><small>${surplus < 0 ? 'Overspent this month' : 'Surplus this month'}</small><div class="big">${inr(surplus)}</div>
        <div class="two"><div><span>Earned</span><b>${inr(inc)}</b></div><div><span>Spent</span><b>${inr(exp)}</b></div></div></div>
      <div class="btns"><button class="btn" data-act="add" data-kind="income">${icon('plus')} Income</button><button class="btn ghost" data-act="add" data-kind="expense">${icon('plus')} Expense</button></div>
      ${catList.length ? `<div class="card"><h3>Where it went</h3>${catList.map(([c, v]) => `
        <div class="cat"><div class="row">${esc(c)}<span>${inr(v)}</span></div><div class="bar"><i style="width:${(v / max * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>` : ''}
      <div class="card"><h3>Last 6 months <small class="muted">surplus</small></h3>
        <div class="mbars">${months.map((mm, i) => `<div><span class="v">${ms[i] ? (ms[i] < 0 ? '−' : '') + '₹' + shortInr(Math.abs(ms[i])) : ''}</span>
          <i class="${ms[i] < 0 ? 'neg' : ''} ${mm === ym ? 'cur' : ''}" style="height:${Math.max(3, Math.abs(ms[i]) / mMax * 70)}px"></i><span>${fmtMonth(mm, true).split(' ')[0]}</span></div>`).join('')}</div></div>
      <div class="card"><h3>Entries</h3>${rows || '<div class="empty">Nothing added this month yet.</div>'}</div>`;
  },
  actions: {
    month: el => replaceRoute(`#/money/${addMonths(ym, +el.dataset.n)}`),
    add: el => txSheet({ kind: el.dataset.kind, date: ym === thisMonth() ? today() : `${ym}-01` }),
    async edit(el) { txSheet(await db.get('money', +el.dataset.id)); },
  },
};

function shortInr(n) {
  if (n >= 1e7) return (n / 1e7).toFixed(1).replace(/\.0$/, '') + 'Cr';
  if (n >= 1e5) return (n / 1e5).toFixed(1).replace(/\.0$/, '') + 'L';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return Math.round(n);
}
