import { useEffect } from "react";

const OPERATORS = { "+": "+", "-": "−", "*": "×", x: "×", "/": "÷", "^": "^" };

/** Maps physical keys to calculator actions. Ignores typing inside inputs. */
export function useKeyboard(dispatch) {
  useEffect(() => {
    // Did the user move between buttons with Tab (keyboard navigation) or use a mouse/touch? ":focus-visible" cannot tell
    // us here, because the browser turns it on at the moment of the key press.
    let tabbing = false;
    const onPointer = () => (tabbing = false);

    function onKey(e) {
      if (e.key === "Tab") tabbing = true;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key;

      if (/^\d$/.test(k) || k === ".") dispatch({ type: "DIGIT", value: k });
      else if (k === ",") dispatch({ type: "DIGIT", value: "." });
      else if (OPERATORS[k]) dispatch({ type: "OPERATOR", value: OPERATORS[k] });
      else if (k === "(" || k === ")") dispatch({ type: "APPEND", value: k });
      else if (k === "!" || k === "%") dispatch({ type: "POSTFIX", value: k });
      else if (k === "Enter" || k === "=") {
        // Enter on a button the user reached with Tab, or on a link, keeps its normal action.
        // After a mouse or touch click Enter calculates as expected.
        if (k === "Enter" && (tag === "A" || (tag === "BUTTON" && tabbing))) return;
        dispatch({ type: "EQUALS" });
      } else if (k === "Backspace") dispatch({ type: "BACKSPACE" });
      else if (k === "Escape" || k === "Delete") dispatch({ type: "CLEAR" });
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, [dispatch]);
}
