// Speaking practice: a topic every day (English / Hindi) with a simple structure and a warm-up.
// You speak and record with your own voice recorder app, then tick the topic here.
// This screen never uses the microphone.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast } from '../core.js';
import { streak, bestStreak } from '../data.js';
import { CATS, TOPICS, WARMUPS, TIPS, pickOfDay } from '../topics.js';
import { esc, today, addDays, relDay, plural } from '../util.js';

let topicIdx = null, lang = null;
const LANGS = [['en', 'English'], ['hi', 'हिंदी'], ['both', 'Both']];

function topicText(t, l) {
  if (l === 'hi') return `<p class="tp hi">${esc(t.hi)}</p>`;
  if (l === 'both') return `<p class="tp">${esc(t.en)}</p><p class="tp hi sub">${esc(t.hi)}</p>`;
  return `<p class="tp">${esc(t.en)}</p>`;
}
const currentTopic = () => topicIdx == null ? pickOfDay(TOPICS, today()) : TOPICS[topicIdx];

export const speakScreen = {
  nav: null,
  async render() {
    const t = today();
    lang ??= await db.getKV('speakLang', 'en');
    const sessions = (await db.all('speech')).sort((a, b) => b.ts - a.ts);
    const dates = new Set(sessions.map(s => s.date));
    const topic = currentTopic();
    const cat = CATS[topic.cat];
    const doneToday = sessions.find(s => s.date === t && s.topic === topic.en);
    const warm = pickOfDay(WARMUPS, t, 'w'), tip = pickOfDay(TIPS, t, 't');
    const week = sessions.filter(s => s.date > addDays(t, -7)).length;

    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div style="flex:1"><div class="sub">${plural(streak(dates), 'day')} streak · ${plural(week, 'topic')} this week</div><h1>Speak</h1></div></div>
      <div class="seg">${LANGS.map(([k, l]) => `<button class="${lang === k ? 'on' : ''}" data-act="lang" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="card topic">
        <div class="row"><span class="tag">${icon('lightbulb')} ${cat.name}${lang !== 'en' ? ` · ${cat.hi}` : ''}</span>
          <button class="link-btn" data-act="shuffle">${icon('shuffle')} New topic</button></div>
        ${topicText(topic, lang)}
        <div class="steps">${cat.steps.map((s, i) => `<div><b>${i + 1}</b>${esc(s)}</div>`).join('')}</div>
        <div class="hint">${icon('info')} Record yourself in your phone's voice recorder, then listen back once before you tick.</div>
        <button class="btn wide ${doneToday ? 'ghost done-btn' : ''}" data-act="${doneToday ? 'undo' : 'tick'}" style="margin-top:10px">
          ${icon(doneToday ? 'circle-check' : 'check')} ${doneToday ? 'Practiced today ✓ (tap to undo)' : 'I practiced this topic'}</button>
      </div>
      <div class="card"><h3><span class="h-ic">${icon('volume-2')}Warm-up</span><small class="muted">say it 3× — slow, then fast</small></h3>
        <p class="warm">${esc(warm.en)}</p><p class="warm hi">${esc(warm.hi)}</p></div>
      <div class="banner">${icon('star')}<div><b>Today's tip</b><span>${esc(tip)}</span></div></div>
      <div class="card"><h3>Practiced topics <small class="muted">best streak ${bestStreak(dates)}</small></h3>
        ${sessions.slice(0, 20).map(s => `<div class="sess"><div class="row"><b>${relDay(s.date)} · ${s.lang === 'hi' ? 'हिंदी' : s.lang === 'both' ? 'EN + HI' : 'English'}</b>
            <button class="iconbtn sm" data-act="del" data-id="${s.id}" aria-label="Delete">${icon('x')}</button></div>
          <div class="muted small">${esc(s.topic)}</div></div>`).join('') || '<div class="empty">Nothing yet. Speak on today\'s topic for a minute, then tick it.</div>'}
      </div>`;
  },
  leave() { topicIdx = null; },
  actions: {
    async lang(el) { lang = el.dataset.v; await db.setKV('speakLang', lang); rerender(); },
    shuffle() {
      const cur = TOPICS.indexOf(currentTopic());
      do topicIdx = Math.floor(Math.random() * TOPICS.length); while (TOPICS.length > 1 && topicIdx === cur);
      rerender();
    },
    async tick() {
      const topic = currentTopic();
      await db.put('speech', { date: today(), ts: Date.now(), lang, cat: topic.cat, topic: topic.en });
      toast('Practice logged 🔥 Keep going!');
      rerender();
    },
    async undo() {
      const topic = currentTopic();
      const s = (await db.all('speech')).find(x => x.date === today() && x.topic === topic.en);
      if (s) await db.del('speech', s.id);
      rerender();
    },
    async del(el) {
      if (!confirm('Remove this from your practice history?')) return;
      await db.del('speech', +el.dataset.id);
      rerender();
    },
  },
};
