import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { GraphCanvas } from './graph-canvas';

/**
 * Decorative Signal Graph layer. Server HTML ships a CSS-only poster (dot grid + glow);
 * the canvas and its engine are a separate lazy chunk, loaded by @defer once the browser is idle
 * (after first paint / LCP), so the graph never costs the initial render.
 */
@Component({
  selector: 'app-graph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GraphCanvas],
  host: { class: 'graph', 'aria-hidden': 'true', '[class.graph--band]': "mode() === 'band'" },
  template: `
    <div class="graph__poster"></div>
    @defer (on idle) {
      <app-graph-canvas [mode]="mode()" [labels]="labels()" />
    }
  `,
})
export class Graph {
  readonly mode = input<'hero' | 'band'>('hero');
  readonly labels = input<readonly string[]>([]);
}
