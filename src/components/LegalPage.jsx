import React from 'react';
import { FileText, Cookie, Shield, RotateCcw, ArrowLeft, ArrowRight } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function LegalPage() {
  const { legalSection, setLegalSection, setCurrentTab, saveCookieConsent, isRTL, t } = usePlayer();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const tabs = [
    {
      id: 'terms',
      label: t.footer.terms,
      icon: FileText,
      title: t.legal.termsTitle,
      sections: t.legal.termsSections,
    },
    {
      id: 'cookies',
      label: t.footer.cookies,
      icon: Cookie,
      title: t.legal.cookiesTitle,
      sections: t.legal.cookiesSections,
    },
    {
      id: 'privacy',
      label: t.footer.privacy,
      icon: Shield,
      title: t.legal.privacyTitle,
      sections: t.legal.privacySections,
    },
  ];

  const active = tabs.find((tab) => tab.id === legalSection) || tabs[0];

  return (
    <div className="legal-page">
      <div className="legal-page-top">
        <button
          type="button"
          className="legal-back-btn"
          onClick={() => setCurrentTab('home')}
        >
          <BackIcon size={16} />
          <span>{t.legal.backToCatalog}</span>
        </button>
      </div>

      <div className="legal-page-layout">
        {/* Sidebar Navigation */}
        <aside className="legal-sidebar" role="tablist">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={legalSection === tab.id}
                className={`legal-sidebar-btn ${legalSection === tab.id ? 'active' : ''}`}
                onClick={() => setLegalSection(tab.id)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Document */}
        <article className="legal-document">
          <header className="legal-doc-header">
            <h1 className="legal-doc-title">{active.title}</h1>
            <span className="legal-updated">{t.legal.updated}</span>
          </header>

          <div className="legal-doc-sections">
            {active.sections.map((sec, idx) => (
              <section key={idx} className="legal-doc-card">
                <h2 className="legal-section-heading">{sec.heading}</h2>
                <p className="legal-section-text">{sec.body}</p>
              </section>
            ))}
          </div>

          {/* Transparency table for Cookies & Privacy */}
          {(legalSection === 'cookies' || legalSection === 'privacy') && (
            <section className="legal-storage-box">
              <h3 className="legal-section-heading">{t.legal.storageTableTitle}</h3>
              <div className="legal-table-wrap">
                <table className="legal-table">
                  <thead>
                    <tr>
                      <th>{t.legal.storageHeaders.key}</th>
                      <th>{t.legal.storageHeaders.purpose}</th>
                      <th>{t.legal.storageHeaders.duration}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.legal.storageRows.map((row) => (
                      <tr key={row.key}>
                        <td>
                          <code>{row.key}</code>
                        </td>
                        <td>{row.purpose}</td>
                        <td>{row.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="legal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => saveCookieConsent(null)}
                >
                  <RotateCcw size={15} />
                  <span>{t.legal.resetConsentBtn}</span>
                </button>
              </div>
            </section>
          )}
        </article>
      </div>
    </div>
  );
}
