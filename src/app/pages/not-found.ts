import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { Icon } from '../shared/icon';
import { Graph } from '../graph/graph';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Graph],
  template: `
    @let ui = i.ui().notFound;
    <section class="page-head not-found">
      <app-graph mode="band" />
      <div class="container">
        <p class="mono accent"><span dir="ltr">error NG404: no node depends on this route</span></p>
        <h1 class="page-title vt-title">{{ ui.title }}</h1>
        <p class="section__lead">{{ ui.lead }}</p>
        <div class="btn-row">
          <a [routerLink]="i.link('/')" class="btn btn--primary"><app-icon name="back" class="icon--flip" /> <span>{{ ui.home }}</span></a>
          <a [routerLink]="i.link('/work')" class="btn btn--ghost"><span>{{ i.ui().common.viewWork }}</span></a>
        </div>
      </div>
    </section>
  `,
})
export class NotFoundPage {
  protected readonly i = inject(I18n);
  constructor() {
    const seo = this.i.ui().seo.notFound;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/404' });
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
}
