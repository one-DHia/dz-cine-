import React from 'react';
import {
  Play,
  Compass,
  Sparkles,
  Film,
  Globe,
  Layers,
  ArrowRight,
  ArrowLeft,
  Star,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { CATALOG, FEATURED_MEDIA } from '../data/catalogData';

export default function LandingPage({ featured = FEATURED_MEDIA, showcaseItems = CATALOG }) {
  const { setCurrentTab, openModal, startPlaying, isRTL, t } = usePlayer();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const sourceList = showcaseItems?.length >= 3 ? showcaseItems : CATALOG;
  const heroMedia = featured || FEATURED_MEDIA;

  // Showcase posters for the fanned hero visual & preview strip
  const heroPosters = [sourceList[0], sourceList[1], sourceList[2]].filter(Boolean);
  const previewItems = sourceList.slice(0, 6);

  const features = [
    {
      icon: Film,
      title: t.landing.features[0].title,
      desc: t.landing.features[0].desc,
      tag: '01',
    },
    {
      icon: Layers,
      title: t.landing.features[1].title,
      desc: t.landing.features[1].desc,
      tag: '02',
    },
    {
      icon: Globe,
      title: t.landing.features[2].title,
      desc: t.landing.features[2].desc,
      tag: '03',
    },
  ];

  return (
    <div className="landing-page">
      {/* Cinematic Editorial Hero */}
      <section className="landing-hero">
        <div className="landing-hero-bg">
          <img
            src={heroMedia.backdrop || FEATURED_MEDIA.backdrop}
            alt=""
            aria-hidden="true"
            className="landing-hero-bg-img"
          />
          <div className="landing-hero-scrim" />
        </div>

        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-pill-badge">
              <Sparkles size={13} />
              <span>{t.landing.badge}</span>
            </div>

            <h1 className="landing-headline">
              {t.landing.headlineTop}{' '}
              <span className="landing-headline-accent">{t.landing.headlineAccent}</span>
            </h1>

            <p className="landing-subcopy">{t.landing.subtitle}</p>

            <div className="landing-cta-row">
              <button
                type="button"
                className="btn-primary landing-cta-main"
                onClick={() => setCurrentTab('home')}
              >
                <Play size={18} fill="currentColor" />
                <span>{t.landing.ctaPrimary}</span>
              </button>

              <button
                type="button"
                className="btn-secondary landing-cta-alt"
                onClick={() => setCurrentTab('explore')}
              >
                <Compass size={18} />
                <span>{t.landing.ctaSecondary}</span>
                <ArrowIcon size={16} />
              </button>
            </div>

            <div className="landing-stats">
              <div className="landing-stat-item">
                <span className="landing-stat-value">4K / HD</span>
                <span className="landing-stat-label">{t.landing.stats.quality}</span>
              </div>
              <div className="landing-stat-divider" />
              <div className="landing-stat-item">
                <span className="landing-stat-value">FR • EN • AR</span>
                <span className="landing-stat-label">{t.landing.stats.languages}</span>
              </div>
              <div className="landing-stat-divider" />
              <div className="landing-stat-item">
                <span className="landing-stat-value">TMDB</span>
                <span className="landing-stat-label">{t.landing.stats.catalog}</span>
              </div>
            </div>
          </div>

          {/* Fanned 35mm Poster Collage */}
          <div className="landing-poster-stack" aria-label={t.landing.previewTitle}>
            {heroPosters.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`landing-poster-card pos-${idx}`}
                onClick={() => openModal(item)}
                title={item.title}
              >
                <img src={item.poster} alt={item.title} />
                <div className="landing-poster-meta">
                  <span className="landing-poster-rating">
                    <Star size={11} fill="var(--accent-green)" />
                    {item.rating}
                  </span>
                  <span className="landing-poster-name">{item.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Pillars */}
      <section className="landing-section">
        <div className="landing-features-grid">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <article key={feat.tag} className="landing-feature-card">
                <div className="landing-feature-top">
                  <span className="landing-feature-icon">
                    <Icon size={20} />
                  </span>
                  <span className="landing-feature-num">{feat.tag}</span>
                </div>
                <h3 className="landing-feature-title">{feat.title}</h3>
                <p className="landing-feature-desc">{feat.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Curated Showcase Strip */}
      <section className="landing-section">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-indicator" />
            <h2 className="section-title">{t.landing.previewTitle}</h2>
          </div>

          <button
            type="button"
            className="landing-see-all-btn"
            onClick={() => setCurrentTab('home')}
          >
            <span>{t.landing.seeAll}</span>
            <ArrowIcon size={15} />
          </button>
        </div>

        <div className="landing-preview-grid">
          {previewItems.map((item) => (
            <div
              key={item.id}
              className="landing-preview-card"
              onClick={() => openModal(item)}
            >
              <div className="landing-preview-poster">
                <img src={item.poster} alt={item.title} loading="lazy" />
                <button
                  type="button"
                  className="landing-preview-play"
                  onClick={(e) => {
                    e.stopPropagation();
                    startPlaying(item, 1, 1);
                  }}
                  aria-label={t.card.playNow}
                >
                  <Play size={18} fill="currentColor" />
                </button>
              </div>
              <div className="landing-preview-info">
                <h4 className="media-title">{item.title}</h4>
                <div className="media-subinfo">
                  <span>{item.year}</span>
                  <span style={{ color: 'var(--accent-green)' }}>★ {item.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing Banner */}
      <section className="landing-section">
        <div className="landing-closing-banner">
          <div className="landing-closing-copy">
            <span className="badge-editorial">{t.landing.closingBadge}</span>
            <h2 className="landing-closing-title">{t.landing.closingTitle}</h2>
            <p className="landing-closing-desc">{t.landing.closingDesc}</p>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setCurrentTab('home')}
          >
            <span>{t.landing.closingCta}</span>
            <ArrowIcon size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
