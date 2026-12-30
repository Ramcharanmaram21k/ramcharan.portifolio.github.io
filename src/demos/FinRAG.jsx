import React, { useState, useRef } from "react";
import { report, answer } from "./report.mjs";
const questions = [
  "Revenue growth",
  "Net income in 2024",
  "Compare gross profit",
];
export default function FinRAG() {
  const [query, set] = useState(questions[0]);
  const [result, show] = useState(answer(questions[0]));
  const [cite, highlight] = useState(null);
  const rows = useRef([]);
  function ask(q) {
    set(q);
    show(answer(q));
    highlight(null);
  }
  return (
    <>
      <div className="display">
        <div className="spread">
          <small>Fictional annual report</small>
          <small>p. 14</small>
        </div>
        <div className="sheet">
          <strong>Meridian / FY25</strong>
          <table>
            <thead>
              <tr>
                <th>USD millions</th>
                <th>2024</th>
                <th>2025</th>
              </tr>
            </thead>
            <tbody>
              {report.map(([name, a, b], i) => (
                <tr
                  ref={(el) => (rows.current[i] = el)}
                  key={name}
                  className={cite === i ? "cited" : ""}
                >
                  <th>{name}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="console">
        <small>Local lookup / No model calls</small>
        <h3>Check the source.</h3>
        <p>
          Start with one row name. Add 2024, 2025, both years or “growth”. A row
          name alone returns 2025.
        </p>
        <form
          className="spread"
          onSubmit={(e) => {
            e.preventDefault();
            ask(query);
          }}
        >
          <input
            aria-label="Report question"
            value={query}
            onChange={(e) => {
              set(e.target.value);
              show(undefined);
              highlight(null);
            }}
          />
          <button className="primary">Ask</button>
        </form>
        <div className="choices">
          {questions.map((q) => (
            <button key={q} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
        <div className="answer" aria-live="polite">
          {result ? (
            <>
              {result.text}
              <button
                onClick={() => {
                  highlight(result.index);
                  rows.current[result.index].scrollIntoView({
                    block: "center",
                  });
                }}
              >
                View source · p. 14, row {result.index + 1} ↗
              </button>
            </>
          ) : result === null ? (
            /^\s*(?:fy)?\s*\d{4}\s*$/i.test(query) ? (
              "Which metric? Include a row name, for example Revenue in 2024."
            ) : (
              "This table can’t answer that question. Try one row name with 2024, 2025 or growth."
            )
          ) : (
            ""
          )}
        </div>
      </div>
    </>
  );
}
