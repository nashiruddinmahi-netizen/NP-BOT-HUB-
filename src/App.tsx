import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { FirstVisitSetupModal } from './components/FirstVisitSetupModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DirectoryProvider } from './context/DirectoryContext';
import { AboutPage } from './pages/AboutPage';
import { BotDetailPage } from './pages/BotDetailPage';
import { CategoryPage } from './pages/CategoryPage';
import { ExplorePage } from './pages/ExplorePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { RecentHistoryPage } from './pages/RecentHistoryPage';
import { SearchPage } from './pages/SearchPage';
import { SubmitBotPage } from './pages/SubmitBotPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <DirectoryProvider>
      <BrowserRouter>
        <ScrollToTop />
        <FirstVisitSetupModal />
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0A192F] dark:bg-[#070E1A] dark:text-[#F1F5F9]">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/explore/" element={<ExplorePage />} />
              <Route path="/bots/:slug" element={<BotDetailPage />} />
              <Route path="/bots/:slug/" element={<BotDetailPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/category/:slug/" element={<CategoryPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/search/" element={<SearchPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/" element={<ProfilePage />} />
              <Route path="/profile/favorites" element={<FavoritesPage />} />
              <Route path="/profile/favorites/" element={<FavoritesPage />} />
              <Route path="/profile/recent" element={<RecentHistoryPage />} />
              <Route path="/profile/recent/" element={<RecentHistoryPage />} />
              <Route path="/profile/settings" element={<ProfileSettingsPage />} />
              <Route path="/profile/settings/" element={<ProfileSettingsPage />} />
              <Route path="/submit" element={<SubmitBotPage />} />
              <Route path="/submit/" element={<SubmitBotPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/about/" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </DirectoryProvider>
  );
}
