import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { PROFILE, SITE } from '../data/profile';
import { I18n } from '../core/i18n.service';
import { SignalBus } from '../core/bus';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Magnetic],
  template: `
    @let ui = i.ui().footer;
    <footer class="site-footer">
      <div class="container">
        <div class="site-footer__cta">
          <p class="eyebrow"><span class="eyebrow__dot"></span>effect(() =&gt; hire())</p>
          <p class="site-footer__title">{{ ui.title }}</p>
          <p class="muted">{{ ui.open }} {{ i.t(p.location) }} (<span dir="ltr">{{ p.timezone }}</span>).</p>
          <div class="btn-row">
            <a [routerLink]="i.link('/contact')" class="btn btn--primary" appMagnetic><span>{{ ui.getInTouch }}</span> <app-icon name="arrow" class="icon--flip" /></a>
            <a class="btn btn--ghost" [href]="cv" download appMagnetic><app-icon name="download" /> <span>{{ ui.downloadCv }}</span></a>
          </div>
        </div>
        <div class="site-footer__grid">
          <a class="site-footer__mail" [href]="'mailto:' + p.email" dir="ltr">{{ p.email }}</a>
          <ul class="site-footer__links" [attr.aria-label]="ui.elsewhere">
            <li><a [href]="p.links.linkedin" target="_blank" rel="noopener"><app-icon name="linkedin" [size]="18" /> LinkedIn</a></li>
            <li><a [href]="p.links.github" target="_blank" rel="noopener"><app-icon name="github" [size]="18" /> GitHub</a></li>
            <li><a [href]="p.links.x" target="_blank" rel="noopener"><app-icon name="x" [size]="16" /> <span dir="ltr">{{ p.links.xHandle }}</span></a></li>
          </ul>
        </div>
        <div class="site-footer__base">
          <p>© {{ year }} {{ i.t(p.name) }}</p>
          <button type="button" class="term-hint" (click)="bus.terminalOpen.set(true)">
            <span class="term-hint__key" aria-hidden="true">~</span> {{ i.sg().terminal.hint }}
          </button>
          <p class="mono">{{ ui.builtWith }} <span class="accent">zoneless</span> {{ ui.builtTail }}</p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly i = inject(I18n);
  protected readonly bus = inject(SignalBus);
  protected readonly p = PROFILE;
  protected readonly cv = SITE.cvPath;
  protected readonly year = new Date().getFullYear();
}
