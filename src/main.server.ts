import {
  BootstrapContext,
  bootstrapApplication,
} from '@angular/platform-browser';
import { mergeApplicationConfig } from '@angular/core';
import {
  provideServerRendering,
  RenderMode,
  withRoutes,
  ServerRoute,
} from '@angular/ssr';
import { App } from './app/app';
import { config } from './app/config';
import { pages } from './app/pages';
const routes = pages.map((p): ServerRoute =>
  p.path === 'kontakt'
    ? { path: p.path, renderMode: RenderMode.Server }
    : { path: p.path, renderMode: RenderMode.Prerender },
);
export default (context: BootstrapContext) =>
  bootstrapApplication(
    App,
    mergeApplicationConfig(config, {
      providers: [
        provideServerRendering(
          withRoutes([
            ...routes,
            { path: '**', renderMode: RenderMode.Server, status: 404 },
          ]),
        ),
      ],
    }),
    context,
  );
