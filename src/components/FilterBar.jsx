import React from 'react';
import { CATEGORIES, GENRES } from '../data/genres';
import { usePlayer } from '../context/PlayerContext';
import { Film, Tv, Sparkles, Clapperboard } from 'lucide-react';

export default function FilterBar() {
  const {
    currentTab,
    setCurrentTab,
    selectedCategory,
    setSelectedCategory,
    selectedGenre,
    setSelectedGenre,
    t,
  } = usePlayer();

  const handleSelectCategory = (id) => {
    setSelectedCategory(id);
    if (currentTab !== 'explore') {
      setCurrentTab('explore');
    }
  };

  const handleSelectGenre = (id) => {
    setSelectedGenre(id);
    if (currentTab !== 'explore') {
      setCurrentTab('explore');
    }
  };

  const getCategoryIcon = (id) => {
    switch (id) {
      case 'movie':
        return <Film size={15} />;
      case 'tv':
        return <Tv size={15} />;
      case 'anime':
        return <Clapperboard size={15} />;
      default:
        return <Sparkles size={15} />;
    }
  };

  return (
    <div className="filter-bar-container">
      <div className="filter-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => handleSelectCategory(cat.id)}
          >
            {getCategoryIcon(cat.id)}
            <span>{t.categories[cat.id] || cat.label}</span>
          </button>
        ))}
      </div>

      <div className="genre-pills">
        {GENRES.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`genre-pill ${selectedGenre === g.id ? 'active' : ''}`}
            onClick={() => handleSelectGenre(g.id)}
          >
            {t.genres[g.id] || g.name}
          </button>
        ))}
      </div>
    </div>
  );
}
