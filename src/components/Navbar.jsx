import React, { useRef, useEffect } from 'react';
import { Search, Heart, Globe, X } from 'lucide-react';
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
        {/* dz.cine Apple-style Brand Mark */}
        <button
          type="button"
          className="brand-logo"
          onClick={() => setCurrentTab('landing')}
          aria-label="dz.cine"
        >
          <span className="brand-symbol" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="4.5" stroke="currentColor" strokeWidth="2.1" />
              <path d="M10 9.2L15.4 12L10 14.8V9.2Z" fill="currentColor" />
            </svg>
          </span>
          <span className="brand-title">
            dz<span className="brand-dot">.</span>cine
          </span>
        </button>

        {/* Centered Apple TV+ Navigation */}
        <nav className="nav-links" aria-label="Navigation principale">
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'landing' ? 'active' : ''}`}
            onClick={() => setCurrentTab('landing')}
          >
            <span>{t.nav.landing}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentTab('home')}
          >
            <span>{t.nav.home}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'explore' ? 'active' : ''}`}
            onClick={() => setCurrentTab('explore')}
          >
            <span>{t.nav.explore}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'watchlist' ? 'active' : ''}`}
            onClick={() => setCurrentTab('watchlist')}
          >
            <span>{t.nav.watchlist}</span>
            {watchlist.length > 0 && <span className="badge-count">{watchlist.length}</span>}
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === 'donate' ? 'active' : ''}`}
            onClick={() => setCurrentTab('donate')}
          >
            <Heart size={13} />
            <span>{t.nav.donate}</span>
          </button>
        </nav>

        {/* Right Actions: Search + Language */}
        <div className="nav-actions">
          <div className="search-bar">
            <Search size={14} className="search-icon" />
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
                <X size={13} />
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">/</kbd>
            )}
          </div>

          <div className="lang-switcher" role="group" aria-label={t.nav.languageLabel}>
            <Globe size={13} className="lang-globe-icon" aria-hidden="true" />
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
