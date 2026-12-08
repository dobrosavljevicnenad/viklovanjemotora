import { Component, inject } from '@angular/core';
import { Analytics } from './analytics';
@Component({
  selector: 'vm-preferences',
  template: `<section class="preferences" aria-label="Statistika poseta">
    <h2>Statistika poseta</h2>
    <p>
      Google analitika pomaže da razumemo koje stranice dovode do upita. Izbor
      možete promeniti u podnožju.
    </p>
    <p aria-live="polite">
      Statistika je {{ a.enabled() ? 'uključena' : 'isključena' }}.
    </p>
    <button type="button" (click)="a.set(true)">Dozvoli statistiku</button>
    <button type="button" (click)="a.set(false)">Isključi statistiku</button>
  </section>`,
})
export class Preferences {
  readonly a = inject(Analytics);
}
