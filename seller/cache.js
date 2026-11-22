/** In-memory score cache keyed by article path. Swap this file for a store later. */
export function createScoreCache() {
  const byPath = new Map();

  return {
    get(path) {
      return byPath.get(path) ?? null;
    },
    set(path, value) {
      byPath.set(path, { ...value, cachedAt: Date.now() });
    },
    clear() {
      byPath.clear();
    },
  };
}
