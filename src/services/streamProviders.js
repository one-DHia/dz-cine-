/**
 * Service de gestion des serveurs de streaming multi-sources.
 * Fournit des flux haute définition avec sous-titres intégrés (VOSTFR, VF, Multi-langues).
 */

export const STREAM_SERVERS = [
  {
    id: 'server1',
    name: 'Serveur Alpha (HD)',
    tag: 'VOSTFR & Multi',
    badge: 'Recommandé',
    description: 'Flux haute vitesse avec sous-titres FR/EN intégrés',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://vidsrc.to/embed/movie/${tmdbId}`;
      }
      return `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`;
    },
  },
  {
    id: 'server2',
    name: 'Serveur Beta (Ultra HD)',
    tag: 'VF & VOSTFR',
    badge: 'Ultra HD',
    description: 'Serveur rapide avec sélection audio et sous-titres',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://embed.su/embed/movie/${tmdbId}`;
      }
      return `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`;
    },
  },
  {
    id: 'server3',
    name: 'Serveur Gamma (Miroir)',
    tag: 'Multi-langues',
    badge: 'Secours',
    description: 'Miroir international direct avec pistes multi-langues',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
      }
      return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
    },
  },
  {
    id: 'server4',
    name: 'Serveur Delta (Bande-annonce TMDB)',
    tag: 'Bande-Annonce',
    badge: 'Direct',
    description: 'Bande-annonce officielle récupérée via TMDB / YouTube',
    getUrl: (_tmdbId, _type, _season = 1, _episode = 1, customTrailer = null) => {
      if (!customTrailer) return null;
      return customTrailer.includes('?')
        ? `${customTrailer}&autoplay=1&rel=0`
        : `${customTrailer}?autoplay=1&rel=0`;
    },
  },
];

export function getStreamUrl({ tmdbId, type = 'movie', season = 1, episode = 1, serverId = 'server1', customTrailer = null }) {
  const server = STREAM_SERVERS.find((s) => s.id === serverId) || STREAM_SERVERS[0];
  return server.getUrl(tmdbId, type, season, episode, customTrailer);
}
