import { ChangeDetectionStrategy, Component, PLATFORM_ID, ViewContainerRef, afterNextRender, effect, inject, untracked, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header';
import { Footer } from './layout/footer';
import { SignalBus } from './core/bus';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Header, Footer],
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <div class="grain" aria-hidden="true"></div>
    <app-header />
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    <app-footer />
    <ng-container #term />
  `,
})
export class App {
  private readonly bus = inject(SignalBus);
  private readonly host = viewChild.required('term', { read: ViewContainerRef });
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private loaded = false;

  constructor() {
    afterNextRender(() => this.cursor());
    // The terminal easter egg is its own lazy chunk, fetched the first time it is opened.
    effect(() => {
      if (!this.bus.terminalOpen() || this.loaded || !this.browser) return;
      this.loaded = true;
      untracked(() =>
        import('./terminal/terminal').then(({ Terminal }) => {
          this.host().createComponent(Terminal);
        }),
      );
    });
  }

  /** Custom cursor (fine pointers, motion allowed): a ring that lags behind a dot, grows on links. */
  private cursor(): void {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ring = document.createElement('div');
    const dot = document.createElement('div');
    ring.className = 'cursor';
    dot.className = 'cursor-dot';
    ring.setAttribute('aria-hidden', 'true');
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.classList.add('is-on');
      dot.classList.add('is-on');
      ring.classList.toggle('is-link', !!(e.target as Element).closest?.('a, button, .chip, input, textarea, label'));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      ring.classList.remove('is-on');
      dot.classList.remove('is-on');
    });
  }

  protected onKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement | null;
    if (t && (t.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey)) return;
    if (e.key === '~' || e.key === '`' || e.code === 'Backquote') {
      e.preventDefault();
      this.bus.terminalOpen.set(!this.bus.terminalOpen());
    }
  }
}
