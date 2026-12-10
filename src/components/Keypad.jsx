/**
 * Every key is described as data: label, accessible name, style variant and the action it dispatches.
 * Adding a key means adding one line here.
 */
const digit = (v) => ({ label: v, name: v === "." ? "decimal point" : v, kind: "num", action: { type: "DIGIT", value: v } });
const op = (label, name) => ({ label, name, kind: "op", action: { type: "OPERATOR", value: label } });
const append = (label, value, name, kind = "fn") => ({ label, name, kind, action: { type: "APPEND", value } });

const MEMORY_KEYS = [
  { label: "MC", name: "memory clear", kind: "mem", action: { type: "MEMORY", op: "MC" } },
  { label: "MR", name: "memory recall", kind: "mem", action: { type: "MEMORY", op: "MR" } },
  { label: "M+", name: "memory add", kind: "mem", action: { type: "MEMORY", op: "M+" } },
  { label: "M−", name: "memory subtract", kind: "mem", action: { type: "MEMORY", op: "M-" } },
];

const MAIN_KEYS = [
  { label: "AC", name: "all clear", kind: "danger", action: { type: "CLEAR" } },
  { label: "⌫", name: "backspace", kind: "fn", action: { type: "BACKSPACE" } },
  { label: "%", name: "percent", kind: "fn", action: { type: "POSTFIX", value: "%" } },
  op("÷", "divide"),
  digit("7"), digit("8"), digit("9"), op("×", "multiply"),
  digit("4"), digit("5"), digit("6"), op("−", "minus"),
  digit("1"), digit("2"), digit("3"), op("+", "plus"),
  { label: "±", name: "change sign", kind: "num", action: { type: "TOGGLE_SIGN" } },
  digit("0"), digit("."),
  { label: "=", name: "equals", kind: "equals", action: { type: "EQUALS" } },
];

const SCI_KEYS = [
  append("sin", "sin(", "sine"), append("cos", "cos(", "cosine"), append("tan", "tan(", "tangent"), "ANGLE",
  append("sin⁻¹", "asin(", "inverse sine"), append("cos⁻¹", "acos(", "inverse cosine"), append("tan⁻¹", "atan(", "inverse tangent"), append("π", "π", "pi"),
  append("ln", "ln(", "natural log"), append("log", "log(", "log base 10"), append("√", "sqrt(", "square root"), op("^", "power"),
  append("(", "(", "open bracket"), append(")", ")", "close bracket"), { label: "x!", name: "factorial", kind: "fn", action: { type: "POSTFIX", value: "!" } }, append("e", "e", "euler number"),
  append("x²", "^2", "square"), append("|x|", "abs(", "absolute value"), append("eˣ", "exp(", "e to the power"), append("Ans", "Ans", "previous answer"),
];

// The accessible name must contain the text that is printed on the key ("÷ divide"), so voice control can say what it sees.
const keyName = (k) => (k.label === k.name || k.label.toLowerCase() === k.name.toLowerCase() ? k.name : `${k.label} ${k.name}`);

function Key({ k, dispatch }) {
  return (
    <button type="button" className={"key key-" + k.kind} aria-label={keyName(k)} title={k.name} onClick={() => dispatch(k.action)}>
      {k.label}
    </button>
  );
}

export default function Keypad({ scientific, angle, dispatch }) {
  return (
    <div className="keypad">
      <div className="memory" role="group" aria-label="Memory">
        {MEMORY_KEYS.map((k) => (
          <Key key={k.label} k={k} dispatch={dispatch} />
        ))}
      </div>
      <div className="pads">
        {scientific && (
          <div className="sci" role="group" aria-label="Scientific functions">
            {SCI_KEYS.map((k, i) =>
              k === "ANGLE" ? (
                <button
                  key="angle"
                  type="button"
                  className="key key-mode"
                  aria-label={(angle === "deg" ? "DEG" : "RAD") + " angle mode, currently " + (angle === "deg" ? "degrees" : "radians") + ". Press to switch."}
                  title={"Angle mode for sin, cos, tan: " + (angle === "deg" ? "degrees" : "radians") + ". Click to switch."}
                  onClick={() => dispatch({ type: "SET_ANGLE", value: angle === "deg" ? "rad" : "deg" })}
                >
                  {angle === "deg" ? "DEG" : "RAD"}
                </button>
              ) : (
                <Key key={k.label + i} k={k} dispatch={dispatch} />
              )
            )}
          </div>
        )}
        <div className="main" role="group" aria-label="Number pad">
          {MAIN_KEYS.map((k) => (
            <Key key={k.label} k={k} dispatch={dispatch} />
          ))}
        </div>
      </div>
    </div>
  );
}
