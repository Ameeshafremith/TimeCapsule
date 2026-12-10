export function reminderPlan(
  capsules,
  scheduled,
  uid,
  enabled,
  now = Date.now(),
) {
  const desired = new Map();
  if (enabled && uid)
    for (const c of capsules) {
      const at = Date.parse(c.openingDate);
      if (!c.opened && Number.isFinite(at) && at > now) desired.set(c.id, at);
    }
  const cancel = [];
  for (const item of scheduled) {
    const d = item.content?.data;
    if (d?.kind !== "timecapsule-reminder") continue;
    if (
      d.uid === uid &&
      desired.has(d.capsuleId) &&
      desired.get(d.capsuleId) === d.at
    )
      desired.delete(d.capsuleId);
    else cancel.push(item.identifier);
  }
  return {
    cancel,
    create: [...desired].map(([capsuleId, at]) => ({ capsuleId, at })),
  };
}
