import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'products/all', renderMode: RenderMode.Prerender },
  { path: 'products/:categorySlug', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Server },
];
