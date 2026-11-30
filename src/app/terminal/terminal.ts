import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { SignalBus } from '../core/bus';
import { EXPERIENCE, PROFILE, PROJECTS, SITE, SKILL_GROUPS } from '../data/profile';
import { localizedPath, neutralPath } from '../core/lang';

interface Line {
  kind: 'in' | 'out' | 'ok' | 'err' | 'dim';
  text: string;
  /** Optional key column (help tables, contact, history). */
  k?: string;
}

const PAGES = ['work', 'experience', 'skills', 'about', 'contact'] as const;
/** Arabic aliases so the terminal can be driven in either language. */
const ALIAS: Record<string, string> = {
  مساعدة: 'help', من: 'whoami', مشاريع: 'projects', مهارات: 'skills', خبرات: 'experience', تواصل: 'contact',
  وظفني: 'hire', مسح: 'clear', خروج: 'exit', افتح: 'open', لغة: 'lang', مظهر: 'theme',
};

/** Hidden terminal (press ~). Lazy chunk: created on first open by the app root. */
@Component({
  selector: 'app-terminal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'close()' },
  template: `
    @let t = i.sg().terminal;
    @if (bus.terminalOpen()) {
      <div class="term-backdrop" (click)="close()"></div>
      <section class="term" role="dialog" aria-modal="true" [attr.aria-label]="t.title" dir="ltr">
        <header class="term__bar">
          <span class="term__dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="term__title">~/mohamed-alaa — zsh</span>
          <button type="button" class="term__close" (click)="close()" [attr.aria-label]="t.close">esc</button>
        </header>
        <div class="term__body" #body (click)="focus()">
          @for (l of lines(); track $index) {
            @if (l.k !== undefined) {
              <p class="term__line term__line--kv term__line--{{ l.kind }}"><span class="term__k" dir="ltr">{{ l.k }}</span><span class="term__v" [attr.dir]="i.dir()">{{ l.text }}</span></p>
            } @else {
              <p class="term__line term__line--{{ l.kind }}" dir="auto">@if (l.kind === 'in') {<span class="term__ps">➜ ~</span> }{{ l.text }}</p>
            }
          }
          <form class="term__prompt" (submit)="run($event)">
            <label class="term__ps" for="term-in">➜ ~</label>
            <input id="term-in" class="term__input" [attr.aria-label]="t.inputLabel" autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto"
              [value]="value()" (input)="value.set($any($event.target).value)" (keydown)="key($event)" />
          </form>
        </div>
      </section>
    }
  `,
})
export class Terminal {
  protected readonly i = inject(I18n);
  protected readonly bus = inject(SignalBus);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  protected readonly lines = signal<Line[]>([]);
  protected readonly value = signal('');
  private history: string[] = [];
  private hIdx = 0;
  private returnFocus: HTMLElement | null = null;

  constructor() {
    this.lines.set([{ kind: 'dim', text: this.i.sg().terminal.welcome }]);
    effect(() => {
      if (this.bus.terminalOpen()) {
        untracked(() => {
          this.returnFocus = document.activeElement as HTMLElement | null;
          setTimeout(() => this.focus(), 30);
        });
      } else untracked(() => this.returnFocus?.focus?.());
    });
    afterNextRender(() => this.focus());
  }

  protected focus(): void {
    (this.el.querySelector('.term__input') as HTMLInputElement | null)?.focus();
  }

  protected close(): void {
    this.bus.terminalOpen.set(false);
  }

  protected key(e: KeyboardEvent): void {
    if (e.key === 'ArrowUp' && this.history.length) {
      e.preventDefault();
      this.hIdx = Math.max(0, this.hIdx - 1);
      this.value.set(this.history[this.hIdx] ?? '');
    } else if (e.key === 'ArrowDown' && this.history.length) {
      e.preventDefault();
      this.hIdx = Math.min(this.history.length, this.hIdx + 1);
      this.value.set(this.history[this.hIdx] ?? '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = this.value().trim();
      const all = ['help', 'whoami', 'projects', 'skills', 'experience', 'contact', 'open ', 'cv', 'lang ', 'theme ', 'zone', 'hire', 'clear', 'exit'];
      const hit = all.find((c) => c.startsWith(v) && v);
      if (hit) this.value.set(hit);
    }
  }

  protected run(e: Event): void {
    e.preventDefault();
    const input = (e.target as HTMLElement).querySelector('input');
    const raw = (input?.value ?? this.value()).trim();
    this.value.set('');
    if (input) input.value = '';
    if (!raw) return;
    this.history.push(raw);
    this.hIdx = this.history.length;
    const out: Line[] = [{ kind: 'in', text: raw }];
    const [head, ...rest] = raw.split(/\s+/);
    const cmd = ALIAS[head] ?? head.toLowerCase();
    const arg = (rest[0] ?? '').toLowerCase();
    const t = this.i.sg().terminal;
    const lang = this.i.lang();
    const say = (text: string, kind: Line['kind'] = 'out') => out.push({ kind, text });
    const kv = (k: string, text: string, kind: Line['kind'] = 'out') => out.push({ kind, text, k });

    switch (cmd) {
      case 'help':
        for (const [c, d] of t.help) kv(c, d);
        break;
      case 'whoami':
        say(`${PROFILE.name[lang]} — ${PROFILE.role[lang]}`, 'ok');
        say(PROFILE.tagline[lang]);
        break;
      case 'projects':
        PROJECTS.forEach((p, k) => kv(`${String(k + 1).padStart(2, '0')}  ${p.name[lang]}`, `${p.type[lang]}${p.url ? '  ↗ ' + (p.urlLabel ?? '') : ''}`));
        break;
      case 'skills':
        for (const g of SKILL_GROUPS.slice(0, 4)) say(`${g.title[lang]}: ${g.items[lang].join(' · ')}`);
        break;
      case 'experience':
        for (const j of EXPERIENCE) kv(j.period.en, `${j.role[lang]} · ${j.company[lang]}`);
        break;
      case 'contact':
        kv('email', PROFILE.email, 'ok');
        kv('linkedin', PROFILE.links.linkedin);
        kv('github', PROFILE.links.github);
        kv('x', PROFILE.links.xHandle);
        break;
      case 'open':
      case 'cd': {
        const page = PAGES.find((p) => p === arg.replace(/^\//, '')) ?? (arg === '~' || arg === 'home' ? '' : null);
        if (page === null) say(t.notFound.replace('{cmd}', raw), 'err');
        else {
          say(t.opening.replace('{page}', '/' + page), 'ok');
          this.go('/' + page);
        }
        break;
      }
      case 'cv': {
        say(t.cv, 'ok');
        const a = document.createElement('a');
        a.href = SITE.cvPath;
        a.download = '';
        a.click();
        break;
      }
      case 'lang':
        if (arg === 'ar' || arg === 'en') {
          this.i.remember(arg);
          const path = neutralPath(this.router.url.split(/[?#]/)[0] || '/');
          document.documentElement.classList.add('lang-vt');
          document.documentElement.dataset['flip'] = arg === 'ar' ? 'to-rtl' : 'to-ltr';
          this.close();
          void this.router.navigateByUrl(localizedPath(path, arg));
        } else say('lang ar | lang en', 'dim');
        break;
      case 'theme':
        if ((arg === 'dark' || arg === 'light') && arg !== this.theme.theme()) this.theme.toggle();
        say(`theme = '${arg === 'dark' || arg === 'light' ? arg : this.theme.theme()}'`, 'ok');
        break;
      case 'zone':
      case 'zone.js':
        say(t.zone, 'ok');
        break;
      case 'hire':
        say(t.hire, 'ok');
        this.go('/contact');
        break;
      case 'sudo':
        say(t.sudo, 'err');
        break;
      case 'ng':
        say('✓ zone.js not found (by design) · ✓ signals wired · ✓ prerendered', 'ok');
        break;
      case 'clear':
        this.lines.set([]);
        return;
      case 'exit':
        this.close();
        return;
      default:
        say(t.notFound.replace('{cmd}', head), 'err');
    }
    this.lines.update((l) => [...l, ...out].slice(-120));
    setTimeout(() => {
      const b = this.el.querySelector('.term__body');
      if (b) b.scrollTop = b.scrollHeight;
    });
  }

  private go(path: string): void {
    setTimeout(() => {
      void this.router.navigateByUrl(this.i.link(path));
      this.close();
    }, 500);
  }
}
