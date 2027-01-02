import styles from "./logo.module.css";

export function LogoMark({ size = 28 }) {
  return (
    <svg
      className={styles.mark}
      viewBox="9 3 48 58"
      width={(size * 48) / 58}
      height={size}
      aria-hidden="true"
    >
      <path className={styles.ink} d="M31.5 6H54V16.5H38.9Z" />
      <path className={styles.bolt} d="M12 6H28L52 40H36Z" />
      <path className={styles.ink} d="M12 29.5H25.1L32.5 40H22.5V58H12Z" />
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
