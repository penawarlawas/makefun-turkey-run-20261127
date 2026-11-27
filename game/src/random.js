// Small deterministic generator used for repeatable hazard timing and decorative leaves.
export function createRandom(seed = 1) {
  let value = seed >>> 0;
  const next = () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (min, max) => min + (max - min) * next();
  next.pick = (items) => items[Math.floor(next() * items.length)];
  return next;
}
