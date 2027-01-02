"use client";

import { useEffect, useRef, useState } from "react";
import { DownloadIcon, RustLogo, SpeedIcon } from "../icons";
import styles from "./home.module.css";

const FILES_PER_SECOND = 1600;
const format = (n) => n.toLocaleString("en-GB");

// Counts to 1,600 in exactly one second, which is how long FTA would take. It
// runs when someone scrolls to it; if it is on screen from the start, for
// example after a refresh halfway down the page, the number just stays put.
function FilesPerSecond() {
  const ref = useRef(null);
  const [count, setCount] = useState(FILES_PER_SECOND);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { top, bottom } = ref.current.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) return;

    let frame;
    frame = requestAnimationFrame(() => setCount(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        cancelAnimationFrame(frame);
        const start = performance.now();
        const step = (now) => {
          const p = Math.max(0, Math.min(1, (now - start) / 1000));
          setCount(Math.round(FILES_PER_SECOND * p));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 1, rootMargin: "0px 0px -60px" }
    );
    observer.observe(ref.current);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span ref={ref} role="img" aria-label={format(FILES_PER_SECOND)}>
      {format(count)}
    </span>
  );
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
        Written in Rust
      </Fact>
    </dl>
  );
}
