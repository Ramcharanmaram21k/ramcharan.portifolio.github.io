export const slugs = [
  "nightshift",
  "switchboard",
  "domino",
  "finrag",
  "prepdeck",
  "cre-deal-intelligence",
];
export function projectHash(index, open = false) {
  return "#" + (open ? "demo" : "work") + "/" + slugs[index];
}
export const budgetHash = "#demo/switchboard/budget";
export function parseProject(hash) {
  if (hash === budgetHash)
    return { index: slugs.indexOf("switchboard"), open: true, budget: true };
  const parts = /^#(work|demo)\/([a-z-]+)$/.exec(hash);
  if (!parts) return null;
  const index = slugs.indexOf(parts[2]);
  return index < 0 ? null : { index, open: parts[1] === "demo" };
}
