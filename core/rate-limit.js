// Kept in memory: enough for one small site, and it resets when the app restarts.
const buckets = (globalThis.__osbBuckets ??= new Map());

/** Counts one attempt. Returns false once `max` attempts were made within `minutes`. */
export function allow(key, max, minutes) {
  const time = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.until < time) buckets.delete(k);
  const bucket = buckets.get(key);
  if (!bucket || bucket.until < time) {
    buckets.set(key, { count: 1, until: time + minutes * 60_000 });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= max;
}

export const forget = (key) => buckets.delete(key);
