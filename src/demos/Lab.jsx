import Share from "./Share";
import React, { useEffect, useRef } from "react";
import projects from "../projects";
import Nightshift from "./Nightshift";
import Switchboard from "./Switchboard";
import Domino from "./Domino";
import FinRAG from "./FinRAG";
import PrepDeck from "./PrepDeck";
import Deals from "./Deals";
import "./lab.css";

const demos = [
  [
    Nightshift,
    "Simulate a crash",
    "API → PostgreSQL ⇄ Workers",
    "PostgreSQL owns the lease. Redis only wakes workers. A fencing token protects the result, but a retried job can still repeat external side effects.",
  ],
  [
    Switchboard,
    "Route a request",
    "Client → Gateway → Providers · Gateway ⇄ Redis",
    "The gateway ranks available providers before streaming. Once the first response token arrives, it stops switching models to avoid mixing their answers.",
  ],
  [
    Domino,
    "Explore dependencies",
    "Source → Tree-sitter → Import graph → Reverse search",
    "Reverse breadth-first search finds the shortest import path from a change to each dependent file. A dependency is a reason to test, not proof of a bug.",
  ],
  [
    FinRAG,
    "Trace an answer",
    "PDF → pgvector → Reranker → Cited answer",
    "Keeping page references with each chunk lets readers check the original report. This example uses row matching and arithmetic on a fictional table.",
  ],
  [
    PrepDeck,
    "Try a study session",
    "Answer → Topic score → Ranked review plan",
    "A short time budget forces a trade-off. This sample schedules missed topics before new material, then fills spare slots with review.",
  ],
  [
    Deals,
    "Compare offers",
    "Lender emails → Deal record → Quote comparison",
    "Holding the amount and term constant makes fees comparable. Offers below the requested loan amount are excluded from the ranking.",
  ],
];
export const demoName = (i) => demos[i][1];
export function Lab({ index: i, next, close }) {
  const dialog = useRef();

  const [Demo, , diagram, decision] = demos[i];
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="lab"
      ref={dialog}
      data-lenis-prevent=""
      aria-labelledby="demo-name"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="lab-body">
        <div className="lab-top spread">
          <small>0{i + 1} / 06　·　Browser simulation</small>
          <Share key={i} index={i} open />
          <button aria-label="Close demo" onClick={close}>
            ✕
          </button>
        </div>
        <div className="lab-title spread">
          <h2 id="demo-name">{projects[i][0]}</h2>
          <button
            onClick={() => {
              next();
              dialog.current.scrollTop = 0;
            }}
          >
            Next demo ↗
          </button>
        </div>
        <div className="lab-grid">
          <Demo key={i} />
        </div>
        <div className="design-note">
          <small>Project architecture</small>
          <div>{diagram}</div>
          <p>{decision}</p>
        </div>
      </div>
    </dialog>
  );
}
