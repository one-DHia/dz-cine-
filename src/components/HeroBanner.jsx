import React from 'react';
import { Play, Info, Bookmark, Star } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function HeroBanner({ media }) {
  const { startPlaying, openModal, toggleWatchlist, isInWatchlist, t } = usePlayer();

  if (!media) return null;

  const inWatchlist = isInWatchlist(media.id);

  return (
    <section className="hero-wrapper">
      <div className="hero-banner" data-frame-tag={t.hero.frameTag}>
        <img
          src={media.backdrop}
          alt={media.title}
          className="hero-backdrop"
          loading="eager"
        />
        <div className="hero-gradient" />

        <div className="hero-content">
          <div className="hero-meta">
            <span className="badge-editorial">{t.hero.editorialFallback}</span>
            <span className="badge-rating">
              <Star size={13} fill="var(--accent-green)" />
              {media.rating}
            </span>
            <span className="hero-year">{media.year}</span>
            {media.duration && <span className="hero-duration">• {media.duration}</span>}
          </div>

          <h1 className="hero-title">{media.title}</h1>

          <div className="hero-genres">
            {media.genres.map((g, i) => (
              <span key={i} className="genre-tag">
                {g}
              </span>
            ))}
          </div>

          <p className="hero-overview">{media.overview}</p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => startPlaying(media, 1, 1)}
            >
              <Play size={18} fill="currentColor" />
              {t.hero.watchNow}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => openModal(media)}
            >
              <Info size={18} />
              {t.hero.details}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => toggleWatchlist(media)}
              title={inWatchlist ? t.hero.removeWatchlistTitle : t.hero.addWatchlistTitle}
            >
              <Bookmark
                size={18}
                fill={inWatchlist ? 'var(--accent-gold)' : 'none'}
                color={inWatchlist ? 'var(--accent-gold)' : 'currentColor'}
              />
              {inWatchlist ? t.hero.inWatchlist : t.hero.addWatchlist}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
