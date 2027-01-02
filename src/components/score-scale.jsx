import styles from "./score-scale.module.css";

// The two thresholds FTA uses, and what it calls a score on either side of them
const ZONES = [
  { name: "OK", range: "Under 50", className: styles.ok },
  { name: "Could be better", range: "50 to 60", className: styles.fair },
  { name: "Needs improvement", range: "Over 60", className: styles.poor },
];
const TICKS = [0, 50, 60, 100];

function zoneClass({ name, className }, assessment) {
  return name === assessment ? `${className} ${styles.current}` : className;
}

export function ScoreScale({ score, value = score, assessment }) {
  return (
    <div className={styles.score}>
      <div className={styles.reading}>
        <strong>{value.toFixed(2)}</strong>
        <span>{assessment}</span>
      </div>
      <div aria-hidden="true">
        <div className={styles.scale}>
          <div className={styles.track}>
            {ZONES.map((zone) => (
              <i key={zone.name} className={zoneClass(zone, assessment)} />
            ))}
          </div>
          <b style={{ left: `${Math.max(0, Math.min(100, score))}%` }} />
        </div>
        <div className={styles.ticks}>
          {TICKS.map((tick) => (
            <i key={tick} style={{ left: `${tick}%` }}>
              {tick}
            </i>
          ))}
        </div>
        <div className={styles.key}>
          {ZONES.map((zone) => (
            <div key={zone.name} className={zoneClass(zone, assessment)}>
              {zone.name}
              <span>{zone.range}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
