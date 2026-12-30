export const providers = [
  { name: "Swift", Cost: 3, Latency: 180, Quality: 0.81 },
  { name: "Mini", Cost: 1, Latency: 420, Quality: 0.73 },
  { name: "Pro", Cost: 8, Latency: 970, Quality: 0.96 },
];
export function rank(policy, offline) {
  return providers
    .filter((p) => !offline.includes(p.name))
    .sort((a, b) =>
      policy === "Quality" ? b[policy] - a[policy] : a[policy] - b[policy],
    );
}

// Redis serializes the real reservation script. Replay that decision
// for one batch without contacting a private provider or database.
export function reserveBurst(limit, count = 50, size = 10) {
  let used = 0;
  const votes = Array.from({ length: count }, () => {
    if (used + size > limit) return false;
    used += size;
    return true;
  });
  return { votes, used, admitted: votes.filter(Boolean).length };
}
