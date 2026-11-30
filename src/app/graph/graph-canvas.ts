import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, untracked } from '@angular/core';
import { SignalGraph, GraphColors } from './engine';
import { SignalBus } from '../core/bus';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';

/**
 * The live canvas. Only ever rendered inside an @defer block, so neither this component nor
 * the engine is part of the initial bundle, and the canvas appears after first paint.
 */
@Component({
  selector: 'app-graph-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'graph-canvas', 'aria-hidden': 'true' },
  template: `<canvas></canvas>`,
})
export class GraphCanvas {
  readonly mode = input<'hero' | 'band'>('hero');
  readonly labels = input<readonly string[]>([]);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const bus = inject(SignalBus);
    const i18n = inject(I18n);
    const theme = inject(ThemeService);
    const destroy = inject(DestroyRef);
    let graph: SignalGraph | null = null;

    const readColors = (): GraphColors => {
      const cs = getComputedStyle(document.documentElement);
      const v = (k: string) => cs.getPropertyValue(k).trim();
      return { node: v('--g-node'), edge: v('--g-edge'), accent: v('--g-accent'), accent2: v('--g-accent-2'), additive: v('--g-additive') === '1' };
    };

    afterNextRender(() => {
      const canvas = host.querySelector('canvas')!;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      graph = new SignalGraph(canvas, {
        rtl: i18n.dir() === 'rtl',
        mode: this.mode(),
        reduced,
        labels: this.labels(),
        onStats: (r, n) => {
          bus.rerendered.set(r);
          bus.nodes.set(n);
        },
      });
      graph.setColors(readColors());
      graph.start();
      requestAnimationFrame(() => host.classList.add('is-on'));

      const fine = matchMedia('(hover: hover)').matches;
      const move = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        graph?.pointer(e.clientX - r.left, e.clientY - r.top, inside && (fine || e.pointerType !== 'mouse'));
      };
      const leave = () => graph?.pointer(-9999, -9999, false);
      if (fine && !reduced) {
        addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', leave);
      }
      destroy.onDestroy(() => {
        removeEventListener('pointermove', move);
        document.documentElement.removeEventListener('pointerleave', leave);
        graph?.destroy();
      });
    });

    // Fire a signal wherever the bus says (hero click, theme toggle, terminal...).
    effect(() => {
      const p = bus.pulse();
      if (!p || !graph) return;
      const r = (host.querySelector('canvas') as HTMLCanvasElement).getBoundingClientRect();
      const x = Math.min(Math.max(p.x - r.left, 0), r.width);
      const y = Math.min(Math.max(p.y - r.top, 0), r.height);
      if (r.bottom > 0 && r.top < innerHeight) untracked(() => graph!.pulse(x, y));
    });

    // Theme / direction changes re-read the palette and flip the flow direction.
    effect(() => {
      theme.theme();
      const rtl = i18n.dir() === 'rtl';
      if (!graph) return;
      untracked(() => {
        graph!.setRtl(rtl);
        // Wait a frame so the new data-theme variables are applied.
        requestAnimationFrame(() => graph?.setColors(readColors()));
      });
    });
  }
}
