import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Reveal } from '../shared/reveal';
import { Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { PROFILE, SITE } from '../data/profile';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Reveal, Icon, Magnetic, NgOptimizedImage, Graph],
  template: `
    @let ui = i.ui().about;
    <section class="page-head">
      <app-graph mode="band" />
      <div class="container about">
        <div class="about__copy">
          <p class="eyebrow vt-eyebrow"><span class="eyebrow__dot"></span>{{ ui.eyebrow }} · <span dir="ltr">whoami</span></p>
          <h1 class="page-title vt-title">{{ ui.titleA }}<span class="accent">{{ ui.titleB }}</span></h1>
          <p class="section__lead vt-lead">{{ ui.lead }}</p>
          <p>{{ ui.p1 }}</p>
          <p>{{ ui.p2a }}<strong>{{ ui.p2strong }}</strong>{{ i.fill(ui.p2b, { location: i.t(p.location), tz: p.timezone }) }}</p>
          <div class="btn-row">
            <a [routerLink]="i.link('/experience')" class="btn btn--primary" appMagnetic><span>{{ ui.seeExperience }}</span> <app-icon name="arrow" class="icon--flip" /></a>
            <a [href]="cv" class="btn btn--ghost" download appMagnetic><app-icon name="download" /> <span>{{ i.ui().common.downloadCv }}</span></a>
          </div>
        </div>

        <figure class="portrait">
          <div class="portrait__frame">
            <img class="portrait__img" [ngSrc]="p.photo" ngSrcset="480w, 960w" sizes="(max-width: 860px) 80vw, 400px" width="960" height="1200"
              [loaderParams]="{ fallback: 960 }" [alt]="i.t(p.name)" priority />
            <span class="portrait__scan" aria-hidden="true"></span>
            <span class="portrait__corner portrait__corner--a" aria-hidden="true"></span>
            <span class="portrait__corner portrait__corner--b" aria-hidden="true"></span>
          </div>
          <figcaption class="mono" dir="ltr">signal('{{ i.t(p.name) }}') <span class="accent">●</span> live</figcaption>
        </figure>
      </div>
    </section>

    <section class="container section section--tight" aria-labelledby="facts-title">
      <h2 id="facts-title" class="sr-only">{{ ui.factsTitle }}</h2>
      <dl class="facts facts--grid" appReveal>
        @for (f of ui.facts; track f.label) {
          <div><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
        }
      </dl>
    </section>

    <section class="container section" aria-labelledby="name-title">
      <div class="zone-note" appReveal>
        <h2 id="name-title" class="zone-note__title mono"><span dir="ltr"><s class="zone-note__strike">zone</s>-less?</span></h2>
        <p>{{ ui.zoneText }}</p>
      </div>
    </section>
  `,
})
export class AboutPage {
  protected readonly i = inject(I18n);
  protected readonly p = PROFILE;
  protected readonly cv = SITE.cvPath;

  constructor() {
    const seo = this.i.ui().seo.about;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/about' });
  }
}
