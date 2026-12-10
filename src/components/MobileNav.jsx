import React from 'react';
import { Home, Sparkles, Compass, Bookmark, Heart, Globe } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { LANGUAGES } from '../i18n/translations';

export default function MobileNav() {
  const { currentTab, setCurrentTab, watchlist, language, setLanguage, t } = usePlayer();

  const cycleLanguage = () => {
    const idx = LANGUAGES.findIndex((l) => l.code === language);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    setLanguage(next.code);
  };

  return (
    <nav className="mobile-nav-bar" aria-label="Navigation mobile">
      <button
        type="button"
        className={`mobile-nav-item ${currentTab === 'landing' ? 'active' : ''}`}
        onClick={() => setCurrentTab('landing')}
      >
        <Home size={19} />
        <span>{t.mobileNav.landing}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${currentTab === 'home' ? 'active' : ''}`}
        onClick={() => setCurrentTab('home')}
      >
        <Sparkles size={19} />
        <span>{t.mobileNav.home}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${currentTab === 'explore' ? 'active' : ''}`}
        onClick={() => setCurrentTab('explore')}
      >
        <Compass size={19} />
        <span>{t.mobileNav.explore}</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${currentTab === 'watchlist' ? 'active' : ''}`}
        onClick={() => setCurrentTab('watchlist')}
      >
        <Bookmark size={19} />
        <span>{t.mobileNav.watchlist}</span>
        {watchlist.length > 0 && <span className="badge-count">{watchlist.length}</span>}
      </button>

      <button
        type="button"
        className={`mobile-nav-item ${currentTab === 'donate' ? 'active' : ''}`}
        onClick={() => setCurrentTab('donate')}
      >
        <Heart size={19} />
        <span>{t.mobileNav.donate}</span>
      </button>

      <button
        type="button"
        className="mobile-nav-item"
        onClick={cycleLanguage}
        aria-label={t.nav.languageLabel}
      >
        <Globe size={19} />
        <span>{language.toUpperCase()}</span>
      </button>
    </nav>
  );
}
