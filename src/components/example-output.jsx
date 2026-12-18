import styles from "./example-output.module.css";

// Output of `npx fta-cli src` (v3.2.0) in the Redux repository, shortened to the
// highest-scoring files
const ROWS = [
  ["createStore.ts", "256", "58.84", "Could be better"],
  ["combineReducers.ts", "162", "54.00", "Could be better"],
  ["bindActionCreators.ts", "55", "44.39", "OK"],
  ["compose.ts", "36", "43.48", "OK"],
  ["utils/kindOf.ts", "58", "43.00", "OK"],
  ["utils/isAction.ts", "9", "29.44", "OK"],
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
          Showing 15 of 17 files analyzed in 0.0108s.
        </div>
      </div>
    </div>
  );
}
