// A small sample import graph with depth coordinates.
export const files = [
  ["db", [], 0, 0, 0],
  ["users", [0], -112, -45, -45],
  ["orders", [0], 98, -60, 48],
  ["auth", [1], -114, 79, 55],
  ["api", [2, 3], 65, 87, -40],
  ["tests", [4], 160, 22, 0],
  ["cli", [1], -20, -109, 70],
];
export function impact(root, nodes = files) {
  const distance = new Map([[root, 0]]);
  const queue = [root];
  for (const id of queue)
    nodes.forEach(([, deps], i) => {
      if (deps.includes(id) && !distance.has(i)) {
        queue.push(i);
        distance.set(i, distance.get(id) + 1);
      }
    });
  return distance;
}
