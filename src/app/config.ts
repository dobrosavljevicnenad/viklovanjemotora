import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withNoHttpTransferCache,
} from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { pages, missing, Page } from './pages';
import { Seo } from './seo';
function component(page: Page) {
  switch (page.kind) {
    case 'home':
      return () => import('./home').then((m) => m.Home);
    case 'contact':
      return () => import('./contact').then((m) => m.Contact);
    default:
      return () => import('./reading').then((m) => m.Reading);
  }
}
export const config: ApplicationConfig = {
  providers: [
    provideRouter([
      ...pages.map((page) => ({
        path: page.path,
        pathMatch: 'full' as const,
        data: { page },
        loadComponent: component(page),
      })),
      {
        path: '**',
        data: { page: missing },
        loadComponent: component(missing),
      },
    ]),
    provideClientHydration(withNoHttpTransferCache()),
    { provide: TitleStrategy, useClass: Seo },
  ],
};
