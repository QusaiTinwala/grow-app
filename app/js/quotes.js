// Daily thoughts shown on the Today screen. Add your own lines anywhere in these lists.
import { today } from './util.js';

export const MORNING = [
  'Small steps every day beat big steps once in a while.',
  'You don\'t need to feel ready. You need to start.',
  'Discipline is choosing what you want most over what you want now.',
  'Win the morning, and the day follows.',
  'Your future is built by what you do today, not tomorrow.',
  'Be stronger than your excuses.',
  'One more rep. One more page. One more step. That\'s how it\'s done.',
  'Progress, not perfection.',
  'The body achieves what the mind believes.',
  'Do it tired. Do it scared. Just do it.',
  'Consistency turns ordinary people into extraordinary ones.',
  'You are one decision away from a better day.',
  'Show up for yourself today like you would for someone you love.',
  'Hard choices, easy life. Easy choices, hard life.',
  'Every expert was once a beginner who refused to quit.',
  'Motivation gets you started. Habits keep you going.',
  'Make today the day your future self thanks you for.',
  'Focus on the next right step, not the whole staircase.',
  'Your only competition is who you were yesterday.',
  'Great things are built one boring day at a time.',
  'Speak less, do more, and let results talk.',
  'Energy flows where attention goes. Guard your focus.',
  'Comfort is the enemy of growth.',
  'The best time to start was yesterday. The next best time is now.',
  'Dreams don\'t work unless you do.',
  'Earn your rest today.',
  'If it matters to you, you will find a way. If not, an excuse.',
  'Be the person who keeps promises to yourself.',
  'Sweat now, shine later.',
  'A strong body, a calm mind and a clear goal. Go get it.',
  'Money saved today is freedom tomorrow.',
  'Stop waiting for the perfect moment. Take the moment and make it perfect.',
  'You become what you repeat.',
  'Start where you are. Use what you have. Do what you can.',
  'आज की मेहनत, कल की कामयाबी।',
  'छोटे कदम, बड़े बदलाव।',
  'जो रोज़ थोड़ा बेहतर होता है, वही आगे निकलता है।',
  'हार मत मानो — शुरुआत हमेशा मुश्किल होती है।',
  'अपने सपनों के लिए आज कुछ करो, कल नहीं।',
  'अनुशासन ही असली आज़ादी है।',
  'खुद पर भरोसा रखो, बाकी सब हो जाएगा।',
  'मेहनत इतनी करो कि किस्मत भी साथ दे।',
];

export const NIGHT = [
  'Rest is part of the training. Sleep well.',
  'You did more today than you think. Be proud.',
  'Tomorrow is a fresh page. Write it well.',
  'Don\'t judge the day by the harvest, but by the seeds you planted.',
  'A slip is not a fall. Reset, and go again tomorrow.',
  'Be grateful for one thing today, and let the rest go.',
  'Growth is quiet. Trust the process.',
  'Close your eyes knowing you tried. That is enough.',
  'Every day you show up counts, even the imperfect ones.',
  'Let today\'s mistakes be tomorrow\'s lessons.',
  'Peace comes from keeping promises to yourself.',
  'You are building something. Give it time.',
  'Good sleep is the first workout of tomorrow.',
  'Reflect, don\'t regret.',
  'The work you put in today will show up when you least expect it.',
  'Put the phone down. Your mind deserves rest too.',
  'Small wins today are big wins over a year.',
  'Tomorrow, just be one percent better.',
  'Forgive yourself for today. Prepare yourself for tomorrow.',
  'Your goals are still waiting for you in the morning. Rest now.',
  'Be proud of how far you have come, not upset about how far you have to go.',
  'आज जो किया, उस पर गर्व करो। कल और बेहतर करेंगे।',
  'सुकून की नींद, मेहनत का इनाम है।',
  'गलतियों से सीखो, और कल फिर से शुरू करो।',
  'हर दिन एक नया मौका है।',
  'धैर्य रखो — अच्छी चीज़ें समय लेती हैं।',
  'आज का दिन खत्म, कल का सपना शुरू।',
];

const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const isNight = () => { const h = new Date().getHours(); return h >= 17 || h < 4; };

// mode 'twice': one quote for the morning, another for the night (same all morning / all night)
// mode 'open' : a new random quote every time the app is opened
let sessionPick = null, offset = 0;
export function currentQuote(mode = 'twice') {
  const list = isNight() ? NIGHT : MORNING;
  let i;
  if (mode === 'open') i = (sessionPick ??= Math.floor(Math.random() * 1e6));
  else i = hash(today() + (isNight() ? 'n' : 'm'));
  return list[(i + offset) % list.length];
}
export const nextQuote = () => { offset++; };
