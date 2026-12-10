/**
 * Netlify Function: Dynamic Open Graph / Telegram / WhatsApp / Instagram link preview banner
 * URL: /share/:type/:id (e.g. /share/movie/693134 or /share/tv/1396)
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function handler(event) {
  const host = event.headers?.host || 'dzcinema.netlify.app';
  const origin = `https://${host}`;

  // Parse /share/movie/693134 or query params ?type=movie&id=693134
  const pathParts = (event.path || '').split('/').filter(Boolean);
  const shareIdx = pathParts.indexOf('share');
  const rawType =
    (shareIdx >= 0 ? pathParts[shareIdx + 1] : null) ||
    event.queryStringParameters?.type ||
    'movie';
  const rawId =
    (shareIdx >= 0 ? pathParts[shareIdx + 2] : null) ||
    event.queryStringParameters?.id ||
    '';

  const type = rawType === 'tv' ? 'tv' : 'movie';
  const tmdbId = String(rawId).replace(/[^0-9]/g, '');

  const fallbackBanner = `${origin}/share-banner.png`;
  let title = 'dz.cine — Films, Séries & Animés';
  let description = 'Découvrez les meilleurs films, séries et animés en streaming sur dz.cine.';
  let image = fallbackBanner;

  const apiKey = process.env.TMDB_KEY || process.env.VITE_TMDB_API_KEY || process.env.TMDB_API_KEY || '';

  if (apiKey && tmdbId) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${apiKey}&language=fr-FR`
      );
      if (res.ok) {
        const data = await res.json();
        const mediaTitle = data.title || data.name;
        const year = (data.release_date || data.first_air_date || '').slice(0, 4);
        const rating = data.vote_average ? `★ ${data.vote_average.toFixed(1)}/10` : '';

        if (mediaTitle) {
          title = `${mediaTitle}${year ? ` (${year})` : ''} — dz.cine`;
        }
        if (data.overview) {
          description = `${rating ? `${rating} • ` : ''}${data.overview.slice(0, 180)}`;
        }
        if (data.backdrop_path) {
          image = `https://image.tmdb.org/t/p/w1280${data.backdrop_path}`;
        } else if (data.poster_path) {
          image = `https://image.tmdb.org/t/p/w780${data.poster_path}`;
        }
      }
    } catch {
      // Fallback to default site Canva banner
    }
  }

  const targetUrl = tmdbId ? `${origin}/?watch=${type}-${tmdbId}` : origin;
  const canonicalShareUrl = tmdbId ? `${origin}/share/${type}/${tmdbId}` : origin;

  const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="video.other" />
    <meta property="og:site_name" content="dz.cine" />
    <meta property="og:url" content="${escapeHtml(canonicalShareUrl)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:width" content="1280" />
    <meta property="og:image:height" content="720" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <meta http-equiv="refresh" content="0;url=${escapeHtml(targetUrl)}" />
  </head>
  <body style="background:#000;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
    <p>Redirection vers dz.cine…</p>
    <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
  </body>
</html>`;

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
    body: html,
  };
}
