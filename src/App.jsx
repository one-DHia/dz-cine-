import React, { useState, useEffect } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import Navbar from './components/Navbar';
import MobileNav from './components/MobileNav';
import LandingPage from './components/LandingPage';
import HeroBanner from './components/HeroBanner';
import MediaRow from './components/MediaRow';
import MediaModal from './components/MediaModal';
import ShareModal from './components/ShareModal';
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
  const { currentTab, setCurrentTab, openModal, watchlist, continueWatching, language, t } = usePlayer();
  const [homeCatalog, setHomeCatalog] = useState(FALLBACK_CATALOG);
  const [personalizedRecs, setPersonalizedRecs] = useState({ seedTitle: '', items: [] });

  // Handle shared deep-links like /?watch=movie-693134 or /?watch=tv-1396
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const watchParam = params.get('watch');
    if (!watchParam) return;

    const match = watchParam.match(/^(movie|tv|anime)-(\d+)$/);
    if (!match) return;

    const [, rawType, rawId] = match;
    const tmdbId = Number(rawId);

    const localHit = CATALOG.find((m) => m.tmdbId === tmdbId);
    if (localHit) {
      setCurrentTab('home');
      openModal(localHit);
      return;
    }

    if (tmdbService.hasApiKey()) {
      tmdbService.getMediaDetails(tmdbId, rawType, language).then((details) => {
        if (details && details.title) {
          setCurrentTab('home');
          openModal(details);
        }
      });
    }
  }, []);

  // Load live TMDB catalog on language change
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

  // Personalized recommendations row based on last watched or last bookmarked item
  const seedMedia = continueWatching[0]?.media || watchlist[0] || null;
  useEffect(() => {
    let active = true;
    if (!seedMedia) {
      setPersonalizedRecs({ seedTitle: '', items: [] });
      return;
    }

    tmdbService
      .getRecommendations(seedMedia.tmdbId, seedMedia.type, language, seedMedia.genres || [])
      .then((items) => {
        if (active && items?.length) {
          setPersonalizedRecs({ seedTitle: seedMedia.title, items });
        }
      });

    return () => {
      active = false;
    };
  }, [seedMedia?.tmdbId, seedMedia?.id, language]);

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

            {personalizedRecs.items.length > 0 && (
              <MediaRow
                title={t.sections.recommendedForYou(personalizedRecs.seedTitle)}
                items={personalizedRecs.items}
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
      <ShareModal />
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
