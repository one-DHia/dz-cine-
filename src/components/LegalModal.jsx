import React, { useEffect } from 'react';
import { X, FileText, Cookie, Shield, RotateCcw } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function LegalModal() {
  const { legalModalTab, setLegalModalTab, saveCookieConsent, t } = usePlayer();

  useEffect(() => {
    if (!legalModalTab) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLegalModalTab(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [legalModalTab, setLegalModalTab]);

  if (!legalModalTab) return null;

  const tabs = [
    { id: 'terms', label: t.footer.terms, icon: FileText, title: t.legal.termsTitle, sections: t.legal.termsSections },
    { id: 'cookies', label: t.footer.cookies, icon: Cookie, title: t.legal.cookiesTitle, sections: t.legal.cookiesSections },
    { id: 'privacy', label: t.footer.privacy, icon: Shield, title: t.legal.privacyTitle, sections: t.legal.privacySections },
  ];

  const active = tabs.find((tab) => tab.id === legalModalTab) || tabs[0];

  return (
    <div className="modal-overlay" onClick={() => setLegalModalTab(null)}>
      <div className="modal-sheet legal-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setLegalModalTab(null)}
          aria-label={t.legal.close}
        >
          <X size={20} />
        </button>

        <div className="legal-panel">
          <div className="legal-tabs" role="tablist">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={legalModalTab === tab.id}
                  className={`legal-tab-btn ${legalModalTab === tab.id ? 'active' : ''}`}
                  onClick={() => setLegalModalTab(tab.id)}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="legal-header">
            <h2 className="legal-title">{active.title}</h2>
            <span className="legal-updated">{t.legal.updated}</span>
          </div>

          <div className="legal-body">
            {active.sections.map((sec, idx) => (
              <section key={idx} className="legal-section">
                <h3 className="legal-section-heading">{sec.heading}</h3>
                <p className="legal-section-text">{sec.body}</p>
              </section>
            ))}

            {legalModalTab === 'cookies' && (
              <div className="legal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    saveCookieConsent(null);
                    setLegalModalTab(null);
                  }}
                >
                  <RotateCcw size={15} />
                  {t.legal.resetConsentBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
