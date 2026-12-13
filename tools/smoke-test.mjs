// End-to-end smoke test: serves nothing itself — run `python3 -m http.server 8765 --directory app` first.
// Usage: node tools/smoke-test.mjs [shotsDir]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = 'http://localhost:8765/';
const shots = process.argv[2];
const errors = [];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1, isMobile: true, hasTouch: true, acceptDownloads: true });
const p = await ctx.newPage();
// The app must never touch the microphone.
await p.addInitScript(() => { if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { console.error('MIC REQUESTED'); return Promise.reject(new Error('blocked')); }; });
p.on('pageerror', e => errors.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
p.on('dialog', async d => { const m = d.message(); await d.accept(m.includes('routine') ? 'Morning Push' : m.includes('ERASE') ? 'ERASE' : m.includes('goal (days)') ? '30' : undefined); });
const tap = async (sel, opts) => { await p.locator(sel).first().click(opts); await p.waitForTimeout(250); };
const step = async name => { if (shots) await p.screenshot({ path: `${shots}/${name}.png` }); console.log('✓', name); };
const sheet = '.sheet-wrap.open .sheet';

await p.goto(URL); await p.waitForSelector('.circ');
await step('01-today-empty');
// Quotes: tapping refresh 40 times never shows the same quote twice
{ const shown = new Set([await p.textContent('.quote .qt')]);
  for (let i = 0; i < 40; i++) { await p.locator('[data-act=quote-next]').click(); await p.waitForTimeout(60); shown.add(await p.textContent('.quote .qt')); }
  if (shown.size !== 41) errors.push(`quotes repeated: ${shown.size} unique of 41`);
  await p.reload(); await p.waitForSelector('.quote');
  if (shown.size && !shown.has(await p.textContent('.quote .qt'))) errors.push('quote changed on reload in morning/night mode'); }

// Workout (calisthenics)
await tap('[data-act=tile-workout]');
await tap('[data-act=wtype][data-v=cali]');
await p.fill('[data-in=ex-name]', 'Push-ups');
await p.fill('[data-in=ex-set][data-j="0"]', '18');
await tap('[data-act=set-add]');
await p.fill('[data-in=ex-set][data-j="1"]', '15');
await tap('[data-act=ex-add]');
await p.locator('[data-in=ex-name]').nth(1).fill('Plank');
await tap('[data-act=ex-mode][data-i="1"][data-v=hold]');
await p.locator('[data-in=ex-set][data-i="1"]').first().fill('70');
await tap('#view [data-act=pick][data-v="4"]');
await step('02-workout-form');
await tap('[data-act=routines]'); await tap(`${sheet} [data-act=save-routine]`);
await tap('[data-act=save]');
await p.waitForSelector('.circ');
// Run
await tap('[data-act=tile-workout]'); await tap('[data-act=wtype][data-v=run]');
await p.fill('[data-f=distance]', '5.2'); await p.fill('[data-f=min]', '29'); await p.fill('[data-f=sec]', '40');
if (!(await p.textContent('#pace')).includes('5:42')) errors.push('pace wrong: ' + await p.textContent('#pace'));
await tap('[data-act=save]'); await p.waitForSelector('.circ');

// Sleep, body, meditation, screen
await tap('[data-act=tile-sleep]'); await p.fill(`${sheet} [name=bed]`, '23:10'); await p.fill(`${sheet} [name=wake]`, '06:40');
await tap(`${sheet} [data-act=pick][data-v="4"]`); await step('03-sleep-sheet'); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=tile-body]'); await p.fill(`${sheet} [name=weight]`, '72.4'); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=tile-meditation]'); await tap(`${sheet} [data-act=quick][data-v="10"]`); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=tile-screen]'); await p.fill(`${sheet} [name=h]`, '3'); await p.fill(`${sheet} [name=m]`, '15'); await tap(`${sheet} [data-act=save]`);

// Food
await tap('[data-act=tile-food]');
await p.fill('[data-k=breakfast]', 'Poha + 2 boiled eggs'); await p.fill('[data-k=lunch]', 'Dal, rice, salad');
await tap('#clean [data-v=yes]'); await p.waitForTimeout(700); await step('04-food'); await tap('[data-act=done]'); await p.waitForSelector('.circ');

// Journal
await tap('[data-act=tile-journal]');
await p.fill('#jtext', 'Good day. Pull-ups felt easier.');
await p.fill('#add-wins', 'Finished report early'); await tap('[data-act=li-add][data-k=wins]');
await p.fill('#add-newThings', 'First flip turn'); await tap('[data-act=li-add][data-k=newThings]');
await step('05-journal'); await tap('[data-act=done]'); await p.waitForSelector('.circ');

// Money via tile
await tap('[data-act=tile-money]'); await p.fill(`${sheet} [name=amount]`, '180'); await tap(`${sheet} [data-act=pick][data-v=Food]`); await p.fill(`${sheet} [name=note]`, 'Lunch');
await tap(`${sheet} [data-act=save]`);

// To-do + habit
await tap('[data-act=todo-add]'); await p.fill(`${sheet} [name=text]`, 'Posture routine 15 min'); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=todo-add]'); await p.fill(`${sheet} [name=text]`, 'Pay electricity bill'); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=todo-toggle]');
// Plan tomorrow: one from the Today tab's sheet ("Tomorrow"), one from the Tomorrow tab, one on a later date
await tap('[data-act=todo-add]'); await p.fill(`${sheet} [name=text]`, 'Swim 1 km'); await tap(`${sheet} [data-group=when] .opt >> nth=1`); await tap(`${sheet} [data-act=save]`);
if ((await p.locator('.plan .todo').count()) !== 2) errors.push('tomorrow task showed on today');
await tap('[data-act=todo-tab][data-v=tomorrow]');
await tap('[data-act=todo-add][data-day]'); await p.fill(`${sheet} [name=text]`, 'Record 2 reels'); await tap(`${sheet} [data-act=save]`);
await tap('[data-act=todo-add][data-day]'); await p.fill(`${sheet} [name=text]`, 'Call CA'); await tap(`${sheet} [data-group=when] [data-v=other]`);
await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 4); document.querySelector('.sheet-wrap.open [name=day]').value = d.toISOString().slice(0, 10); });
await tap(`${sheet} [data-act=save]`);
if ((await p.locator('.plan .todo').count()) !== 3) errors.push('tomorrow tab should list 3 (2 tomorrow + 1 later), got ' + await p.locator('.plan .todo').count());
if (!(await p.textContent('.plan')).includes('Later')) errors.push('later section missing');
await step('05b-plan-tomorrow');
await tap('[data-act=todo-tab][data-v=today]');
// An unfinished task from yesterday moves into today, with no "yesterday" label
await p.evaluate(() => new Promise(res => { const r = indexedDB.open('grow-db'); r.onsuccess = () => { const d = new Date(); d.setDate(d.getDate() - 1);
  const y = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tx = r.result.transaction('todos', 'readwrite'); tx.objectStore('todos').add({ text: 'Old unfinished task', created: y, day: y, done: null, goalId: null }); tx.oncomplete = () => { r.result.close(); res(); }; }; }));
await p.reload(); await p.waitForSelector('.plan');
if (!(await p.textContent('.plan')).includes('Old unfinished task')) errors.push('carried-over task missing from today');
if (await p.locator('.plan em.old').count()) errors.push('carried-over task still has a date label');
// Daily tasks: one made in the sheet, one that existed for the last two days (done both days)
await tap('[data-act=todo-add]'); await p.fill(`${sheet} [name=text]`, '100 push-ups'); await tap(`${sheet} [data-group=when] [data-v=daily]`); await tap(`${sheet} [data-act=save]`);
await p.evaluate(() => new Promise(res => { const r = indexedDB.open('grow-db'); r.onsuccess = () => {
  const ymd = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const tx = r.result.transaction('todos', 'readwrite'); tx.objectStore('todos').add({ text: 'Meditate 10 min', created: ymd(3), daily: true, doneOn: [ymd(2), ymd(1)], goalId: null }); tx.oncomplete = () => { r.result.close(); res(); }; }; }));
await p.reload(); await p.waitForSelector('.plan');
{ const med = p.locator('.plan .todo', { hasText: 'Meditate 10 min' });
  if (!(await med.count())) errors.push('daily task did not appear today');
  else {
    if (await med.locator('.cb.on').count()) errors.push('daily task should start unticked');
    if (!(await med.textContent()).includes('2 days')) errors.push('daily streak tag missing');
    await med.locator('.cb').click(); await p.waitForTimeout(300);
    const med2 = p.locator('.plan .todo', { hasText: 'Meditate 10 min' });
    if (!(await med2.locator('.cb.on').count()) || !(await med2.textContent()).includes('3 days')) errors.push('ticking daily task failed');
  }
  if (!(await p.locator('.plan .todo', { hasText: '100 push-ups' }).count())) errors.push('new daily task missing');
  await step('05c-daily-tasks');
  await tap('[data-act=todo-tab][data-v=tomorrow]');
  if ((await p.locator('.plan .cb.off').count()) !== 2) errors.push('daily tasks not previewed in Tomorrow tab');
  await step('05d-tomorrow-with-daily');
  await tap('[data-act=todo-tab][data-v=today]'); }
await tap('[data-act=habit-add]'); await p.fill(`${sheet} [name=name]`, 'Junk food'); await tap(`${sheet} [data-act=save]`);
await p.waitForTimeout(400);
await step('06-today-filled');
const tileTxt = await p.textContent('.circ');
for (const s of ['7h 30m', '72.4 kg', '10 min', '3h 15m', 'Food 2/4']) if (!tileTxt.includes(s)) errors.push('log button missing ' + s);
const doneN = await p.locator('.lb.done').count(); if (doneN < 7) errors.push('expected 7 done log buttons, got ' + doneN);
if (!(await p.locator('.quote p').count())) errors.push('no quote');

// Money: accounts setup
await tap('#nav [data-go="#/money"]');
await p.fill('[name=sav]', '120000'); await p.fill('[name=sip]', '185000'); await p.fill('[name=per]', '37500');
await tap('[data-act=setup]'); await p.waitForSelector('.net');
const tot = async () => (await p.textContent('.net .big')).trim();
if (await tot() !== '₹3,42,500') errors.push('total after setup ' + await tot());
await tap('[data-act=add][data-kind=income]'); await p.fill(`${sheet} [name=amount]`, '45000'); await tap(`${sheet} [data-act=pick][data-v=Salary]`); await tap(`${sheet} [data-act=save]`);
await p.waitForTimeout(300);
if (await tot() !== '₹3,87,500') errors.push('total after income ' + await tot());
await tap('[data-act=move]'); await p.fill(`${sheet} [name=amount]`, '5000'); await tap(`${sheet} [data-group=from] [data-act=pick]:has-text("Savings")`); await tap(`${sheet} [data-group=to] [data-act=pick]:has-text("SIP")`); await tap(`${sheet} [data-act=save]`);
await p.waitForTimeout(300);
if (await tot() !== '₹3,87,500') errors.push('total changed by transfer ' + await tot());
await tap('[data-act=sip]'); await p.waitForTimeout(300);
const accTxt = await p.textContent('.acc');
for (const s of ['₹1,10,000', '₹1,95,000', '₹82,500']) if (!accTxt.includes(s)) errors.push('account balance missing ' + s + ' in ' + accTxt.replace(/\s+/g, ' '));
if (!(await p.textContent('.card.sip')).includes('recorded')) errors.push('SIP not marked recorded');
await step('07-money-accounts');
// spending tab
await tap('[data-act=tab][data-v=spend]');
await tap('[data-act=add][data-kind=expense]'); await p.fill(`${sheet} [name=amount]`, '12000'); await tap(`${sheet} [data-act=pick][data-v="Rent & bills"]`); await tap(`${sheet} [data-act=save]`);
await p.waitForTimeout(300);
const surplus = await p.textContent('.sum .big'); if (surplus !== '₹32,820') errors.push('surplus ' + surplus);
await step('07b-money-spending');
await tap('[data-act=tab][data-v=accounts]');
if (await tot() !== '₹3,75,500') errors.push('total after expense ' + await tot());

// Goals
await tap('#nav [data-go="#/goals"]'); await tap('[data-go^="#/goal/new"]');
await p.fill('[data-f=title]', '10 strict pull-ups'); await p.fill('[data-f=current]', '6'); await p.fill('[data-f=goal]', '10'); await p.fill('[data-f=unit]', 'reps');
await p.fill('#ms-new', '8 pull-ups by March'); await tap('[data-act=ms-add]');
if ((await p.inputValue('[data-f=title]')) !== '10 strict pull-ups') errors.push('goal title lost on rerender');
await tap('[data-act=save]'); await p.waitForSelector('.goal');
await tap('[data-go^="#/goal/new"]'); await p.fill('[data-f=title]', 'Save ₹1,00,000'); await tap('[data-act=set][data-v=savings]'); await p.fill('[data-f=goal]', '100000');
await tap('[data-act=save]'); await p.waitForSelector('.goal');
await step('08-goals');
await tap('.goal'); await tap('[data-act=step][data-n="1"]'); await step('09-goal-detail'); await tap('[data-act=save]');

// Speak
await p.goto(URL + '#/speak'); await p.waitForSelector('[data-act=tick]');
await tap('[data-act=lang][data-v=both]'); await step('16-speak');
await tap('[data-act=tick]'); await p.waitForSelector('[data-act=undo]');
if ((await p.locator('.sess').count()) !== 1) errors.push('practice tick not saved');
await step('17-speak-ticked');
await tap('[data-act=undo]'); await p.waitForSelector('[data-act=tick]');
if ((await p.locator('.sess').count()) !== 0) errors.push('undo did not remove tick');
await tap('[data-act=tick]'); await p.waitForSelector('[data-act=undo]');
await step('18-speak-saved');
// Name + home with goals
await p.goto(URL + '#/settings'); await p.waitForSelector('[data-in=name]'); await p.fill('[data-in=name]', 'Qusai'); await p.waitForTimeout(600);
await p.goto(URL); await p.waitForSelector('.circ');
if (!(await p.textContent('h1')).includes('Qusai')) errors.push('name not in greeting');
if ((await p.locator('.hero').count()) < 2) errors.push('goal banners missing');
await step('19-today-v2');
await p.evaluate(() => window.scrollTo(0, 9999)); await step('20-today-bottom');

// Calendar, Progress
await tap('#nav [data-go="#/calendar"]'); await step('10-calendar');
await tap('[data-act=open]'); await p.waitForSelector('.circ'); await p.goBack(); await p.waitForTimeout(300);
await tap('#nav [data-go="#/progress"]'); await step('11-progress');

// Discipline
await p.goto(URL + '#/discipline'); await p.waitForSelector('.keys');
for (const k of '1234') await tap(`[data-act=key][data-v="${k}"]`);
for (const k of '1234') await tap(`[data-act=key][data-v="${k}"]`);
await p.waitForSelector('.ring');
await tap('[data-act=add]'); await tap(`${sheet} [data-act=save]`);
await p.waitForTimeout(400); await step('12-discipline');
await tap('[data-act=lock]');
for (const k of '9999') await tap(`[data-act=key][data-v="${k}"]`);
await p.waitForTimeout(1200);
if (!(await p.textContent('.lock p')).includes('Wrong')) errors.push('wrong pin accepted?');
await step('13-discipline-locked');
for (const k of '1234') await tap(`[data-act=key][data-v="${k}"]`);
await p.waitForSelector('.ring', { timeout: 5000 });
const kv = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('grow-db'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('discipline'); g.onsuccess = () => r(JSON.stringify(g.result)); }; }));
if (kv.includes('ts') || !kv.includes('"ct"')) errors.push('discipline not encrypted: ' + kv.slice(0, 80));

// Photos
await p.goto(URL + '#/photos'); await p.waitForSelector('label[for=ph-input]');
const png = await p.screenshot();
await p.setInputFiles('#ph-input', { name: 'a.png', mimeType: 'image/png', buffer: png });
await p.waitForSelector('.ph'); console.log('✓ photo added');

// Settings: theme, toggle, backup
await p.goto(URL + '#/settings'); await p.waitForSelector('.themes');
await tap('[data-act=theme][data-v=warrior]');
if (!(await p.evaluate(() => document.documentElement.className)).includes('warrior')) errors.push('theme not applied');
await step('14-settings');
const dl = p.waitForEvent('download'); await tap('[data-act=backup]'); const file = await dl;
const path = await file.path(); const json = JSON.parse((await import('fs')).readFileSync(path, 'utf8'));
console.log('✓ backup', file.suggestedFilename(), Object.fromEntries(Object.entries(json.data).map(([k, v]) => [k, v.length])));
await tap('[data-act=theme][data-v=fresh]');
await p.goto(URL); await p.waitForSelector('.circ'); await step('15-today-fresh');
await tap('[data-act=theme]').catch(() => {});

// Restore round-trip: erase then restore
await p.goto(URL + '#/settings'); await p.waitForSelector('.themes');
await tap('[data-act=erase]'); await p.waitForTimeout(800); await p.waitForSelector('.circ');
const empty = await p.textContent('.circ'); if (empty.includes('72.4')) errors.push('erase failed');
await p.goto(URL + '#/settings'); await p.waitForSelector('.themes');
await p.setInputFiles('#restore-input', path); await p.waitForTimeout(1500);
await p.waitForSelector('.circ', { timeout: 8000 }).catch(async e => { console.log('URL', p.url(), 'ERRS', errors, (await p.content()).slice(0, 300)); throw e; });
if (!(await p.textContent('.circ')).includes('72.4 kg')) errors.push('restore failed');
else console.log('✓ restore round-trip');

// Offline: service worker should serve the app with network off
await p.reload(); await p.waitForTimeout(800);
await ctx.setOffline(true); await p.reload(); await p.waitForSelector('.circ', { timeout: 5000 }).then(() => console.log('✓ works offline')).catch(() => errors.push('offline load failed'));
await ctx.setOffline(false);

await b.close();
console.log(errors.length ? '\nERRORS:\n' + errors.join('\n') : '\nAll good — no errors');
