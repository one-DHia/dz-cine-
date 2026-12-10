import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import MediaCard from './MediaCard';

export default function MediaRow({ title, items = [] }) {
  const scrollRef = useRef(null);
  const { isRTL, t } = usePlayer();

  if (!items || items.length === 0) return null;

  // RTL-aware horizontal scroll: "prev" scrolls toward inline-start, "next" toward inline-end
  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const step = 420;
    const delta = direction === 'prev' ? (isRTL ? step : -step) : (isRTL ? -step : step);
    scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="media-section">
      <div className="section-header">
        <div className="section-title-wrap">
          <span className="section-indicator" />
          <h2 className="section-title">{title}</h2>
          <span className="section-count">({items.length})</span>
        </div>
      </div>

      <div className="carousel-container">
        <button
          type="button"
          className="carousel-nav-btn prev"
          onClick={() => handleScroll('prev')}
          aria-label={t.carousel.prev}
        >
          {isRTL ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
        </button>

        <div className="carousel-scroll" ref={scrollRef}>
          {items.map((item) => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>

        <button
          type="button"
          className="carousel-nav-btn next"
          onClick={() => handleScroll('next')}
          aria-label={t.carousel.next}
        >
          {isRTL ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
        </button>
      </div>
    </section>
  );
}
