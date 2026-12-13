// Money: two tabs.
//   Accounts            — Savings, SIP / Investments, Personal (+ your own); total money; move money; monthly SIP.
//   Income & spending   — monthly income, expenses and surplus (₹).
import { db } from '../db.js';
import { icon } from '../icons.js';
import { openSheet, closeSheet, rerender, toast, replaceRoute } from '../core.js';
import { loadAccounts, sipDone, ACCOUNT_TYPES } from '../data.js';
import { esc, inr, today, thisMonth, addMonths, fmtMonth, fmtDay, relDay, num, sum, val, pick, options, pad, diffDays } from '../util.js';

// To add a category: add it to the list.
export const CATS = {
  expense: ['Food', 'Rent & bills', 'Travel', 'Shopping', 'Fun', 'Health', 'Fitness', 'Education', 'Family', 'Other'],
  income: ['Salary', 'Freelance', 'Business', 'Gift', 'Interest', 'Other'],
};
const CAT_ICON = { Food: 'utensils', Travel: 'footprints', Health: 'brain', Fitness: 'dumbbell', Education: 'notebook-pen', Salary: 'wallet', Freelance: 'trending-up', Business: 'briefcase', Interest: 'piggy-bank' };
const COLORS = ['var(--accent)', 'var(--d2)', 'var(--d4)', 'var(--d3)', 'var(--good)', '#fbbf24'];
const accColor = (accounts, id) => COLORS[Math.max(0, accounts.findIndex(a => a.id === id)) % COLORS.length];
const accName = (accounts, id) => esc(accounts.find(a => a.id === id)?.name || 'Personal');
const shortInr = n => n >= 1e7 ? (n / 1e7).toFixed(1).replace(/\.0$/, '') + 'Cr' : n >= 1e5 ? (n / 1e5).toFixed(1).replace(/\.0$/, '') + 'L' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(n);
const accOpts = (accounts, name, value) => options(name, accounts.map(a => [a.id, esc(a.name)]), value ?? '', 'wrap');

async function done(msg) { await closeSheet(); toast(msg); rerender(); }

// ---- Income / expense sheet ----------------------------------------------
export async function txSheet(tx) {
  const t = { kind: 'expense', date: today(), amount: '', category: '', note: '', ...tx };
  if (t.kind === 'transfer') return transferSheet(t);
  const { accounts, personalId } = await loadAccounts();
  const catOpts = kind => options('cat', CATS[kind], t.kind === kind ? t.category : '', 'wrap');
  const accLabel = kind => kind === 'income' ? 'Into account' : 'Paid from';
  openSheet({
    html: `<h2 class="sh-title">${t.id ? 'Edit entry' : t.kind === 'income' ? 'Add income' : 'Add expense'}</h2>
      <div class="seg" id="kind">${['expense', 'income'].map(k => `<button class="${t.kind === k ? 'on' : ''}" data-act="kind" data-v="${k}">${k === 'income' ? 'Income' : 'Expense'}</button>`).join('')}</div>
      <div class="big-input money"><span>₹</span><input class="input" name="amount" inputmode="decimal" placeholder="0" value="${t.amount}"></div>
      <div class="flabel">Category</div><div id="cats">${catOpts(t.kind)}</div>
      ${accounts.length ? `<div class="flabel" id="acc-l">${accLabel(t.kind)}</div>${accOpts(accounts, 'acc', t.account ?? personalId)}` : ''}
      <div class="frow"><label><div class="flabel">Date</div><input class="input" type="date" name="date" value="${t.date}"></label></div>
      <div class="flabel">Note</div><input class="input" name="note" placeholder="optional (e.g. Lunch with friends)" value="${esc(t.note || '')}" autocomplete="off">
      <div class="sh-actions">${t.id ? `<button class="btn ghost danger" data-act="del">${icon('trash-2')}</button>` : ''}<button class="btn" data-act="save">Save</button></div>`,
    mount: el => { if (!t.id) setTimeout(() => el.querySelector('[name=amount]').focus(), 250); },
    actions: {
      kind(el) {
        t.kind = el.dataset.v;
        const s = el.closest('.sheet');
        el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
        s.querySelector('#cats').innerHTML = catOpts(t.kind);
        s.querySelector('.sh-title').textContent = t.id ? 'Edit entry' : t.kind === 'income' ? 'Add income' : 'Add expense';
        const l = s.querySelector('#acc-l'); if (l) l.textContent = accLabel(t.kind);
      },
      async save(el) {
        const s = el.closest('.sheet');
        const amount = num(val(s, 'amount'));
        if (!amount || amount <= 0) return toast('Enter an amount');
        const rec = { ...t, amount, category: pick(s, 'cat') || 'Other', date: val(s, 'date') || today(), note: val(s, 'note') };
        if (accounts.length) rec.account = num(pick(s, 'acc')) ?? personalId;
        if (!t.id) rec.ts = Date.now();
        await db.put('money', rec);
        done(t.kind === 'income' ? 'Income added' : 'Expense added');
      },
      async del() {
        if (!confirm('Delete this entry?')) return;
        await db.del('money', t.id);
        done('Deleted');
      },
    },
  });
}

// ---- Move money between accounts -----------------------------------------
async function transferSheet(tr = {}) {
  const { accounts } = await loadAccounts();
  const t = { kind: 'transfer', date: today(), amount: '', note: '', from: accounts[0]?.id, to: accounts[1]?.id, ...tr };
  openSheet({
    html: `<h2 class="sh-title">${t.id ? 'Edit transfer' : 'Move money'}</h2>
      <div class="big-input money"><span>₹</span><input class="input" name="amount" inputmode="decimal" placeholder="0" value="${t.amount}"></div>
      <div class="flabel">From</div>${accOpts(accounts, 'from', t.from)}
      <div class="flabel">To</div>${accOpts(accounts, 'to', t.to)}
      <div class="frow"><label><div class="flabel">Date</div><input class="input" type="date" name="date" value="${t.date}"></label></div>
      <div class="flabel">Note</div><input class="input" name="note" placeholder="optional" value="${esc(t.note || '')}" autocomplete="off">
      <div class="sh-actions">${t.id ? `<button class="btn ghost danger" data-act="del">${icon('trash-2')}</button>` : ''}<button class="btn" data-act="save">Save</button></div>`,
    mount: el => { if (!t.id) setTimeout(() => el.querySelector('[name=amount]').focus(), 250); },
    actions: {
      async save(el) {
        const s = el.closest('.sheet');
        const amount = num(val(s, 'amount')), from = num(pick(s, 'from')), to = num(pick(s, 'to'));
        if (!amount || amount <= 0) return toast('Enter an amount');
        if (!from || !to || from === to) return toast('Pick two different accounts');
        await db.put('money', { ...t, amount, from, to, date: val(s, 'date') || today(), note: val(s, 'note'), ts: t.ts || Date.now() });
        done('Money moved');
      },
      async del() {
        if (!confirm('Delete this transfer?')) return;
        await db.del('money', t.id);
        done('Deleted');
      },
    },
  });
}

// ---- One account: balance, SIP settings, history ---------------------------
async function accountSheet(id) {
  const { accounts, money, personalId, state } = await loadAccounts();
  const a = accounts.find(x => x.id === id), st = state[id];
  const isSip = a.type === 'sip';
  const moves = money.filter(m => m.kind === 'transfer' ? (m.from === id || m.to === id) : (m.account ?? personalId) === id && m.ts > (a.baseTs || 0))
    .sort((x, y) => (y.ts || 0) - (x.ts || 0)).slice(0, 8);
  const others = accounts.filter(x => x.id !== id);
  openSheet({
    html: `<h2 class="sh-title">${esc(a.name)}</h2><div class="sh-sub">${ACCOUNT_TYPES[a.type][0]}</div>
      <div class="flabel">${isSip ? 'Total invested so far' : 'Balance right now'}</div>
      <div class="big-input money"><span>₹</span><input class="input" name="bal" inputmode="decimal" value="${Math.round(st.balance)}"></div>
      <div class="hint">${icon('info')} Change this only if it doesn't match your real ${isSip ? 'investment' : 'account'} — the app adds and subtracts everything you log from here on.</div>
      ${isSip ? `
        <div class="flabel">Current value (optional — from your SIP app)</div>
        <div class="big-input money"><span>₹</span><input class="input" name="value" inputmode="decimal" placeholder="same as invested" value="${a.value != null ? Math.round(st.current) : ''}"></div>
        <div class="frow">
          <label><div class="flabel">Monthly SIP ₹</div><input class="input" name="sipAmt" inputmode="decimal" value="${a.sip?.amount ?? ''}" placeholder="5000"></label>
          <label><div class="flabel">Day of month</div><input class="input" name="sipDay" inputmode="numeric" value="${a.sip?.day ?? ''}" placeholder="5"></label></div>
        ${others.length ? `<div class="flabel">SIP is paid from</div>${accOpts(others, 'sipFrom', a.sip?.from)}` : ''}` : ''}
      <div class="flabel">Name</div><input class="input" name="name" value="${esc(a.name)}" autocomplete="off">
      ${moves.length ? `<div class="flabel">Recent</div>${moves.map(m => {
        const mv = m.kind === 'transfer' ? (m.to === id ? m.amount : -m.amount) : m.kind === 'income' ? m.amount : -m.amount;
        const label = m.kind === 'transfer' ? (m.to === id ? `From ${accName(accounts, m.from)}` : `To ${accName(accounts, m.to)}`) : esc(m.note || m.category);
        return `<div class="dl">${icon(m.kind === 'transfer' ? 'arrow-right-left' : mv > 0 ? 'trending-up' : 'wallet')} ${label}<span class="${mv > 0 ? 'pos' : ''}">${mv > 0 ? '+' : '−'}${inr(Math.abs(mv))} · ${relDay(m.date)}</span></div>`;
      }).join('')}` : ''}
      <div class="sh-actions">${a.type === 'other' ? `<button class="btn ghost danger" data-act="del">${icon('trash-2')}</button>` : ''}<button class="btn" data-act="save">Save</button></div>`,
    actions: {
      async save(el) {
        const s = el.closest('.sheet');
        const bal = num(val(s, 'bal'));
        a.name = val(s, 'name') || a.name;
        if (bal != null && Math.round(bal) !== Math.round(st.balance)) { a.base = bal; a.baseTs = Date.now(); }
        if (isSip) {
          const v = num(val(s, 'value'));
          if (v == null) { delete a.value; delete a.valueTs; }
          else if (a.value == null || Math.round(v) !== Math.round(st.current)) { a.value = v; a.valueTs = Date.now(); }
          const amt = num(val(s, 'sipAmt')), day = Math.min(28, Math.max(1, num(val(s, 'sipDay')) || 1));
          a.sip = amt ? { amount: amt, day, from: num(pick(s, 'sipFrom')) ?? a.sip?.from } : null;
        }
        await db.put('accounts', a);
        done('Saved');
      },
      async del() {
        if (!confirm(`Delete the account "${a.name}"? Its past entries stay in Income & spending.`)) return;
        await db.del('accounts', a.id);
        done('Account deleted');
      },
    },
  });
}

function addAccountSheet() {
  openSheet({
    html: `<h2 class="sh-title">Add account</h2><div class="sh-sub">e.g. Cash in hand, Fixed deposit, Gold, Lent to a friend</div>
      <div class="flabel">Name</div><input class="input" name="name" autocomplete="off" placeholder="Cash in hand">
      <div class="flabel">Balance right now</div><div class="big-input money"><span>₹</span><input class="input" name="bal" inputmode="decimal" placeholder="0"></div>
      <div class="sh-actions"><button class="btn" data-act="save">Add account</button></div>`,
    actions: {
      async save(el) {
        const s = el.closest('.sheet'), name = val(s, 'name');
        if (!name) return toast('Give it a name');
        await db.put('accounts', { name, type: 'other', base: num(val(s, 'bal')) || 0, baseTs: Date.now(), order: Date.now() });
        done('Account added');
      },
    },
  });
}

// Due SIPs (used by the Today screen too)
export async function dueSips() {
  const { accounts, money } = await loadAccounts();
  const ym = thisMonth(), t = today();
  return accounts.filter(a => a.type === 'sip' && a.sip?.amount && !sipDone(a, money, ym) && t >= `${ym}-${pad(a.sip.day)}`)
    .map(a => ({ acc: a, from: accounts.find(x => x.id === a.sip.from) }));
}
export async function recordSip(accId) {
  const a = await db.get('accounts', accId);
  await db.put('money', { kind: 'transfer', from: a.sip.from, to: a.id, amount: a.sip.amount, date: today(), note: 'Monthly SIP', sip: true, ts: Date.now() });
  toast(`SIP of ${inr(a.sip.amount)} recorded ✓`);
}

// ---- Accounts tab ---------------------------------------------------------
async function accountsView() {
  const { accounts, money, state } = await loadAccounts();
  if (!accounts.length) return `
    <div class="card"><h3>Set up your accounts</h3>
      <div class="hint" style="margin-top:0">Enter what you have right now. You can change any of this later.</div>
      <div class="flabel">${icon('landmark')} Savings account balance</div><div class="big-input money"><span>₹</span><input class="input" name="sav" inputmode="decimal" placeholder="0"></div>
      <div class="flabel">${icon('trending-up')} Total invested in SIP so far</div><div class="big-input money"><span>₹</span><input class="input" name="sip" inputmode="decimal" placeholder="0"></div>
      <div class="flabel">${icon('wallet')} Personal (spending) account balance</div><div class="big-input money"><span>₹</span><input class="input" name="per" inputmode="decimal" placeholder="0"></div>
      <div class="frow">
        <label><div class="flabel">Monthly SIP ₹</div><input class="input" name="sipAmt" inputmode="decimal" value="5000"></label>
        <label><div class="flabel">SIP date (day)</div><input class="input" name="sipDay" inputmode="numeric" value="5"></label></div>
      <div class="hint">${icon('info')} The SIP is taken from Savings. Expenses you log come out of Personal.</div>
      <button class="btn wide" data-act="setup" style="margin-top:12px">Create my accounts</button></div>`;

  const total = sum(accounts, a => state[a.id].current);
  const ym = thisMonth();
  const monthNet = sum(money.filter(m => m.date.startsWith(ym)), m => m.kind === 'income' ? m.amount : m.kind === 'expense' ? -m.amount : 0);
  const cards = accounts.map(a => {
    const st = state[a.id];
    let sub = '';
    if (a.type === 'sip') sub = st.gain != null ? `Value ${inr(st.current)} <em class="${st.gain < 0 ? 'neg' : ''}">${st.gain >= 0 ? '+' : ''}${(st.gain / (st.balance || 1) * 100).toFixed(1)}%</em>` : `${a.sip?.amount ? `${inr(a.sip.amount)} / month` : 'Invested'}`;
    else if (a.type === 'personal') sub = `Spent ${inr(sum(money.filter(m => m.kind === 'expense' && m.date.startsWith(ym) && (m.account ?? a.id) === a.id), m => m.amount))} this month`;
    else if (a.type === 'savings') { const last = money.filter(m => m.kind === 'transfer' && m.sip && m.from === a.id).sort((x, y) => y.date.localeCompare(x.date))[0]; sub = last ? `−${inr(last.amount)} SIP on ${fmtDay(last.date, { day: 'numeric', month: 'short' })}` : 'Savings'; }
    else sub = ACCOUNT_TYPES[a.type][0];
    return `<button class="acc-c" data-act="acc" data-id="${a.id}"><span class="t"><i style="background:${accColor(accounts, a.id)}"></i>${esc(a.name)}</span>
      <b>${inr(a.type === 'sip' ? st.balance : st.current)}</b><span class="s">${sub}</span></button>`;
  }).join('');
  const sips = accounts.filter(a => a.type === 'sip' && a.sip?.amount).map(a => {
    const doneM = sipDone(a, money, ym);
    const due = `${doneM ? addMonths(ym, 1) : ym}-${pad(a.sip.day)}`;
    const late = !doneM && today() >= due;
    return `<div class="card sip"><span class="ib">${icon('trending-up')}</span>
      <div>${doneM ? 'This month\'s SIP recorded ✓' : late ? `SIP due ${diffDays(due, today()) ? 'since ' : ''}${fmtDay(due, { day: 'numeric', month: 'short' })}` : `Next SIP · ${fmtDay(due, { day: 'numeric', month: 'short' })}`}
      <small>${inr(a.sip.amount)} from ${accName(accounts, a.sip.from)} → ${esc(a.name)}${doneM ? ` · next ${fmtDay(due, { day: 'numeric', month: 'short' })}` : ''}</small></div>
      ${doneM ? '' : `<button class="btn sm" data-act="sip" data-id="${a.id}">Record</button>`}</div>`;
  }).join('');
  const recent = money.filter(m => m.ts).sort((a, b) => b.ts - a.ts).slice(0, 6).map(m => {
    const label = m.kind === 'transfer' ? `${accName(accounts, m.from)} → ${accName(accounts, m.to)}` : esc(m.note || m.category);
    const sign = m.kind === 'income' ? '+' : m.kind === 'expense' ? '−' : '';
    return `<button class="tx" data-act="edit" data-id="${m.id}"><span class="ib">${icon(m.kind === 'transfer' ? 'arrow-right-left' : CAT_ICON[m.category] || (m.kind === 'income' ? 'trending-up' : 'wallet'))}</span>
      <span>${label}<small>${relDay(m.date)}${m.kind !== 'transfer' && m.account ? ` · ${accName(accounts, m.account)}` : ''}</small></span><b class="${m.kind === 'income' ? 'in' : m.kind === 'transfer' ? 'muted' : ''}">${sign}${inr(m.amount)}</b></button>`;
  }).join('');
  return `
    <div class="net"><small>Total money</small><div class="big">${inr(total)}</div>
      <span class="up">${monthNet >= 0 ? '↑' : '↓'} ${inr(Math.abs(monthNet))} ${monthNet >= 0 ? 'saved' : 'overspent'} this month</span>
      <div class="split">${accounts.map(a => `<i style="flex:${Math.max(0, state[a.id].current)};background:${accColor(accounts, a.id)}"></i>`).join('')}</div></div>
    <div class="acc">${cards}<button class="acc-c add-c" data-act="acc-add">${icon('plus')}<span>Add account</span></button></div>
    <div class="btns"><button class="btn" data-act="add" data-kind="income">${icon('plus')} Add money</button><button class="btn ghost" data-act="move">${icon('arrow-right-left')} Move money</button></div>
    ${sips}
    ${recent ? `<div class="card"><h3>Recent</h3>${recent}</div>` : ''}`;
}

// ---- Income & spending tab -----------------------------------------------
let ym = thisMonth(), tab = 'accounts';
async function spendingView() {
  const { accounts, money: all } = await loadAccounts();
  const tx = all.filter(t => t.date.startsWith(ym) && t.kind !== 'transfer').sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const inc = sum(tx.filter(t => t.kind === 'income'), t => t.amount);
  const exp = sum(tx.filter(t => t.kind === 'expense'), t => t.amount);
  const surplus = inc - exp;
  const cats = {};
  for (const t of tx) if (t.kind === 'expense') cats[t.category] = (cats[t.category] || 0) + t.amount;
  const catList = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const max = catList[0]?.[1] || 1;
  const months = Array.from({ length: 6 }, (_, i) => addMonths(ym, i - 5));
  const ms = months.map(mm => sum(all.filter(x => x.date.startsWith(mm)), x => x.kind === 'income' ? x.amount : x.kind === 'expense' ? -x.amount : 0));
  const mMax = Math.max(1, ...ms.map(Math.abs));
  let lastDate = '';
  const rows = tx.map(t => {
    const head = t.date !== lastDate ? `<div class="day-h">${relDay(t.date)}</div>` : '';
    lastDate = t.date;
    return `${head}<button class="tx" data-act="edit" data-id="${t.id}"><span class="ib">${icon(CAT_ICON[t.category] || (t.kind === 'income' ? 'trending-up' : 'wallet'))}</span>
      <span>${esc(t.note || t.category)}<small>${esc(t.category)}${accounts.length && t.account ? ` · ${accName(accounts, t.account)}` : ''}</small></span><b class="${t.kind === 'income' ? 'in' : ''}">${t.kind === 'income' ? '+' : '−'}${inr(t.amount)}</b></button>`;
  }).join('');
  return `
    <div class="month spread"><button class="iconbtn sm" data-act="month" data-n="-1">${icon('chevron-left')}</button><span>${fmtMonth(ym)}</span>
      <button class="iconbtn sm" data-act="month" data-n="1">${icon('chevron-right')}</button></div>
    <div class="sum ${surplus < 0 ? 'neg' : ''}"><small>${surplus < 0 ? 'Overspent this month' : 'Surplus this month'}</small><div class="big">${inr(surplus)}</div>
      <div class="two"><div><span>Earned</span><b>${inr(inc)}</b></div><div><span>Spent</span><b>${inr(exp)}</b></div></div></div>
    <div class="btns"><button class="btn" data-act="add" data-kind="income">${icon('plus')} Income</button><button class="btn ghost" data-act="add" data-kind="expense">${icon('plus')} Expense</button></div>
    ${catList.length ? `<div class="card"><h3>Where it went</h3>${catList.map(([c, v]) => `
      <div class="cat"><div class="row">${esc(c)}<span>${inr(v)}</span></div><div class="bar"><i style="width:${(v / max * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>` : ''}
    <div class="card"><h3>Last 6 months <small class="muted">surplus</small></h3>
      <div class="mbars">${months.map((mm, i) => `<div><span class="v">${ms[i] ? (ms[i] < 0 ? '−' : '') + '₹' + shortInr(Math.abs(ms[i])) : ''}</span>
        <i class="${ms[i] < 0 ? 'neg' : ''} ${mm === ym ? 'cur' : ''}" style="height:${Math.max(3, Math.abs(ms[i]) / mMax * 70)}px"></i><span>${fmtMonth(mm, true).split(' ')[0]}</span></div>`).join('')}</div></div>
    <div class="card"><h3>Entries</h3>${rows || '<div class="empty">Nothing added this month yet.</div>'}</div>`;
}

export const moneyScreen = {
  nav: 'money',
  async render(arg) {
    if (arg === 'accounts') tab = 'accounts';
    else if (arg === 'spend') tab = 'spend';
    else if (/^\d{4}-\d{2}$/.test(arg || '')) { tab = 'spend'; ym = arg; }
    if (tab === 'accounts') ym = thisMonth();
    return `
      <div class="hdr"><h1>Money</h1></div>
      <div class="seg">${[['accounts', 'Accounts'], ['spend', 'Income & spending']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${l}</button>`).join('')}</div>
      ${tab === 'accounts' ? await accountsView() : await spendingView()}`;
  },
  actions: {
    tab: el => replaceRoute(`#/money/${el.dataset.v}`),
    month: el => replaceRoute(`#/money/${addMonths(ym, +el.dataset.n)}`),
    add: el => txSheet({ kind: el.dataset.kind, date: ym === thisMonth() ? today() : `${ym}-01` }),
    move: () => transferSheet(),
    async edit(el) { txSheet(await db.get('money', +el.dataset.id)); },
    acc: el => accountSheet(+el.dataset.id),
    'acc-add': () => addAccountSheet(),
    async sip(el) { await recordSip(+el.dataset.id); rerender(); },
    async setup(el) {
      const c = el.closest('.card'), now = Date.now();
      const savId = await db.put('accounts', { name: 'Savings', type: 'savings', base: num(val(c, 'sav')) || 0, baseTs: now, order: 1 });
      const amt = num(val(c, 'sipAmt')), day = Math.min(28, Math.max(1, num(val(c, 'sipDay')) || 5));
      await db.put('accounts', { name: 'SIP / Investments', type: 'sip', base: num(val(c, 'sip')) || 0, baseTs: now, order: 2, sip: amt ? { amount: amt, day, from: savId } : null });
      await db.put('accounts', { name: 'Personal', type: 'personal', base: num(val(c, 'per')) || 0, baseTs: now, order: 3 });
      toast('Accounts created ✓');
      rerender();
    },
  },
};
