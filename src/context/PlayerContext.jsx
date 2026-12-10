import React, { createContext, useContext, useState, useEffect } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const DEFAULT_SERVER_ID = import.meta.env.VITE_DEFAULT_STREAM_SERVER || 'server1';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  // Language & RTL state (fr | en | ar)
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('cinesthete_lang');
      return saved && TRANSLATIONS[saved] ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });

  const isRTL = language === 'ar';
  const t = TRANSLATIONS[language] || TRANSLATIONS.fr;

  // Sync <html dir="..." lang="..."> and persist language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('cinesthete_lang', language);
    } catch (e) {
      console.error(e);
    }
  }, [language, isRTL]);

  // Navigation & Tabs ('landing' | 'home' | 'explore' | 'watchlist')
  const [currentTab, setCurrentTab] = useState('landing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');

  // Detail Modal
  const [activeModalMedia, setActiveModalMedia] = useState(null);

  // Legal Modal ('terms' | 'cookies' | 'privacy' | null)
  const [legalModalTab, setLegalModalTab] = useState(null);

  // Cookie Consent ('all' | 'essential' | null)
  const [cookieConsent, setCookieConsent] = useState(() => {
    try {
      return localStorage.getItem('cinesthete_cookies_consent') || null;
    } catch {
      return null;
    }
  });

  const saveCookieConsent = (choice) => {
    setCookieConsent(choice);
    try {
      if (choice) {
        localStorage.setItem('cinesthete_cookies_consent', choice);
      } else {
        localStorage.removeItem('cinesthete_cookies_consent');
      }
    } catch (e) {
      console.error(e);
    }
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
      const saved = localStorage.getItem('cinesthete_watchlist');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cinesthete_watchlist', JSON.stringify(watchlist));
    } catch (e) {
      console.error(e);
    }
  }, [watchlist]);

  // Watchlist Actions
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

  // Player controls
  const startPlaying = (media, season = 1, episode = 1, serverId = DEFAULT_SERVER_ID) => {
    setPlayerState({
      isOpen: true,
      media,
      season,
      episode,
      serverId,
    });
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
        language,
        setLanguage,
        isRTL,
        t,
        currentTab,
        setCurrentTab,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedGenre,
        setSelectedGenre,
        activeModalMedia,
        openModal,
        closeModal,
        legalModalTab,
        setLegalModalTab,
        cookieConsent,
        saveCookieConsent,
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
