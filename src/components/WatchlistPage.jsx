import React from 'react';
import { Bookmark, Compass } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import MediaCard from './MediaCard';

export default function WatchlistPage() {
  const { watchlist, setCurrentTab, t } = usePlayer();

  return (
    <div className="media-section" style={{ marginTop: 24 }}>
      <div className="section-header">
        <div className="section-title-wrap">
          <span className="section-indicator" />
          <h1 className="section-title">{t.watchlistPage.title}</h1>
          <span className="section-count">({watchlist.length})</span>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="empty-state">
          <Bookmark size={48} className="empty-icon" />
          <h3 className="empty-title">{t.watchlistPage.emptyTitle}</h3>
          <p className="empty-text">{t.watchlistPage.emptyText}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setCurrentTab('home')}
          >
            <Compass size={18} />
            {t.watchlistPage.discoverBtn}
          </button>
        </div>
      ) : (
        <div className="media-grid">
          {watchlist.map((item) => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      )}
    </div>
  );
}
