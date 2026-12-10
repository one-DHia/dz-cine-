import React from 'react';
import { Play, Star, Bookmark } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MediaCard({ media, season = 1, episode = 1 }) {
  const { openModal, startPlaying, toggleWatchlist, isInWatchlist, t } = usePlayer();

  if (!media) return null;

  const inWatchlist = isInWatchlist(media.id);

  const getTypeLabel = (type) => t.types[type] || t.types.movie;

  return (
    <div className="media-card" onClick={() => openModal(media)}>
      <div className="media-poster-wrap">
        <img
          src={media.poster}
          alt={media.title}
          className="media-poster-img"
          loading="lazy"
        />

        {/* Badges */}
        <div className="card-badges">
          <span className={`card-type-badge ${media.type}`}>
            {getTypeLabel(media.type)}
          </span>
          <span className="card-rating-badge">
            <Star size={11} fill="var(--accent-green)" />
            {media.rating}
          </span>
        </div>

        {/* Hover Overlay Actions */}
        <div className="card-overlay-actions">
          <button
            type="button"
            className="play-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              startPlaying(media, season, episode);
            }}
            title={t.card.playNow}
            aria-label={t.card.playNow}
          >
            <Play size={22} fill="currentColor" style={{ marginInlineStart: 2 }} />
          </button>

          <button
            type="button"
            className="btn-icon"
            style={{ width: 36, height: 36 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchlist(media);
            }}
            title={inWatchlist ? t.card.remove : t.card.add}
            aria-label={inWatchlist ? t.card.remove : t.card.add}
          >
            <Bookmark
              size={16}
              fill={inWatchlist ? 'var(--accent-gold)' : 'none'}
              color={inWatchlist ? 'var(--accent-gold)' : '#ffffff'}
            />
          </button>
        </div>
      </div>

      <div className="media-info">
        <h4 className="media-title" title={media.title}>
          {media.title}
        </h4>
        <div className="media-subinfo">
          <span>{media.year}</span>
          <span>{media.genres?.[0]}</span>
        </div>
      </div>
    </div>
  );
}
