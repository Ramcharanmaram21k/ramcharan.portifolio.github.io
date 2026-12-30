import React, { useState } from "react";
import { cards, plan, record, progress } from "./study.mjs";
export default function PrepDeck() {
  const [minutes, budget] = useState(15),
    [history, save] = useState({}),
    [index, select] = useState(0),
    [open, flip] = useState(false);
  const { count, latest, first, current } = progress(history);
  const [topic, prompt, solution] = cards[index];
  function choose(i) {
    select(i);
    flip(false);
  }
  function grade(score) {
    save((previous) => record(previous, index, score));
    choose((index + 1) % cards.length);
  }
  return (
    <>
      <div className="display">
        <div className="spread">
          <small>{topic}</small>
          <small>0{index + 1} / 05</small>
        </div>
        <div className="card-face" key={index + String(open)}>
          {open ? solution : prompt}
        </div>
        <div className="choices">
          {open ? (
            <>
              <button onClick={() => grade(0)}>Missed</button>
              <button className="primary" onClick={() => grade(2)}>
                Got it ✓
              </button>
            </>
          ) : (
            <button className="primary" onClick={() => flip(true)}>
              Reveal answer
            </button>
          )}
          <button onClick={() => choose((index + 1) % cards.length)}>
            Next →
          </button>
        </div>
        {count > 0 && (
          <div className="history">
            <small>Session history · Select a topic to retry</small>
            {Object.entries(history).map(([id, attempts]) => (
              <button className="spread" key={id} onClick={() => choose(+id)}>
                <span>{cards[id][0]}</span>
                <span>
                  {attempts
                    .map((s) => (s === 2 ? "Got it" : "Missed"))
                    .join(" → ")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="console">
        {count > 0 && (
          <div className="scoreboard" aria-live="polite">
            <small>
              Accuracy · {count} graded {count === 1 ? "topic" : "topics"}
            </small>
            {[
              ["First", first],
              ["Latest", current],
            ].map(([name, value]) => (
              <div className="spread" key={name}>
                {name}
                <span className="bar">
                  <b style={{ width: value + "%" }} />
                </span>
                {value}%
              </div>
            ))}
          </div>
        )}
        <small>Study planner / Sample deck</small>
        <h3>{minutes} minutes</h3>
        <input
          type="range"
          aria-label="Study minutes"
          min="5"
          max="25"
          step="5"
          value={minutes}
          onChange={(e) => budget(+e.target.value)}
        />
        <p>
          Grade a card to update your plan. Missed topics get the first
          five-minute slots.
        </p>
        <div className="trace" aria-live="polite">
          {plan(latest, minutes).map(({ id, name, score }, i) => (
            <button key={id} className="spread" onClick={() => choose(id)}>
              {i * 5}m · {name}{" "}
              <span>
                {score === 0 ? "Retry" : score === 2 ? "Review" : "New"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
