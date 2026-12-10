import React, { useEffect, useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize, Minimize, ShieldCheck, ShieldOff, Film } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getStreamUrl, STREAM_SERVERS } from '../services/streamProviders';
import { tmdbService } from '../services/tmdbService';
import SourceServerSelector from './SourceServerSelector';

export default function VideoPlayer() {
  const { playerState, closePlayer, switchServer, switchEpisode, language, isRTL, t } = usePlayer();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shieldEnabled, setShieldEnabled] = useState(true);
  const [resolvedTrailer, setResolvedTrailer] = useState(null);
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  const { isOpen, media, season, episode, serverId } = playerState;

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
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closePlayer();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closePlayer, toggleFullscreen]);

  if (!isOpen || !media) return null;

  const isSeriesOrAnime = media.type === 'tv' || media.type === 'anime';

  const seasons = media.seasons || [];
  const currentSeasonIndex = seasons.findIndex((s) => s.seasonNumber === season);
  const currentSeasonObj = currentSeasonIndex >= 0 ? seasons[currentSeasonIndex] : null;
  const maxEpisodesInSeason = currentSeasonObj?.episodes?.length || null;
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
      const lastEp = prevSeasonObj.episodes?.length || 1;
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
    <div className="player-fullscreen-overlay">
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
          <button
            type="button"
            className={`player-shield-btn ${shieldEnabled ? 'active' : ''}`}
            onClick={() => setShieldEnabled((prev) => !prev)}
            title={shieldEnabled ? t.player.shieldTitleOn : t.player.shieldTitleOff}
            aria-pressed={shieldEnabled}
          >
            {shieldEnabled ? <ShieldCheck size={15} /> : <ShieldOff size={15} />}
            <span>{shieldEnabled ? t.player.shieldOn : t.player.shieldOff}</span>
          </button>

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
            key={`${media.id}-${season}-${episode}-${serverId}-${streamUrl}-${shieldEnabled}`}
            src={streamUrl}
            title={media.title}
            className="player-iframe"
            referrerPolicy="no-referrer"
            {...(shieldEnabled
              ? { sandbox: 'allow-scripts allow-same-origin allow-forms allow-presentation' }
              : {})}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="empty-state">
            <Film size={48} className="empty-icon" />
            <h3 className="empty-title">{t.player.trailerUnavailable}</h3>
            <p className="empty-text">{t.player.trailerHint}</p>
          </div>
        )}
      </main>

      <footer className="player-bottom-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          <ShieldCheck size={16} color="var(--accent-gold)" />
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
