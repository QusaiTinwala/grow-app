// Builds mockups.html from template.html (inlines icons + repeated parts), then screenshots each phone.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const dir = path.dirname(new URL(import.meta.url).pathname);
const ICONS = process.env.ICONS;
const icon = n => fs.readFileSync(`${ICONS}/${n}.svg`, 'utf8')
  .replace(/<!--.*?-->\s*/s, '').replace(/class="[^"]*"/, 'class="ic"').replace(/\s*\n\s*/g, ' ');

const STATUS = `<div class="status"><span>9:41</span><div class="r"><i></i><i style="width:10px"></i><i style="width:20px"></i></div></div>`;
const NAV = on => `<div class="nav">${[['today','house','Today'],['calendar','calendar-days','Calendar'],['goals','target','Goals'],['money','wallet','Money'],['progress','chart-line','Progress']]
  .map(([k,i,l]) => `<div class="${k===on?'on':''}">{{${i}}}${l}</div>`).join('')}</div>`;

const tile = (ic, name, sub, cls='', lock=false) =>
  `<div class="tile">${lock?'<div class="lk">{{lock}}</div>':''}<div class="ib">{{${ic}}}</div><div><b>${name}</b><span class="${cls}">${sub}</span></div></div>`;
const TODAY = (theme, cap) => `<div class="wrap" data-name="01-today-${theme}"><div class="phone t-${theme}">${STATUS}
<div class="content">
  <div class="hdr"><div><div class="sub">Friday, 11 December</div><h1>Good morning</h1></div><div class="iconbtn">{{settings}}</div></div>
  <div class="chips"><div class="chip">{{flame}}12 <span>Workout</span></div><div class="chip">{{flame}}8 <span>Meditation</span></div><div class="chip">{{flame}}20 <span>Posture</span></div></div>
  <div class="sec">Quick log</div>
  <div class="grid">
    ${tile('dumbbell','Workout','Done ✓','ok')}${tile('utensils','Food','2 of 4 meals')}${tile('moon','Sleep','7h 20m')}
    ${tile('scale','Body weight','72.4 kg')}${tile('brain','Meditate','10 min','ok')}${tile('smartphone','Screen time','Tap to add')}
    ${tile('notebook-pen','Journal','Write today')}${tile('wallet','Money','₹180 spent')}${tile('shield','Discipline','Private','',true)}
  </div>
  <div class="card"><h3>To-do today <small>2 of 4</small></h3>
    <div class="todo done"><div class="cb on">{{check}}</div><span>Morning run 5 km</span></div>
    <div class="todo done"><div class="cb on">{{check}}</div><span>Pay electricity bill</span></div>
    <div class="todo"><div class="cb"></div><span>Posture routine (15 min)</span></div>
    <div class="todo"><div class="cb"></div><span>Read 10 pages</span><em>Goal</em></div>
    <div class="add">{{plus}} Add task</div>
  </div>
  <div class="card"><h3>Quitting <small>+ Add</small></h3>
    <div class="quit"><b>Junk food</b><span>9 days clean</span></div>
    <div class="quit"><b>Phone after 11 pm</b><span>4 days clean</span></div>
  </div>
</div>${NAV('today')}</div><div class="caption">${cap}</div></div>`;

// Calendar days (Dec 2026 starts on Tuesday)
const dots = {1:'k1 k2',2:'k2 k3',3:'k1 k2 k3',4:'k1',5:'k1 k2 k4',6:'k2',7:'k1 k2 k3',8:'k1 k3',9:'k2',10:'k1 k2 k3',11:'k1 k2'};
let CAL = '';
for (let d = 1; d <= 31; d++) {
  const cls = d === 10 ? 'sel' : d === 11 ? 'today' : d > 11 ? 'fut' : '';
  const ds = (dots[d] || '').split(' ').filter(Boolean).map(k => `<i class="${k}"></i>`).join('');
  CAL += `<div class="d ${cls}">${d}<div class="dt">${ds}</div></div>`;
}
// Weight chart
const w = [74.8,74.5,74.1,73.9,73.4,73.0,72.7,72.4];
const wy = v => (10 + (75 - v) / 3 * 90).toFixed(1);
const WPTS = w.map((v,i) => `${(50 + i * 240/7).toFixed(1)},${wy(v)}`).join(' ');
// Running bars
const r = [8,12,10,15,14,18,16,21];
const RBARS = r.map((v,i) => { const h = v/21*62; const x = i*(26+12.57);
  return `<rect x="${x.toFixed(1)}" y="${(64-h).toFixed(1)}" width="26" height="${h.toFixed(1)}" rx="6" fill="var(--accent)" opacity="${i===7?1:.4}"/><text x="${(x+13).toFixed(1)}" y="77" font-size="9.5" fill="var(--muted)" text-anchor="middle">${['W1','W2','W3','W4','W5','W6','W7','Now'][i]}</text>`; }).join('');

let html = fs.readFileSync(`${dir}/template.html`, 'utf8')
  .replace(/@@TODAY:(\w+):([^@]+)@@/g, (_, t, c) => TODAY(t, c))
  .replaceAll('@@STATUS@@', STATUS)
  .replace(/@@NAV:(\w+)@@/g, (_, k) => NAV(k))
  .replace('@@CALDAYS@@', CAL).replace('@@WPTS@@', WPTS)
  .replace('@@WLAST@@', wy(72.4)).replace('@@WLABEL@@', (+wy(72.4) - 9).toFixed(1)).replace('@@RBARS@@', RBARS)
  .replace(/\{\{([a-z0-9-]+)\}\}/g, (_, n) => icon(n));
fs.writeFileSync(`${dir}/mockups.html`, html);

// Screenshots
const out = `${dir}/screenshots`; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await page.goto('file://' + dir + '/mockups.html');
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${out}/00-all-screens.png`, fullPage: true });
await page.addStyleTag({ content: '.phone{border-radius:0!important;box-shadow:none!important}' });
for (const wrap of await page.locator('.wrap').all()) {
  const name = await wrap.getAttribute('data-name');
  await wrap.locator('.phone').screenshot({ path: `${out}/${name}.png` });
}
await browser.close();
console.log('done');
