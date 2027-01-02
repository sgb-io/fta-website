// Draws one analysed file on a canvas, in two states:
//   code   every token where it sits in the file, each character a dot
//   count  every token FTA counted, sorted into operators and operands
// and runs the looping scan line over whichever is showing.
//
// The piles hold exactly the totals FTA reports. FTA does not say which tokens
// it skipped, so the ones that fall away are chosen here: short ones first.

const SWEEP_MS = 2600;
const TRAIL = 54;
const INTRO_MS = 1350;

const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function readTokens(file) {
  const n = file.tokens.split(",").map(Number);
  const tokens = [];

  for (let i = 0; i < n.length; i += 4) {
    tokens.push({
      x: Math.floor(n[i] / file.rows) * file.width + n[i + 1],
      y: n[i] % file.rows,
      length: n[i + 2],
      kind: n[i + 3],
      order: i / n.length,
      slot: -1,
    });
  }

  const { total_operators, total_operands } = file.result.halstead;
  [total_operators, total_operands].forEach((total, kind) => {
    tokens
      .filter((t) => t.kind === kind)
      .map((t, i) => [t.length > 1 ? 0 : 1, i, t])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .slice(0, total)
      .map(([, , t]) => t)
      .sort((a, b) => a.order - b.order)
      .forEach((t, i) => {
        t.slot = i;
      });
  });

  return tokens;
}

export class Scanner {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object[]} files
   * @param {(patch: object) => void} onChange receives file, view, counts, score and mode
   */
  constructor(canvas, files, start, onChange) {
    this.canvas = canvas;
    this.files = files;
    this.tokens = files.map(readTokens);
    this.onChange = onChange;
    this.index = start;
    this.score = files[start].result.fta_score;
    this.counted = 0; // 0 = code, 1 = counted
    this.scanned = 1;
    this.sweepAt = -1;
    this.mode = "tour"; // tour | hold | paused | still
    this.visible = false; // any of it on screen: worth drawing
    this.here = false; // most of it on screen: worth starting
    this.readyAt = performance.now() + INTRO_MS;
    this.tweens = {};
    this.timers = [];

    this.repaint = () => {
      this.base = null;
      this.readColors();
      this.paint();
    };

    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.onReduced = () => (this.reduced.matches ? this.freeze() : this.resume());
    this.reduced.addEventListener("change", this.onReduced);

    this.resizer = new ResizeObserver(this.repaint);
    this.resizer.observe(canvas);

    this.themeWatcher = new MutationObserver(this.repaint);
    this.themeWatcher.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    this.visibility = new IntersectionObserver(
      (entries) => {
        const seen = entries.at(-1).intersectionRatio;
        const was = this.visible;
        this.visible = seen >= 0.1;
        if (this.visible && !was) this.loop();
        if (seen >= 0.5) this.arrive();
        else if (!this.visible) this.leave();
      },
      { threshold: [0, 0.1, 0.5] }
    );
    document.fonts?.ready.then(() => !this.destroyed && this.repaint());

    if (this.reduced.matches) {
      this.freeze();
    } else {
      // A faint outline of the code, until someone is here to see it scanned
      this.scanned = 0;
      this.onChange({ operators: 0, operands: 0 });
      this.repaint();
    }
    this.visibility.observe(canvas);
  }

  destroy() {
    this.destroyed = true;
    this.clearTimers();
    cancelAnimationFrame(this.frame);
    this.reduced.removeEventListener("change", this.onReduced);
    this.resizer.disconnect();
    this.themeWatcher.disconnect();
    this.visibility.disconnect();
  }

  // ---- what the page can ask for

  /** Show a file. The tour ends, but the scanner keeps running on it. */
  select(index) {
    this.hold();
    this.show(index, 700);
  }

  setView(view) {
    this.hold();
    this.turn(view);
  }

  toggle() {
    if (this.mode === "paused") {
      this.here = true;
      this.resume();
      return;
    }
    this.clearTimers();
    this.setMode("paused");
    delete this.tweens.scan;
    this.scanned = 1;
    this.settle();
    this.loop();
  }

  // ---- the tour

  /** Scrolled into view: start, once the terminal has finished typing */
  arrive() {
    if (this.here) return;
    this.here = true;
    if (this.mode !== "tour") return;
    this.later(Math.max(0, this.readyAt - performance.now()), () => this.visit(this.index));
  }

  /** Scrolled away: stop changing files until they are back */
  leave() {
    this.here = false;
    if (this.mode === "tour") this.clearTimers();
  }

  visit(index) {
    this.clearTimers();
    this.show(index, 1000);
    this.later(3700, () => this.turn("count"));
    this.later(8100, () => this.visit((index + 1) % this.files.length));
  }

  resume() {
    this.setMode("tour");
    if (this.here) this.visit(this.index);
    this.loop();
  }

  hold() {
    this.clearTimers();
    if (this.mode === "still") return;
    this.setMode("hold");
    this.loop();
  }

  freeze() {
    this.clearTimers();
    this.tweens = {};
    this.scanned = 1;
    this.counted = this.counted >= 0.5 ? 1 : 0;
    this.setMode("still");
    this.settle();
    this.paint();
  }

  show(index, ms) {
    const from = this.score;
    const { fta_score: to } = this.files[index].result;
    const tokens = this.tokens[index];
    let lastStep = -1;

    this.index = index;
    this.counted = 0;
    this.base = null;
    delete this.tweens.turn;
    this.onChange({ index, view: "code" });

    if (this.mode === "still") {
      this.settle();
      this.paint();
      return;
    }

    this.scanned = 0;
    this.tween("scan", ms, (p) => {
      this.scanned = p;
      const step = Math.floor(p * 24);
      if (step === lastStep && p < 1) return;
      lastStep = step;

      const counts = [0, 0];
      tokens.forEach((t) => {
        if (t.slot >= 0 && (p >= 1 || t.order <= p)) counts[t.kind]++;
      });
      this.score = from + (to - from) * ease(p);
      this.onChange({ operators: counts[0], operands: counts[1], score: this.score });
    });
  }

  turn(view) {
    const to = view === "count" ? 1 : 0;
    const from = this.counted;
    this.onChange({ view });

    if (this.mode === "still") {
      this.counted = to;
      this.paint();
      return;
    }

    this.tween("turn", to ? 1700 : 1100, (p) => {
      this.scanned = 1;
      this.counted = from + (to - from) * p;
    });
  }

  settle() {
    const { fta_score, halstead } = this.files[this.index].result;
    this.score = fta_score;
    this.onChange({
      operators: halstead.total_operators,
      operands: halstead.total_operands,
      score: fta_score,
    });
  }

  // ---- clock

  setMode(mode) {
    this.mode = mode;
    this.onChange({ mode });
  }

  later(ms, fn) {
    this.timers.push(setTimeout(fn, ms));
  }

  clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  tween(name, ms, update) {
    this.tweens[name] = { start: performance.now(), ms, update };
    this.loop();
  }

  loop() {
    cancelAnimationFrame(this.frame);

    const step = (now) => {
      if (this.destroyed) return;

      const busy = Object.keys(this.tweens).length > 0;
      Object.entries(this.tweens).forEach(([name, t]) => {
        const p = clamp((now - t.start) / t.ms);
        if (p >= 1) delete this.tweens[name];
        t.update(p);
      });

      this.sweepAt = -1;
      if (busy) this.sweepStart = now;
      else if (this.scanned >= 1 && (this.mode === "tour" || this.mode === "hold")) {
        this.sweepStart ??= now;
        const p = ((now - this.sweepStart) % SWEEP_MS) / (SWEEP_MS * 0.82);
        if (p <= 1) this.sweepAt = p;
      }

      this.paint();

      const running = this.mode === "tour" || this.mode === "hold";
      if ((running && this.visible) || Object.keys(this.tweens).length > 0) {
        this.frame = requestAnimationFrame(step);
      }
    };

    this.frame = requestAnimationFrame(step);
  }

  // ---- drawing

  readColors() {
    const css = getComputedStyle(this.canvas);
    const read = (name) => css.getPropertyValue(name).trim();
    this.accent = read("--fta-accent");
    this.ink = read("--fta-fg");
    this.font = `500 30px ${read("--fta-font-display") || "sans-serif"}`;
  }

  measure() {
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    const file = this.files[this.index];
    const { total_operators, total_operands } = file.result.halstead;
    const most = Math.max(total_operators, total_operands);

    const cell = Math.min(W / (file.cols * file.width), (H - 4) / (file.rows * 2.2), 4.6);
    const gap = 28;
    const pile = (W - gap) / 2;
    const perRow = Math.max(8, Math.min(20, Math.ceil(Math.sqrt((most * pile) / (H - 70)))));
    const pitch = Math.min(pile / perRow, (H - 52) / Math.ceil(most / perRow), 18);

    return {
      W,
      H,
      cell,
      line: Math.min(cell * 3, (H - 4) / file.rows),
      radius: cell * 0.42,
      perRow,
      pitch,
      pileX: [0, pile + gap],
      floor: H - 4 - pitch / 2,
      totals: [total_operators, total_operands],
      columnWidth: file.width * cell,
    };
  }

  place(t, m) {
    const x = t.x * m.cell + m.cell / 2;
    return {
      x,
      y: t.y * m.line + m.line / 2,
      // a zero-length line draws nothing, so a single character needs a hair
      length: Math.max(0.01, (t.length - 1) * m.cell),
    };
  }

  seat(t, m) {
    return {
      x: m.pileX[t.kind] + (t.slot % m.perRow) * m.pitch + m.pitch / 2,
      y: m.floor - Math.floor(t.slot / m.perRow) * m.pitch,
    };
  }

  paint() {
    const { canvas } = this;
    if (!canvas.clientWidth) return;

    const ratio = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      this.base = null;
    }

    const m = this.measure();
    const g = canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, width, height);

    const settled = this.scanned >= 1 && (this.counted <= 0 || this.counted >= 1);
    if (!settled) {
      this.base = null;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.draw(g, m);
      return;
    }

    // Nothing is moving but the scan line, so draw the picture once and reuse it
    const key = `${this.index}:${this.counted}`;
    if (this.base?.key !== key) {
      const image = document.createElement("canvas");
      image.width = width;
      image.height = height;
      const ctx = image.getContext("2d");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.draw(ctx, m);
      this.base = { key, image, rows: this.rows(m) };
    }
    g.drawImage(this.base.image, 0, 0);

    if (this.sweepAt >= 0) {
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.drawSweep(g, m);
    }
  }

  draw(g, m) {
    g.lineCap = "round";
    if (this.counted <= 0) this.drawCode(g, m);
    else this.drawCount(g, m);
    g.globalAlpha = 1;
    g.setLineDash([]);
  }

  drawCode(g, m) {
    const tokens = this.tokens[this.index];
    const colors = [this.accent, this.ink];
    const p = this.scanned;

    const layer = (upTo, alpha) => {
      colors.forEach((color, kind) => {
        const path = new Path2D();
        tokens.forEach((t) => {
          if (t.kind !== kind || t.order > upTo) return;
          const { x, y, length } = this.place(t, m);
          path.moveTo(x, y);
          path.lineTo(x + length, y);
        });
        g.globalAlpha = alpha;
        g.strokeStyle = color;
        g.lineWidth = m.radius * 2;
        g.setLineDash([0, m.cell]);
        g.stroke(path);
      });
    };

    if (p < 1) layer(1, 0.16);
    if (p > 0) layer(p, 1);
    if (p <= 0 || p >= 1) return;

    // The head of the first scan, with a bright wake behind it
    g.setLineDash([]);
    g.strokeStyle = this.accent;
    tokens.forEach((t) => {
      const age = (p - t.order) / 0.05;
      if (age < 0 || age >= 1) return;
      const { x, y, length } = this.place(t, m);
      g.globalAlpha = 1 - age;
      g.lineWidth = m.radius * 2 * (1.9 - age * 0.9);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + length, y);
      g.stroke();
    });

    const head = tokens[Math.min(tokens.length - 1, Math.floor(p * tokens.length))];
    const column = Math.floor(head.x / this.files[this.index].width) * m.columnWidth;
    const { y } = this.place(head, m);
    g.globalAlpha = 1;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(column, y);
    g.lineTo(column + m.columnWidth - m.cell * 3, y);
    g.stroke();
  }

  drawCount(g, m) {
    const colors = [this.accent, this.ink];
    const landed = [0, 0];

    this.tokens[this.index].forEach((t) => {
      const p = this.counted >= 1 ? 1 : clamp((this.counted - t.order * 0.55) / 0.45);
      const from = this.place(t, m);
      g.strokeStyle = colors[t.kind];

      if (t.slot < 0) {
        const fade = clamp(p * 1.6);
        if (fade >= 1) return;
        g.globalAlpha = 1 - fade;
        g.lineWidth = m.radius * 2;
        g.setLineDash([0, m.cell]);
        g.beginPath();
        g.moveTo(from.x, from.y + fade * 26);
        g.lineTo(from.x + from.length, from.y + fade * 26);
        g.stroke();
        return;
      }

      if (p >= 0.98) landed[t.kind]++;

      const e = ease(p);
      const to = this.seat(t, m);
      const x = from.x + (to.x - from.x) * e;
      const y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * 22;
      g.globalAlpha = 1;
      g.lineWidth = m.radius * 2 + (m.pitch * 0.68 - m.radius * 2) * e;
      g.setLineDash(e > 0 && e < 1 ? [] : [0, m.cell]);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.max(0.01, from.length * (1 - e)), y);
      g.stroke();
    });

    g.globalAlpha = clamp(this.counted * 3 - 0.9);
    g.fillStyle = this.ink;
    g.font = this.font;
    landed.forEach((count, kind) => {
      const top = m.floor - Math.ceil(m.totals[kind] / m.perRow) * m.pitch;
      g.fillText(String(count), m.pileX[kind], top - 4);
    });
  }

  rows(m) {
    const rows = new Map();
    this.tokens[this.index].forEach((t) => {
      if (this.counted >= 1 && t.slot < 0) return;
      const { x, y, length } =
        this.counted >= 1 ? { ...this.seat(t, m), length: 0.01 } : this.place(t, m);
      if (!rows.has(y)) rows.set(y, new Path2D());
      rows.get(y).moveTo(x, y);
      rows.get(y).lineTo(x + length, y);
    });
    return [...rows];
  }

  // The loop: a line runs down and everything it has just passed glows
  drawSweep(g, m) {
    const y = this.sweepAt * (m.H + TRAIL);
    const size = this.counted >= 1 ? m.pitch * 0.68 : m.radius * 2;

    const wash = g.createLinearGradient(0, y - TRAIL, 0, y);
    wash.addColorStop(0, `${this.accent}00`);
    wash.addColorStop(1, `${this.accent}2e`);
    g.fillStyle = wash;
    const top = Math.max(0, y - TRAIL);
    g.fillRect(0, top, m.W, Math.max(0, Math.min(y, m.H) - top));

    g.lineCap = "round";
    g.strokeStyle = this.accent;
    g.setLineDash(this.counted >= 1 ? [] : [0, m.cell]);
    this.base.rows.forEach(([rowY, path]) => {
      const age = (y - rowY) / TRAIL;
      if (age < 0 || age > 1) return;
      g.globalAlpha = 1 - age;
      g.lineWidth = size * (1 + 0.55 * (1 - age));
      g.stroke(path);
    });

    g.globalAlpha = 1;
    g.setLineDash([]);
    if (y > m.H) return;
    g.lineCap = "butt";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(m.W, y);
    g.stroke();
  }
}
