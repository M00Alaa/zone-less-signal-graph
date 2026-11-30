/**
 * Signal Graph engine: a living dependency graph drawn on a 2D canvas.
 * No dependencies (lighter than OGL/Three for ~120 points), lazy-loaded with @defer after first paint.
 *
 * - Nodes drift slowly; nearby nodes are attracted to the pointer.
 * - Edges are a stable k-nearest graph, directed with the reading direction (LTR ->, RTL <-).
 * - A pulse starts at the node nearest to a click and travels only along outgoing edges:
 *   only dependents "re-render" (light up). That is zoneless change detection, visualised.
 * - The loop pauses when the canvas is off-screen or the tab is hidden.
 */
export interface GraphColors {
  node: string; // "r g b"
  edge: string;
  accent: string;
  accent2: string;
  additive: boolean;
}

export interface GraphOptions {
  rtl: boolean;
  /** 'hero' = dense, labelled, text-aware fade; 'band' = light density for page headers. */
  mode: 'hero' | 'band';
  reduced: boolean;
  labels: readonly string[];
  onStats?: (rerendered: number, nodes: number) => void;
}

interface Node {
  bx: number;
  by: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  z: number;
  ph: number;
  sp: number;
  glow: number;
  wave: number;
  label?: string;
  out: number[];
}

interface Traveler {
  a: number;
  b: number;
  t0: number;
  dur: number;
  depth: number;
  wave: number;
}

interface Ring {
  x: number;
  y: number;
  t0: number;
}

const rgba = (rgb: string, a: number) => `rgb(${rgb} / ${a.toFixed(3)})`;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export class SignalGraph {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private nodes: Node[] = [];
  private travelers: Traveler[] = [];
  private rings: Ring[] = [];
  private px = -9999;
  private py = -9999;
  private pActive = 0;
  private raf = 0;
  private running = false;
  private visible = true;
  private last = 0;
  private nextAmbient = 1500;
  private waveId = 0;
  private rerendered = 0;
  private sprite: HTMLCanvasElement | null = null;
  private colors: GraphColors = { node: '230 237 255', edge: '160 175 220', accent: '212 255 58', accent2: '120 140 255', additive: true };
  private io?: IntersectionObserver;
  private ro?: ResizeObserver;
  private statsAt = 0;
  private mobile = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private opts: GraphOptions,
  ) {
    this.ctx = canvas.getContext('2d', { alpha: true })!;
    this.mobile = matchMedia('(max-width: 760px)').matches;
    this.resize();
    this.ro = new ResizeObserver(() => {
      const r = this.canvas.getBoundingClientRect();
      if (Math.abs(r.width - this.w) > 40 || Math.abs(r.height - this.h) > 120) this.resize();
    });
    this.ro.observe(canvas);
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      this.sync();
    });
    this.io.observe(canvas);
    document.addEventListener('visibilitychange', this.onVis);
  }

  setColors(c: GraphColors): void {
    this.colors = c;
    this.sprite = this.makeSprite(c.accent);
    if (this.opts.reduced) this.frame(performance.now(), true);
  }

  setRtl(rtl: boolean): void {
    if (rtl === this.opts.rtl) return;
    this.opts = { ...this.opts, rtl };
    this.build();
  }

  pointer(x: number, y: number, active: boolean): void {
    this.px = x;
    this.py = y;
    if (!active) this.pActive = 0;
    else this.pActive = 1;
  }

  /** Fire a signal at canvas-local coordinates. */
  pulse(x: number, y: number, depth = 7): void {
    if (this.opts.reduced || !this.nodes.length) return;
    const now = performance.now();
    this.rings.push({ x, y, t0: now });
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    this.emit(best, depth, now);
    this.sync();
  }

  start(): void {
    this.running = true;
    this.sync();
    if (this.opts.reduced) this.frame(performance.now(), true);
  }

  destroy(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.io?.disconnect();
    this.ro?.disconnect();
    document.removeEventListener('visibilitychange', this.onVis);
  }

  // ---------------------------------------------------------------------------

  private onVis = () => this.sync();

  private sync(): void {
    const go = this.running && this.visible && !document.hidden && !this.opts.reduced;
    if (go && !this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!go && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    this.frame(now, false);
  };

  private resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.25 : 1.5);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.build();
    if (this.opts.reduced) this.frame(performance.now(), true);
  }

  /** Jittered grid (even, organic spread) + stable k-nearest edges, directed by reading direction. */
  private build(): void {
    const hero = this.opts.mode === 'hero';
    const area = this.w * this.h;
    const target = Math.round(Math.min(hero ? (this.mobile ? 58 : 130) : this.mobile ? 26 : 60, area / (hero ? 11000 : 15000)));
    const cols = Math.max(3, Math.round(Math.sqrt((target * this.w) / this.h)));
    const rows = Math.max(2, Math.round(target / cols));
    const cw = this.w / cols;
    const ch = this.h / rows;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const nodes: Node[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = (c + 0.15 + rnd() * 0.7) * cw;
        const by = (r + 0.15 + rnd() * 0.7) * ch;
        nodes.push({ bx, by, x: bx, y: by, ox: 0, oy: 0, z: 0.35 + rnd() * 0.65, ph: rnd() * 6.283, sp: 0.25 + rnd() * 0.5, glow: 0, wave: -1, out: [] });
      }
    }
    // Labels: the named signals, placed on prominent nodes in the graph side, fully inside the canvas.
    if (this.opts.labels.length) {
      const charW = this.mobile ? 6.1 : 7;
      const maxLabel = Math.max(...this.opts.labels.map((l) => l.length)) * charW + 22;
      const ideal = this.opts.rtl ? 0.2 : 0.8;
      const fits = (n: Node) => (this.opts.rtl ? n.bx - maxLabel > 6 : n.bx + maxLabel < this.w - 6) && n.by > 90 && n.by < this.h - 70;
      const cand = nodes
        .map((n, i) => ({ i, s: Math.abs(n.bx / this.w - ideal) + Math.abs(n.by / this.h - 0.5) * 0.5 + rnd() * 0.15 }))
        .filter(({ i }) => fits(nodes[i]))
        .sort((a, b) => a.s - b.s);
      const want = this.mobile ? Math.min(4, this.opts.labels.length) : this.opts.labels.length;
      const picked: number[] = [];
      for (const { i } of cand) {
        if (picked.length >= want) break;
        if (picked.every((j) => Math.hypot(nodes[i].bx - nodes[j].bx, (nodes[i].by - nodes[j].by) * 1.6) > (this.mobile ? 110 : 170))) picked.push(i);
      }
      picked.forEach((i, k) => {
        nodes[i].label = this.opts.labels[k];
        nodes[i].z = 1;
      });
    }
    // Directed k-nearest edges.
    const dirSign = this.opts.rtl ? -1 : 1;
    const maxD = Math.max(cw, ch) * 2.1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const near = nodes
        .map((b, j) => ({ j, d: Math.hypot(a.bx - b.bx, a.by - b.by) }))
        .filter((o) => o.j !== i && o.d < maxD && (nodes[o.j].bx - a.bx) * dirSign > -cw * 0.1)
        .sort((p, q) => p.d - q.d)
        .slice(0, 3);
      a.out = near.map((o) => o.j);
    }
    this.nodes = nodes;
    this.travelers = [];
    this.opts.onStats?.(this.rerendered, nodes.length);
  }

  private emit(from: number, depth: number, now: number): void {
    const wave = ++this.waveId;
    const n = this.nodes[from];
    n.glow = 1;
    n.wave = wave;
    this.rerendered++;
    for (const to of n.out) this.travelers.push({ a: from, b: to, t0: now, dur: 0, depth, wave });
  }

  private makeSprite(rgb: string): HTMLCanvasElement {
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const g = s.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, rgba(rgb, 0.9));
    grad.addColorStop(0.25, rgba(rgb, 0.35));
    grad.addColorStop(1, rgba(rgb, 0));
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return s;
  }

  /** How visible the graph is at (x, y): fades behind the hero copy so text stays crisp. */
  private fade(x: number, y: number): number {
    if (this.opts.mode !== 'hero') return 0.6 + 0.4 * smooth(0, this.h, this.h - y);
    if (this.mobile) return 0.38 + 0.4 * smooth(this.h * 0.55, this.h, y);
    const fx = this.opts.rtl ? this.w - x : x;
    return 0.22 + 0.78 * smooth(this.w * 0.3, this.w * 0.62, fx);
  }

  private frame(now: number, still: boolean): void {
    const dt = Math.min(64, now - this.last || 16);
    this.last = now;
    const { ctx, colors } = this;
    const t = now / 1000;
    ctx.clearRect(0, 0, this.w, this.h);

    // Ambient pulses so the graph never looks dead.
    if (!still) {
      this.nextAmbient -= dt;
      if (this.nextAmbient <= 0 && this.nodes.length) {
        this.nextAmbient = 2600 + Math.random() * 1800;
        const side = this.nodes.filter((n) => (this.opts.rtl ? n.bx > this.w * 0.55 : n.bx < this.w * 0.45));
        const pick = side[(Math.random() * side.length) | 0];
        if (pick) this.emit(this.nodes.indexOf(pick), 4, now);
      }
    }

    // Positions: drift + pointer attraction.
    const R = this.mobile ? 120 : 190;
    const decay = Math.pow(0.9, dt / 16);
    for (const n of this.nodes) {
      let tx = 0;
      let ty = 0;
      if (this.pActive) {
        const dx = this.px - n.bx;
        const dy = this.py - n.by;
        const d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) {
          const f = (1 - d / R) ** 2 * 34;
          tx = (dx / d) * f;
          ty = (dy / d) * f;
        }
      }
      const k = still ? 1 : 1 - Math.pow(0.92, dt / 16);
      n.ox += (tx - n.ox) * k;
      n.oy += (ty - n.oy) * k;
      const amp = 7 + n.z * 7;
      n.x = n.bx + Math.sin(t * n.sp + n.ph) * amp + n.ox;
      n.y = n.by + Math.cos(t * n.sp * 0.8 + n.ph * 1.3) * amp + n.oy;
      n.glow *= decay;
    }

    // Edges: one batched stroke for the quiet graph, then the lit ones on top.
    ctx.lineWidth = 1;
    ctx.globalCompositeOperation = 'source-over';
    for (const n of this.nodes) {
      for (const j of n.out) {
        const m = this.nodes[j];
        const lit = Math.max(n.glow, m.glow);
        const near = this.pActive ? Math.max(0, 1 - Math.hypot((n.x + m.x) / 2 - this.px, (n.y + m.y) / 2 - this.py) / R) : 0;
        const a = (0.09 + 0.12 * n.z + near * 0.35) * this.fade(n.x, n.y);
        ctx.strokeStyle = rgba(colors.edge, a);
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
        if (lit > 0.04) {
          ctx.strokeStyle = rgba(colors.accent, lit * 0.75 * (0.5 + 0.5 * this.fade(n.x, n.y)));
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }
    }

    // Pointer tethers.
    if (this.pActive && !still) {
      for (const n of this.nodes) {
        const d = Math.hypot(n.x - this.px, n.y - this.py);
        if (d < R * 0.75) {
          ctx.strokeStyle = rgba(colors.accent2, (1 - d / (R * 0.75)) * 0.5);
          ctx.beginPath();
          ctx.moveTo(this.px, this.py);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }
    }

    if (colors.additive) ctx.globalCompositeOperation = 'lighter';

    // Travelling pulses: only dependents get the signal.
    const speed = this.mobile ? 0.32 : 0.42; // px per ms
    const next: Traveler[] = [];
    for (const tr of this.travelers) {
      const a = this.nodes[tr.a];
      const b = this.nodes[tr.b];
      if (!tr.dur) tr.dur = Math.max(120, Math.hypot(b.x - a.x, b.y - a.y) / speed);
      const p = (now - tr.t0) / tr.dur;
      if (p >= 1) {
        if (b.wave !== tr.wave) {
          b.wave = tr.wave;
          b.glow = 1;
          this.rerendered++;
          if (tr.depth > 1) for (const to of b.out) next.push({ a: tr.b, b: to, t0: now, dur: 0, depth: tr.depth - 1, wave: tr.wave });
        }
        continue;
      }
      const x = a.x + (b.x - a.x) * p;
      const y = a.y + (b.y - a.y) * p;
      // Comet tail.
      const tp = Math.max(0, p - 0.25);
      ctx.strokeStyle = rgba(colors.accent, 0.9);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * tp, a.y + (b.y - a.y) * tp);
      ctx.lineTo(x, y);
      ctx.stroke();
      if (this.sprite) ctx.drawImage(this.sprite, x - 14, y - 14, 28, 28);
      next.push(tr);
    }
    ctx.lineWidth = 1;
    this.travelers = next.length > 400 ? next.slice(-400) : next;

    // Nodes.
    for (const n of this.nodes) {
      const f = this.fade(n.x, n.y);
      const r = 1.1 + n.z * 1.5 + (n.label ? 1.2 : 0);
      ctx.fillStyle = rgba(colors.node, (0.35 + 0.5 * n.z) * f);
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, 6.283);
      ctx.fill();
      if (n.glow > 0.03 && this.sprite) {
        const s = 18 + n.glow * 34;
        ctx.globalAlpha = Math.min(1, n.glow * 1.2);
        ctx.drawImage(this.sprite, n.x - s / 2, n.y - s / 2, s, s);
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(colors.accent, n.glow);
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 0.8, 0, 6.283);
        ctx.fill();
      }
    }

    // Click rings.
    this.rings = this.rings.filter((ring) => {
      const p = (now - ring.t0) / 900;
      if (p >= 1) return false;
      ctx.strokeStyle = rgba(colors.accent, (1 - p) * 0.6);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 8 + p * 120, 0, 6.283);
      ctx.stroke();
      return true;
    });
    ctx.lineWidth = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Labels (named signals).
    ctx.font = `500 ${this.mobile ? 10 : 11.5}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textBaseline = 'middle';
    for (const n of this.nodes) {
      if (!n.label) continue;
      const a = 0.42 + n.glow * 0.58;
      const lx = this.opts.rtl ? n.x - 10 : n.x + 10;
      ctx.textAlign = this.opts.rtl ? 'right' : 'left';
      ctx.fillStyle = rgba(n.glow > 0.2 ? colors.accent : colors.node, a);
      ctx.fillText(n.label, lx, n.y);
      ctx.strokeStyle = rgba(colors.node, 0.35 + n.glow * 0.5);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 5.5, 0, 6.283);
      ctx.stroke();
    }

    if (now - this.statsAt > 250) {
      this.statsAt = now;
      this.opts.onStats?.(this.rerendered, this.nodes.length);
    }
  }
}
