// Progress photos: add, view, and compare two side by side. Photos stay on this phone.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast, openSheet, closeSheet } from '../core.js';
import { getDay } from '../data.js';
import { today, fmtDay } from '../util.js';

let urls = [], compare = null; // compare: null | [] | [id, id]

const freeUrls = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const url = blob => { const u = URL.createObjectURL(blob); urls.push(u); return u; };

async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1440 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
}

const label = p => `${fmtDay(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}${p.weight ? ` · ${p.weight} kg` : ''}`;

export const photosScreen = {
  nav: null,
  async render() {
    freeUrls();
    const photos = (await db.all('photos')).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    let body;
    if (compare?.length === 2) {
      const [a, b] = compare.map(id => photos.find(p => p.id === id)).sort((x, y) => x.date.localeCompare(y.date));
      body = `<div class="cmp"><figure><img src="${url(a.blob)}"><figcaption>${label(a)}</figcaption></figure>
        <figure><img src="${url(b.blob)}"><figcaption>${label(b)}</figcaption></figure></div>
        <button class="btn ghost wide" data-act="cmp-reset">${icon('columns-2')} Compare other photos</button>`;
    } else {
      body = photos.length ? `<div class="pgrid">${photos.map(p => `<button class="ph ${compare?.includes(p.id) ? 'picked' : ''}" data-act="photo" data-id="${p.id}">
          <img src="${url(p.blob)}" loading="lazy" alt=""><span>${fmtDay(p.date, { day: 'numeric', month: 'short', year: '2-digit' })}</span></button>`).join('')}</div>`
        : `<div class="empty big">${icon('camera')}<br>No photos yet.<br>Take one today — future you will thank you.</div>`;
    }
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div style="flex:1"><div class="sub">${compare ? (compare.length === 2 ? 'Side by side' : `Pick ${2 - compare.length} photo${compare.length ? '' : 's'} to compare`) : `${photos.length} photo${photos.length === 1 ? '' : 's'} · private, on this phone`}</div><h1>Progress photos</h1></div>
        ${photos.length > 1 ? `<button class="iconbtn ${compare ? 'accent' : ''}" data-act="cmp" aria-label="Compare">${icon('columns-2')}</button>` : ''}</div>
      ${body}
      <input type="file" accept="image/*" id="ph-input" data-ch="add" hidden>
      <div class="footer"><div><label class="btn wide" for="ph-input">${icon('camera')} Add photo</label></div></div>`;
  },
  leave() { freeUrls(); compare = null; },
  actions: {
    async add(el) {
      const file = el.files?.[0];
      el.value = '';
      if (!file) return;
      toast('Saving photo…');
      const blob = await shrink(file);
      const date = today();
      const weight = (await getDay(date)).weight;
      await db.put('photos', { date, blob, weight });
      toast('Photo saved');
      rerender();
    },
    cmp() { compare = compare ? null : []; rerender(); },
    'cmp-reset'() { compare = []; rerender(); },
    async photo(el) {
      const id = +el.dataset.id;
      if (compare) {
        compare = compare.includes(id) ? compare.filter(x => x !== id) : [...compare, id];
        return rerender();
      }
      const p = await db.get('photos', id);
      const u = url(p.blob);
      openSheet({
        html: `<div class="sh-sub" style="margin-bottom:10px">${label(p)}</div><img class="full" src="${u}" alt="">
          <div class="sh-actions"><button class="btn ghost danger" data-act="del">${icon('trash-2')} Delete</button><button class="btn" data-act="sheet-close">Close</button></div>`,
        actions: {
          async del() {
            if (!confirm('Delete this photo?')) return;
            await db.del('photos', id);
            await closeSheet(); toast('Photo deleted'); rerender();
          },
        },
      });
    },
  },
};
