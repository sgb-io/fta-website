"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Callout } from "nextra/components";
import dedent from "dedent";
import init, { analyze_file_wasm } from "fta-wasm";
import { ScoreScale } from "../../components/score-scale";

import "./sandbox.css";

import type { AnalysisResult } from "./types";

const DEFAULT_CODE_SAMPLE = dedent`
  // Paste your TypeScript code here

  function add(a: number, b: number) {
    return a + b;
  }
  
  add(2, 4);
`;

// fta-wasm does not have the retry logic; replicate it here
async function runFta(sourceCode: string) {
  try {
    return analyze_file_wasm(sourceCode, true, false);
  } catch (e) {
    return analyze_file_wasm(sourceCode, false, false);
  }
}

function getFtaAssessment(score: number) {
  if (score > 60) return "Needs improvement";
  if (score > 50) return "Could be better";
  return "OK";
}

function Playground() {
  const [error, setError] = useState<string>();
  const [output, setOutput] = useState<AnalysisResult>();
  const [codeContent, setCodeContent] = useState(DEFAULT_CODE_SAMPLE);

  // Takes the code as an argument: reading it from state here would analyze the
  // text as it was before the latest keystroke
  async function updateOutput(sourceCode: string) {
    try {
      const output = await runFta(sourceCode);
      setError(undefined);
      setOutput(JSON.parse(output) as AnalysisResult);
    } catch (e) {
      console.warn(e);
      setError(
        "Unable to parse and analyze input - please ensure you supplied valid TypeScript or JavaScript code. If using JSX, ensure you aren't mixing ambiguous syntax."
      );
    }
  }

  // Initiate wasm module, trigger first analysis
  useEffect(() => {
    (async () => {
      await init();
      await updateOutput(DEFAULT_CODE_SAMPLE);
    })();
  }, []);

  async function onUpdateCodeContent(newContent: string) {
    setCodeContent(newContent);
    await updateOutput(newContent);
  }

  const analysisOutput = error ? (
    <Callout type="warning" emoji="⚠️">
      <span>{error}</span>
      <br />
      <br />
      <span>
        If you believe this is a bug, please{" "}
        <a
          className="error-issue-link"
          target="_blank"
          href="https://github.com/sgb-io/fta/issues/new"
        >
          file an issue on GitHub
        </a>
        .
      </span>
    </Callout>
  ) : (
    <div className="sandbox-output">
      {output && (
        <ScoreScale
          score={output.fta_score}
          assessment={getFtaAssessment(output.fta_score)}
        />
      )}
      <table className="halstead-table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Num. lines</td>
            <td>{output?.line_count}</td>
          </tr>
          <tr>
            <td>Cyclomatic Complexity</td>
            <td>{output?.cyclo}</td>
          </tr>
          <tr className="halstead-heading">
            <th colSpan={2} scope="colgroup">
              Halstead
            </th>
          </tr>
          <tr>
            <td>Unique / Total Operators</td>
            <td>
              {output?.halstead_metrics.uniq_operators} (
              {output?.halstead_metrics.total_operators})
            </td>
          </tr>
          <tr>
            <td>Unique / Total Operands</td>
            <td>
              {output?.halstead_metrics.uniq_operands} (
              {output?.halstead_metrics.total_operands})
            </td>
          </tr>
          <tr>
            <td>Length</td>
            <td>{output?.halstead_metrics.program_length}</td>
          </tr>
          <tr>
            <td>Vocab Size</td>
            <td>{output?.halstead_metrics.vocabulary_size}</td>
          </tr>
          <tr>
            <td>Volume</td>
            <td>{output?.halstead_metrics.volume.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Difficulty</td>
            <td>{output?.halstead_metrics.difficulty.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Effort</td>
            <td>{output?.halstead_metrics.effort.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Time</td>
            <td>{output?.halstead_metrics.time.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Bugs</td>
            <td>{output?.halstead_metrics.bugs.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="sandbox-container">
      <div className="sandbox-left">
        <label className="sandbox-label" htmlFor="sandbox-input">
          Input
        </label>
        <textarea
          id="sandbox-input"
          className="sandbox-textarea"
          spellCheck={false}
          value={codeContent}
          onChange={(e) => onUpdateCodeContent(e.target.value)}
          onBlur={(e) => onUpdateCodeContent(e.target.value)}
        />
      </div>
      <div className="sandbox-right">
        <h2 className="sandbox-label">Output (lower is better)</h2>
        {analysisOutput}
        <div className="output-tip">
          <Callout emoji="💡" type="info">
            Lower scores for individual files are achieved by:
            <ul className="output-tip-list">
              <li>Keeping the number of logical paths to a minimum</li>
              <li>Reducing the number of entities or operations in the code</li>
              <li>Avoiding single files that contain 1000s of lines</li>
            </ul>
          </Callout>
        </div>
      </div>
    </div>
  );
}

export default dynamic(() => Promise.resolve(Playground), {
  ssr: false,
});
