import React, { useState } from "react";
import { quotes } from "./quotes.mjs";
export default function Deals() {
  const [amount, size] = useState(8),
    [years, term] = useState(2),
    [source, view] = useState(null);
  const ranked = quotes(amount, years);
  const max = Math.max(...ranked.map((q) => q.cost));
  const quote = ranked.find((q) => q.name === source) || ranked[0];
  return (
    <>
      <div className="display">
        <small>Fictional quotes / Interest + fees</small>
        <div className="bars">
          {ranked.map((q) => (
            <button
              key={q.name}
              aria-pressed={q === quote}
              onClick={() => view(q.name)}
            >
              <span className="spread">
                {q.name}
                <span>
                  {q.eligible
                    ? "$" + q.cost.toLocaleString("en-US")
                    : "Over limit"}
                </span>
              </span>
              <span className="bar">
                <b
                  style={{
                    width: q.eligible ? (q.cost / max) * 100 + "%" : "0%",
                  }}
                />
              </span>
              <small>
                {q.rate}% rate · {q.fee}% fee
              </small>
            </button>
          ))}
        </div>
      </div>
      <div className="console">
        <small>Lowest eligible cost</small>
        <h3>
          {ranked[0].name} · ${(ranked[0].cost / 1000000).toFixed(3)}M
        </h3>
        <label>
          Loan amount · ${amount}M
          <input
            type="range"
            min="5"
            max="12"
            value={amount}
            onChange={(e) => size(+e.target.value)}
          />
        </label>
        <label>
          Term · {years} {years === 1 ? "year" : "years"}
          <input
            type="range"
            min="1"
            max="5"
            value={years}
            onChange={(e) => term(+e.target.value)}
          />
        </label>
        <p>
          Select a quote to trace its terms. This example assumes interest-only
          payments and one upfront fee.
        </p>
        <div className="trace" aria-live="polite">
          From / {quote.name} lending
          <br />
          “We can offer up to ${quote.capacity}M at {quote.rate}% annually with
          a {quote.fee}% origination fee.”
        </div>
      </div>
    </>
  );
}
