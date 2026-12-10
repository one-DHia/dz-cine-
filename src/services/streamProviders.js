/**
 * Service de gestion des serveurs de streaming multi-sources.
 * Inclut les sources d'origine du dépôt (vidsrc.me, vidsrc.xyz) ainsi que les miroirs et bandes-annonces TMDB.
 */

export const STREAM_SERVERS = [
  {
    id: 'server1',
    name: 'Source A (vidsrc.me)',
    tag: 'Principal',
    badge: 'Recommandé',
    description: 'Source principale HD avec sous-titres intégrés',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://vidsrc.me/embed/movie?tmdb=${tmdbId}`;
      }
      return `https://vidsrc.me/embed/tv?tmdb=${tmdbId}&sea=${season}&epi=${episode}`;
    },
  },
  {
    id: 'server2',
    name: 'Source B (vidsrc.xyz)',
    tag: 'HD',
    badge: 'Miroir',
    description: 'Source secondaire rapide (vidsrc.xyz)',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://vidsrc.xyz/embed/movie/${tmdbId}`;
      }
      return `https://vidsrc.xyz/embed/tv/${tmdbId}/${season}-${episode}`;
    },
  },
  {
    id: 'server3',
    name: 'Serveur Alpha (vidsrc.to)',
    tag: 'VOSTFR & Multi',
    badge: 'Multi',
    description: 'Flux haute vitesse avec sous-titres FR/EN intégrés',
    getUrl: (tmdbId, type, season = 1, episode = 1) => {
      if (type === 'movie') {
        return `https://vidsrc.to/embed/movie/${tmdbId}`;
      }
      return `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`;
    },
  },
  {
    id: 'server5',
    name: 'Serveur Beta (embed.su)',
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
    id: 'server6',
    name: 'Serveur Gamma (multiembed)',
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
    name: 'Bande-annonce (TMDB)',
    tag: 'Officiel',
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
