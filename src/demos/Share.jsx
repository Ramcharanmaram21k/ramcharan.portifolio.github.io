import React, { useState } from "react";
import { projectHash } from "./routes.mjs";
export default function Share({ index, open = false }) {
  const [status, setStatus] = useState("");
  const link = new URL(projectHash(index, open), location.href).href;
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Copied ✓");
    } catch {
      setStatus("manual");
    }
  }
  return status === "manual" ? (
    <input
      aria-label="Share URL"
      readOnly
      value={link}
      autoFocus
      onFocus={(e) => e.target.select()}
    />
  ) : (
    <button
      className="share"
      onClick={copy}
      onBlur={() => setStatus("")}
      aria-live="polite"
    >
      {status || "Copy " + (open ? "demo" : "project") + " link"}
    </button>
  );
}
