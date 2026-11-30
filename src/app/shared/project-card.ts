import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';
import { Project } from '../data/profile';
import { I18n } from '../core/i18n.service';

/**
 * A project as a graph node: an input "port", the node body, an output "port".
 * Cards with a case study share their screenshot/title with the case-study page
 * (View Transition shared-element morph via --vtn).
 */
@Component({
  selector: 'app-project-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, NgOptimizedImage],
  host: { class: 'pnode-host' },
  template: `
    @let p = project();
    @let ui = i.ui().common;
    <article class="pnode" [class.pnode--feature]="feature()" [attr.data-accent]="p.accent">
      <span class="pnode__port pnode__port--in" aria-hidden="true"></span>
      <span class="pnode__port pnode__port--out" aria-hidden="true"></span>
      <div class="pnode__media" aria-hidden="true">
        <div class="pnode__chrome" dir="ltr"><i></i><i></i><i></i><span>{{ p.urlLabel ?? p.slug }}</span></div>
        @if (p.image) {
          <img class="pnode__img vt-shot" [style.--vtn]="p.caseStudy ? 'shot-' + p.slug : null" [ngSrc]="p.image" ngSrcset="640w, 1280w"
            [sizes]="feature() ? '(max-width: 760px) 92vw, 720px' : '(max-width: 760px) 92vw, 420px'" width="1920" height="1072" alt="" />
        } @else {
          <div class="pnode__mono" dir="ltr"><span>{{ '{' }}</span>{{ initials() }}<span>{{ '}' }}</span></div>
        }
      </div>
      <div class="pnode__body">
        <p class="pnode__meta"><span class="mono" dir="ltr">{{ idx() }}</span> {{ i.t(p.type) }}@if (p.year) { · {{ p.year }} }</p>
        <h3 class="pnode__title vt-title-shared" [style.--vtn]="p.caseStudy ? 'title-' + p.slug : null">
          @if (p.caseStudy) {
            <a class="pnode__stretch" [routerLink]="i.link(p.caseStudy)">{{ i.t(p.name) }}</a>
          } @else {
            {{ i.t(p.name) }}
          }
        </h3>
        <p class="pnode__text">{{ i.t(p.summary) }}</p>
        <ul class="tags" [attr.aria-label]="ui.techStack">
          @for (t of p.stack; track t) {
            <li>{{ t }}</li>
          }
        </ul>
        <div class="pnode__actions">
          @if (p.caseStudy) {
            <span class="link-arrow" aria-hidden="true">{{ ui.readCaseStudy }} <app-icon name="arrow" class="icon--flip" /></span>
          }
          @if (p.url) {
            <a class="link-arrow link-arrow--muted pnode__live" [href]="p.url" target="_blank" rel="noopener">
              {{ ui.liveSite }}<span class="sr-only">{{ i.fill(ui.liveSiteSr, { name: i.t(p.name), type: i.t(p.type) }) }}</span> <app-icon name="external" [size]="15" />
            </a>
          }
        </div>
      </div>
    </article>
  `,
})
export class ProjectCard {
  protected readonly i = inject(I18n);
  readonly project = input.required<Project>();
  readonly index = input(0);
  readonly feature = input(false);
  protected readonly idx = computed(() => 'p' + String(this.index() + 1).padStart(2, '0'));
  protected initials(): string {
    return this.project()
      .name.en.split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
