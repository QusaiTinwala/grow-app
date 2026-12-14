// Local database (IndexedDB). Everything is stored only on this phone.
//
// To add a new kind of data in the future: add a line to SCHEMA and bump VERSION.
// Existing data is never touched by an upgrade; missing stores/indexes are simply created.

const NAME = 'grow-db';
const VERSION = 2;   // v2: accounts + speech

// [store name, options, indexes]
const SCHEMA = [
  ['days', { keyPath: 'date' }],                                   // one record per day: food, sleep, weight, journal…
  ['workouts', { keyPath: 'id', autoIncrement: true }, ['date']],
  ['money', { keyPath: 'id', autoIncrement: true }, ['date']],
  ['todos', { keyPath: 'id', autoIncrement: true }],
  ['goals', { keyPath: 'id', autoIncrement: true }],
  ['habits', { keyPath: 'id', autoIncrement: true }],               // bad habits to quit
  ['photos', { keyPath: 'id', autoIncrement: true }, ['date']],
  ['routines', { keyPath: 'id', autoIncrement: true }],
  ['kv', { keyPath: 'k' }],                                        // settings + encrypted Discipline data
  ['accounts', { keyPath: 'id', autoIncrement: true }],             // Savings, SIP, Personal… (v2)
  ['speech', { keyPath: 'id', autoIncrement: true }, ['date']],     // speaking practice sessions (v2)
];
export const STORES = SCHEMA.map(s => s[0]);

let _db;
function open() {
  return (_db ??= new Promise((resolve, reject) => {
    const step = window.__growStep || (() => {});
    step('opening saved data');
    const timer = setTimeout(() => { _db = null; step('saved data did not respond'); reject(new Error('Saved data did not respond in 10 s. Close Grow and Chrome completely, then open Grow again.')); }, 10000);
    const r = indexedDB.open(NAME, VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const [name, opts, idx = []] of SCHEMA) {
        const os = d.objectStoreNames.contains(name) ? r.transaction.objectStore(name) : d.createObjectStore(name, opts);
        for (const i of idx) if (!os.indexNames.contains(i)) os.createIndex(i, i);
      }
    };
    r.onsuccess = () => { clearTimeout(timer); step('saved data open'); r.result.onversionchange = () => r.result.close(); resolve(r.result); };
    r.onerror = () => { clearTimeout(timer); _db = null; reject(r.error); };
    r.onblocked = () => { clearTimeout(timer); _db = null; step('saved data blocked'); reject(new Error('Your data is busy: another copy of Grow is open (app or Chrome tab). Close it and try again.')); };
  }));
}

const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const os = async (name, mode = 'readonly') => (await open()).transaction(name, mode).objectStore(name);

export const db = {
  get: async (s, key) => req((await os(s)).get(key)),
  all: async s => req((await os(s)).getAll()),
  byIndex: async (s, index, value) => req((await os(s)).index(index).getAll(value)),
  count: async (s, index, value) => req((await os(s)).index(index).count(value)),
  async put(s, value) {
    if (value.id === undefined || value.id === null) delete value.id;
    return req((await os(s, 'readwrite')).put(value));
  },
  del: async (s, key) => req((await os(s, 'readwrite')).delete(key)),
  clear: async s => req((await os(s, 'readwrite')).clear()),
  // all values of an index (e.g. the dates of every photo) without loading the records
  async indexKeys(s, index) {
    const store = await os(s);
    return new Promise((res, rej) => {
      const out = [];
      const c = store.index(index).openKeyCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out.push(cur.key); cur.continue(); } else res(out); };
      c.onerror = () => rej(c.error);
    });
  },
  async getKV(k, def) { const r = await db.get('kv', k); return r ? r.v : def; },
  setKV: (k, v) => db.put('kv', { k, v }),
};
