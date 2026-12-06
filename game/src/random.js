// A tiny seeded random generator, so the painted scene (stars, fireflies,
// paper grain) is identical on every load with the same seed, and the
// screenshot scenes are reproducible.

/** mulberry32: a small, fast, deterministic PRNG. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh generator for a named scene: the seed is the shot's seed plus a
 *  per-purpose offset, so stars, fireflies and grain never share a sequence. */
export function sceneRandom(seed, purpose) {
  return mulberry32((seed * 2654435761 + purpose * 40503) >>> 0);
}
