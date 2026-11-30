import { ChangeDetectionStrategy, Component, ElementRef, PLATFORM_ID, afterNextRender, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Types `text` character by character (decorative, aria-hidden). Arabic is appended in logical
 * order, so each prefix is shaped by the browser and the letters stay joined while typing.
 * Server output (and reduced motion) is the full text.
 */
@Component({
  selector: 'app-typed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'typed' },
  template: `<span class="typed__text">{{ text() }}</span><span class="typed__caret"></span>`,
})
export class Typed {
  readonly text = input.required<string>();
  readonly delay = input(250);
  readonly speed = input(55);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    afterNextRender(() => {
      if (!browser || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const el = host.querySelector('.typed__text') as HTMLElement;
      const full = this.text();
      const chars = Array.from(full);
      el.textContent = '';
      host.classList.add('is-live');
      let i = 0;
      const step = () => {
        i++;
        el.textContent = chars.slice(0, i).join('');
        if (i < chars.length) setTimeout(step, this.speed() * (0.6 + Math.random() * 0.8));
        else host.classList.add('is-done');
      };
      setTimeout(step, this.delay());
    });
  }
}
