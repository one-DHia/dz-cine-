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
            <span className="footer-logo-dot">
              <img src="/logo.png" alt="dz.cine" className="brand-logo-img" />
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
