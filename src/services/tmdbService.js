import { CATALOG } from '../data/catalogData';

const TMDB_BASE = 'https://api.themoviedb.org/3';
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

const GENRE_ID_BY_FILTER = {
  movie: {
    action: 28,
    scifi: 878,
    drama: 18,
    thriller: 53,
    animation: 16,
    comedy: 35,
    horror: 27,
  },
  tv: {
    action: 10759,
    scifi: 10765,
    drama: 18,
    thriller: 9648,
    animation: 16,
    comedy: 35,
    horror: 9648,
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

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isReleased(item) {
  const dateStr = item.release_date || item.first_air_date;
  if (!dateStr) return true;
  return dateStr <= getTodayIso();
}

function normalizeTmdbItem(item, forcedType = null, lang = 'fr') {
  const rawType = forcedType || item.media_type || (item.first_air_date ? 'tv' : 'movie');
  const isAnime =
    rawType === 'anime' ||
    (rawType === 'tv' && item.genre_ids?.includes(16) && item.original_language === 'ja');
  const finalType = isAnime ? 'anime' : rawType === 'tv' ? 'tv' : 'movie';

  const dateStr = item.release_date || item.first_air_date || '';
  const year = dateStr ? Number(dateStr.slice(0, 4)) : 2024;

  return {
    id: `tmdb-${finalType}-${item.id}`,
    tmdbId: item.id,
    title: item.title || item.name || 'Sans titre',
    originalTitle: item.original_title || item.original_name || '',
    type: finalType,
    year: Number.isNaN(year) ? 2024 : year,
    rating: item.vote_average ? Number(item.vote_average.toFixed(1)) : 7.5,
    genres: item.genres
      ? item.genres.map((g) => g.name)
      : mapTmdbGenres(item.genre_ids, rawType === 'tv' ? 'tv' : 'movie', lang),
    overview:
      item.overview ||
      (lang === 'ar'
        ? 'لا يوجد ملخص متوفر حالياً.'
        : lang === 'en'
        ? 'No overview available.'
        : 'Synopsis non disponible.'),
    poster: item.poster_path
      ? `${TMDB_IMAGE_BASE}w500${item.poster_path}`
      : 'https://placehold.co/500x750/1c1c1e/f5f5f7?text=dz.cine',
    backdrop: item.backdrop_path ? `${TMDB_IMAGE_BASE}original${item.backdrop_path}` : '',
    isAuteur: (item.vote_average || 0) >= 8.0,
  };
}

async function tmdbFetch(path, params = {}, lang = 'fr') {
  const apiKey = tmdbService.getApiKey();
  if (!apiKey) return null;

  const tmdbLang = LANG_TO_TMDB[lang] || DEFAULT_TMDB_LANGUAGE;
  const searchParams = new URLSearchParams({
    api_key: apiKey,
    language: tmdbLang,
    ...params,
  });

  const res = await fetch(`${TMDB_BASE}${path}?${searchParams.toString()}`);
  if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
  return res.json();
}

export const tmdbService = {
  getApiKey: () => {
    return (import.meta.env.VITE_TMDB_API_KEY || '').trim();
  },

  hasApiKey: () => Boolean(tmdbService.getApiKey()),

  // Charge toutes les sections de la page d'accueil (À l'Affiche)
  getHomeCatalog: async (lang = 'fr') => {
    if (!tmdbService.hasApiKey()) return null;

    try {
      const [trendingMoviesRes, popularSeriesRes, animeRes, topRatedRes] = await Promise.all([
        tmdbFetch('/trending/movie/week', { page: 1 }, lang),
        tmdbFetch('/trending/tv/week', { page: 1 }, lang),
        tmdbFetch(
          '/discover/tv',
          { with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc', page: 1 },
          lang
        ),
        tmdbFetch('/movie/top_rated', { page: 1 }, lang),
      ]);

      const trendingMovies = (trendingMoviesRes?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'movie', lang));

      const seriesItems = (popularSeriesRes?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'tv', lang));

      const animeItems = (animeRes?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'anime', lang));

      const auteurItems = (topRatedRes?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'movie', lang));

      const featured = trendingMovies.find((m) => m.backdrop) || trendingMovies[0] || null;

      return {
        featured,
        trendingMovies,
        seriesItems,
        animeItems,
        auteurItems,
      };
    } catch (e) {
      console.warn('TMDB home catalog fallback:', e);
      return null;
    }
  },

  // Explore / Discover paginé par catégorie et genre
  discoverMedia: async ({ category = 'all', genre = 'all', page = 1, lang = 'fr' }) => {
    if (!tmdbService.hasApiKey()) return null;

    try {
      const today = getTodayIso();
      const sortBy = genre === 'auteur' ? 'vote_average.desc' : 'popularity.desc';
      const voteMin = genre === 'auteur' ? { 'vote_count.gte': '500' } : {};

      if (category === 'anime' || genre === 'anime') {
        const data = await tmdbFetch(
          '/discover/tv',
          {
            with_genres: '16',
            with_original_language: 'ja',
            'first_air_date.lte': today,
            sort_by: sortBy,
            page,
            ...voteMin,
          },
          lang
        );
        return {
          items: (data?.results || [])
            .filter((i) => i.poster_path && isReleased(i))
            .map((i) => normalizeTmdbItem(i, 'anime', lang)),
          totalPages: Math.min(data?.total_pages || 1, 50),
        };
      }

      if (category === 'movie') {
        const genreId = GENRE_ID_BY_FILTER.movie[genre];
        const data = await tmdbFetch(
          '/discover/movie',
          {
            'primary_release_date.lte': today,
            sort_by: sortBy,
            page,
            ...(genreId ? { with_genres: String(genreId) } : {}),
            ...voteMin,
          },
          lang
        );
        return {
          items: (data?.results || [])
            .filter((i) => i.poster_path && isReleased(i))
            .map((i) => normalizeTmdbItem(i, 'movie', lang)),
          totalPages: Math.min(data?.total_pages || 1, 50),
        };
      }

      if (category === 'tv') {
        const genreId = GENRE_ID_BY_FILTER.tv[genre];
        const data = await tmdbFetch(
          '/discover/tv',
          {
            'first_air_date.lte': today,
            sort_by: sortBy,
            page,
            ...(genreId ? { with_genres: String(genreId) } : {}),
            ...voteMin,
          },
          lang
        );
        return {
          items: (data?.results || [])
            .filter((i) => i.poster_path && isReleased(i))
            .map((i) => normalizeTmdbItem(i, 'tv', lang)),
          totalPages: Math.min(data?.total_pages || 1, 50),
        };
      }

      // category === 'all': combine movies + series for the requested page
      const movieGenreId = GENRE_ID_BY_FILTER.movie[genre];
      const tvGenreId = GENRE_ID_BY_FILTER.tv[genre];

      const [moviesData, tvData] = await Promise.all([
        tmdbFetch(
          '/discover/movie',
          {
            'primary_release_date.lte': today,
            sort_by: sortBy,
            page,
            ...(movieGenreId ? { with_genres: String(movieGenreId) } : {}),
            ...voteMin,
          },
          lang
        ),
        tmdbFetch(
          '/discover/tv',
          {
            'first_air_date.lte': today,
            sort_by: sortBy,
            page,
            ...(tvGenreId ? { with_genres: String(tvGenreId) } : {}),
            ...voteMin,
          },
          lang
        ),
      ]);

      const movies = (moviesData?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'movie', lang));
      const tv = (tvData?.results || [])
        .filter((i) => i.poster_path && isReleased(i))
        .map((i) => normalizeTmdbItem(i, 'tv', lang));

      // Interleave movies and series cleanly
      const combined = [];
      const maxLen = Math.max(movies.length, tv.length);
      for (let i = 0; i < maxLen; i++) {
        if (movies[i]) combined.push(movies[i]);
        if (tv[i]) combined.push(tv[i]);
      }

      return {
        items: combined,
        totalPages: Math.min(Math.max(moviesData?.total_pages || 1, tvData?.total_pages || 1), 50),
      };
    } catch (e) {
      console.warn('TMDB discover fallback:', e);
      return null;
    }
  },

  // Recherche de films/séries/animés
  searchMedia: async (query, lang = 'fr') => {
    if (!tmdbService.hasApiKey() || !query.trim()) {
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
      const data = await tmdbFetch(
        '/search/multi',
        { query: query.trim(), page: 1, include_adult: 'false' },
        lang
      );

      return (data?.results || [])
        .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
        .map((item) => normalizeTmdbItem(item, null, lang));
    } catch (e) {
      console.warn('TMDB search fallback to local catalog:', e);
      return CATALOG.filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));
    }
  },

  // Détails complets (durée, réalisateur, cast, saisons) pour la modale
  getMediaDetails: async (tmdbId, type = 'movie', lang = 'fr') => {
    if (!tmdbService.hasApiKey() || !tmdbId) return null;

    const endpointType = type === 'movie' ? 'movie' : 'tv';
    try {
      const data = await tmdbFetch(
        `/${endpointType}/${tmdbId}`,
        { append_to_response: 'credits' },
        lang
      );
      if (!data) return null;

      const directorObj =
        endpointType === 'movie'
          ? data.credits?.crew?.find((c) => c.job === 'Director')
          : data.created_by?.[0];

      const cast = (data.credits?.cast || []).slice(0, 5).map((c) => c.name);
      const runtimeMins =
        endpointType === 'movie' ? data.runtime : data.episode_run_time?.[0];
      const duration = runtimeMins
        ? runtimeMins >= 60
          ? `${Math.floor(runtimeMins / 60)}h ${runtimeMins % 60}m`
          : `${runtimeMins} min`
        : null;

      const seasons =
        endpointType === 'tv' && Array.isArray(data.seasons)
          ? data.seasons
              .filter((s) => s.season_number > 0)
              .map((s) => ({
                seasonNumber: s.season_number,
                name: s.name,
                episodeCount: s.episode_count,
              }))
          : undefined;

      return {
        id: `tmdb-${type}-${tmdbId}`,
        tmdbId: data.id || tmdbId,
        title: data.title || data.name || undefined,
        originalTitle: data.original_title || data.original_name || undefined,
        type,
        year: (data.release_date || data.first_air_date)
          ? Number((data.release_date || data.first_air_date).slice(0, 4))
          : undefined,
        rating: data.vote_average ? Number(data.vote_average.toFixed(1)) : undefined,
        poster: data.poster_path ? `${TMDB_IMAGE_BASE}w500${data.poster_path}` : undefined,
        backdrop: data.backdrop_path ? `${TMDB_IMAGE_BASE}original${data.backdrop_path}` : undefined,
        overview: data.overview || undefined,
        duration: duration || undefined,
        director: directorObj?.name || undefined,
        cast: cast.length > 0 ? cast : undefined,
        genres: data.genres?.length ? data.genres.map((g) => g.name) : undefined,
        seasons,
      };
    } catch {
      return null;
    }
  },

  // Recommandations / titres similaires depuis TMDB (avec repli local par genre)
  getRecommendations: async (tmdbId, type = 'movie', lang = 'fr', fallbackGenres = []) => {
    const endpointType = type === 'movie' ? 'movie' : 'tv';

    if (tmdbService.hasApiKey() && tmdbId) {
      try {
        let data = await tmdbFetch(`/${endpointType}/${tmdbId}/recommendations`, { page: 1 }, lang);
        if (!data?.results?.length) {
          data = await tmdbFetch(`/${endpointType}/${tmdbId}/similar`, { page: 1 }, lang);
        }
        const items = (data?.results || [])
          .filter((i) => i.poster_path)
          .slice(0, 12)
          .map((i) => normalizeTmdbItem(i, type === 'anime' ? 'anime' : endpointType, lang));
        if (items.length > 0) return items;
      } catch {
        // Fallback local below
      }
    }

    // Fallback catalogue local
    return CATALOG.filter(
      (item) =>
        item.tmdbId !== tmdbId &&
        (item.type === type ||
          item.genres?.some((g) => fallbackGenres.includes(g)))
    ).slice(0, 6);
  },

  // Épisodes réels d'une saison depuis TMDB
  getSeasonEpisodes: async (tmdbId, seasonNumber = 1, lang = 'fr') => {
    if (!tmdbService.hasApiKey() || !tmdbId) return null;

    try {
      const data = await tmdbFetch(`/tv/${tmdbId}/season/${seasonNumber}`, {}, lang);
      if (!data?.episodes) return null;

      return data.episodes.map((ep) => ({
        episodeNumber: ep.episode_number,
        title: ep.name || `Episode ${ep.episode_number}`,
        duration: ep.runtime ? `${ep.runtime} min` : '42 min',
        still: ep.still_path ? `${TMDB_IMAGE_BASE}w500${ep.still_path}` : '',
        overview: ep.overview || '',
      }));
    } catch {
      return null;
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
          `${TMDB_BASE}/${endpointType}/${tmdbId}/videos?api_key=${apiKey}&language=${l}`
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
