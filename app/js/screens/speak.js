// Speaking practice: a topic every day (English / Hindi), a simple structure, a timer,
// a voice recording you can listen back to, and a quick self-rating. Everything stays on the phone.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast, openSheet, closeSheet } from '../core.js';
import { streak, bestStreak } from '../data.js';
import { CATS, TOPICS, WARMUPS, TIPS, pickOfDay } from '../topics.js';
import { esc, today, addDays, relDay, pad, plural, sum, val, pick, options, rating } from '../util.js';

let topicIdx = null, lang = null, goal = null, urls = [];
let rec = null; // { recorder, stream, chunks, start, timer, topic }

const freeUrls = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
const LANGS = [['en', 'English'], ['hi', 'हिंदी'], ['both', 'Both']];

function topicText(t, l) {
  if (l === 'hi') return `<p class="tp hi">${esc(t.hi)}</p>`;
  if (l === 'both') return `<p class="tp">${esc(t.en)}</p><p class="tp hi sub">${esc(t.hi)}</p>`;
  return `<p class="tp">${esc(t.en)}</p>`;
}

async function stopRecording(save = true) {
  if (!rec) return null;
  const r = rec; rec = null;
  clearInterval(r.timer);
  const secs = Math.round((Date.now() - r.start) / 1000);
  let blob = null;
  if (r.recorder && r.recorder.state !== 'inactive') {
    blob = await new Promise(res => { r.recorder.onstop = () => res(new Blob(r.chunks, { type: r.recorder.mimeType || 'audio/webm' })); r.recorder.stop(); });
  }
  r.stream?.getTracks().forEach(t => t.stop());
  return save ? { secs, blob, topic: r.topic, lang: r.lang } : null;
}

function rateSheet(session) {
  const u = session.blob ? URL.createObjectURL(session.blob) : null;
  if (u) urls.push(u);
  openSheet({
    html: `<h2 class="sh-title">Nice work! ${mmss(session.secs)} 🎤</h2><div class="sh-sub">Listen back, then rate yourself honestly.</div>
      ${u ? `<audio controls src="${u}" class="aud"></audio>` : '<div class="hint">(No recording — microphone was off.)</div>'}
      <div class="flabel">Clarity — was it easy to understand?</div>${rating('clarity', '')}
      <div class="flabel">Confidence</div>${rating('confidence', '')}
      <div class="flabel">Filler words (umm, like, matlab…)</div>${options('fillers', [['few', 'Few 👍'], ['some', 'Some'], ['many', 'Many']], '')}
      <div class="flabel">One thing to do better next time</div><input class="input" name="note" placeholder="e.g. slow down, fewer 'umm', stronger ending" autocomplete="off">
      <div class="sh-actions"><button class="btn ghost danger" data-act="discard">${icon('trash-2')}</button><button class="btn" data-act="save">Save practice</button></div>`,
    actions: {
      async save(el) {
        const s = el.closest('.sheet');
        await db.put('speech', {
          date: today(), ts: Date.now(), secs: session.secs, lang: session.lang, cat: session.topic.cat, topic: session.topic.en,
          clarity: +pick(s, 'clarity') || null, confidence: +pick(s, 'confidence') || null, fillers: pick(s, 'fillers') || null,
          note: val(s, 'note') || undefined, blob: session.blob || undefined,
        });
        await closeSheet(); toast('Practice saved 🔥'); rerender();
      },
      async discard() {
        if (!confirm('Throw away this recording?')) return;
        await closeSheet(); rerender();
      },
    },
  });
}

export const speakScreen = {
  nav: null,
  async render() {
    freeUrls();
    const t = today();
    lang ??= await db.getKV('speakLang', 'en');
    goal ??= await db.getKV('speakGoal', 60);
    const sessions = (await db.all('speech')).sort((a, b) => b.ts - a.ts);
    const dates = new Set(sessions.map(s => s.date));
    const topic = topicIdx == null ? pickOfDay(TOPICS, t) : TOPICS[topicIdx];
    const cat = CATS[topic.cat];
    const warm = pickOfDay(WARMUPS, t, 'w'), tip = pickOfDay(TIPS, t, 't');
    const week = sum(sessions.filter(s => s.date > addDays(t, -7)), s => s.secs);
    const recording = !!rec;

    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div style="flex:1"><div class="sub">${plural(streak(dates), 'day')} streak · ${Math.round(week / 60)} min this week</div><h1>Speak</h1></div></div>
      <div class="seg">${LANGS.map(([k, l]) => `<button class="${lang === k ? 'on' : ''}" data-act="lang" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="card topic">
        <div class="row"><span class="tag">${icon('lightbulb')} ${cat.name}${lang !== 'en' ? ` · ${cat.hi}` : ''}</span>
          <button class="link-btn" data-act="shuffle" ${recording ? 'disabled' : ''}>${icon('shuffle')} New topic</button></div>
        ${topicText(topic, lang)}
        <div class="steps">${cat.steps.map((s, i) => `<div><b>${i + 1}</b>${esc(s)}</div>`).join('')}</div>
      </div>
      <div class="card center rec-card">
        <div class="opts mini goalpick" style="justify-content:center">${[30, 60, 120, 180].map(g => `<button class="opt ${goal === g ? 'on' : ''}" data-act="goal" data-v="${g}" ${recording ? 'disabled' : ''}>${g < 60 ? g + ' sec' : g / 60 + ' min'}</button>`).join('')}</div>
        <div class="timer" id="timer">${recording ? mmss((Date.now() - rec.start) / 1000) : '0:00'}<small> / ${mmss(goal)}</small></div>
        <div class="bar" style="margin:4px 20px 16px"><i id="tbar" style="width:0%"></i></div>
        <button class="recbtn ${recording ? 'on' : ''}" data-act="${recording ? 'stop' : 'start'}" aria-label="${recording ? 'Stop' : 'Start'}">${icon(recording ? 'square' : 'mic')}</button>
        <div class="muted small" style="margin-top:10px">${recording ? 'Recording… tap to stop' : 'Tap to start speaking — your voice is recorded only on this phone'}</div>
      </div>
      <div class="card"><h3><span class="h-ic">${icon('volume-2')}Warm-up</span><small class="muted">say it 3× — slow, then fast</small></h3>
        <p class="warm">${esc(warm.en)}</p><p class="warm hi">${esc(warm.hi)}</p></div>
      <div class="banner">${icon('star')}<div><b>Today's tip</b><span>${esc(tip)}</span></div></div>
      <div class="card"><h3>Your practice <small class="muted">best streak ${bestStreak(dates)}</small></h3>
        ${sessions.slice(0, 12).map(s => {
          let u = '';
          if (s.blob) { u = URL.createObjectURL(s.blob); urls.push(u); }
          return `<div class="sess"><div class="row"><b>${relDay(s.date)} · ${mmss(s.secs)} · ${s.lang === 'hi' ? 'हिंदी' : s.lang === 'both' ? 'EN + HI' : 'EN'}</b>
              <button class="iconbtn sm" data-act="del" data-id="${s.id}" aria-label="Delete">${icon('x')}</button></div>
            <div class="muted small">${esc(s.topic)}</div>
            <div class="chips2">${s.clarity ? `<span>Clarity ${s.clarity}/5</span>` : ''}${s.confidence ? `<span>Confidence ${s.confidence}/5</span>` : ''}${s.fillers ? `<span>Fillers: ${s.fillers}</span>` : ''}</div>
            ${s.note ? `<div class="small">→ ${esc(s.note)}</div>` : ''}
            ${u ? `<audio controls preload="none" src="${u}" class="aud"></audio>` : ''}</div>`;
        }).join('') || '<div class="empty">No practice yet. Pick a topic and hit the mic — even 30 seconds counts.</div>'}
      </div>`;
  },
  mount() {
    if (!rec) return;
    clearInterval(rec.timer);
    rec.timer = setInterval(() => {
      const s = (Date.now() - rec.start) / 1000;
      const el = document.getElementById('timer');
      if (!el) return;
      el.firstChild.textContent = mmss(s);
      document.getElementById('tbar').style.width = Math.min(100, s / goal * 100) + '%';
      if (!rec.buzzed && s >= goal) { rec.buzzed = true; navigator.vibrate?.(200); toast('Goal time reached — finish your point 👏'); }
    }, 250);
  },
  async leave() { await stopRecording(false); freeUrls(); topicIdx = null; },
  actions: {
    async lang(el) { lang = el.dataset.v; await db.setKV('speakLang', lang); rerender(); },
    async goal(el) { goal = +el.dataset.v; await db.setKV('speakGoal', goal); rerender(); },
    shuffle() {
      const cur = topicIdx ?? TOPICS.indexOf(pickOfDay(TOPICS, today()));
      do topicIdx = Math.floor(Math.random() * TOPICS.length); while (TOPICS.length > 1 && topicIdx === cur);
      rerender();
    },
    async start() {
      const topic = topicIdx == null ? pickOfDay(TOPICS, today()) : TOPICS[topicIdx];
      let stream = null, recorder = null;
      const chunks = [];
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
        recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
        recorder.start(1000);
      } catch (e) {
        toast('Microphone not allowed — timer only');
      }
      rec = { stream, recorder, chunks, start: Date.now(), topic, lang };
      rerender();
    },
    async stop() {
      const session = await stopRecording(true);
      await rerender();
      if (session.secs < 3) return toast('Too short — try again');
      rateSheet(session);
    },
    async del(el) {
      if (!confirm('Delete this practice session?')) return;
      await db.del('speech', +el.dataset.id);
      rerender();
    },
  },
};
