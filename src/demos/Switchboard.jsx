import { parseProject } from "./routes.mjs";
import React, { useState } from "react";
import { providers, rank, reserveBurst } from "./routing.mjs";
function Burst({ provider }) {
  const [budget, setBudget] = useState(100);
  const [run, setRun] = useState(0);
  const { votes, used, admitted } = reserveBurst(budget);
  return (
    <div className="burst">
      <label>
        Token budget · {budget}
        <input
          type="range"
          aria-label="Token budget"
          min={0}
          max={500}
          step={10}
          value={budget}
          onChange={(e) => {
            setBudget(+e.target.value);
            setRun(0);
          }}
        />
      </label>
      <button
        disabled={!provider}
        className="primary"
        onClick={() => setRun((n) => n + 1)}
      >
        Fire 50 requests ↗
      </button>
      <div key={run} className="votes" aria-hidden="true">
        {votes.map((ok, i) => (
          <span
            key={i}
            style={{ animationDelay: i * 13 + "ms" }}
            className={!run ? "" : ok ? "accept" : "deny"}
          >
            {run && !ok ? "×" : ""}
          </span>
        ))}
      </div>
      <div className="trace" aria-live="polite">
        {run ? (
          <>
            <div className="spread">
              <strong>{admitted} admitted</strong>
              <span>{50 - admitted} rejected</span>
            </div>
            Batch {run} · {used}/{budget} tokens used
          </>
        ) : (
          "10 tokens per request · Fresh budget per batch"
        )}
      </div>
    </div>
  );
}
export default function Switchboard() {
  const [burst, toggle] = useState(
    () => parseProject(location.hash)?.budget ?? false,
  );
  const [policy, setPolicy] = useState("Latency");
  const [offline, setOffline] = useState([]);
  const [request, setRequest] = useState(null);
  const routes = rank(policy, offline);
  const best = routes[0];
  function change(next) {
    setPolicy(next);
    setRequest(null);
  }
  return (
    <>
      <div className="display">
        <small>Illustrative provider metrics</small>
        <svg
          className="wires"
          viewBox="0 0 420 240"
          role="img"
          aria-label={best ? "Route to " + best.name : "All routes closed"}
        >
          {providers.map((p, i) => {
            const y = 40 + i * 80;
            return (
              <g key={p.name} className={best === p ? "lit" : ""}>
                <path
                  className="path"
                  d={`M89 120 C190 120 163 ${y} 262 ${y}`}
                />
                <rect x="262" y={y - 26} width="144" height="52" rx="8" />
                <text x="334" y={y - 3}>
                  {p.name}
                </text>
                <text className="sub" x="334" y={y + 14}>
                  {offline.includes(p.name)
                    ? "OFFLINE"
                    : p.Latency + " ms · " + p.Cost + "u · " + p.Quality}
                </text>
              </g>
            );
          })}
          <g className="lit">
            <circle cx="52" cy="120" r="39" />
            <text x="52" y="124">
              Router
            </text>
          </g>
        </svg>
        <small>Latency · unit cost · quality score</small>
        <div className="choices">
          {providers.map((p) => (
            <button
              key={p.name}
              aria-pressed={offline.includes(p.name)}
              onClick={() => {
                setOffline(
                  offline.includes(p.name)
                    ? offline.filter((n) => n !== p.name)
                    : [...offline, p.name],
                );
                setRequest(null);
              }}
            >
              {offline.includes(p.name) ? "Restore" : "Stop"} {p.name}
            </button>
          ))}
        </div>
      </div>
      <div className="console">
        <div className="choices">
          <button aria-pressed={!burst} onClick={() => toggle(false)}>
            Routing
          </button>
          <button aria-pressed={burst} onClick={() => toggle(true)}>
            Budget test
          </button>
        </div>
        {burst ? (
          <>
            <h3>{best ? "Burst test." : "No route."}</h3>
            <p>
              {best
                ? "Simulate 50 simultaneous requests to " +
                  best.name +
                  ". Each reservation must fit the remaining token budget."
                : "Restore a provider to send the batch."}
            </p>
            <Burst key={best?.name} provider={best} />
          </>
        ) : (
          <>
            <small>Routing policy</small>
            <div className="choices">
              {["Latency", "Cost", "Quality"].map((k) => (
                <button
                  key={k}
                  aria-pressed={policy === k}
                  onClick={() => change(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <h3>{best ? best.name + " wins." : "No route."}</h3>
            <p>
              {best
                ? "Pick a policy, then stop the winning provider to see the next route. Scores and costs are sample inputs."
                : "Restore a provider to accept requests."}
            </p>
            <button
              className="primary"
              disabled={!best}
              onClick={() => setRequest((request || 0) + 1)}
            >
              Route request →
            </button>
            <div className="trace" aria-live="polite">
              {routes.map((p, i) => (
                <div className="spread" key={p.name}>
                  <span>
                    0{i + 1} / {p.name}
                  </span>
                  <span>
                    {p[policy]}{" "}
                    {policy === "Cost"
                      ? "units"
                      : policy === "Latency"
                        ? "ms"
                        : "score"}
                  </span>
                </div>
              ))}
              {request && (
                <div key={request} className="receipt">
                  #{request} → {best.name} · {best.Latency} ms · {best.Cost}{" "}
                  units
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
