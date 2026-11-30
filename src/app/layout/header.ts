import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { Icon } from '../shared/icon';
import { SITE } from '../data/profile';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { SignalBus } from '../core/bus';
import { Lang, localizedPath, neutralPath } from '../core/lang';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, Icon],
  template: `
    @let ui = i.ui().header;
    <a class="skip-link" href="#main">{{ ui.skip }}</a>
    <header class="site-header" [class.is-open]="open()">
      <div class="container site-header__bar">
        <a [routerLink]="i.link('/')" class="logo vt-logo" [attr.aria-label]="ui.homeAria" dir="ltr">
          <span class="logo__dot" aria-hidden="true"></span>
          <span class="logo__fn">mohamed<span class="logo__dim">.</span>alaa</span><span class="logo__paren" aria-hidden="true">()</span>
        </a>

        <nav id="site-nav" class="site-nav" [attr.aria-label]="ui.navAria">
          <ul>
            @for (item of nav; track item.key; let idx = $index) {
              <li [class]="'vt-nav-' + idx">
                <a [routerLink]="i.link(item.path)" routerLinkActive="is-active" ariaCurrentWhenActive="page">
                  <span class="site-nav__idx" aria-hidden="true">0{{ idx + 1 }}</span><span class="site-nav__label">{{ ui.nav[item.key] }}</span>
                </a>
              </li>
            }
          </ul>
          <a class="site-nav__cv" [href]="cv" download><app-icon name="download" [size]="15" /> {{ ui.cv }}</a>
        </nav>

        <div class="site-tools vt-tools" role="group" [attr.aria-label]="ui.toolsAria">
          <a
            class="tool-btn lang-switch"
            [routerLink]="altUrl()"
            [attr.hreflang]="other()"
            [attr.lang]="other()"
            (click)="switchLang($event)"
          >
            <span class="lang-switch__opt" [class.is-on]="i.lang() === 'en'" aria-hidden="true">EN</span>
            <span class="lang-switch__track" aria-hidden="true"><span class="lang-switch__knob"></span></span>
            <span class="lang-switch__opt lang-switch__opt--ar" [class.is-on]="i.lang() === 'ar'" aria-hidden="true">ع</span>
            <span class="sr-only">{{ ui.langSwitchAria }}</span>
          </a>
          <button
            type="button"
            class="tool-btn theme-btn"
            [attr.aria-label]="theme.theme() === 'dark' ? ui.themeToLight : ui.themeToDark"
            [title]="theme.theme() === 'dark' ? ui.themeToLight : ui.themeToDark"
            (click)="toggleTheme($event)"
          >
            <app-icon class="theme-btn__sun" name="sun" [size]="18" />
            <app-icon class="theme-btn__moon" name="moon" [size]="17" />
          </button>
          <button
            type="button"
            class="tool-btn menu-btn"
            [attr.aria-expanded]="open()"
            aria-controls="site-nav"
            (click)="open.set(!open())"
          >
            <span class="menu-btn__lines" aria-hidden="true"><i></i><i></i></span>
            <span class="sr-only">{{ open() ? ui.closeMenu : ui.openMenu }}</span>
          </button>
        </div>
      </div>
    </header>
  `,
})
export class Header {
  protected readonly i = inject(I18n);
  protected readonly theme = inject(ThemeService);
  private readonly bus = inject(SignalBus);
  private readonly doc = inject(DOCUMENT);
  protected readonly open = signal(false);
  protected readonly cv = SITE.cvPath;
  protected readonly nav = [
    { path: '/work', key: 'work' },
    { path: '/experience', key: 'experience' },
    { path: '/skills', key: 'skills' },
    { path: '/about', key: 'about' },
    { path: '/contact', key: 'contact' },
  ] as const;

  private readonly router = inject(Router);
  private readonly url = signal(this.router.url);
  protected readonly other = computed<Lang>(() => (this.i.lang() === 'ar' ? 'en' : 'ar'));
  /** Same page in the other language. */
  protected readonly altUrl = computed(() => {
    const path = neutralPath(this.url().split(/[?#]/)[0] || '/');
    return localizedPath(path, this.other());
  });

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        this.url.set((e as NavigationEnd).urlAfterRedirects);
        this.open.set(false);
      });
  }

  /** EN <-> AR: arms the mirrored-flip View Transition (see styles: html.lang-vt). */
  protected switchLang(e: MouseEvent): void {
    this.i.remember(this.other());
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const html = this.doc.documentElement;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      html.classList.add('lang-vt');
      html.dataset['flip'] = this.other() === 'ar' ? 'to-rtl' : 'to-ltr';
      // Safety net if no transition happens (unsupported browser).
      setTimeout(() => html.classList.remove('lang-vt'), 2000);
    }
  }

  protected toggleTheme(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    this.theme.toggle({ x, y });
    this.bus.fire(x, y);
  }
}
