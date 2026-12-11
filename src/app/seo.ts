import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Page, origin, brand } from './pages';
import business from './business.json';

@Injectable()
export class Seo extends TitleStrategy {
  private doc = inject(DOCUMENT);
  private meta = inject(Meta);
  private title = inject(Title);
  override updateTitle(state: RouterStateSnapshot) {
    const page = state.root.firstChild?.data['page'] as Page | undefined;
    if (!page) return;
    const url = origin + '/' + page.path;
    const title = page.title + ' | viklovanjemotora.rs';
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: page.description });
    const absent = page.kind === 'missing';
    this.meta.updateTag({
      name: 'robots',
      content: absent ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    });
    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (absent) link?.remove();
    else {
      if (!link) {
        link = this.doc.createElement('link');
        link.rel = 'canonical';
        this.doc.head.appendChild(link);
      }
      link.href = url;
    }
    const image = origin + '/media/bakarni-namotaji-statora.jpg';
    const imageAlt = 'Prikaz statora elektromotora sa bakarnim namotajima';
    const social = {
      'og:site_name': brand,
      'og:title': title,
      'og:description': page.description,
      'og:type': page.kind === 'article' ? 'article' : 'website',
      'og:locale': 'sr_RS',
      'og:image': image,
      'og:image:type': 'image/jpeg',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': imageAlt,
    };
    for (const [property, content] of Object.entries(social))
      this.meta.updateTag({ property, content });
    if (absent) this.meta.removeTag('property="og:url"');
    else this.meta.updateTag({ property: 'og:url', content: url });
    for (const [name, content] of Object.entries({
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': page.description,
      'twitter:image': image,
      'twitter:image:alt': imageAlt,
    }))
      this.meta.updateTag({ name, content });
    if (business.searchConsole)
      this.meta.updateTag({
        name: 'google-site-verification',
        content: business.searchConsole,
      });
    this.doc.getElementById('structured-data')?.remove();
    if (absent) return;
    const orgId = origin + '/#organizacija';
    const local = business.name && business.city;
    const org = {
      '@type': local ? ['Organization', 'LocalBusiness'] : 'Organization',
      '@id': orgId,
      name: business.name || brand,
      url: origin + '/',
      logo: origin + '/media/logo-motora.png',
      foundingDate: business.founded,
      email: business.email,
      taxID: business.pib,
      ...(business.phone && { telephone: business.phone }),
      ...(local && {
        address: {
          '@type': 'PostalAddress',
          ...(business.street && { streetAddress: business.street }),
          addressLocality: business.city,
          ...(business.postalCode && { postalCode: business.postalCode }),
          addressCountry: 'RS',
        },
      }),
    };
    const graph: object[] = [
      org,
      {
        '@type': 'WebSite',
        '@id': origin + '/#sajt',
        url: origin + '/',
        name: brand,
        inLanguage: 'sr-Latn',
        publisher: { '@id': orgId },
      },
    ];
    if (page.kind === 'home')
      graph.push({
        '@type': 'WebPage',
        '@id': url + '#stranica',
        url,
        isPartOf: { '@id': origin + '/#sajt' },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          contentUrl: image,
          width: 1200,
          height: 630,
        },
      });
    if (page.path) {
      const crumbs = [{ name: 'Početna', item: origin + '/' }];
      if (page.kind === 'article')
        crumbs.push({ name: 'Vodiči', item: origin + '/vodici' });
      crumbs.push({ name: page.label, item: url });
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          ...c,
        })),
      });
    }
    if (['home', 'service'].includes(page.kind))
      graph.push({
        '@type': 'Service',
        name:
          page.kind === 'home'
            ? 'Viklovanje elektromotora'
            : 'Servis elektromotora',
        url,
        provider: { '@id': orgId },
      });
    if (page.kind === 'article')
      graph.push({
        '@type': 'Article',
        headline: page.title,
        description: page.description,
        mainEntityOfPage: url,
        inLanguage: 'sr-Latn',
        author: {
          '@type': 'Organization',
          name: business.name || brand,
          url: origin + '/',
        },
        publisher: { '@id': orgId },
        image,
        datePublished: '2026-12-08T12:00:00+01:00',
      });
    const script = this.doc.createElement('script');
    script.id = 'structured-data';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replace(/</g, '\\u003c');
    this.doc.head.appendChild(script);
  }
}
