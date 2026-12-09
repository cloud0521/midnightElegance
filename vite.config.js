import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleRsvp } from './api/rsvp.js';

const escapeAttribute = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function siteUrl(value) {
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
    throw new Error('Sharing URLs must be absolute HTTPS URLs without credentials or fragments.');
  }
  return escapeAttribute(url.href);
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'MIDNIGHT_');
  const rsvpEnv = loadEnv(mode, process.cwd(), 'RSVP_');
  const mountRsvp = (server) => {
    server.middlewares.use('/api/rsvp', (request, response) => handleRsvp(request, response, rsvpEnv));
  };
  return {
    plugins: [
      react(),
      { name: 'midnight-rsvp-api', configureServer: mountRsvp, configurePreviewServer: mountRsvp },
      {
        name: 'midnight-sharing',
        transformIndexHtml(html) {
          if (env.MIDNIGHT_VISIBILITY !== 'showcase') return html;
          const canonical = siteUrl(env.MIDNIGHT_CANONICAL_URL);
          if (!canonical) throw new Error('Set MIDNIGHT_CANONICAL_URL for a public showcase build.');
          const image = siteUrl(env.MIDNIGHT_SOCIAL_IMAGE_URL);
          const tags = [
            `<link rel="canonical" href="${canonical}">`,
            `<meta property="og:url" content="${canonical}">`,
          ];
          if (image) tags.push(
            `<meta property="og:image" content="${image}">`,
            '<meta name="twitter:card" content="summary_large_image">',
          );
          return html.replace('noindex, nofollow', 'index, follow').replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
        },
      },
    ],
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) return 'react';
            if (id.includes('node_modules/@supabase')) return 'supabase';
            return undefined;
          },
        },
      },
    },
    resolve: { dedupe: ['react', 'react-dom'] },
  };
});
