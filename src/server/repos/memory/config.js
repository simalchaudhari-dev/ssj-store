/* INTEGRATION SETTINGS in memory (tests / no database). */
const store = (globalThis.__jssConfig ||= new Map());

export const configRepo = {
  async all() { return Object.fromEntries(store); },
  async set(key, value) { store.set(key, value); },
  async remove(key) { store.delete(key); },
};
