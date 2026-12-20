import { useCallback, useEffect, useRef, useState } from "react";
import Display from "./components/Display";
import History from "./components/History";
import Keypad from "./components/Keypad";
import { useCalculator } from "./hooks/useCalculator";
import { useKeyboard } from "./hooks/useKeyboard";
import { useLocalStorage } from "./hooks/useLocalStorage";

const iconProps = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" };
// shown in dark theme: click to go light
const SunIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);
// shown in light theme: click to go dark
const MoonIcon = () => (
  <svg {...iconProps}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

const prefersDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;

export default function App() {
  const { state, dispatch, preview } = useCalculator();
  const [theme, setTheme] = useLocalStorage("pro-calculator:theme", prefersDark() ? "dark" : "light");
  const [scientific, setScientific] = useLocalStorage("pro-calculator:sci", false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyBtn = useRef(null);
  useKeyboard(dispatch);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b1220" : "#eef2f7");
  }, [theme]);

  const closeHistory = useCallback(() => {
    setHistoryOpen(false);
    historyBtn.current?.focus();
  }, []);

  return (
    <>
      <a className="skip-link" href="#calculator">Skip to calculator</a>
      <header className="topbar">
        <h1>Pro Calculator</h1>
        <div className="controls">
          <button
            type="button"
            className="pill"
            ref={historyBtn}
            aria-haspopup="dialog"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen(true)}
          >
            History{state.history.length > 0 && <span className="count">{state.history.length}</span>}
          </button>
          <button
            type="button"
            className={"pill" + (scientific ? " on" : "")}
            aria-pressed={scientific}
            onClick={() => setScientific(!scientific)}
          >
            Scientific
          </button>
          <button
            type="button"
            className="pill pill-icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={"Switch to " + (theme === "dark" ? "light" : "dark") + " theme"}
            title={"Switch to " + (theme === "dark" ? "light" : "dark") + " theme"}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      <main className="layout">
        <section id="calculator" className={"calc" + (scientific ? " is-sci" : "")} aria-label="Calculator">
          <Display state={state} preview={preview} showAngle={scientific} />
          <Keypad scientific={scientific} angle={state.angle} dispatch={dispatch} />
        </section>
      </main>

      <History open={historyOpen} items={state.history} dispatch={dispatch} onClose={closeHistory} />

      <footer className="footer">
        &copy; {new Date().getFullYear()} Pro Calculator &bull; A project by{" "}
        <a href="https://abdulkhaliq-dev.vercel.app/" target="_blank" rel="noopener noreferrer">Abdulkhaliq.dev</a>
      </footer>
    </>
  );
}
