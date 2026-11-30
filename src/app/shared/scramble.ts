import { Directive, ElementRef, PLATFORM_ID, effect, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#$%&*+=_';
const GLYPHS_AR = 'ابتثجحخسشصضطظعغفقكلمنهي';
const ARABIC = /[\u0600-\u06FF]/;

/**
 * "Compute" effect: the text scrambles, then resolves, every time `appScramble` changes.
 * The real text stays in the DOM (SEO, a11y, LCP); the scramble is an aria-hidden overlay on top.
 * Latin resolves letter by letter. Arabic resolves WORD by word and scrambles with connecting
 * Arabic letters only, so the letters always stay joined.
 */
@Directive({ selector: '[appScramble]', host: { class: 'scramble' } })
export class Scramble {
  /** Change this value to re-run the effect (e.g. a pulse id). */
  readonly appScramble = input<unknown>(0);
  readonly scrambleDelay = input(0);
  readonly scrambleDuration = input(900);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    let overlay: HTMLSpanElement | null = null;
    let raf = 0;

    effect(() => {
      this.appScramble();
      if (!browser || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const delay = this.scrambleDelay();
      const duration = this.scrambleDuration();
      cancelAnimationFrame(raf);
      const text = Array.from(host.childNodes)
        .filter((n) => n !== overlay)
        .map((n) => n.textContent ?? '')
        .join('')
        .trim();
      if (!text) return;
      const arabic = ARABIC.test(text);
      if (!overlay) {
        overlay = document.createElement('span');
        overlay.className = 'scramble__overlay';
        overlay.setAttribute('aria-hidden', 'true');
      }
      host.appendChild(overlay);
      host.classList.add('is-scrambling');
      const start = performance.now() + delay;
      const words = text.split(/(\s+)/);
      const rand = (set: string) => set[(Math.random() * set.length) | 0];
      const frame = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration));
        let out = '';
        if (arabic) {
          const solid = words.filter((w) => w.trim()).length;
          const settled = Math.floor(p * (solid + 0.999));
          let k = 0;
          for (const w of words) {
            if (!w.trim()) {
              out += w;
              continue;
            }
            // Latin words inside Arabic text (e.g. "Angular") resolve with their word.
            out += k < settled ? w : ARABIC.test(w) ? Array.from(w, () => rand(GLYPHS_AR)).join('') : Array.from(w, () => rand(GLYPHS)).join('');
            k++;
          }
        } else {
          const settled = Math.floor(p * text.length);
          for (let i = 0; i < text.length; i++) out += i < settled || text[i] === ' ' ? text[i] : rand(GLYPHS);
        }
        overlay!.textContent = out;
        if (p < 1) raf = requestAnimationFrame(frame);
        else {
          host.classList.remove('is-scrambling');
          overlay!.remove();
        }
      };
      raf = requestAnimationFrame(frame);
    });
  }
}
