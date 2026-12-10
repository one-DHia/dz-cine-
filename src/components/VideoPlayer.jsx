import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  ShieldCheck,
  Film,
  ListVideo,
  Play,
  Loader2,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getStreamUrl, STREAM_SERVERS } from '../services/streamProviders';
import { tmdbService } from '../services/tmdbService';
import SourceServerSelector from './SourceServerSelector';

export default function VideoPlayer() {
  const { playerState, closePlayer, switchServer, switchEpisode, language, isRTL, t } = usePlayer();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const overlayRef = useRef(null);
  const [resolvedTrailer, setResolvedTrailer] = useState(null);
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  // Netflix-style in-player Episodes Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSeason, setDrawerSeason] = useState(1);
  const [playerSeasons, setPlayerSeasons] = useState([]);
  const [drawerEpisodes, setDrawerEpisodes] = useState([]);
  const [loadingDrawerEps, setLoadingDrawerEps] = useState(false);

  const { isOpen, media, season, episode, serverId } = playerState;
  const isSeriesOrAnime = Boolean(media && (media.type === 'tv' || media.type === 'anime'));

  // Sync drawer season when current playing season changes
  useEffect(() => {
    setDrawerSeason(season);
  }, [season]);

  // Close drawer when player closes
  useEffect(() => {
    if (!isOpen) setDrawerOpen(false);
  }, [isOpen]);

  // Fetch seasons metadata for the active series
  useEffect(() => {
    let active = true;
    if (!isOpen || !media || !isSeriesOrAnime) {
      setPlayerSeasons([]);
      return;
    }

    if (media.seasons?.length) {
      setPlayerSeasons(media.seasons);
    }

    if (tmdbService.hasApiKey() && media.tmdbId) {
      tmdbService.getMediaDetails(media.tmdbId, media.type, language).then((details) => {
        if (active && details?.seasons?.length) {
          setPlayerSeasons(details.seasons);
        }
      });
    }

    return () => {
      active = false;
    };
  }, [isOpen, media, isSeriesOrAnime, language]);

  // Fetch episodes for the drawer season when drawer opens or drawerSeason changes
  useEffect(() => {
    let active = true;
    if (!drawerOpen || !media || !isSeriesOrAnime) return;

    const localSeason = playerSeasons.find((s) => s.seasonNumber === drawerSeason);
    if (localSeason?.episodes?.length && !tmdbService.hasApiKey()) {
      setDrawerEpisodes(localSeason.episodes);
      return;
    }

    if (tmdbService.hasApiKey() && media.tmdbId) {
      setLoadingDrawerEps(true);
      tmdbService.getSeasonEpisodes(media.tmdbId, drawerSeason, language).then((eps) => {
        if (active) {
          setDrawerEpisodes(eps || localSeason?.episodes || t.modal.fallbackEpisodes);
          setLoadingDrawerEps(false);
        }
      });
    } else {
      setDrawerEpisodes(localSeason?.episodes || t.modal.fallbackEpisodes);
    }

    return () => {
      active = false;
    };
  }, [drawerOpen, drawerSeason, media, isSeriesOrAnime, language, playerSeasons, t.modal.fallbackEpisodes]);

  // Fetch official TMDB trailer when server4 is active
  useEffect(() => {
    let active = true;
    if (!isOpen || !media || serverId !== 'server4') {
      setLoadingTrailer(false);
      return;
    }

    if (media.trailerUrl) {
      setResolvedTrailer(media.trailerUrl);
      setLoadingTrailer(false);
      return;
    }

    setResolvedTrailer(null);
    if (!tmdbService.getApiKey()) {
      setLoadingTrailer(false);
      return;
    }

    setLoadingTrailer(true);
    tmdbService.getTrailerUrl(media.tmdbId, media.type, language).then((url) => {
      if (active) {
        setResolvedTrailer(url);
        setLoadingTrailer(false);
      }
    });

    return () => {
      active = false;
    };
  }, [isOpen, media, serverId, language]);

  const toggleFullscreen = useCallback(() => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    const target = overlayRef.current || document.documentElement;
    if (!fsEl) {
      const req = target.requestFullscreen || target.webkitRequestFullscreen;
      req?.call(target)?.catch?.(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      exit?.call(document)?.catch?.(() => {});
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (drawerOpen) {
          setDrawerOpen(false);
        } else {
          closePlayer();
        }
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, drawerOpen, closePlayer, toggleFullscreen]);

  if (!isOpen || !media) return null;

  const seasons = playerSeasons.length ? playerSeasons : media.seasons || [];
  const currentSeasonIndex = seasons.findIndex((s) => s.seasonNumber === season);
  const currentSeasonObj = currentSeasonIndex >= 0 ? seasons[currentSeasonIndex] : null;
  const maxEpisodesInSeason = currentSeasonObj?.episodes?.length || currentSeasonObj?.episodeCount || null;
  const prevSeasonObj = currentSeasonIndex > 0 ? seasons[currentSeasonIndex - 1] : null;
  const nextSeasonObj =
    currentSeasonIndex >= 0 && currentSeasonIndex < seasons.length - 1
      ? seasons[currentSeasonIndex + 1]
      : null;

  const canGoPrev = episode > 1 || Boolean(prevSeasonObj);
  const canGoNext =
    maxEpisodesInSeason === null || episode < maxEpisodesInSeason || Boolean(nextSeasonObj);

  const handlePrevEpisode = () => {
    if (episode > 1) {
      switchEpisode(season, episode - 1);
    } else if (prevSeasonObj) {
      const lastEp = prevSeasonObj.episodes?.length || prevSeasonObj.episodeCount || 1;
      switchEpisode(prevSeasonObj.seasonNumber, lastEp);
    }
  };

  const handleNextEpisode = () => {
    if (maxEpisodesInSeason === null || episode < maxEpisodesInSeason) {
      switchEpisode(season, episode + 1);
    } else if (nextSeasonObj) {
      switchEpisode(nextSeasonObj.seasonNumber, 1);
    }
  };

  const streamUrl = getStreamUrl({
    tmdbId: media.tmdbId,
    type: media.type,
    season,
    episode,
    serverId,
    customTrailer: resolvedTrailer,
  });

  const activeServer = STREAM_SERVERS.find((s) => s.id === serverId) || STREAM_SERVERS[0];

  return (
    <div ref={overlayRef} className="player-fullscreen-overlay">
      <header className="player-topbar">
        <div className="player-title-info">
          <span className="player-title-text">{media.title}</span>
          {isSeriesOrAnime && (
            <span className="player-sub-text">
              {t.player.seasonEpisode(season, episode)}
            </span>
          )}
        </div>

        {STREAM_SERVERS.length > 1 && (
          <SourceServerSelector
            activeServerId={serverId}
            onSelectServer={switchServer}
          />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isSeriesOrAnime && (
            <button
              type="button"
              className={`btn-ctrl ${drawerOpen ? 'active-ctrl' : ''}`}
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <ListVideo size={16} />
              <span>{t.player.episodesDrawerBtn}</span>
            </button>
          )}

          <button
            type="button"
            className="player-close-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? t.player.exitFullscreen : t.player.fullscreen}
            aria-label={isFullscreen ? t.player.exitFullscreen : t.player.fullscreen}
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>

          <button
            type="button"
            className="player-close-btn"
            onClick={closePlayer}
            title={t.player.close}
            aria-label={t.player.close}
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <main className="player-stage">
        {loadingTrailer ? (
          <div className="empty-state">
            <Film size={42} className="empty-icon" />
            <h3 className="empty-title">{t.player.loadingTrailer}</h3>
          </div>
        ) : streamUrl ? (
          <iframe
            key={`${media.id}-${season}-${episode}-${serverId}-${streamUrl}`}
            src={streamUrl}
            title={media.title}
            className="player-iframe"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen *"
            allowFullScreen
          />
        ) : (
          <div className="empty-state">
            <Film size={48} className="empty-icon" />
            <h3 className="empty-title">{t.player.trailerUnavailable}</h3>
            <p className="empty-text">{t.player.trailerHint}</p>
          </div>
        )}

        {/* Netflix-style In-Player Episodes & Seasons Drawer */}
        {isSeriesOrAnime && drawerOpen && (
          <aside className="player-episodes-drawer">
            <div className="player-drawer-header">
              <div className="player-drawer-title">{t.modal.episodesTitle}</div>
              <button
                type="button"
                className="player-close-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => setDrawerOpen(false)}
                aria-label={t.modal.close}
              >
                <X size={16} />
              </button>
            </div>

            {seasons.length > 1 && (
              <div className="player-drawer-seasons">
                <select
                  className="season-select-dropdown"
                  style={{ width: '100%' }}
                  value={drawerSeason}
                  onChange={(e) => setDrawerSeason(Number(e.target.value))}
                >
                  {seasons.map((s) => (
                    <option key={s.seasonNumber} value={s.seasonNumber}>
                      {s.name || t.modal.seasonLabel(s.seasonNumber)}
                      {s.episodeCount ? ` (${s.episodeCount})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="player-drawer-list">
              {loadingDrawerEps ? (
                <div className="infinite-loader" style={{ padding: '24px 0' }}>
                  <Loader2 size={22} className="spin" />
                </div>
              ) : (
                drawerEpisodes.map((ep) => {
                  const isPlayingThis =
                    drawerSeason === season && ep.episodeNumber === episode;
                  return (
                    <button
                      key={ep.episodeNumber}
                      type="button"
                      className={`player-drawer-ep ${isPlayingThis ? 'active' : ''}`}
                      onClick={() => {
                        switchEpisode(drawerSeason, ep.episodeNumber);
                        setDrawerOpen(false);
                      }}
                    >
                      <div className="player-drawer-thumb">
                        <img
                          src={ep.still || media.backdrop || media.poster}
                          alt={ep.title}
                          loading="lazy"
                        />
                        <span className="player-drawer-play">
                          <Play size={14} fill="currentColor" />
                        </span>
                      </div>
                      <div className="player-drawer-ep-info">
                        <span className="episode-number">
                          {t.modal.episodeTag(drawerSeason, ep.episodeNumber)}
                        </span>
                        <span className="player-drawer-ep-name">{ep.title}</span>
                        <span className="episode-time">{ep.duration}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}
      </main>

      <footer className="player-bottom-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          <ShieldCheck size={16} color="var(--accent-blue)" />
          <span>
            {activeServer.name} • {activeServer.description}
          </span>
        </div>

        {isSeriesOrAnime && (
          <div className="player-episode-controls">
            <button
              type="button"
              className="btn-ctrl"
              disabled={!canGoPrev}
              onClick={handlePrevEpisode}
            >
              {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              {t.player.prevEpisode}
            </button>

            <button
              type="button"
              className="btn-ctrl"
              disabled={!canGoNext}
              onClick={handleNextEpisode}
            >
              {t.player.nextEpisode}
              {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
