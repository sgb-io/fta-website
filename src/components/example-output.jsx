import styles from "./example-output.module.css";

// Output of `npx fta-cli src` (v3.3.0) in Redux at 2352ab0, shortened to the
// highest-scoring files.
const ROWS = [
  ["createStore.ts", "256", "61.11", "Needs improvement"],
  ["combineReducers.ts", "162", "56.72", "Could be better"],
  ["utils/kindOf.ts", "58", "45.39", "OK"],
  ["types/store.ts", "64", "42.50", "OK"],
  ["bindActionCreators.ts", "55", "41.23", "OK"],
  ["applyMiddleware.ts", "55", "40.86", "OK"],
];

export function Terminal({ command, animated = false, children }) {
  return (
    <div className={`${styles.terminal} ${animated ? styles.animated : ""}`}>
      <div className={styles.titleBar} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={styles.screen}>
        <div className={styles.command}>
          <span className={styles.prompt} aria-hidden="true">
            ${" "}
          </span>
          <span
            className={styles.typed}
            style={{ "--characters": command.length }}
          >
            {command}
          </span>
          {animated && <span className={styles.caret} aria-hidden="true" />}
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * The example results table. Pass `onSelect` to make the files clickable, as
 * the homepage does; without it this is a plain table for the docs.
 */
export function ExampleTable({ selected, onSelect }) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">File</th>
            <th scope="col">Num. lines</th>
            <th scope="col">
              FTA Score <span>(Lower is better)</span>
            </th>
            <th scope="col">Assessment</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([file, lines, score, assessment], i) => (
            <tr
              key={file}
              className={i === selected ? styles.selected : undefined}
              style={{ "--row": i }}
            >
              <td>
                {onSelect ? (
                  <button
                    type="button"
                    aria-pressed={i === selected}
                    onClick={() => onSelect(i)}
                  >
                    {file}
                  </button>
                ) : (
                  file
                )}
              </td>
              <td>{lines}</td>
              <td>{score}</td>
              <td>{assessment}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.footer} style={{ "--row": ROWS.length }}>
        <span>… 9 more files</span>
        <span>Showing 15 of 17 files analyzed in 0.0054s.</span>
      </div>
    </>
  );
}

export function ExampleOutput() {
  return (
    <div className={styles.inDocs}>
      <Terminal command="npx fta-cli src">
        <ExampleTable />
      </Terminal>
    </div>
  );
}
