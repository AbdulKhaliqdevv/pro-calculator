import { useEffect, useRef } from "react";
import { formatResult, prettyExpr } from "../lib/format";

/** Slide-in drawer with past calculations. Escape closes it (and does not clear the calculator). */
export default function History({ open, items, dispatch, onClose }) {
  const closeBtn = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation(); // the calculator's own Escape (clear) listens on window
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="history" role="dialog" aria-labelledby="history-title">
        <div className="history-head">
          <h2 id="history-title">History</h2>
          <div className="history-actions">
            <button type="button" className="link-btn" onClick={() => dispatch({ type: "CLEAR_HISTORY" })} disabled={items.length === 0}>
              Clear
            </button>
            <button type="button" className="link-btn" ref={closeBtn} onClick={onClose} aria-label="Close history">
              Close
            </button>
          </div>
        </div>
        {items.length === 0 ? (
          <p className="empty">Your calculations will show up here. Click one to reuse it.</p>
        ) : (
          <ul>
            {items.map((it) => (
              <li key={it.id}>
                <button
                  type="button"
                  className="history-item"
                  onClick={() => {
                    dispatch({ type: "LOAD", expr: it.expr });
                    onClose();
                  }}
                  title="Reuse this expression"
                >
                  <span className="h-expr">{prettyExpr(it.expr)}</span>
                  <span className="h-res">= {formatResult(it.result)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
