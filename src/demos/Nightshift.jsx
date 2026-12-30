import React, { useEffect, useReducer } from "react";
import { initialJob, queue } from "./queue.mjs";

export default function Nightshift() {
  const [job, send] = useReducer(queue, initialJob);
  const { owner, time, deadline, token, result, rejected } = job;
  const waiting = !owner;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => send({ type: "tick" }), 250);
    return () => clearInterval(timer);
  }, [waiting]);
  const reset = () => send({ type: "reset" });
  const commit = (t) => send({ type: "commit", token: t });
  return (
    <>
      <div className="display">
        <small>Job 042 / Word count</small>
        <svg
          className="wires"
          viewBox="0 0 420 245"
          aria-label="Jobs flow from PostgreSQL to one worker and back to a protected commit"
          role="img"
        >
          {["A", "B"].map((id, i) => {
            const y = i ? 184 : 60;
            const active = owner === id;
            return (
              <g
                key={id}
                className={active ? (result ? "lit saved" : "lit") : ""}
              >
                <path
                  className="path"
                  d={`M84 122 C134 122 114 ${y} 157 ${y} M263 ${y} C306 ${y} 286 122 336 122`}
                />
                <rect x="157" y={y - 32} width="106" height="64" rx="8" />
                <text x="210" y={y - 3}>
                  Worker {id}
                </text>
                <text className="sub" x="210" y={y + 15}>
                  {active
                    ? result
                      ? "DONE"
                      : "TOKEN " + token
                    : i
                      ? "STANDBY"
                      : "OFFLINE"}
                </text>
              </g>
            );
          })}
          <g className="lit">
            <circle cx="48" cy="122" r="36" />
            <text x="48" y="126">
              Queue
            </text>
            <circle cx="372" cy="122" r="36" />
            <text x="372" y="126">
              {result ? "Saved" : "Commit"}
            </text>
          </g>
        </svg>
        <div className="spread">
          <small>
            {result
              ? "Complete"
              : waiting
                ? "Lease expires in"
                : "Lease remaining"}
          </small>
          <strong>{result ? "1 result" : deadline - time + " s"}</strong>
        </div>
        <div className="segments">
          {Array.from({ length: 15 }, (_, i) => (
            <b key={i} className={i < deadline - time ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="console">
        <small>Failure injection · 4× clock</small>
        <h3>
          {result
            ? "One result saved."
            : waiting
              ? "Waiting for expiry…"
              : owner === "A"
                ? "Crash a worker."
                : rejected
                  ? "Stale write blocked."
                  : "B took over."}
        </h3>
        <p>
          {result
            ? "The queue accepted the current token. Run it again to try a different path."
            : waiting
              ? "A stopped sending heartbeats. B must wait for the 15-second lease to expire."
              : owner === "A"
                ? "Worker A holds a lease on this job. Stop it mid-job or let it finish normally."
                : rejected
                  ? "The old token can no longer write a result. Let B finish the job."
                  : "Submit a delayed result from A to test the fencing token, or let B finish."}
        </p>
        <div className="choices">
          {result ? (
            <button className="primary" onClick={reset}>
              Run again ↻
            </button>
          ) : (
            <>
              {owner === "A" && (
                <button
                  className="primary"
                  onClick={() => send({ type: "crash" })}
                >
                  Crash worker A
                </button>
              )}
              {owner === "B" && !rejected && (
                <button className="primary" onClick={() => commit(1)}>
                  Try stale write
                </button>
              )}
              {owner && (
                <button
                  className={rejected ? "primary" : ""}
                  onClick={() => commit(token)}
                >
                  Finish with {owner}
                </button>
              )}
              {owner !== "A" && <button onClick={reset}>Reset</button>}
            </>
          )}
        </div>
        <div className="trace" role="log">
          {job.events.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
    </>
  );
}
