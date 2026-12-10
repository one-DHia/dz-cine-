import React from 'react';
import { Film, Cookie } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function Footer() {
  const { setLegalModalTab, saveCookieConsent, t } = usePlayer();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <span className="footer-logo-dot">
              <Film size={14} />
            </span>
            <span className="footer-brand-name">CINESTHÈTE</span>
          </div>
          <p className="footer-tagline">{t.footer.tagline}</p>
        </div>

        <nav className="footer-links" aria-label="Liens légaux">
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => setLegalModalTab('terms')}
          >
            {t.footer.terms}
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => setLegalModalTab('cookies')}
          >
            {t.footer.cookies}
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => setLegalModalTab('privacy')}
          >
            {t.footer.privacy}
          </button>
          <button
            type="button"
            className="footer-cookie-btn"
            onClick={() => saveCookieConsent(null)}
          >
            <Cookie size={14} />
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
