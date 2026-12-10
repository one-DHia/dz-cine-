import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  const sentinelRef = useRef(null);
  const loadingMoreRef = useRef(false);

  // Reset and load page 1 when filters, search, or language change
  useEffect(() => {
    let isMounted = true;
    const trimmedQuery = searchQuery.trim();
    setPage(1);
    loadingMoreRef.current = false;
    setLoadingMore(false);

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

    setItems(applyLocalFilters(CATALOG, selectedCategory, selectedGenre));
    setTotalPages(1);
    setLoading(false);
    return () => {
      isMounted = false;
    };
  }, [searchQuery, selectedCategory, selectedGenre, language]);

  const loadNextPage = useCallback(async () => {
    if (
      loadingMoreRef.current ||
      loading ||
      page >= totalPages ||
      searchQuery.trim().length > 0 ||
      !tmdbService.hasApiKey()
    ) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);
    const nextPage = page + 1;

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

    loadingMoreRef.current = false;
    setLoadingMore(false);
  }, [loading, page, totalPages, searchQuery, selectedCategory, selectedGenre, language]);

  // Automatic infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || searchQuery.trim().length > 0 || page >= totalPages) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: '420px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadNextPage, searchQuery, page, totalPages]);

  return (
    <div className="media-section" style={{ marginTop: 20 }}>
      <FilterBar />

      <div className="section-header" style={{ marginTop: 24 }}>
        <div className="section-title-wrap">
          <h2 className="section-title">
            {searchQuery ? t.sections.searchResults(searchQuery) : t.sections.fullCatalog}
          </h2>
          <span className="section-count">{t.sections.titlesCount(items.length)}</span>
        </div>
      </div>

      {loading ? (
        <div className="infinite-loader">
          <Loader2 size={32} className="spin" />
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
            <div ref={sentinelRef} className="infinite-loader">
              {loadingMore && (
                <>
                  <Loader2 size={22} className="spin" />
                  <span>{t.explore.loadingMore}</span>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
