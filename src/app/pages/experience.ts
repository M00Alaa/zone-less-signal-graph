import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../shared/reveal';
import { Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { EDUCATION, EXPERIENCE, SITE } from '../data/profile';

/** Timeline drawn as a signal wire that fills as you scroll (CSS scroll-driven animations, no JS). */
@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Reveal, Icon, Magnetic, Graph],
  template: `
    @let ui = i.ui().experience;
    <section class="page-head">
      <app-graph mode="band" />
      <div class="container">
        <p class="eyebrow vt-eyebrow"><span class="eyebrow__dot"></span>{{ ui.eyebrow }} · <span dir="ltr">history()</span></p>
        <h1 class="page-title vt-title">{{ ui.titleA }}<span class="accent">{{ ui.titleB }}</span></h1>
        <p class="section__lead vt-lead">{{ ui.lead }}</p>
        <a class="btn btn--ghost" [href]="cv" download appMagnetic><app-icon name="download" /> <span>{{ ui.downloadFull }}</span></a>
      </div>
    </section>

    <section class="container section section--tight" [attr.aria-label]="ui.historyAria">
      <p class="wire-hint mono" aria-hidden="true">{{ i.sg().experience.wire }}</p>
      <ol class="wire">
        @for (job of jobs; track job.period.en) {
          <li class="wire__item">
            <span class="wire__node" aria-hidden="true"></span>
            <div class="wire__meta">
              <p class="mono wire__period">{{ i.t(job.period) }}</p>
              <p class="wire__where"><app-icon name="pin" [size]="14" /> {{ i.t(job.where) }}</p>
            </div>
            <div class="wire__card">
              <h2 class="wire__title">{{ i.t(job.role) }} <span class="muted">·</span> <span class="accent">{{ i.t(job.company) }}</span></h2>
              <p>{{ i.t(job.summary) }}</p>
              @if (i.t(job.bullets).length) {
                <ul class="ticks">
                  @for (b of i.t(job.bullets); track b) { <li>{{ b }}</li> }
                </ul>
              }
              <ul class="tags" [attr.aria-label]="i.ui().common.techStack">
                @for (t of job.stack; track t) { <li>{{ t }}</li> }
              </ul>
              @if (job.links) {
                <div class="pnode__actions">
                  @for (l of job.links; track l.href) {
                    <a class="link-arrow" [routerLink]="i.link(l.href)">{{ i.t(l.label) }} <app-icon name="arrow" class="icon--flip" /></a>
                  }
                </div>
              }
            </div>
          </li>
        }
      </ol>
    </section>

    <section class="container section" aria-labelledby="edu-title">
      <h2 id="edu-title" class="section__title" appReveal>{{ ui.education }}</h2>
      <div class="edu">
        @for (e of education; track e.title.en) {
          <div class="edu__item" appReveal>
            <p class="mono wire__period">{{ i.t(e.period) }}</p>
            <h3>{{ i.t(e.title) }}</h3>
            <p class="muted">{{ i.t(e.note) }}</p>
          </div>
        }
      </div>
    </section>
  `,
})
export class ExperiencePage {
  protected readonly i = inject(I18n);
  protected readonly jobs = EXPERIENCE;
  protected readonly education = EDUCATION;
  protected readonly cv = SITE.cvPath;

  constructor() {
    const seo = this.i.ui().seo.experience;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/experience' });
  }
}
