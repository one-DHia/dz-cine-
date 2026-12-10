import React from 'react';
import { Play, Star, Bookmark, Share2, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MediaCard({
  media,
  season = 1,
  episode = 1,
  resumeLabel = null,
  onRemoveResume = null,
}) {
  const { openModal, openShare, startPlaying, toggleWatchlist, isInWatchlist, t } = usePlayer();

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

        {/* Top Badges */}
        <div className="card-badges">
          <span className={`card-type-badge ${media.type}`}>
            {getTypeLabel(media.type)}
          </span>
          <span className="card-rating-badge">
            <Star size={10} fill="currentColor" />
            {media.rating}
          </span>
        </div>

        {/* Dismiss button for Continue Watching items */}
        {onRemoveResume && (
          <button
            type="button"
            className="card-remove-resume-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveResume();
            }}
            title={t.card.removeResume}
            aria-label={t.card.removeResume}
          >
            <X size={13} />
          </button>
        )}

        {/* Hover Overlay Actions */}
        <div className="card-overlay-actions">
          <button
            type="button"
            className="play-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              startPlaying(media, season, episode);
            }}
            title={resumeLabel || t.card.playNow}
            aria-label={resumeLabel || t.card.playNow}
          >
            <Play size={20} fill="currentColor" style={{ marginInlineStart: 2 }} />
          </button>

          <button
            type="button"
            className="btn-icon card-bookmark-btn"
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchlist(media);
            }}
            title={inWatchlist ? t.card.remove : t.card.add}
            aria-label={inWatchlist ? t.card.remove : t.card.add}
          >
            <Bookmark
              size={15}
              fill={inWatchlist ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            className="btn-icon card-bookmark-btn"
            onClick={(e) => {
              e.stopPropagation();
              openShare(media);
            }}
            title={t.modal.shareBtn}
            aria-label={t.modal.shareBtn}
          >
            <Share2 size={14} />
          </button>
        </div>

        {/* Resume pill bar */}
        {resumeLabel && (
          <div className="card-resume-bar">
            <span>{resumeLabel}</span>
          </div>
        )}
      </div>

      <div className="media-info">
        <h4 className="media-title" title={media.title}>
          {media.title}
        </h4>
        <div className="media-subinfo">
          <span>{media.year}</span>
          <span>{resumeLabel || media.genres?.[0]}</span>
        </div>
      </div>
    </div>
  );
}
