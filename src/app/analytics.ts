import { Injectable, afterNextRender, signal } from '@angular/core';
import business from './business.json';
type TrackerWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};
@Injectable({ providedIn: 'root' })
export class Analytics {
  readonly available = /^G-[A-Z0-9]+$/.test(business.ga4);
  readonly enabled = signal(false);
  constructor() {
    afterNextRender(() => {
      try {
        if (this.available && localStorage.getItem('vm-statistika') === 'da')
          this.set(true);
      } catch {
        /* Storage is optional. */
      }
    });
  }
  set(allow: boolean) {
    if (!this.available) return;
    const w = window as TrackerWindow;
    this.enabled.set(allow);
    try {
      localStorage.setItem('vm-statistika', allow ? 'da' : 'ne');
    } catch {
      /* The choice still applies to this visit. */
    }
    Reflect.set(w, 'ga-disable-' + business.ga4, !allow);
    if (!allow) {
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (/^_ga($|_)/.test(name))
          for (const domain of ['', ';domain=' + location.hostname])
            document.cookie = name + '=;max-age=0;path=/' + domain;
      }
      return;
    }
    if (w.gtag) return;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      // The Google tag queue consumes each call as an Arguments object.
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', business.ga4, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
    });
    w.gtag('event', 'page_view', {
      page_location: location.origin + location.pathname,
      page_title: document.title,
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + business.ga4;
    document.head.append(script);
  }
  track(name: 'phone_click' | 'form_start' | 'generate_lead') {
    if (this.enabled())
      (window as TrackerWindow).gtag?.('event', name, {
        form_id: 'upit',
        page_location: location.origin + location.pathname,
      });
  }
}
