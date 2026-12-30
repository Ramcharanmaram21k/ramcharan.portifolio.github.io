export const cards = [
  [
    "Queues",
    "Why should a job handler be idempotent?",
    "A retry can deliver the same job twice. Repeating the operation must have the same effect as running it once.",
  ],
  [
    "Databases",
    "What does a database index trade for faster reads?",
    "An index uses storage and adds work on writes because the database must update the index too.",
  ],
  [
    "AI systems",
    "Why rerank retrieved passages?",
    "A second model scores a short list of candidates against the question to improve the order before generation.",
  ],
  [
    "APIs",
    "Why use a request timeout?",
    "A deadline bounds how long a slow dependency can hold resources and makes room for a fallback.",
  ],
  [
    "Graphs",
    "How does breadth-first search handle a cycle?",
    "Mark nodes as visited when adding them to the queue so each node enters only once.",
  ],
];
export function plan(scores, minutes) {
  return cards
    .map((card, id) => ({ id, name: card[0], score: scores[id] }))
    .sort((a, b) => (a.score ?? 1) - (b.score ?? 1))
    .slice(0, Math.floor(minutes / 5));
}
export function record(history, id, score) {
  return { ...history, [id]: [...(history[id] || []), score] };
}
export function progress(history) {
  const attempts = Object.values(history);
  const count = attempts.length;
  const latest = Object.fromEntries(
    Object.entries(history).map(([id, list]) => [id, list.at(-1)]),
  );
  const percent = (i) =>
    count
      ? Math.round(
          (attempts.filter((list) => list.at(i) === 2).length * 100) / count,
        )
      : 0;
  return { count, latest, first: percent(0), current: percent(-1) };
}
