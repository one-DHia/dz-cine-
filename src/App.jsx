import React from 'react';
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
import LegalModal from './components/LegalModal';

import { FEATURED_MEDIA, CATALOG } from './data/catalogData';

function MainContent() {
  const { currentTab, watchlist, t } = usePlayer();

  const trendingMovies = CATALOG.filter((m) => m.type === 'movie' && m.curatedCategory === 'trending');
  const seriesItems = CATALOG.filter((m) => m.type === 'tv');
  const animeItems = CATALOG.filter((m) => m.type === 'anime');
  const auteurItems = CATALOG.filter((m) => m.isAuteur);

  return (
    <div className="app-container">
      <Navbar />

      <main style={{ flex: 1 }}>
        {currentTab === 'landing' && <LandingPage />}

        {currentTab === 'home' && (
          <>
            <HeroBanner media={FEATURED_MEDIA} />
            <FilterBar />

            {watchlist.length > 0 && (
              <MediaRow title={t.sections.watchlist} items={watchlist} />
            )}

            <MediaRow title={t.sections.trending} items={trendingMovies} />
            <MediaRow title={t.sections.series} items={seriesItems} />
            <MediaRow title={t.sections.anime} items={animeItems} />
            <MediaRow title={t.sections.auteur} items={auteurItems} />
          </>
        )}

        {currentTab === 'explore' && <ExploreView />}
        {currentTab === 'watchlist' && <WatchlistPage />}
      </main>

      <Footer />

      <MediaModal />
      <VideoPlayer />
      <LegalModal />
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
