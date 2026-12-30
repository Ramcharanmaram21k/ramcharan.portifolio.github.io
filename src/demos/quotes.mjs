export const offers = [
  { name: "North", rate: 6.1, fee: 1.5, capacity: 8 },
  { name: "West", rate: 6.45, fee: 0.6, capacity: 10 },
  { name: "East", rate: 6.8, fee: 0.25, capacity: 12 },
];
export function quotes(amount, years) {
  return offers
    .map((q) => ({
      ...q,
      eligible: q.capacity >= amount,
      cost: Math.round(amount * 10000 * (q.rate * years + q.fee)),
    }))
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || a.cost - b.cost);
}
