import React, { useRef, useEffect } from 'react';
import { Film, Search, Sparkles, Compass, Bookmark, Globe, Home, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { LANGUAGES } from '../i18n/translations';

export default function Navbar() {
  const {
    language,
    setLanguage,
    t,
    currentTab,
    setCurrentTab,
    searchQuery,
    setSearchQuery,
    watchlist,
  } = usePlayer();

  const searchInputRef = useRef(null);

  // Quick keyboard shortcut "/" to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand Logo */}
        <button
          type="button"
          className="brand-logo"
          onClick={() => setCurrentTab('landing')}
        >
          <div className="brand-symbol">
            <Film size={19} strokeWidth={2.3} />
          </div>
          <div className="brand-text">
            <span className="brand-title">CINESTHÈTE</span>
            <span className="brand-subtitle">{t.brandSubtitle}</span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="nav-links" aria-label="Navigation principale">
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'landing' ? 'active' : ''}`}
            onClick={() => setCurrentTab('landing')}
          >
            <Home size={15} />
            <span>{t.nav.landing}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentTab('home')}
          >
            <Sparkles size={15} />
            <span>{t.nav.home}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'explore' ? 'active' : ''}`}
            onClick={() => setCurrentTab('explore')}
          >
            <Compass size={15} />
            <span>{t.nav.explore}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'watchlist' ? 'active' : ''}`}
            onClick={() => setCurrentTab('watchlist')}
          >
            <Bookmark size={15} />
            <span>{t.nav.watchlist}</span>
            {watchlist.length > 0 && <span className="badge-count">{watchlist.length}</span>}
          </button>
        </nav>

        {/* Search & Language Switcher */}
        <div className="nav-actions">
          <div className="search-bar">
            <Search size={15} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={t.nav.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (currentTab !== 'explore' && e.target.value.trim().length > 0) {
                  setCurrentTab('explore');
                }
              }}
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label={t.nav.clearSearch}
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">/</kbd>
            )}
          </div>

          <div className="lang-switcher" role="group" aria-label={t.nav.languageLabel}>
            <Globe size={14} className="lang-globe-icon" aria-hidden="true" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`lang-btn ${language === lang.code ? 'active' : ''}`}
                onClick={() => setLanguage(lang.code)}
                title={lang.name}
                aria-pressed={language === lang.code}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
