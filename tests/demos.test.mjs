import { queue, initialJob } from "../src/demos/queue.mjs";
import assert from "node:assert/strict";
import test from "node:test";
test("Only the current lease can commit after a crash", () => {
  let state = queue(initialJob, { type: "crash" });
  for (let i = 1; i <= 15; i++) {
    state = queue(state, { type: "tick" });
    assert.equal(state.owner, i < 15 ? null : "B");
  }
  state = queue(state, { type: "commit", token: 1 });
  assert.ok(state.rejected && !state.result);
  assert.equal(queue(state, { type: "commit", token: 2 }).result, "B");
  assert.equal(queue(initialJob, { type: "commit", token: 1 }).result, "A");
});
import { rank } from "../src/demos/routing.mjs";
test("Provider ranking and fallback", () => {
  assert.deepEqual(
    ["Cost", "Latency", "Quality"].map((p) => rank(p, [])[0].name),
    ["Mini", "Swift", "Pro"],
  );
  assert.equal(rank("Latency", ["Swift"])[0].name, "Mini");
  assert.equal(rank("Quality", ["Swift", "Pro", "Mini"]).length, 0);
});
import { impact } from "../src/demos/graph.mjs";
test("Reverse traversal follows shortest paths and terminates on cycles", () => {
  assert.equal(impact(0).get(5), 3);
  assert.equal(impact(5).size, 1);
  assert.equal(
    impact(0, [
      ["a", [1]],
      ["b", [0]],
    ]).size,
    2,
  );
});
import { answer } from "../src/demos/report.mjs";
test("Report lookup cites the exact row and declines unknown metrics", () => {
  assert.match(answer("Revenue growth").text, /25.0%/);
  assert.equal(answer("Net income in 2024").index, 5);
  assert.equal(answer("headcount"), null);
});
import { plan } from "../src/demos/study.mjs";
test("Missed topics take priority within the time budget", () => {
  assert.deepEqual(
    plan({ 0: 2, 3: 0 }, 10).map((s) => s.id),
    [3, 1],
  );
});
import { quotes } from "../src/demos/quotes.mjs";
test("Quote ranking accounts for fees, term and loan limits", () => {
  assert.equal(quotes(8, 2)[0].cost, 1080000);
  assert.equal(quotes(8, 4)[0].name, "North");
  assert.equal(quotes(11, 4)[0].name, "East");
});
test("Report lookup refuses dates and comparisons outside the example", () => {
  assert.equal(answer("revenue in 2023"), null);
  assert.equal(answer("compare revenue and gross profit"), null);
});
test("FinRAG requires a supported question, not just a matching substring", () => {
  for (const q of [
    "Revenue per employee",
    "2024",
    "gross profit margin",
    "revenue Q1",
    "revenue growth 2023",
    "nonrevenue",
    "Revenue in 2024 and 2024",
  ])
    assert.equal(answer(q), null, q);
  assert.equal(
    answer("Revenue for 2024 and 2025").text,
    "Revenue was $84M in 2024 and $105M in 2025.",
  );
  assert.equal(
    answer("What was the net income in FY 2024?").text,
    "Net income was $10M in 2024.",
  );
});
import { slugs, parseProject, projectHash } from "../src/demos/routes.mjs";
test("All gallery and demo links round trip", () => {
  for (const index of slugs.keys())
    for (const open of [false, true])
      assert.deepEqual(parseProject(projectHash(index, open)), { index, open });
  for (const hash of ["#work", "#about", "#work/unknown", "#demo/"])
    assert.equal(parseProject(hash), null);
});
import { reserveBurst } from "../src/demos/routing.mjs";
test("Burst admits only complete reservations within the available budget", () => {
  for (const [limit, n] of [
    [0, 0],
    [9, 0],
    [100, 10],
    [125, 12],
    [500, 50],
    [600, 50],
  ]) {
    const result = reserveBurst(limit);
    assert.equal(result.admitted, n);
    assert.equal(result.used, 10 * n);
    assert.equal(result.votes.length, 50);
  }
});
import { record, progress } from "../src/demos/study.mjs";
test("PrepDeck preserves earlier attempts and prioritizes the latest grade", () => {
  const first = record({}, 1, 0);
  const retry = record(first, 1, 2);
  assert.deepEqual(first[1], [0]);
  assert.deepEqual(retry[1], [0, 2]);
  assert.deepEqual(progress(retry), {
    count: 1,
    latest: { 1: 2 },
    first: 0,
    current: 100,
  });
  assert.equal(plan(progress(retry).latest, 5)[0].id, 0);
  assert.equal(progress(record(retry, 2, 0)).current, 50);
});
test("A commit needs a live owner even if the token matches", () => {
  const crashed = queue(initialJob, { type: "crash" });
  const attempt = queue(crashed, { type: "commit", token: 1 });
  assert.equal(attempt.result, null);
  assert.equal(attempt.rejected, true);
  assert.ok(attempt.events.at(-1).includes("Rejected"));
  assert.equal(
    queue({ ...initialJob, time: 15 }, { type: "commit", token: 1 }).result,
    null,
  );
  const completed = queue(initialJob, { type: "commit", token: 1 });
  assert.ok(queue(completed, { type: "commit", token: 1 }).rejected);
});
import { readFileSync } from "node:fs";
import projects from "../src/projects.js";
test("Gallery results match the sanitized reports", () => {
  const numbers = [["100000", "45.52"], ["10", "50"], ["1000"]];
  assert.equal(projects.length, slugs.length);
  for (const [i, project] of projects.entries()) {
    const name = project[0].toLowerCase().replaceAll(" ", "-");
    assert.equal(name, slugs[i]);
    if (!project[5]) continue;
    const text = readFileSync(
      new URL("../public/results/" + name + ".txt", import.meta.url),
      "utf8",
    );
    assert.ok(!/[^\x00-\x7F]/.test(text));
    for (const number of numbers[i]) {
      assert.ok(project[5].replaceAll(",", "").includes(number));
      assert.ok(text.includes(number));
    }
  }
});

test("Expertise opens the Switchboard budget test without changing the routing demo", () => {
  assert.deepEqual(parseProject("#demo/switchboard/budget"), {
    index: slugs.indexOf("switchboard"),
    open: true,
    budget: true,
  });
  assert.equal(parseProject("#demo/finrag/budget"), null);
  assert.equal(parseProject("#work/switchboard/budget"), null);
});
