import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Bookmark, Star, Share2, Loader2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { tmdbService } from '../services/tmdbService';

export default function MediaModal() {
  const {
    activeModalMedia,
    openModal,
    closeModal,
    openShare,
    startPlaying,
    toggleWatchlist,
    isInWatchlist,
    getSavedProgress,
    language,
    t,
  } = usePlayer();

  const [selectedSeason, setSelectedSeason] = useState(1);
  const [enrichedMedia, setEnrichedMedia] = useState(null);
  const [liveEpisodes, setLiveEpisodes] = useState(null);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const modalBodyRef = useRef(null);

  const savedProgress = activeModalMedia ? getSavedProgress(activeModalMedia) : null;

  useEffect(() => {
    setLiveEpisodes(null);
    setRecommendations([]);

    if (!activeModalMedia) {
      setEnrichedMedia(null);
      setSelectedSeason(1);
      return;
    }

    modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const saved = getSavedProgress(activeModalMedia);
    setSelectedSeason(saved?.season || 1);
    setEnrichedMedia(activeModalMedia);

    let active = true;

    if (tmdbService.hasApiKey() && activeModalMedia.tmdbId) {
      tmdbService
        .getMediaDetails(activeModalMedia.tmdbId, activeModalMedia.type, language)
        .then((details) => {
          if (!active || !details) return;
          setEnrichedMedia((prev) =>
            prev
              ? {
                  ...prev,
                  overview: details.overview || prev.overview,
                  duration: details.duration || prev.duration,
                  director: details.director || prev.director,
                  cast: details.cast || prev.cast,
                  genres: details.genres || prev.genres,
                  seasons: details.seasons?.length ? details.seasons : prev.seasons,
                }
              : prev
          );
        });
    }

    // Load recommendations
    tmdbService
      .getRecommendations(
        activeModalMedia.tmdbId,
        activeModalMedia.type,
        language,
        activeModalMedia.genres || []
      )
      .then((recs) => {
        if (active) setRecommendations(recs || []);
      });

    return () => {
      active = false;
    };
  }, [activeModalMedia, language]);

  // Fetch season episodes whenever selectedSeason changes
  useEffect(() => {
    if (!activeModalMedia) return;
    const isSeries = activeModalMedia.type === 'tv' || activeModalMedia.type === 'anime';
    if (!isSeries || !tmdbService.hasApiKey() || !activeModalMedia.tmdbId) {
      setLiveEpisodes(null);
      setLoadingEpisodes(false);
      return;
    }

    let active = true;
    setLoadingEpisodes(true);
    tmdbService
      .getSeasonEpisodes(activeModalMedia.tmdbId, selectedSeason, language)
      .then((eps) => {
        if (active) {
          setLiveEpisodes(eps);
          setLoadingEpisodes(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeModalMedia, selectedSeason, language]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeModal]);

  if (!activeModalMedia) return null;

  const media = enrichedMedia || activeModalMedia;
  const inWatchlist = isInWatchlist(media.id);
  const isSeriesOrAnime = media.type === 'tv' || media.type === 'anime';

  const currentSeasonData =
    media.seasons?.find((s) => s.seasonNumber === selectedSeason) || media.seasons?.[0];
  const episodes = liveEpisodes || currentSeasonData?.episodes || t.modal.fallbackEpisodes;

  const playSeason = savedProgress?.season || selectedSeason || 1;
  const playEpisode = savedProgress?.episode || 1;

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

        <div className="modal-body" ref={modalBodyRef}>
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
                  <Star size={12} fill="currentColor" />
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
                <div className="modal-original-title">
                  {t.modal.originalTitle} : {media.originalTitle}
                </div>
              )}

              <p className="modal-synopsis">{media.overview}</p>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    startPlaying(media, playSeason, playEpisode);
                    closeModal();
                  }}
                >
                  <Play size={18} fill="currentColor" />
                  {isSeriesOrAnime
                    ? savedProgress
                      ? t.modal.resumeSeries(playSeason, playEpisode)
                      : t.modal.watchSeries
                    : t.modal.watchMovie}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => toggleWatchlist(media)}
                >
                  <Bookmark size={17} fill={inWatchlist ? 'currentColor' : 'none'} />
                  {inWatchlist ? t.modal.inWatchlist : t.modal.addWatchlist}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => openShare(media)}
                >
                  <Share2 size={17} />
                  <span>{t.modal.shareBtn}</span>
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

          {/* Netflix-Style Seasons & Episodes Section */}
          {isSeriesOrAnime && (
            <div className="episodes-section">
              <div className="episodes-header">
                <div className="section-title-wrap">
                  <h3 className="section-title">{t.modal.episodesTitle}</h3>
                  <span className="section-count">
                    {t.modal.episodesCount(episodes.length)}
                  </span>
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
                        {s.episodeCount ? ` (${s.episodeCount})` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Season quick pills when 2-8 seasons */}
              {media.seasons && media.seasons.length > 1 && media.seasons.length <= 8 && (
                <div className="season-pills-row">
                  {media.seasons.map((s) => (
                    <button
                      key={s.seasonNumber}
                      type="button"
                      className={`season-pill-btn ${selectedSeason === s.seasonNumber ? 'active' : ''}`}
                      onClick={() => setSelectedSeason(s.seasonNumber)}
                    >
                      {s.name || t.modal.seasonLabel(s.seasonNumber)}
                    </button>
                  ))}
                </div>
              )}

              {loadingEpisodes ? (
                <div className="infinite-loader" style={{ padding: '28px 0' }}>
                  <Loader2 size={24} className="spin" />
                </div>
              ) : (
                <div className="netflix-episodes-list">
                  {episodes.map((ep) => {
                    const isCurrentSaved =
                      savedProgress?.season === selectedSeason &&
                      savedProgress?.episode === ep.episodeNumber;
                    return (
                      <div
                        key={ep.episodeNumber}
                        className={`netflix-episode-row ${isCurrentSaved ? 'active' : ''}`}
                        onClick={() => {
                          startPlaying(media, selectedSeason, ep.episodeNumber);
                          closeModal();
                        }}
                      >
                        <div className="netflix-ep-index">{ep.episodeNumber}</div>

                        <div className="netflix-ep-thumb">
                          <img
                            src={ep.still || media.backdrop || media.poster}
                            alt={ep.title}
                            loading="lazy"
                          />
                          <div className="episode-play-icon">
                            <Play size={20} fill="currentColor" />
                          </div>
                        </div>

                        <div className="netflix-ep-body">
                          <div className="netflix-ep-top">
                            <h4 className="netflix-ep-title">{ep.title}</h4>
                            <span className="netflix-ep-duration">{ep.duration}</span>
                          </div>
                          {ep.overview && (
                            <p className="netflix-ep-overview">{ep.overview}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Recommendations ("More Like This") */}
          {recommendations.length > 0 && (
            <div className="modal-recommendations">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <h3 className="section-title">{t.modal.recommendationsTitle}</h3>
              </div>

              <div className="modal-recs-grid">
                {recommendations.slice(0, 6).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    className="modal-rec-card"
                    onClick={() => openModal(rec)}
                  >
                    <div className="modal-rec-poster">
                      <img src={rec.poster} alt={rec.title} loading="lazy" />
                      <span className="modal-rec-rating">
                        <Star size={10} fill="currentColor" />
                        {rec.rating}
                      </span>
                    </div>
                    <div className="modal-rec-title">{rec.title}</div>
                    <div className="modal-rec-year">{rec.year}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
