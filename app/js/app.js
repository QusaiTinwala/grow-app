// Entry point: registers screens, applies the theme, starts offline support.
window.__growStep?.('app code loaded');
import { register, route, toast } from './core.js';
import { todayScreen, dayScreen } from './screens/today.js';
import { workoutScreen } from './screens/workout.js';
import { foodScreen } from './screens/food.js';
import { journalScreen } from './screens/journal.js';
import { moneyScreen } from './screens/money.js';
import { calendarScreen } from './screens/calendar.js';
import { goalsScreen, goalScreen } from './screens/goals.js';
import { progressScreen } from './screens/progress.js';
import { photosScreen } from './screens/photos.js';
import { disciplineScreen } from './screens/discipline.js';
import { settingsScreen, applyTheme } from './screens/settings.js';
import { speakScreen } from './screens/speak.js';

// URL → screen.  e.g. #/workout/2026-12-11  →  workoutScreen.render('2026-12-11')
register('today', todayScreen);
register('day', dayScreen);
register('workout', workoutScreen);
register('food', foodScreen);
register('journal', journalScreen);
register('money', moneyScreen);
register('calendar', calendarScreen);
register('goals', goalsScreen);
register('goal', goalScreen);
register('progress', progressScreen);
register('photos', photosScreen);
register('discipline', disciplineScreen);
register('settings', settingsScreen);
register('speak', speakScreen);

applyTheme(localStorage.getItem('theme') || 'midnight');
window.addEventListener('hashchange', route);
route();

// Ask Android not to auto-delete our storage when space is low
navigator.storage?.persist?.().catch(() => {});

// Offline support + "update ready" prompt
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => {
      const b = document.getElementById('update');
      b.hidden = false;
      b.onclick = () => w.postMessage('skipWaiting');
    };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
      });
    });
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  }).catch(e => console.warn('SW failed', e));
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloading) { reloading = true; location.reload(); } });
}
window.addEventListener('unhandledrejection', e => { console.error(e.reason); toast('Error: ' + (e.reason?.message || e.reason)); });
