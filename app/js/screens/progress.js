// Progress: streaks, charts and personal bests.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { getModules, loadSets, streak, bestStreak, personalBests, fmtPB, fmtPace, habitStats } from '../data.js';
import { esc, today, addDays, weekStart, fmtDay, fmtMins, fmtClock, sum, thisMonth, plural } from '../util.js';

// Line chart (e.g. body weight). pts: [{label, v}]
function lineChart(pts, unit) {
  if (pts.length < 2) return `<div class="empty">Log at least 2 days to see your chart.</div>`;
  const W = 320, H = 130, P = { l: 34, r: 30, t: 14, b: 22 };
  const vs = pts.map(p => p.v), lo = Math.floor(Math.min(...vs) - .5), hi = Math.ceil(Math.max(...vs) + .5);
  const x = i => P.l + i * (W - P.l - P.r) / (pts.length - 1);
  const y = v => P.t + (hi - v) / (hi - lo || 1) * (H - P.t - P.b);
  const last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">
    ${[hi, (hi + lo) / 2, lo].map(v => `<line x1="${P.l}" x2="${W - P.r + 10}" y1="${y(v)}" y2="${y(v)}" class="grid-l"/><text x="0" y="${y(v) + 4}" class="axis">${+v.toFixed(1)}</text>`).join('')}
    <polyline points="${pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}" class="line"/>
    <circle cx="${x(pts.length - 1)}" cy="${y(last.v)}" r="4.5" class="dot"/>
    <text x="${x(pts.length - 1)}" y="${y(last.v) - 9}" text-anchor="middle" class="val">${last.v}</text>
    <text x="${P.l}" y="${H - 4}" class="axis">${pts[0].label}</text><text x="${W - P.r + 10}" y="${H - 4}" text-anchor="end" class="axis">${last.label}</text>
  </svg>`;
}

// Bar chart. vals: [{label, v}]
function barChart(vals, fmt = v => v) {
  const W = 320, H = 110, max = Math.max(1, ...vals.map(b => b.v)), bw = (W - (vals.length - 1) * 8) / vals.length;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${vals.map((b, i) => {
    const h = b.v / max * 70, xx = i * (bw + 8);
    return `<rect x="${xx}" y="${88 - Math.max(h, 2)}" width="${bw}" height="${Math.max(h, 2)}" rx="5" class="${i === vals.length - 1 ? 'bar-on' : 'bar-off'}"/>
      ${b.v ? `<text x="${xx + bw / 2}" y="${82 - h}" text-anchor="middle" class="val sm">${fmt(b.v)}</text>` : ''}
      <text x="${xx + bw / 2}" y="${H - 6}" text-anchor="middle" class="axis">${b.label}</text>`;
  }).join('')}</svg>`;
}

const avg = a => a.length ? sum(a) / a.length : null;

export const progressScreen = {
  nav: 'progress',
  async render() {
    const mods = await getModules();
    const sets = await loadSets();
    const { days, wos } = sets;
    const habits = await db.all('habits');
    const t = today();

    // Streak cards
    const sc = [['workout', 'Workout', mods.workout], ['posture', 'Posture', mods.workout], ['meditation', 'Meditation', mods.meditation], ['journal', 'Journal', mods.journal], ['speak', 'Speaking', mods.speak]]
      .filter(c => c[2]).map(([k, l]) => `<div class="sc"><div class="row"><span>${l}</span>${icon('flame')}</div><b>${plural(streak(sets[k]), 'day')}</b><span>Best: ${bestStreak(sets[k])}</span></div>`).join('');

    // This month
    const ym = thisMonth();
    const monthDays = days.filter(d => d.date.startsWith(ym));
    const mw = wos.filter(w => w.date.startsWith(ym));
    const wins = sum(monthDays, d => d.wins?.length), news = sum(monthDays, d => d.newThings?.length);

    // Weight
    const wpts = days.filter(d => d.weight).sort((a, b) => a.date.localeCompare(b.date)).slice(-20).map(d => ({ label: fmtDay(d.date, { day: 'numeric', month: 'short' }), v: d.weight }));
    const wDelta = wpts.length > 1 ? +(wpts[wpts.length - 1].v - wpts[0].v).toFixed(1) : null;

    // Weekly running / swimming (last 8 weeks)
    const weeks = Array.from({ length: 8 }, (_, i) => addDays(weekStart(t), (i - 7) * 7));
    const perWeek = type => weeks.map((ws, i) => ({ label: i === 7 ? 'Now' : fmtDay(ws, { day: 'numeric', month: 'short' }), v: +sum(wos.filter(w => w.type === type && w.date >= ws && w.date < addDays(ws, 7)), w => w.distance).toFixed(1) }));
    const run = perWeek('run'), swim = perWeek('swim');

    // Sleep & screen time: last 7 days vs previous 7
    const range = (a, b) => days.filter(d => d.date > addDays(t, -a) && d.date <= addDays(t, -b));
    const sl7 = avg(range(7, 0).filter(d => d.sleep).map(d => d.sleep.mins)), slP = avg(range(14, 7).filter(d => d.sleep).map(d => d.sleep.mins));
    const sc7 = avg(range(7, 0).filter(d => d.screen != null).map(d => d.screen)), scP = avg(range(14, 7).filter(d => d.screen != null).map(d => d.screen));
    const cmp = (a, b, goodWhenUp) => {
      if (a == null || b == null) return '';
      const diff = Math.round(a - b);
      if (!diff) return '<span class="delta">same</span>';
      const good = goodWhenUp ? diff > 0 : diff < 0;
      return `<span class="delta ${good ? '' : 'bad'}">${diff > 0 ? '↑' : '↓'} ${fmtMins(Math.abs(diff))}</span>`;
    };

    // Personal bests
    const pb = personalBests(wos);
    const pbRows = [
      ...Object.values(pb.ex).sort((a, b) => a.name.localeCompare(b.name)).map(e => [e.name + (e.mode === 'hold' ? ' (hold)' : ''), fmtPB(e)]),
      pb.longestRun && ['Longest run', `${pb.longestRun.distance} km`],
      pb.bestPace && ['Best running pace', fmtPace(pb.bestPace.pace)],
      pb.longestSwim && ['Longest swim', `${pb.longestSwim.distance} m`],
    ].filter(Boolean);

    return `
      <div class="hdr"><h1>Progress</h1></div>
      <div class="g2">${sc}</div>
      <div class="card"><h3>This month</h3><div class="stats">
        <div class="stat"><b>${mw.length}</b><span>Workouts</span></div>
        <div class="stat"><b>${wins}</b><span>Wins</span></div>
        <div class="stat"><b>${news}</b><span>New things</span></div></div></div>
      ${mods.body ? `<div class="card"><h3>Body weight ${wDelta != null ? `<span class="delta neutral">${wDelta > 0 ? '+' : ''}${wDelta} kg</span>` : ''}</h3>${lineChart(wpts)}</div>` : ''}
      ${mods.workout ? `<div class="card"><h3>Running · km per week <small class="muted">${run[7].v} km this week</small></h3>${barChart(run)}</div>
        ${swim.some(s => s.v) ? `<div class="card"><h3>Swimming · metres per week</h3>${barChart(swim, v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v)}</div>` : ''}` : ''}
      ${mods.sleep || mods.screen ? `<div class="card"><h3>Last 7 days <small class="muted">vs week before</small></h3>
        ${mods.sleep ? `<div class="dl">${icon('moon')} Avg sleep<span>${sl7 != null ? fmtMins(sl7) : '–'} ${cmp(sl7, slP, true)}</span></div>` : ''}
        ${mods.screen ? `<div class="dl">${icon('smartphone')} Avg screen time<span>${sc7 != null ? fmtMins(sc7) : '–'} ${cmp(sc7, scP, false)}</span></div>` : ''}</div>` : ''}
      ${mods.quit && habits.length ? `<div class="card"><h3>Quitting</h3>${habits.map(h => { const s = habitStats(h); return `<div class="pb">${esc(h.name)}<b>${plural(s.current, 'day')} <small class="muted">best ${s.best}</small></b></div>`; }).join('')}</div>` : ''}
      ${mods.workout ? `<div class="card"><h3>${icon('trophy')}&nbsp;Personal bests</h3>${pbRows.map(([l, v]) => `<div class="pb">${esc(l)}<b>${v}</b></div>`).join('') || '<div class="empty">Log workouts to set your first records.</div>'}</div>` : ''}
      ${mods.photos ? `<button class="card linkcard" data-act="go" data-go="#/photos">${icon('camera')}<span><b>Progress photos</b><small>See and compare your photos</small></span>${icon('chevron-right')}</button>` : ''}`;
  },
  actions: {},
};
