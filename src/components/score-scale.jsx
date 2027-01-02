import styles from "./score-scale.module.css";

// Where a score sits against the two thresholds FTA uses, 50 and 60
export function ScoreScale({ score, value = score, assessment }) {
  return (
    <div className={styles.score}>
      <div className={styles.reading}>
        <strong>{value.toFixed(2)}</strong>
        <span>{assessment}</span>
      </div>
      <div className={styles.scale} aria-hidden="true">
        <i style={{ left: "50%" }}>50</i>
        <i style={{ left: "60%" }}>60</i>
        <b style={{ left: `${Math.max(0, Math.min(100, score))}%` }} />
      </div>
    </div>
  );
}
