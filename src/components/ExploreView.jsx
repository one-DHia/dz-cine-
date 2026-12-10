import React, { useState, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { CATALOG } from '../data/catalogData';
import { tmdbService } from '../services/tmdbService';
import MediaCard from './MediaCard';
import FilterBar from './FilterBar';
import { Search, Loader2 } from 'lucide-react';

export default function ExploreView() {
  const { searchQuery, selectedCategory, selectedGenre, language, t } = usePlayer();
  const [items, setItems] = useState(CATALOG);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const applyFilters = (source) => {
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
    };

    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery.length === 0) {
      setItems(applyFilters(CATALOG));
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setLoading(true);
    const debounceId = setTimeout(async () => {
      const results = await tmdbService.searchMedia(trimmedQuery, language);
      if (isMounted) {
        setItems(applyFilters(results));
        setLoading(false);
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(debounceId);
    };
  }, [searchQuery, selectedCategory, selectedGenre, language]);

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
        <div className="media-grid">
          {items.map((item) => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      )}
    </div>
  );
}
