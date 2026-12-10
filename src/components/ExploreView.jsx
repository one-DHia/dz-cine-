import React, { useState, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { CATALOG } from '../data/catalogData';
import { tmdbService } from '../services/tmdbService';
import MediaCard from './MediaCard';
import FilterBar from './FilterBar';
import { Search, Loader2 } from 'lucide-react';

function applyLocalFilters(source, selectedCategory, selectedGenre) {
  let filtered = [...source];

  if (selectedCategory !== 'all') {
    filtered = filtered.filter((item) => item.type === selectedCategory);
  }

  if (selectedGenre !== 'all') {
    const genreKeywords = {
      action: ['action', 'أكشن'],
      scifi: ['science-fiction', 'sci-fi', 'خيال علمي'],
      drama: ['drame', 'drama', 'دراما'],
      thriller: ['thriller', 'إثارة'],
      animation: ['animation', 'رسوم متحركة'],
      anime: ['anime', 'أنمي'],
      comedy: ['comédie', 'comedy', 'كوميديا'],
      horror: ['horreur', 'horror', 'رعب'],
      auteur: ['auteur'],
    };

    const keywords = genreKeywords[selectedGenre];
    if (selectedGenre === 'auteur') {
      filtered = filtered.filter((item) => item.isAuteur);
    } else if (selectedGenre === 'anime') {
      filtered = filtered.filter(
        (item) =>
          item.type === 'anime' ||
          item.genres?.some((g) => keywords.some((k) => g.toLowerCase().includes(k)))
      );
    } else if (keywords) {
      filtered = filtered.filter((item) =>
        item.genres?.some((g) => keywords.some((k) => g.toLowerCase().includes(k)))
      );
    }
  }

  return filtered;
}

export default function ExploreView() {
  const { searchQuery, selectedCategory, selectedGenre, language, t } = usePlayer();
  const [items, setItems] = useState(CATALOG);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Reset and fetch page 1 when filters, search, or language change
  useEffect(() => {
    let isMounted = true;
    const trimmedQuery = searchQuery.trim();
    setPage(1);

    if (trimmedQuery.length > 0) {
      setLoading(true);
      const debounceId = setTimeout(async () => {
        const results = await tmdbService.searchMedia(trimmedQuery, language);
        if (isMounted) {
          setItems(applyLocalFilters(results, selectedCategory, selectedGenre));
          setTotalPages(1);
          setLoading(false);
        }
      }, 300);

      return () => {
        isMounted = false;
        clearTimeout(debounceId);
      };
    }

    // No search query: fetch live TMDB Discover catalog if API key is present
    if (tmdbService.hasApiKey()) {
      setLoading(true);
      tmdbService
        .discoverMedia({
          category: selectedCategory,
          genre: selectedGenre,
          page: 1,
          lang: language,
        })
        .then((res) => {
          if (!isMounted) return;
          if (res?.items?.length) {
            setItems(res.items);
            setTotalPages(res.totalPages || 1);
          } else {
            setItems(applyLocalFilters(CATALOG, selectedCategory, selectedGenre));
            setTotalPages(1);
          }
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }

    // Offline / no API key fallback
    setItems(applyLocalFilters(CATALOG, selectedCategory, selectedGenre));
    setTotalPages(1);
    setLoading(false);
    return () => {
      isMounted = false;
    };
  }, [searchQuery, selectedCategory, selectedGenre, language]);

  const handleLoadMore = async () => {
    if (loadingMore || page >= totalPages || !tmdbService.hasApiKey()) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    const res = await tmdbService.discoverMedia({
      category: selectedCategory,
      genre: selectedGenre,
      page: nextPage,
      lang: language,
    });
    if (res?.items?.length) {
      setItems((prev) => {
        const seen = new Set(prev.map((i) => i.id));
        const uniqueNew = res.items.filter((i) => !seen.has(i.id));
        return [...prev, ...uniqueNew];
      });
      setPage(nextPage);
    }
    setLoadingMore(false);
  };

  return (
    <div className="media-section" style={{ marginTop: 20 }}>
      <FilterBar />

      <div className="section-header" style={{ marginTop: 24 }}>
        <div className="section-title-wrap">
          <span className="section-indicator" />
          <h2 className="section-title">
            {searchQuery ? t.sections.searchResults(searchQuery) : t.sections.fullCatalog}
          </h2>
          <span className="section-count">{t.sections.titlesCount(items.length)}</span>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', color: 'var(--accent-gold)' }}>
          <Loader2 size={36} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <Search size={48} className="empty-icon" />
          <h3 className="empty-title">{t.explore.emptyTitle}</h3>
          <p className="empty-text">{t.explore.emptyText}</p>
        </div>
      ) : (
        <>
          <div className="media-grid">
            {items.map((item) => (
              <MediaCard key={item.id} media={item} />
            ))}
          </div>

          {!searchQuery.trim() && page < totalPages && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>{t.explore.loadingMore}</span>
                  </>
                ) : (
                  <span>{t.explore.loadMore}</span>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
