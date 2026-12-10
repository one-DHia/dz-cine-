import React from 'react';
import { Heart, Coffee, ExternalLink, Sparkles, Zap, Shield, ArrowLeft, ArrowRight } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

const KOFI_URL = 'https://ko-fi.com/nbdhia';

export default function DonationPage() {
  const { setCurrentTab, isRTL, t } = usePlayer();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;
  const whyIcons = [Zap, Sparkles, Shield];

  return (
    <div className="donation-page">
      {/* Hero Card */}
      <section className="donation-hero">
        <div className="donation-badge">
          <Heart size={14} fill="currentColor" />
          <span>{t.donation.badge}</span>
        </div>

        <h1 className="donation-title">{t.donation.title}</h1>
        <p className="donation-subtitle">{t.donation.subtitle}</p>

        <div className="donation-cta-row">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary donation-kofi-btn"
          >
            <Coffee size={18} />
            <span>{t.donation.ctaPrimary}</span>
            <ExternalLink size={15} />
          </a>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setCurrentTab('home')}
          >
            <BackIcon size={16} />
            <span>{t.donation.ctaSecondary}</span>
          </button>
        </div>

        <p className="donation-note">{t.donation.kofiNote}</p>
      </section>

      {/* Support Tiers */}
      <section className="donation-tiers-grid">
        {t.donation.tiers.map((tier, idx) => (
          <article
            key={idx}
            className={`donation-tier-card ${tier.featured ? 'featured' : ''}`}
          >
            <div className="donation-tier-header">
              <span className="donation-tier-name">{tier.name}</span>
              <span className="donation-tier-amount">{tier.amount}</span>
            </div>
            <p className="donation-tier-desc">{tier.desc}</p>
            <a
              href={KOFI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={tier.featured ? 'btn-primary donation-tier-btn' : 'btn-secondary donation-tier-btn'}
            >
              <span>{tier.cta}</span>
              <ExternalLink size={14} />
            </a>
          </article>
        ))}
      </section>

      {/* Why Support Section */}
      <section className="donation-why">
        <h2 className="donation-why-title">{t.donation.whyTitle}</h2>
        <div className="donation-why-grid">
          {t.donation.whyItems.map((item, idx) => {
            const Icon = whyIcons[idx % whyIcons.length];
            return (
              <div key={idx} className="donation-why-card">
                <span className="donation-why-icon">
                  <Icon size={19} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
