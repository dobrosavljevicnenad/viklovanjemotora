import {
  Component,
  computed,
  inject,
  makeStateKey,
  REQUEST_CONTEXT,
  signal,
  TransferState,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Crumb } from './crumb';
import { Analytics } from './analytics';
import business from './business.json';
const delivery = makeStateKey<boolean>('prijem');
@Component({ imports: [Crumb], templateUrl: './contact.html' })
export class Contact {
  readonly business = business;
  readonly analytics = inject(Analytics);
  private state = inject(TransferState);
  private context = inject(REQUEST_CONTEXT) as { accepting?: boolean } | null;
  readonly accepting = this.state.get(
    delivery,
    this.context?.accepting === true,
  );
  readonly type =
    inject(ActivatedRoute).snapshot.queryParamMap.get('tip') || '';
  readonly busy = signal(false);
  readonly message = signal('');
  readonly sent = signal(false);
  readonly disabled = computed(
    () => this.busy() || (!this.accepting && !business.email),
  );
  private started = false;
  private key = '';
  constructor() {
    if (this.context) this.state.set(delivery, this.accepting);
  }
  changed() {
    this.key = '';
    this.sent.set(false);
    this.message.set('');
    if (!this.started) {
      this.started = true;
      this.analytics.track('form_start');
    }
  }
  async submit(event: SubmitEvent) {
    event.preventDefault();
    if (this.disabled()) return;
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const contact = String(data.get('contact') || '').trim();
    const validPhone =
      /^\+?[\d ()/-]+$/.test(contact) &&
      /^\d{6,15}$/.test(contact.replace(/\D/g, ''));
    if (!validPhone && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact)) {
      this.message.set('Unesite ispravan telefon ili e-mail.');
      form.querySelector<HTMLInputElement>('[name="contact"]')?.focus();
      return;
    }
    if (!this.accepting && business.email) {
      const body = [
        'Ime: ' + (data.get('name') || ''),
        'Kontakt: ' + contact,
        'Tip motora: ' + data.get('type'),
        'Snaga (kW): ' + (data.get('power') || ''),
        'Opis kvara: ' + data.get('fault'),
      ].join('\n');
      location.href =
        'mailto:' +
        business.email +
        '?subject=' +
        encodeURIComponent('Upit za servis elektromotora') +
        '&body=' +
        encodeURIComponent(body);
      this.message.set(
        'Dovršite slanje u aplikaciji za e-poštu. Fotografiju možete priložiti poruci.',
      );
      return;
    }
    const photo = data.get('photo');
    if (photo instanceof File && photo.size > 3 * 1024 * 1024) {
      this.message.set('Fotografija je prevelika. Izaberite datoteku do 3 MB.');
      return;
    }
    this.busy.set(true);
    this.message.set('');
    this.sent.set(false);
    try {
      this.key ||= crypto.randomUUID();
      data.set('key', this.key);
      const response = await fetch('/api/upit', {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      const result = await response.json();
      if (response.ok && result.accepted === true) {
        this.sent.set(true);
        this.message.set(
          'Upit je poslat. Odgovor ćete dobiti putem kontakta koji ste ostavili.',
        );
        this.analytics.track('generate_lead');
        form.reset();
        this.key = '';
        this.started = false;
      } else
        this.message.set(
          result.message || 'Slanje trenutno nije dostupno. Pokušajte ponovo.',
        );
    } catch {
      this.message.set(
        'Slanje nije potvrđeno. Proverite vezu i pokušajte ponovo.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
