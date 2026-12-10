import React from 'react';
import { Cookie, Check } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function CookieBanner() {
  const { cookieConsent, saveCookieConsent, openLegalPage, t } = usePlayer();

  if (cookieConsent) return null;

  return (
    <aside className="cookie-banner" role="dialog" aria-live="polite" aria-label={t.cookies.title}>
      <div className="cookie-banner-top">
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
            onClick={() => openLegalPage('cookies')}
          >
            {t.cookies.learnMore}
          </button>
        </p>
      </div>

      <div className="cookie-toggles-grid">
        <div className="cookie-toggle-card">
          <div>
            <div className="cookie-toggle-title">{t.cookies.essentialLabel}</div>
            <div className="cookie-toggle-desc">{t.cookies.essentialDesc}</div>
          </div>
          <span className="cookie-pill-on" aria-hidden="true">
            <Check size={13} />
          </span>
        </div>

        <div className="cookie-toggle-card">
          <div>
            <div className="cookie-toggle-title">{t.cookies.prefsLabel}</div>
            <div className="cookie-toggle-desc">{t.cookies.prefsDesc}</div>
          </div>
          <span className="cookie-pill-on" aria-hidden="true">
            <Check size={13} />
          </span>
        </div>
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
          {t.cookies.acceptAll}
        </button>
      </div>
    </aside>
  );
}
