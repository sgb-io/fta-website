"use client";

import { useEffect, useRef, useState } from "react";
import { DownloadIcon, RustLogo, SpeedIcon } from "../icons";
import styles from "./home.module.css";

const FILES_PER_SECOND = 1600;

// Counts to 1,600 in exactly one second, which is how long FTA would take
function FilesPerSecond() {
  const ref = useRef(null);
  const [count, setCount] = useState(FILES_PER_SECOND);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now) => {
          const p = Math.max(0, Math.min(1, (now - start) / 1000));
          setCount(Math.round(FILES_PER_SECOND * p));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 1 }
    );
    observer.observe(ref.current);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref}>{count.toLocaleString("en-GB")}</span>;
}

function Fact({ icon, label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {icon}
        {children}
      </dd>
    </div>
  );
}

export function Facts() {
  return (
    <dl className={styles.facts}>
      <Fact icon={<DownloadIcon size={30} />} label="npm downloads (cli + wasm build)">
        10,000,000+
      </Fact>
      <Fact icon={<SpeedIcon size={30} />} label="files per second, on typical hardware">
        <FilesPerSecond />
      </Fact>
      <Fact
        icon={<RustLogo size={34} />}
        label="with swc parsing your TypeScript and JavaScript"
      >
        Rust
      </Fact>
    </dl>
  );
}
