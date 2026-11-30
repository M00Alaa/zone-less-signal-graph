import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { Scramble } from '../shared/scramble';
import { Typed } from '../shared/typed';
import { Magnetic } from '../shared/magnetic';
import { CountUp } from '../shared/count-up';
import { Reveal } from '../shared/reveal';
import { ProjectCard } from '../shared/project-card';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { SignalBus } from '../core/bus';
import { PROFILE, PROJECTS, SITE, STATS } from '../data/profile';

/** Named signals floating in the hero graph. */
const LABELS = ['signal(name)', 'computed(role)', 'effect(render)', 'input(project)', 'linkedSignal(tz)', 'resource(cv)', 'toSignal(api$)'];

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Scramble, Typed, Magnetic, CountUp, Reveal, ProjectCard, Graph],
  template: `
    @let ui = i.ui().home;
    @let c = i.ui().common;
    @let sg = i.sg();
    <section class="hero" aria-labelledby="hero-title" (pointerdown)="fire($event)">
      <app-graph [labels]="labels" />
      <div class="container hero__inner">
        <p class="status-pill vt-status">
          <span class="status-pill__dot" aria-hidden="true"></span>
          {{ ui.status }} <span dir="ltr">({{ p.timezone }})</span>
        </p>
        <p class="hero__code vt-code" dir="ltr">
          <span class="tk-k">const</span>&nbsp;<span class="tk-v">me</span>&nbsp;=&nbsp;<span class="tk-f">signal</span>(<app-typed class="tk-s" [text]="quoted()" [delay]="350" />);
        </p>
        <h1 id="hero-title" class="hero__name vt-name">
          @for (w of nameWords(); track $index) {
            <span class="hero__word" [style.--i]="$index"><span>{{ w }}</span></span>
          }
        </h1>
        <p class="hero__role vt-role">
          <span class="hero__computed" dir="ltr" aria-hidden="true">{{ sg.hero.computes }}</span>
          <span class="hero__arrow" aria-hidden="true"></span>
          <strong [appScramble]="pulseId()" [scrambleDelay]="pulseId() ? 0 : 900">{{ i.t(p.role) }}</strong>
        </p>
        <p class="hero__slogan">{{ sg.hero.slogan }}</p>
        <p class="hero__tagline">{{ i.t(p.tagline) }}</p>
        <div class="btn-row vt-cta">
          <a [routerLink]="i.link('/work')" class="btn btn--primary" appMagnetic><span>{{ c.viewWork }}</span> <app-icon name="arrow" class="icon--flip" /></a>
          <a [href]="cv" class="btn btn--ghost" download appMagnetic><app-icon name="download" /> <span>{{ c.downloadCv }}</span></a>
          <a [routerLink]="i.link('/contact')" class="btn btn--text" appMagnetic><span>{{ c.getInTouch }}</span></a>
        </div>
      </div>

      <aside class="inspector" [attr.aria-label]="sg.hero.inspector">
        <p class="inspector__head"><span class="inspector__live"></span>{{ sg.hero.inspector }}</p>
        <dl>
          <div><dt>{{ sg.hero.zone }}</dt><dd dir="ltr" class="tk-k">null</dd></div>
          <div><dt>{{ sg.hero.cd }}</dt><dd>{{ sg.hero.cdValue }}</dd></div>
          <div><dt>{{ sg.hero.nodes }}</dt><dd dir="ltr">{{ bus.nodes() || '—' }}</dd></div>
          <div><dt>{{ sg.hero.rerendered }}</dt><dd dir="ltr" class="accent">{{ bus.rerendered() }}</dd></div>
        </dl>
      </aside>

      <div class="hero__foot container">
        <p class="hero__hint"><span class="hero__hint-dot" aria-hidden="true"></span><span class="only-fine">{{ sg.hero.fire }}</span><span class="only-touch">{{ sg.hero.fireTouch }}</span></p>
        <a class="hero__scroll" href="#stats" [attr.aria-label]="sg.hero.scroll"><span aria-hidden="true">{{ sg.hero.scroll }}</span><i aria-hidden="true"></i></a>
      </div>
    </section>

    <section id="stats" class="container stats" [attr.aria-label]="ui.statsAria">
      <p class="eyebrow stats__eyebrow"><span class="eyebrow__dot"></span><span dir="ltr">readonly</span> · {{ ui.statsAria }}</p>
      <div class="stats__wire" aria-hidden="true"><i></i></div>
      <div class="stats__grid">
        @for (s of stats; track s.value) {
          <div class="stat" appReveal>
            <span class="stat__node" aria-hidden="true"></span>
            <app-count-up class="stat__num" [value]="s.value" [suffix]="s.suffix" />
            <p class="stat__label">{{ i.t(s.label) }}</p>
          </div>
        }
      </div>
    </section>

    <section class="container section" aria-labelledby="featured-title">
      <header class="section__head" appReveal>
        <p class="eyebrow"><span class="eyebrow__dot"></span>{{ ui.featuredEyebrow }} · <span dir="ltr">{{ sg.sections.work }}</span></p>
        <h2 id="featured-title" class="section__title">{{ ui.featuredTitle }}</h2>
        <p class="section__lead">{{ ui.featuredLead }}</p>
      </header>
      <div class="featured">
        @for (project of featured; track project.slug; let idx = $index) {
          <app-project-card [project]="project" [index]="idx" [feature]="idx === 0" appReveal />
        }
        <article class="pnode pnode--teaser" appReveal>
          <span class="pnode__port pnode__port--in" aria-hidden="true"></span>
          <div class="pnode__body">
            <p class="pnode__meta"><span class="mono" dir="ltr">p03</span> {{ ui.teaserEyebrow }}</p>
            <h3 class="pnode__title vt-title-shared" style="--vtn: title-el-eshaam">
              <a class="pnode__stretch" [routerLink]="i.link('/work/el-eshaam')">El-Eshaam</a>
            </h3>
            <p class="pnode__text">{{ ui.teaserText }}</p>
            <ul class="modules" [attr.aria-label]="ui.teaserModulesAria" dir="ltr">
              <li>users-and-companies.module</li>
              <li>inspections.workflow</li>
              <li>stakeholder-filters.dashboard</li>
              <li>chat.feature</li>
            </ul>
            <span class="link-arrow" aria-hidden="true">{{ c.readCaseStudy }} <app-icon name="arrow" class="icon--flip" /></span>
          </div>
        </article>
      </div>
      <div class="section__more" appReveal>
        <a [routerLink]="i.link('/work')" class="btn btn--ghost" appMagnetic><span>{{ ui.allProjects }}</span> <app-icon name="arrow" class="icon--flip" /></a>
      </div>
    </section>

    <section class="container section" aria-labelledby="how-title">
      <header class="section__head" appReveal>
        <p class="eyebrow"><span class="eyebrow__dot"></span>{{ ui.howEyebrow }} · <span dir="ltr">{{ sg.sections.how }}</span></p>
        <h2 id="how-title" class="section__title">{{ ui.howTitle }}</h2>
      </header>
      <ol class="chain">
        @for (h of ui.how; track h.slug; let idx = $index) {
          <li class="chain__node" appReveal [style.--d]="idx">
            <span class="chain__idx mono" dir="ltr">0{{ idx + 1 }}</span>
            <h3>{{ h.title }}</h3>
            <p>{{ h.text }}</p>
            <a [routerLink]="i.link('/work/' + h.slug)" class="link-arrow">{{ h.link }} <app-icon name="arrow" class="icon--flip" /></a>
          </li>
        }
      </ol>
    </section>

    <section class="container section effect" aria-labelledby="effect-title">
      <header class="section__head" appReveal>
        <p class="eyebrow"><span class="eyebrow__dot"></span><span dir="ltr">{{ sg.sections.effect }}</span></p>
        <h2 id="effect-title" class="section__title">{{ sg.sections.effectTitle }}</h2>
        <p class="section__lead">{{ sg.sections.effectLead }}</p>
      </header>
      <div class="effect__grid">
        <div class="effect__code-wrap">
          <pre class="effect__code" dir="ltr" aria-hidden="true" ngPreserveWhitespaces><code><span class="tk-f">effect</span>(() =&gt; {{ '{' }}
  <span class="tk-f">render</span>({{ '{' }}
@for (f of facts(); track f.key; let idx = $index) {<span class="effect__line" [class.is-on]="active() === idx">    <span class="tk-v">{{ f.key }}</span>: <span class="tk-s">'{{ f.value }}'</span>,</span>
}  {{ '}' }});
{{ '}' }});</code></pre>
        </div>
        <dl class="effect__out">
          <p class="effect__label mono" aria-hidden="true">{{ sg.sections.rendered }}</p>
          @for (f of facts(); track f.key; let idx = $index) {
            <div class="effect__row" [class.is-on]="active() === idx" [attr.data-idx]="idx">
              <dt>{{ f.label }}</dt>
              <dd>{{ f.value }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
})
export class HomePage {
  protected readonly i = inject(I18n);
  protected readonly bus = inject(SignalBus);
  protected readonly p = PROFILE;
  protected readonly cv = SITE.cvPath;
  protected readonly stats = STATS;
  protected readonly labels = LABELS;
  protected readonly featured = PROJECTS.filter((x) => x.slug === 'vult' || x.slug === 'mawhoob');
  protected readonly nameWords = computed(() => this.i.t(this.p.name).split(' '));
  protected readonly quoted = computed(() => `'${this.i.t(this.p.name)}'`);
  protected readonly pulseId = computed(() => this.bus.pulse()?.id ?? 0);
  protected readonly active = signal(0);
  /** Keys of the effect() code always come from the English labels. */
  private readonly enKeys = ['focus', 'experience', 'workingMode', 'timeZone', 'languages', 'education'];
  protected readonly facts = computed(() =>
    this.i.ui().about.facts.map((f, k) => ({ key: this.enKeys[k] ?? 'fact' + k, label: f.label, value: f.value })),
  );

  constructor() {
    const seo = this.i.ui().seo.home;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/' });
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const rows = Array.from(host.querySelectorAll<HTMLElement>('.effect__row'));
      if (!rows.length || !('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) this.active.set(Number((e.target as HTMLElement).dataset['idx']));
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      rows.forEach((r) => io.observe(r));
      destroy.onDestroy(() => io.disconnect());
    });
  }

  /** Click / tap anywhere in the hero: fire a signal (not when using a link or button). */
  protected fire(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest('a, button, input, .inspector')) return;
    this.bus.fire(e.clientX, e.clientY);
  }
}
