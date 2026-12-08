import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Page } from './pages';
@Component({
  selector: 'vm-crumb',
  template: `<nav class="crumb" aria-label="Putanja stranice">
    <a href="/">Početna</a><span aria-hidden="true">/</span>
    @if (page.kind === 'article') {
      <a href="/vodici">Vodiči</a><span aria-hidden="true">/</span>
    }
    <span aria-current="page">{{ page.label }}</span>
  </nav>`,
})
export class Crumb {
  readonly page = inject(ActivatedRoute).snapshot.data['page'] as Page;
}
