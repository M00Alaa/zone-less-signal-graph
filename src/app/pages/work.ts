import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ProjectCard } from '../shared/project-card';
import { Reveal } from '../shared/reveal';
import { Icon } from '../shared/icon';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { ARCHIVE, PROJECTS, ProjectKind } from '../data/profile';

type Filter = 'all' | ProjectKind;

@Component({
  selector: 'app-work',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProjectCard, Reveal, Icon, Graph],
  template: `
    @let ui = i.ui().work;
    <section class="page-head">
      <app-graph mode="band" />
      <div class="container">
        <p class="eyebrow vt-eyebrow"><span class="eyebrow__dot"></span>{{ ui.eyebrow }} · <span dir="ltr">projects()</span></p>
        <h1 class="page-title vt-title">{{ ui.titleA }}<span class="accent">{{ ui.titleB }}</span></h1>
        <p class="section__lead vt-lead">{{ ui.lead }}</p>
        <div class="filters" role="group" [attr.aria-label]="ui.filtersAria">
          <span class="filters__code mono" dir="ltr" aria-hidden="true">filter.set(</span>
          @for (f of filters; track f) {
            <button type="button" class="chip" [class.is-active]="filter() === f" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">
              {{ ui.filters[f] }} <span class="chip__count" dir="ltr">{{ count(f) }}</span>
            </button>
          }
          <span class="filters__code mono" dir="ltr" aria-hidden="true">)</span>
        </div>
      </div>
    </section>

    <section class="container section section--tight" [attr.aria-label]="ui.projectsAria">
      <div class="grid-nodes">
        @for (project of visible(); track project.slug; let idx = $index) {
          <app-project-card [project]="project" [index]="indexOf(project.slug)" />
        }
      </div>
    </section>

    <section class="container section" aria-labelledby="archive-title">
      <header class="section__head" appReveal>
        <p class="eyebrow"><span class="eyebrow__dot"></span>{{ ui.archiveEyebrow }}</p>
        <h2 id="archive-title" class="section__title">{{ ui.archiveTitle }}</h2>
        <p class="section__lead">{{ ui.archiveLead }}</p>
      </header>
      <ul class="archive" appReveal>
        @for (a of archive; track a.name; let idx = $index) {
          <li class="archive__row">
            <span class="archive__idx mono" dir="ltr">a{{ idx < 9 ? '0' : '' }}{{ idx + 1 }}</span>
            <span class="archive__name">{{ a.name }}</span>
            <span class="archive__note">{{ i.t(a.note) }}</span>
            <span class="archive__stack mono" dir="ltr">{{ a.stack }}</span>
            @if (a.url) {
              <a class="archive__link" [href]="a.url" target="_blank" rel="noopener">
                {{ i.ui().common.visit }}<span class="sr-only"> {{ a.name }} {{ i.ui().common.newTab }}</span> <app-icon name="external" [size]="15" />
              </a>
            } @else {
              <span class="archive__link" aria-hidden="true"></span>
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class WorkPage {
  protected readonly i = inject(I18n);
  protected readonly filter = signal<Filter>('all');
  protected readonly filters: readonly Filter[] = ['all', 'saas', 'website'];
  protected readonly visible = computed(() =>
    this.filter() === 'all' ? PROJECTS : PROJECTS.filter((p) => p.kind === this.filter()),
  );
  protected readonly archive = ARCHIVE;

  protected count(id: Filter): number {
    return id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.kind === id).length;
  }
  protected indexOf(slug: string): number {
    return PROJECTS.findIndex((p) => p.slug === slug);
  }

  constructor() {
    const seo = this.i.ui().seo.work;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/work' });
  }
}
