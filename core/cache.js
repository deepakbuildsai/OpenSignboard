// Keeps content in memory, so a visit does not have to read the whole database.
// Every change made here clears it. Other processes of the same site notice within 10 seconds.
const MAX_AGE = 10_000;
const store = (globalThis.__osbCache ??= { version: 0, items: new Map() });

export async function cached(key, load) {
  const hit = store.items.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const { version } = store;
  const value = load();
  store.items.set(key, { value, until: Date.now() + MAX_AGE });
  try {
    const result = await value;
    if (store.version !== version) store.items.delete(key); // changed while loading, so do not keep it
    return result;
  } catch (error) {
    store.items.delete(key);
    throw error;
  }
}

export function clearCache() {
  store.version += 1;
  store.items.clear();
}
