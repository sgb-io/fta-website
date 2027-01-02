"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import files from "../../data/redux-scan.json";
import { ExampleTable, Terminal } from "../example-output";
import { ScoreScale } from "../score-scale";
import { Scanner } from "./scanner";
import styles from "./home.module.css";

const COMMAND = "npx fta-cli path/to/project";
const AGENT_PROMPT =
  "Run `npx fta-cli src --json`. Suggest ways we can reduce complexity in the top 5 files.";

const FIRST_FILE = 1; // combineReducers.ts, the file the docs use throughout

function Tab({ on, onClick, children }) {
  return (
    <button type="button" className={styles.tab} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function CopyBox({ text, long = false }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access was refused; the text is still there to select
    }
  }

  return (
    <div className={styles.copyBox}>
      <code className={long ? styles.long : undefined}>
        {text.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span>{word}</span>
          </Fragment>
        ))}
      </code>
      <button type="button" className={styles.copy} onClick={copy}>
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

// The same result as the table, as your agent would read it
function JsonResult({ result }) {
  const lines = JSON.stringify(result, null, 2).split("\n");

  return (
    <pre className={styles.json}>
      {lines.map((line, i) => (
        <span key={i} className={line.includes('"fta_score"') ? styles.hot : undefined}>
          {line}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}

export function Hero({ title, children }) {
  const canvas = useRef(null);
  const scanner = useRef(null);
  const [audience, setAudience] = useState("you");
  const first = files[FIRST_FILE].result;
  const [scan, setScan] = useState({
    index: FIRST_FILE,
    view: "code",
    mode: "tour",
    operators: first.halstead.total_operators,
    operands: first.halstead.total_operands,
    score: first.fta_score,
  });

  useEffect(() => {
    scanner.current = new Scanner(canvas.current, files, FIRST_FILE, (patch) =>
      setScan((current) => ({ ...current, ...patch }))
    );
    return () => scanner.current.destroy();
  }, []);

  const { result } = files[scan.index];
  const { total_operators, total_operands } = result.halstead;
  const paused = scan.mode === "paused";

  return (
    <>
      <section className={styles.intro}>
        <h1>{title}</h1>
        <div className={styles.lede}>{children}</div>
        <div className={styles.start}>
          <div className={styles.tabs}>
            <Tab on={audience === "you"} onClick={() => setAudience("you")}>
              Run it yourself
            </Tab>
            <Tab on={audience === "agent"} onClick={() => setAudience("agent")}>
              Give it to your coding agent
            </Tab>
          </div>
          {audience === "you" ? (
            <CopyBox key="you" text={COMMAND} />
          ) : (
            <CopyBox key="agent" text={AGENT_PROMPT} long />
          )}
        </div>
      </section>

      <section className={styles.demo} aria-label="FTA run on Redux">
        <div className={styles.terminal}>
          {audience === "you" ? (
            <Terminal key="table" command="npx fta-cli src" animated>
              <ExampleTable
                selected={scan.index}
                onSelect={(i) => scanner.current.select(i)}
              />
            </Terminal>
          ) : (
            <Terminal key="json" command={`npx fta-cli src --json | jq '.[${scan.index}]'`}>
              <JsonResult result={result} />
            </Terminal>
          )}
        </div>

        <div className={styles.file}>
          <div className={styles.fileBar}>
            <span className={styles.fileName}>{result.file_name}</span>
            <span className={styles.tabs}>
              <Tab on={scan.view === "code"} onClick={() => scanner.current.setView("code")}>
                Code
              </Tab>
              <Tab on={scan.view === "count"} onClick={() => scanner.current.setView("count")}>
                Count
              </Tab>
              {scan.mode !== "still" && (
                <button
                  type="button"
                  className={styles.pause}
                  aria-label={paused ? "Play the scanner" : "Pause the scanner"}
                  onClick={() => scanner.current.toggle()}
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d={paused ? "M4.5 2.5 13 8l-8.5 5.5z" : "M4 3h3v10H4zM9 3h3v10H9z"}
                    />
                  </svg>
                </button>
              )}
            </span>
          </div>
          <div className={styles.canvas}>
            <canvas
              ref={canvas}
              role="img"
              aria-label={`${result.file_name}: ${total_operators} operators and ${total_operands} operands`}
            />
          </div>
          <div className={styles.legend}>
            <span className={styles.operators}>{scan.operators} operators</span>
            <span className={styles.operands}>{scan.operands} operands</span>
          </div>
          <ScoreScale
            score={result.fta_score}
            value={scan.score}
            assessment={result.assessment}
          />
        </div>
      </section>
    </>
  );
}
