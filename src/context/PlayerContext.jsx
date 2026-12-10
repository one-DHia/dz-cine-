import React, { createContext, useContext, useState, useEffect } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const DEFAULT_SERVER_ID = import.meta.env.VITE_DEFAULT_STREAM_SERVER || 'server1';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  // Theme state ('dark' | 'light')
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('dzcine_theme');
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f5f5f7' : '#000000');
    try {
      localStorage.setItem('dzcine_theme', theme);
    } catch (e) {
      console.error(e);
    }
  }, [theme]);

  // Language & RTL state (fr | en | ar)
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('dzcine_lang') || localStorage.getItem('cinesthete_lang');
      return saved && TRANSLATIONS[saved] ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });

  const isRTL = language === 'ar';
  const t = TRANSLATIONS[language] || TRANSLATIONS.fr;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('dzcine_lang', language);
    } catch (e) {
      console.error(e);
    }
  }, [language, isRTL]);

  // Navigation & Tabs ('landing' | 'home' | 'explore' | 'watchlist' | 'donate' | 'legal')
  const [currentTab, setCurrentTab] = useState('landing');
  const [legalSection, setLegalSection] = useState('terms'); // 'terms' | 'cookies' | 'privacy'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');

  // Detail Modal & Share Modal
  const [activeModalMedia, setActiveModalMedia] = useState(null);
  const [shareMedia, setShareMedia] = useState(null);

  const openShare = (media) => setShareMedia(media);
  const closeShare = () => setShareMedia(null);

  // Open Legal Page directly to a specific tab
  const openLegalPage = (section = 'terms') => {
    setLegalSection(section);
    setCurrentTab('legal');
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  // Cookie Consent ('all' | 'essential' | null)
  const [cookieConsent, setCookieConsent] = useState(() => {
    try {
      return (
        localStorage.getItem('dzcine_cookies_consent') ||
        localStorage.getItem('cinesthete_cookies_consent') ||
        null
      );
    } catch {
      return null;
    }
  });

  const saveCookieConsent = (choice) => {
    setCookieConsent(choice);
    try {
      if (choice) {
        localStorage.setItem('dzcine_cookies_consent', choice);
      } else {
        localStorage.removeItem('dzcine_cookies_consent');
        localStorage.removeItem('cinesthete_cookies_consent');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Continue Watching cache (persisted in localStorage so users resume exact series S/E)
  const [continueWatching, setContinueWatching] = useState(() => {
    try {
      const saved = localStorage.getItem('dzcine_continue');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dzcine_continue', JSON.stringify(continueWatching));
    } catch (e) {
      console.error(e);
    }
  }, [continueWatching]);

  const saveContinueEntry = (media, season = 1, episode = 1) => {
    if (!media) return;
    setContinueWatching((prev) => {
      const key = media.tmdbId || media.id;
      const filtered = prev.filter((item) => (item.media?.tmdbId || item.media?.id) !== key);
      const entry = {
        id: `resume-${key}`,
        media,
        season,
        episode,
        updatedAt: Date.now(),
      };
      return [entry, ...filtered].slice(0, 16);
    });
  };

  const removeContinueEntry = (entryId) => {
    setContinueWatching((prev) => prev.filter((item) => item.id !== entryId));
  };

  const getSavedProgress = (media) => {
    if (!media) return null;
    const key = media.tmdbId || media.id;
    return continueWatching.find((item) => (item.media?.tmdbId || item.media?.id) === key) || null;
  };

  // Video Player state
  const [playerState, setPlayerState] = useState({
    isOpen: false,
    media: null,
    season: 1,
    episode: 1,
    serverId: DEFAULT_SERVER_ID,
  });

  // Watchlist (persisted in localStorage)
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('dzcine_watchlist') || localStorage.getItem('cinesthete_watchlist');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dzcine_watchlist', JSON.stringify(watchlist));
    } catch (e) {
      console.error(e);
    }
  }, [watchlist]);

  const toggleWatchlist = (media) => {
    setWatchlist((prev) => {
      const exists = prev.some((item) => item.id === media.id);
      if (exists) {
        return prev.filter((item) => item.id !== media.id);
      }
      return [media, ...prev];
    });
  };

  const isInWatchlist = (mediaId) => watchlist.some((item) => item.id === mediaId);

  // Player controls (automatically caches season & episode for resume)
  const startPlaying = (media, season = 1, episode = 1, serverId = DEFAULT_SERVER_ID) => {
    setPlayerState({
      isOpen: true,
      media,
      season,
      episode,
      serverId,
    });
    saveContinueEntry(media, season, episode);
  };

  const switchServer = (serverId) => {
    setPlayerState((prev) => ({
      ...prev,
      serverId,
    }));
  };

  const switchEpisode = (season, episode) => {
    setPlayerState((prev) => {
      if (!prev.media) return prev;
      saveContinueEntry(prev.media, season, episode);
      return {
        ...prev,
        season,
        episode,
      };
    });
  };

  const closePlayer = () => {
    setPlayerState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  };

  const openModal = (media) => setActiveModalMedia(media);
  const closeModal = () => setActiveModalMedia(null);

  return (
    <PlayerContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        isRTL,
        t,
        currentTab,
        setCurrentTab,
        legalSection,
        setLegalSection,
        openLegalPage,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedGenre,
        setSelectedGenre,
        activeModalMedia,
        openModal,
        closeModal,
        shareMedia,
        openShare,
        closeShare,
        cookieConsent,
        saveCookieConsent,
        continueWatching,
        removeContinueEntry,
        getSavedProgress,
        playerState,
        startPlaying,
        switchServer,
        switchEpisode,
        closePlayer,
        watchlist,
        toggleWatchlist,
        isInWatchlist,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
