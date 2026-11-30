import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../shared/reveal';
import { Icon } from '../shared/icon';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { SKILL_EVIDENCE, SKILL_GROUPS, SKILLS_SECONDARY } from '../data/profile';

/** Skills as dependency trees: one hub per group, each skill hangs off it by an edge that lights on hover. */
@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Reveal, Icon, Graph],
  template: `
    @let ui = i.ui().skills;
    <section class="page-head">
      <app-graph mode="band" />
      <div class="container">
        <p class="eyebrow vt-eyebrow"><span class="eyebrow__dot"></span>{{ ui.eyebrow }} · <span dir="ltr">computed(skills)</span></p>
        <h1 class="page-title vt-title">{{ ui.titleA }}<span class="accent">{{ ui.titleB }}</span></h1>
        <p class="section__lead vt-lead">{{ ui.lead }}</p>
        <p class="muted small only-fine">{{ i.sg().skills.hint }}</p>
      </div>
    </section>

    <section class="container section section--tight clusters" [attr.aria-label]="ui.groupsAria">
      @for (g of groups; track g.title.en; let first = $first; let gi = $index) {
        <div class="cluster" [class.cluster--primary]="first" appReveal>
          <h2 class="cluster__hub"><span class="cluster__hub-dot" aria-hidden="true"></span>{{ i.t(g.title) }} <span class="cluster__n mono" dir="ltr">{{ i.t(g.items).length }}</span></h2>
          <ul class="cluster__tree">
            @for (s of i.t(g.items); track s) { <li><span>{{ s }}</span></li> }
          </ul>
        </div>
      }
      <div class="cluster cluster--quiet" appReveal>
        <h2 class="cluster__hub"><span class="cluster__hub-dot" aria-hidden="true"></span>{{ i.t(secondary.title) }}</h2>
        <ul class="cluster__tree">
          @for (s of i.t(secondary.items); track s) { <li><span>{{ s }}</span></li> }
        </ul>
        @if (secondary.note) { <p class="muted small cluster__note">{{ i.t(secondary.note) }}</p> }
      </div>
    </section>

    <section class="container section" aria-labelledby="evidence-title">
      <header class="section__head" appReveal>
        <p class="eyebrow"><span class="eyebrow__dot"></span>{{ ui.evidenceEyebrow }}</p>
        <h2 id="evidence-title" class="section__title">{{ ui.evidenceTitle }}</h2>
      </header>
      <div class="edu">
        @for (e of evidence; track e.name) {
          <article class="pnode pnode--teaser" appReveal>
            <span class="pnode__port pnode__port--in" aria-hidden="true"></span>
            <div class="pnode__body">
              <h3 class="pnode__title"><a class="pnode__stretch" [routerLink]="i.link(e.href)">{{ e.name }}</a></h3>
              <p class="pnode__text">{{ i.t(e.text) }}</p>
              <span class="link-arrow" aria-hidden="true">{{ i.ui().common.caseStudy }} <app-icon name="arrow" class="icon--flip" /></span>
            </div>
          </article>
        }
      </div>
    </section>
  `,
})
export class SkillsPage {
  protected readonly i = inject(I18n);
  protected readonly groups = SKILL_GROUPS;
  protected readonly secondary = SKILLS_SECONDARY;
  protected readonly evidence = SKILL_EVIDENCE;

  constructor() {
    const seo = this.i.ui().seo.skills;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/skills' });
  }
}
