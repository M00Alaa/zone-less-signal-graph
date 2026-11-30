import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { Reveal } from '../shared/reveal';
import { Scramble } from '../shared/scramble';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { CASE_STUDIES } from '../data/profile';

@Component({
  selector: 'app-case-study',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Reveal, Scramble, NgOptimizedImage, Graph],
  template: `
    @let ui = i.ui().caseStudy;
    @if (study(); as s) {
      <article>
        <header class="page-head case-head">
          <app-graph mode="band" />
          <div class="container">
            <a [routerLink]="i.link('/work')" class="back-link"><app-icon name="back" [size]="16" class="icon--flip" /> {{ ui.allWork }}</a>
            <p class="eyebrow vt-eyebrow"><span class="eyebrow__dot"></span>{{ i.t(s.kicker) }}</p>
            <h1 class="page-title page-title--xl vt-title-shared" [style.--vtn]="'title-' + s.slug"><span appScramble [scrambleDuration]="700">{{ s.name }}</span></h1>
            <p class="section__lead case-head__intro vt-lead">{{ i.t(s.intro) }}</p>
            <dl class="facts">
              @for (f of s.facts; track f.label.en) {
                <div><dt>{{ i.t(f.label) }}</dt><dd>{{ i.t(f.value) }}</dd></div>
              }
            </dl>
            <div class="btn-row">
              @if (s.live) {
                <a class="btn btn--primary" [href]="s.live.href" target="_blank" rel="noopener">
                  <span>{{ i.ui().common.visit }} <span dir="ltr">{{ s.live.label }}</span></span> <app-icon name="external" [size]="16" />
                </a>
              }
              @if (s.privacyNote) {
                <p class="note"><app-icon name="lock" [size]="16" /> {{ i.t(s.privacyNote) }}</p>
              }
            </div>
          </div>
        </header>

        @if (hero(); as h) {
          <div class="container case-hero">
            <div class="window">
              <div class="window__bar" dir="ltr" aria-hidden="true"><i></i><i></i><i></i><span>{{ h.domain ?? s.slug }}</span></div>
              <img class="window__img vt-shot" [style.--vtn]="'shot-' + s.slug" [ngSrc]="h.image!" ngSrcset="640w, 1280w, 1920w"
                sizes="(max-width: 760px) 92vw, 1200px" width="1920" height="1072" [alt]="i.t(h.label)" priority />
            </div>
          </div>
        }

        <section class="container section case-body">
          @for (blk of blocks(); track blk.key; let idx = $index) {
            <div class="case-body__col" appReveal>
              <p class="case-body__idx mono" dir="ltr">{{ '0' + (idx + 1) }}</p>
              <h2 class="h3">{{ blk.title }}</h2>
              @if (blk.text) { <p>{{ blk.text }}</p> }
              @if (blk.list) {
                <ul class="ticks">
                  @for (b of blk.list; track b) { <li>{{ b }}</li> }
                </ul>
              }
              @if (blk.tags) {
                <ul class="tags tags--lg">
                  @for (t of blk.tags; track t) { <li>{{ t }}</li> }
                </ul>
                @for (l of s.extraLinks ?? []; track l.href) {
                  <p><a class="link-arrow" [href]="l.href" target="_blank" rel="noopener">{{ i.t(l.label) }} <app-icon name="external" [size]="16" /></a></p>
                }
              }
            </div>
          }
        </section>

        <section class="container section section--tight shots" [attr.aria-label]="ui.screenshotsAria">
          @for (sc of rest(); track sc.label.en) {
            <figure class="shot" appReveal>
              @if (sc.image) {
                <div class="window">
                  <div class="window__bar" dir="ltr" aria-hidden="true"><i></i><i></i><i></i><span>{{ sc.domain ?? s.slug }}</span></div>
                  <img class="window__img" [ngSrc]="sc.image" ngSrcset="640w, 1280w, 1920w" sizes="(max-width: 760px) 92vw, 560px" width="1920" height="1072" [alt]="i.t(sc.label)" />
                </div>
                <figcaption>{{ i.t(sc.label) }}</figcaption>
              } @else {
                <div class="shot__frame">
                  <div class="window__bar" aria-hidden="true" dir="ltr"><i></i><i></i><i></i><span>{{ s.slug }} · {{ sc.label.en }}</span></div>
                  <div class="shot__placeholder"><app-icon name="lock" [size]="24" /><span>{{ i.t(sc.label) }}</span></div>
                </div>
              }
            </figure>
          }
        </section>

        @if (next(); as n) {
          <nav class="container section section--tight" [attr.aria-label]="ui.next">
            <a [routerLink]="i.link('/work/' + n.slug)" class="next-case" appReveal>
              <span class="eyebrow"><span class="eyebrow__dot"></span>{{ ui.next }}</span>
              <span class="next-case__name">{{ n.name }}</span>
              <app-icon name="arrow" [size]="34" class="icon--flip" />
            </a>
          </nav>
        }
      </article>
    }
  `,
})
export class CaseStudyPage {
  protected readonly i = inject(I18n);
  readonly slug = input.required<string>();
  protected readonly study = computed(() => CASE_STUDIES.find((c) => c.slug === this.slug()));
  protected readonly hero = computed(() => this.study()?.screens.find((s) => s.image));
  protected readonly rest = computed(() => {
    const h = this.hero();
    return (this.study()?.screens ?? []).filter((s) => s !== h);
  });
  protected readonly blocks = computed(() => {
    const s = this.study();
    const ui = this.i.ui().caseStudy;
    if (!s) return [];
    return [
      { key: 'context', title: ui.context, text: this.i.t(s.context), list: null, tags: null },
      { key: 'built', title: ui.built, text: null, list: this.i.t(s.built), tags: null },
      { key: 'how', title: ui.how, text: null, list: this.i.t(s.engineering), tags: null },
      { key: 'stack', title: ui.stack, text: null, list: null, tags: s.stack },
    ];
  });
  protected readonly next = computed(() => {
    const s = this.study();
    return s ? CASE_STUDIES.find((c) => c.slug === s.next) : undefined;
  });

  constructor() {
    const seo = inject(SeoService);
    const router = inject(Router);
    effect(() => {
      const s = this.study();
      if (!s) {
        void router.navigateByUrl(this.i.link('/404'), { skipLocationChange: true });
        return;
      }
      seo.set({ title: this.i.fill(this.i.ui().seo.caseStudyTitle, { name: s.name }), description: this.i.t(s.intro), path: `/work/${s.slug}` });
    });
  }
}
