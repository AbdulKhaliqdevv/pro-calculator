import { useEffect, useMemo, useReducer } from "react";
import { calculatorReducer, initialState } from "../lib/calculatorReducer";
import { tryEvaluate } from "../lib/evaluate";

const STORAGE_KEY = "pro-calculator:v1";

function init() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.history)) {
      return {
        ...initialState,
        history: saved.history,
        memory: Number(saved.memory) || 0,
        angle: saved.angle === "rad" ? "rad" : "deg",
      };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return initialState;
}

export function useCalculator() {
  const [state, dispatch] = useReducer(calculatorReducer, undefined, init);

  // keep history, memory and angle mode between visits
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ history: state.history, memory: state.memory, angle: state.angle })
      );
    } catch {
      /* ignore */
    }
  }, [state.history, state.memory, state.angle]);

  // live preview of the result while typing
  const preview = useMemo(
    () => (state.done ? null : tryEvaluate(state.expr, { angle: state.angle, ans: state.result ?? 0 })),
    [state.expr, state.done, state.angle, state.result]
  );

  return { state, dispatch, preview };
}
