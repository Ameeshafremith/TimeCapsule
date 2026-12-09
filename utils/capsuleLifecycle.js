// Existing local storage schema; no migration required for legacy capsules.
export const getCapsuleStatus = (capsule, now = Date.now()) => {
  if (capsule.opened === true) return 'opened';
  const unlock = Date.parse(capsule.openingDate);
  return Number.isFinite(unlock) && now >= unlock ? 'available' : 'locked';
};

export const parseCapsules = (raw) => {
  const records = raw == null ? [] : JSON.parse(raw);
  if (!Array.isArray(records)) throw new Error('Invalid capsule list');
  const ids = new Set();
  for (const c of records) {
    if (!c || typeof c.id !== 'string' || !c.id.trim() || ids.has(c.id) ||
        typeof c.title !== 'string' || !c.title.trim() ||
        typeof c.message !== 'string' || !c.message.trim() ||
        typeof c.openingDate !== 'string' || !Number.isFinite(Date.parse(c.openingDate)) ||
        (c.opened !== undefined && typeof c.opened !== 'boolean') ||
        (c.memoryIds !== undefined && (!Array.isArray(c.memoryIds) || c.memoryIds.some(id => typeof id !== 'string')))) {
      throw new Error('Invalid capsule record');
    }
    ids.add(c.id);
  }
  return records;
};
