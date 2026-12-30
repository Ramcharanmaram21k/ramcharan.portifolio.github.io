import React, { useState, useRef } from "react";
import { files, impact } from "./graph.mjs";
export default function Domino() {
  const [selected, select] = useState(1);
  const [angle, rotate] = useState(0.2);
  const drag = useRef(null);
  const affected = impact(selected);
  const positions = files.map(([, , x, y, z]) => {
    const depth = z * Math.cos(angle) - x * Math.sin(angle);
    const scale = 390 / (450 - depth);
    return [
      (x * Math.cos(angle) + z * Math.sin(angle)) * scale + 210,
      140 + (y + depth * 0.25) * scale,
      scale,
    ];
  });
  return (
    <>
      <div className="display">
        <small>Sample repository / Drag to rotate</small>
        <div
          className="graph"
          onPointerDown={(e) => {
            if (e.target.closest("button")) return;
            drag.current = [angle, e.clientX];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current)
              rotate(drag.current[0] + (e.clientX - drag.current[1]) * 0.013);
          }}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <svg className="wires" viewBox="0 0 420 280" aria-hidden="true">
            {files.map(([, deps], i) =>
              deps.map((j) => (
                <g
                  key={i + "-" + j}
                  className={
                    affected.get(i) === affected.get(j) + 1 ? "lit" : ""
                  }
                >
                  <path
                    className="path"
                    d={`M${positions[j][0]} ${positions[j][1]} L${positions[i][0]} ${positions[i][1]}`}
                  />
                </g>
              )),
            )}
          </svg>
          {files.map(([name], i) => {
            const [x, y, scale] = positions[i];
            return (
              <button
                key={name}
                className={affected.has(i) ? "hit" : ""}
                aria-pressed={selected === i}
                style={{
                  left: x / 4.2 + "%",
                  top: y / 2.8 + "%",
                  transform: `translate(-50%,-50%) scale(${scale})`,
                  zIndex: Math.round(scale * 100),
                }}
                onClick={() => select(i)}
              >
                {name}
              </button>
            );
          })}
        </div>
        <div className="choices">
          <button onClick={() => rotate(angle - 0.4)}>↶ Left</button>
          <button onClick={() => rotate(0.2)}>Center</button>
          <button onClick={() => rotate(angle + 0.4)}>Right ↷</button>
        </div>
      </div>
      <div className="console">
        <small>Change impact / {files[selected][0]}.ts</small>
        <h3>
          {affected.size - 1} dependent {affected.size === 2 ? "file" : "files"}
        </h3>
        <p>
          Select a module. Follow the highlighted paths to files that import it
          directly or indirectly.
        </p>
        <select
          aria-label="Changed module"
          value={selected}
          onChange={(e) => select(Number(e.target.value))}
        >
          {files.map(([n], i) => (
            <option key={n} value={i}>
              {n}.ts
            </option>
          ))}
        </select>
        <div className="trace" aria-live="polite">
          {affected.size === 1
            ? "No other module imports this file."
            : Array.from(affected)
                .slice(1)
                .map(([i, d]) => (
                  <div key={i} className="spread">
                    <span>{files[i][0]}.ts</span>
                    <span>{d === 1 ? "Direct" : d + " hops"}</span>
                  </div>
                ))}
        </div>
      </div>
    </>
  );
}
