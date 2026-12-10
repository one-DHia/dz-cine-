/**
 * Netlify Function: CORS-safe image proxy strictly for image.tmdb.org
 * Allows ShareModal HTML5 Canvas to export crisp 9:16 & 16:9 PNG banners without CORS tainting.
 */

export async function handler(event) {
  const url = event.queryStringParameters?.url || '';

  if (!url.startsWith('https://image.tmdb.org/t/p/')) {
    return { statusCode: 400, body: 'Invalid image URL' };
  }

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { statusCode: res.status, body: 'Upstream error' };
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return {
      statusCode: 200,
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=86400',
      },
      body: base64,
      isBase64Encoded: true,
    };
  } catch {
    return { statusCode: 502, body: 'Failed to fetch image' };
  }
}
