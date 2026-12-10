import { useEffect, useRef, useState } from "react";
import { formatResult, prettyExpr } from "../lib/format";

export default function Display({ state, preview, showAngle }) {
  const { expr, prevExpr, result, done, error, angle, memory } = state;
  const exprRef = useRef(null);
  const [copied, setCopied] = useState(false);

  // keep the newest characters visible when the expression gets long
  useEffect(() => {
    if (exprRef.current) exprRef.current.scrollLeft = exprRef.current.scrollWidth;
  }, [expr]);

  const shown = done ? result : preview;
  const resultText = error ? error : shown !== null && shown !== undefined ? formatResult(shown) : expr ? "" : "0";

  async function copy() {
    if (shown === null || shown === undefined) return;
    try {
      await navigator.clipboard.writeText(String(shown));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked: ignore */
    }
  }

  return (
    <div className="display">
      <div className="badges" aria-hidden="true">
        {showAngle && <span className="badge">{angle === "deg" ? "DEG" : "RAD"}</span>}
        {memory !== 0 && <span className="badge badge-mem">M</span>}
      </div>
      <div className="prev" aria-hidden="true">
        {done && prevExpr ? prettyExpr(prevExpr) + " =" : " "}
      </div>
      <div className="expr" ref={exprRef}>
        {expr ? prettyExpr(expr) : " "}
      </div>
      <div className="result-row">
        <div
          className={"result" + (error ? " is-error" : "") + (!done && !error ? " is-preview" : "")}
          role="status"
          aria-live="polite"
        >
          {resultText}
        </div>
        <button
          type="button"
          className="copy"
          onClick={copy}
          disabled={shown === null || shown === undefined}
          aria-label="Copy result"
          title="Copy result"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
