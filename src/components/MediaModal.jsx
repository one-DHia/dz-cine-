import React, { useState, useEffect } from 'react';
import { X, Play, Bookmark, Star } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MediaModal() {
  const { activeModalMedia, closeModal, startPlaying, toggleWatchlist, isInWatchlist, t } = usePlayer();
  const [selectedSeason, setSelectedSeason] = useState(1);

  useEffect(() => {
    setSelectedSeason(1);
  }, [activeModalMedia]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeModal]);

  if (!activeModalMedia) return null;

  const media = activeModalMedia;
  const inWatchlist = isInWatchlist(media.id);
  const isSeriesOrAnime = media.type === 'tv' || media.type === 'anime';

  const currentSeasonData =
    media.seasons?.find((s) => s.seasonNumber === selectedSeason) || media.seasons?.[0];
  const episodes = currentSeasonData?.episodes || t.modal.fallbackEpisodes;

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeModal}
          aria-label={t.modal.close}
        >
          <X size={20} />
        </button>

        <div className="modal-body">
          <div className="modal-hero">
            <img
              src={media.backdrop || media.poster}
              alt={media.title}
              className="modal-hero-img"
            />
            <div className="modal-hero-gradient" />
          </div>

          <div className="modal-content-grid">
            <div className="modal-poster">
              <img src={media.poster} alt={media.title} />
            </div>

            <div className="modal-info">
              <div className="modal-badges">
                <span className="badge-rating">
                  <Star size={13} fill="var(--accent-green)" />
                  {media.rating} / 10
                </span>
                <span className={`card-type-badge ${media.type}`}>
                  {t.types[media.type] || t.types.movie}
                </span>
                <span className="genre-tag">{media.year}</span>
                {media.duration && <span className="genre-tag">{media.duration}</span>}
              </div>

              <h2 className="modal-title">{media.title}</h2>
              {media.originalTitle && media.originalTitle !== media.title && (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 12, fontStyle: 'italic' }}>
                  {t.modal.originalTitle} : {media.originalTitle}
                </div>
              )}

              <p className="modal-synopsis">{media.overview}</p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    startPlaying(media, 1, 1);
                    closeModal();
                  }}
                >
                  <Play size={18} fill="currentColor" />
                  {isSeriesOrAnime ? t.modal.watchSeries : t.modal.watchMovie}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => toggleWatchlist(media)}
                >
                  <Bookmark
                    size={18}
                    fill={inWatchlist ? 'var(--accent-gold)' : 'none'}
                    color={inWatchlist ? 'var(--accent-gold)' : 'currentColor'}
                  />
                  {inWatchlist ? t.modal.inWatchlist : t.modal.addWatchlist}
                </button>
              </div>

              <div className="modal-meta-row">
                {media.director && (
                  <div className="meta-item">
                    <span className="meta-label">{t.modal.director}</span>
                    <span className="meta-val">{media.director}</span>
                  </div>
                )}
                {media.cast && (
                  <div className="meta-item">
                    <span className="meta-label">{t.modal.cast}</span>
                    <span className="meta-val">{media.cast.join(', ')}</span>
                  </div>
                )}
                {media.genres && (
                  <div className="meta-item">
                    <span className="meta-label">{t.modal.genres}</span>
                    <span className="meta-val">{media.genres.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {isSeriesOrAnime && (
            <div className="episodes-section">
              <div className="episodes-header">
                <div className="section-title-wrap">
                  <span className="section-indicator" />
                  <h3 className="section-title">{t.modal.episodesTitle}</h3>
                </div>

                {media.seasons && media.seasons.length > 1 && (
                  <select
                    className="season-select-dropdown"
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(Number(e.target.value))}
                  >
                    {media.seasons.map((s) => (
                      <option key={s.seasonNumber} value={s.seasonNumber}>
                        {s.name || t.modal.seasonLabel(s.seasonNumber)}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="episodes-list">
                {episodes.map((ep) => (
                  <div
                    key={ep.episodeNumber}
                    className="episode-card"
                    onClick={() => {
                      startPlaying(media, selectedSeason, ep.episodeNumber);
                      closeModal();
                    }}
                  >
                    <div className="episode-thumb">
                      <img
                        src={ep.still || media.backdrop || media.poster}
                        alt={ep.title}
                        loading="lazy"
                      />
                      <div className="episode-play-icon">
                        <Play size={18} fill="currentColor" />
                      </div>
                    </div>

                    <div className="episode-details">
                      <span className="episode-number">
                        {t.modal.episodeTag(selectedSeason, ep.episodeNumber)}
                      </span>
                      <h4 className="episode-name">{ep.title}</h4>
                      <span className="episode-time">{ep.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
