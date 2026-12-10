import { CATALOG } from '../data/catalogData';

const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE || 'https://image.tmdb.org/t/p/';
const DEFAULT_TMDB_LANGUAGE = import.meta.env.VITE_TMDB_LANGUAGE || 'fr-FR';

const TMDB_GENRE_MAPS = {
  fr: {
    28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Crime',
    99: 'Documentaire', 18: 'Drame', 10751: 'Familial', 14: 'Fantastique',
    36: 'Histoire', 27: 'Horreur', 10402: 'Musique', 9648: 'Mystère',
    10749: 'Romance', 878: 'Science-Fiction', 53: 'Thriller', 10752: 'Guerre',
    37: 'Western', 10759: 'Action & Aventure', 10765: 'Science-Fiction & Fantastique',
  },
  en: {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
    99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy',
    36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery',
    10749: 'Romance', 878: 'Sci-Fi', 53: 'Thriller', 10752: 'War',
    37: 'Western', 10759: 'Action & Adventure', 10765: 'Sci-Fi & Fantasy',
  },
  ar: {
    28: 'أكشن', 12: 'مغامرة', 16: 'رسوم متحركة', 35: 'كوميديا', 80: 'جريمة',
    99: 'وثائقي', 18: 'دراما', 10751: 'عائلي', 14: 'فانتازيا',
    36: 'تاريخ', 27: 'رعب', 10402: 'موسيقى', 9648: 'غموض',
    10749: 'رومانسي', 878: 'خيال علمي', 53: 'إثارة', 10752: 'حرب',
    37: 'غربي', 10759: 'أكشن ومغامرة', 10765: 'خيال علمي وفانتازيا',
  },
};

const LANG_TO_TMDB = {
  fr: 'fr-FR',
  en: 'en-US',
  ar: 'ar-SA',
};

function mapTmdbGenres(genreIds = [], mediaType, lang = 'fr') {
  const map = TMDB_GENRE_MAPS[lang] || TMDB_GENRE_MAPS.fr;
  const mapped = genreIds.map((id) => map[id]).filter(Boolean);
  if (mediaType === 'tv' && genreIds.includes(16)) {
    const animeLabel = lang === 'ar' ? 'أنمي' : 'Anime';
    if (!mapped.includes(animeLabel)) mapped.push(animeLabel);
  }
  return mapped.length > 0 ? mapped : [lang === 'ar' ? 'دراما' : lang === 'en' ? 'Drama' : 'Drame'];
}

export const tmdbService = {
  getApiKey: () => {
    return (import.meta.env.VITE_TMDB_API_KEY || '').trim();
  },

  searchMedia: async (query, lang = 'fr') => {
    const apiKey = tmdbService.getApiKey();
    const tmdbLang = LANG_TO_TMDB[lang] || DEFAULT_TMDB_LANGUAGE;

    if (!apiKey || !query.trim()) {
      const q = query.toLowerCase();
      return CATALOG.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
          (m.director && m.director.toLowerCase().includes(q)) ||
          m.genres.some((g) => g.toLowerCase().includes(q))
      );
    }

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&language=${tmdbLang}&query=${encodeURIComponent(
          query
        )}&page=1&include_adult=false`
      );
      if (!res.ok) throw new Error('TMDB API error');
      const data = await res.json();

      return data.results
        .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
        .map((item) => ({
          id: `tmdb-${item.id}`,
          tmdbId: item.id,
          title: item.title || item.name,
          originalTitle: item.original_title || item.original_name,
          type: item.media_type === 'tv' ? (item.genre_ids?.includes(16) ? 'anime' : 'tv') : 'movie',
          year: new Date(item.release_date || item.first_air_date || '2023').getFullYear(),
          rating: Number(item.vote_average?.toFixed(1)) || 7.5,
          genres: mapTmdbGenres(item.genre_ids, item.media_type, lang),
          overview:
            item.overview ||
            (lang === 'ar'
              ? 'لا يوجد ملخص متوفر حالياً.'
              : lang === 'en'
              ? 'No overview available.'
              : 'Synopsis non disponible.'),
          poster: item.poster_path
            ? `${TMDB_IMAGE_BASE}w500${item.poster_path}`
            : 'https://placehold.co/500x750/12151b/ff4d2e?text=CINESTHETE',
          backdrop: item.backdrop_path ? `${TMDB_IMAGE_BASE}original${item.backdrop_path}` : '',
        }));
    } catch (e) {
      console.warn('TMDB search fallback to local catalog:', e);
      return CATALOG.filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));
    }
  },

  getTrailerUrl: async (tmdbId, type = 'movie', lang = 'fr') => {
    const apiKey = tmdbService.getApiKey();
    if (!apiKey || !tmdbId) return null;

    const endpointType = type === 'movie' ? 'movie' : 'tv';
    const primary = LANG_TO_TMDB[lang] || DEFAULT_TMDB_LANGUAGE;
    const languages = primary === 'en-US' ? ['en-US'] : [primary, 'en-US'];

    for (const l of languages) {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/${endpointType}/${tmdbId}/videos?api_key=${apiKey}&language=${l}`
        );
        if (!res.ok) continue;
        const data = await res.json();
        const video =
          data.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
          data.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
          data.results?.find((v) => v.site === 'YouTube');

        if (video?.key) {
          return `https://www.youtube-nocookie.com/embed/${video.key}`;
        }
      } catch {
        // Fallback to next language
      }
    }

    return null;
  },
};
