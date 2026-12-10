import React from 'react';
import { Cookie, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function Footer() {
  const { openLegalPage, setCurrentTab, saveCookieConsent, t } = usePlayer();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <span className="footer-logo-dot" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <rect x="2" y="4" width="20" height="16" rx="4.5" stroke="currentColor" strokeWidth="2.1" />
                <path d="M10 9.2L15.4 12L10 14.8V9.2Z" fill="currentColor" />
              </svg>
            </span>
            <span className="footer-brand-name">
              dz<span className="brand-dot">.</span>cine
            </span>
          </div>
          <p className="footer-tagline">{t.footer.tagline}</p>
        </div>

        <nav className="footer-links" aria-label="Liens légaux">
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => openLegalPage('terms')}
          >
            {t.footer.terms}
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => openLegalPage('cookies')}
          >
            {t.footer.cookies}
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => openLegalPage('privacy')}
          >
            {t.footer.privacy}
          </button>
          <button
            type="button"
            className="footer-link-btn footer-donate-link"
            onClick={() => {
              setCurrentTab('donate');
              window.scrollTo?.({ top: 0, behavior: 'smooth' });
            }}
          >
            <Heart size={13} />
            <span>{t.footer.donate}</span>
          </button>
          <button
            type="button"
            className="footer-cookie-btn"
            onClick={() => saveCookieConsent(null)}
          >
            <Cookie size={13} />
            <span>{t.footer.cookiePrefs}</span>
          </button>
        </nav>
      </div>

      <div className="site-footer-bottom">
        <span>{t.footer.rights}</span>
      </div>
    </footer>
  );
}
