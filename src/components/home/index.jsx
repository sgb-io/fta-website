import styles from "./home.module.css";

export { Hero } from "./hero";
export { Facts } from "./facts";

export function Home({ children }) {
  return (
    <div className={styles.home} data-fta-home>
      {children}
    </div>
  );
}

export function Section({ columns = false, children }) {
  return (
    <section className={`${styles.section} ${columns ? styles.columns : ""}`}>
      {children}
    </section>
  );
}

const WAYS = [
  [
    "In your terminal",
    "One command, no config. Get a table, CSV or JSON.",
    "npx fta-cli src",
  ],
  [
    "With your agent",
    "Have it run FTA after a change and simplify what scores worst.",
    "npx fta-cli src --json",
  ],
  [
    "In CI",
    "Set a score cap. The build fails when a file goes over it.",
    "fta src --score-cap 60",
  ],
  [
    "From Node",
    "Every metric comes back as JSON, ready for your own rules.",
    'runFta("src", { json: true })',
  ],
  [
    "In the browser",
    "The same analyzer as WebAssembly. The playground runs on it.",
    "npm install fta-wasm",
  ],
];

export function Ways() {
  return (
    <div className={styles.ways}>
      {WAYS.map(([title, text, code]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
          <pre tabIndex={0}>{code}</pre>
        </div>
      ))}
    </div>
  );
}
