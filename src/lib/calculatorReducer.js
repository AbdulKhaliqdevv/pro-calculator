import { CalcError, evaluate, tryEvaluate } from "./evaluate";
import { rawResult } from "./format";

export const HISTORY_LIMIT = 50;
const BINARY_OPS = ["+", "−", "×", "÷", "^"];

export const initialState = {
  expr: "", // what the user is typing (uses × ÷ − symbols)
  prevExpr: "", // the expression behind the last result, shown small above
  result: null, // last evaluated number (also used as "Ans")
  done: false, // true right after "=": the next digit starts a new calculation
  error: null,
  angle: "deg",
  memory: 0,
  history: [], // [{ id, expr, result }]
};

/** The text we continue from: the last result if "=" was just pressed, else the typed expression. */
function base(state) {
  return state.done && state.result !== null ? rawResult(state.result) : state.expr;
}
/** The text we start from when the next input should NOT continue a finished result. */
function fresh(state) {
  return state.done ? "" : state.expr;
}
function put(state, expr) {
  return { ...state, expr, done: false, error: null };
}

export function calculatorReducer(state, action) {
  switch (action.type) {
    case "DIGIT": {
      const d = action.value;
      const start = fresh(state);
      const currentNumber = start.match(/\d*\.?\d*$/)[0];
      if (d === ".") {
        if (currentNumber.includes(".")) return state;
        return put(state, start + (currentNumber === "" ? "0." : "."));
      }
      if (currentNumber === "0") return put(state, start.slice(0, -1) + d); // no "007"
      return put(state, start + d);
    }

    case "OPERATOR": {
      const op = action.value;
      const current = base(state);
      if (current === "") return op === "−" ? put(state, "−") : state;
      const last = current.slice(-1);
      if (BINARY_OPS.includes(last)) {
        // allow "5×−3", otherwise replace the previous operator
        if (op === "−" && ["×", "÷", "^"].includes(last)) return put(state, current + op);
        return put(state, current.slice(0, -1) + op);
      }
      if (last === "(" && op !== "−") return state;
      return put(state, current + op);
    }

    case "POSTFIX": {
      // "!" or "%": only after a number or ")"
      const current = base(state);
      if (!/[\d)πe]$/.test(current)) return state;
      return put(state, current + action.value);
    }

    case "APPEND": // functions, brackets, constants: "sin(", "(", ")", "π", "e", "Ans"
      return put(state, fresh(state) + action.value);

    case "TOGGLE_SIGN": {
      const current = base(state);
      if (current === "") return state;
      if (state.done) {
        return put(state, current.startsWith("-") ? current.slice(1) : "(−" + current);
      }
      const m = current.match(/(\(−)?(\d+\.?\d*|\.\d+)$/);
      if (!m) return state;
      const head = current.slice(0, m.index);
      return put(state, head + (m[1] ? "" : "(−") + m[2]);
    }

    case "BACKSPACE": {
      const current = base(state);
      return put(state, current.replace(/(?:[a-z]+\(|Ans|.)$/u, ""));
    }

    case "CLEAR":
      return { ...state, expr: "", prevExpr: "", done: false, error: null };

    case "EQUALS": {
      const source = base(state);
      if (!source) return state;
      try {
        const value = evaluate(source, { angle: state.angle, ans: state.result ?? 0 });
        const item = { id: Date.now() + Math.random(), expr: source, result: value };
        return {
          ...state,
          expr: rawResult(value),
          prevExpr: source,
          result: value,
          done: true,
          error: null,
          history: [item, ...state.history].slice(0, HISTORY_LIMIT),
        };
      } catch (e) {
        if (e instanceof CalcError) return { ...state, error: e.message, done: false };
        throw e;
      }
    }

    case "SET_ANGLE":
      return { ...state, angle: action.value };

    case "MEMORY": {
      if (action.op === "MC") return { ...state, memory: 0 };
      if (action.op === "MR") return put(state, fresh(state) + rawResult(state.memory));
      const current = state.done
        ? state.result
        : tryEvaluate(state.expr, { angle: state.angle, ans: state.result ?? 0 });
      if (current === null) return state;
      const delta = action.op === "M+" ? current : -current;
      return { ...state, memory: Number((state.memory + delta).toPrecision(12)) };
    }

    case "LOAD": // history item clicked: put its expression back for editing
      return { ...state, expr: action.expr, prevExpr: "", done: false, error: null };

    case "CLEAR_HISTORY":
      return { ...state, history: [] };

    default:
      return state;
  }
}
