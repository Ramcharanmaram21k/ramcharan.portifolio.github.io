// One simulated job. Claim and commit are separate so a delayed client can
// still submit a token after a replacement has taken over.
export const initialJob = {
  time: 0,
  owner: "A",
  token: 1,
  deadline: 15,
  result: null,
  events: ["00s   A claimed job 042 · token 1"],
};
export function queue(job, action) {
  const event = (time, text, changes = {}) => ({
    ...job,
    ...changes,
    time,
    events: [...job.events, String(time).padStart(2, "0") + "s   " + text],
  });
  if (action.type === "reset") return initialJob;
  if (action.type === "crash" && job.owner === "A" && !job.result)
    return event(job.time, "A stopped · no heartbeat", { owner: null });
  if (action.type === "tick" && !job.owner && !job.result) {
    const time = job.time + 1;
    return time >= job.deadline
      ? event(time, "Lease expired · B claimed token 2", {
          owner: "B",
          token: job.token + 1,
          deadline: time + 15,
        })
      : { ...job, time };
  }
  if (action.type === "commit") {
    if (
      !job.owner ||
      job.result ||
      action.token !== job.token ||
      job.time >= job.deadline
    )
      return event(job.time, "Rejected stale token " + action.token, {
        rejected: true,
      });
    return event(job.time, job.owner + " committed · token " + job.token, {
      result: job.owner,
    });
  }
  return job;
}
