// The web app manifest (DESIGN.md 9.3), built from the site's base so a move of host changes nothing here.
import type { APIRoute } from 'astro';
import { url } from '../lib/url';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        name: 'Estonian CI: graded Estonian texts',
        short_name: 'Estonian CI',
        description: 'Short graded Estonian texts with audio for comprehensible input, from A2 to B1.',
        lang: 'en',
        id: url(),
        start_url: url(),
        scope: url(),
        display: 'standalone',
        background_color: '#fbfaf7',
        theme_color: '#0f5ca8',
        icons: [
          { src: url('icons/icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: url('icons/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: url('icons/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
