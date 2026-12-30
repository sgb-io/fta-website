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

export function ExampleOutput() {
  return (
    <div className={styles.terminal}>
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
          npx fta-cli src
        </div>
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
            {ROWS.map(([file, lines, score, assessment]) => (
              <tr key={file}>
                <td>{file}</td>
                <td>{lines}</td>
                <td>{score}</td>
                <td>{assessment}</td>
              </tr>
            ))}
            <tr className={styles.more}>
              <td colSpan={4}>… 9 more files</td>
            </tr>
          </tbody>
        </table>
        <div className={styles.footer}>
          Showing 15 of 17 files analyzed in 0.0054s.
        </div>
      </div>
    </div>
  );
}
