import styles from "./logo.module.css";

export function LogoMark({ size = 25 }) {
  return (
    <svg
      className={styles.mark}
      viewBox="9 3 42.6 58"
      width={(size * 42.6) / 58}
      height={size}
      aria-hidden="true"
    >
      <path className={styles.ink} d="M26.2 6H48.6V13H31.14Z" />
      <path className={styles.bolt} d="M12 6H22.6L46.6 40H36Z" />
      <path className={styles.ink} d="M12 33H27.46L32.4 40H19V58H12Z" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className={styles.logo}>
      <LogoMark />
      <span className={styles.name}>FTA</span>
      <span className={styles.full}>Fast TypeScript Analyzer</span>
    </span>
  );
}
