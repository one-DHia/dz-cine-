import React, { useState, useEffect } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import Navbar from './components/Navbar';
import MobileNav from './components/MobileNav';
import LandingPage from './components/LandingPage';
import HeroBanner from './components/HeroBanner';
import MediaRow from './components/MediaRow';
import MediaModal from './components/MediaModal';
import VideoPlayer from './components/VideoPlayer';
import WatchlistPage from './components/WatchlistPage';
import ExploreView from './components/ExploreView';
import FilterBar from './components/FilterBar';
import Footer from './components/Footer';
import CookieBanner from './components/CookieBanner';
import LegalPage from './components/LegalPage';
import DonationPage from './components/DonationPage';

import { FEATURED_MEDIA, CATALOG } from './data/catalogData';
import { tmdbService } from './services/tmdbService';

const FALLBACK_CATALOG = {
  featured: FEATURED_MEDIA,
  trendingMovies: CATALOG.filter((m) => m.type === 'movie' && m.curatedCategory === 'trending'),
  seriesItems: CATALOG.filter((m) => m.type === 'tv'),
  animeItems: CATALOG.filter((m) => m.type === 'anime'),
  auteurItems: CATALOG.filter((m) => m.isAuteur),
};

function MainContent() {
  const { currentTab, watchlist, continueWatching, language, t } = usePlayer();
  const [homeCatalog, setHomeCatalog] = useState(FALLBACK_CATALOG);

  useEffect(() => {
    let active = true;
    if (!tmdbService.hasApiKey()) return;

    tmdbService.getHomeCatalog(language).then((live) => {
      if (!active || !live) return;
      setHomeCatalog({
        featured: live.featured || FALLBACK_CATALOG.featured,
        trendingMovies: live.trendingMovies.length ? live.trendingMovies : FALLBACK_CATALOG.trendingMovies,
        seriesItems: live.seriesItems.length ? live.seriesItems : FALLBACK_CATALOG.seriesItems,
        animeItems: live.animeItems.length ? live.animeItems : FALLBACK_CATALOG.animeItems,
        auteurItems: live.auteurItems.length ? live.auteurItems : FALLBACK_CATALOG.auteurItems,
      });
    });

    return () => {
      active = false;
    };
  }, [language]);

  return (
    <div className="app-container">
      <Navbar />

      <main style={{ flex: 1 }}>
        {currentTab === 'landing' && (
          <LandingPage
            featured={homeCatalog.featured}
            showcaseItems={homeCatalog.trendingMovies}
          />
        )}

        {currentTab === 'home' && (
          <>
            <HeroBanner media={homeCatalog.featured} />
            <FilterBar />

            {continueWatching.length > 0 && (
              <MediaRow
                title={t.sections.continueWatching}
                items={continueWatching}
                isContinue={true}
              />
            )}

            {watchlist.length > 0 && (
              <MediaRow title={t.sections.watchlist} items={watchlist} />
            )}

            <MediaRow title={t.sections.trending} items={homeCatalog.trendingMovies} />
            <MediaRow title={t.sections.series} items={homeCatalog.seriesItems} />
            <MediaRow title={t.sections.anime} items={homeCatalog.animeItems} />
            <MediaRow title={t.sections.auteur} items={homeCatalog.auteurItems} />
          </>
        )}

        {currentTab === 'explore' && <ExploreView />}
        {currentTab === 'watchlist' && <WatchlistPage />}
        {currentTab === 'donate' && <DonationPage />}
        {currentTab === 'legal' && <LegalPage />}
      </main>

      <Footer />

      <MediaModal />
      <VideoPlayer />
      <CookieBanner />
      <MobileNav />
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <MainContent />
    </PlayerProvider>
  );
}
