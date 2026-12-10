import React from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function CookieBanner() {
  const { cookieConsent, saveCookieConsent, setLegalModalTab, t } = usePlayer();

  if (cookieConsent) return null;

  return (
    <aside className="cookie-banner" role="dialog" aria-live="polite" aria-label={t.cookies.title}>
      <div className="cookie-banner-inner">
        <div className="cookie-banner-content">
          <div className="cookie-badge">
            <Cookie size={14} />
            <span>{t.cookies.badge}</span>
          </div>
          <h3 className="cookie-title">{t.cookies.title}</h3>
          <p className="cookie-desc">
            {t.cookies.description}{' '}
            <button
              type="button"
              className="cookie-link-btn"
              onClick={() => setLegalModalTab('cookies')}
            >
              {t.cookies.learnMore}
            </button>
          </p>
        </div>

        <div className="cookie-banner-actions">
          <button
            type="button"
            className="btn-secondary cookie-btn"
            onClick={() => saveCookieConsent('essential')}
          >
            {t.cookies.essentialOnly}
          </button>
          <button
            type="button"
            className="btn-primary cookie-btn"
            onClick={() => saveCookieConsent('all')}
          >
            <ShieldCheck size={16} />
            {t.cookies.acceptAll}
          </button>
        </div>
      </div>
    </aside>
  );
}
