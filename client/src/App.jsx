import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import AchievementsPage from './pages/AchievementsPage';
import DojosPage from './pages/DojosPage';
import EventsPage from './pages/EventsPage';
import FaqsPage from './pages/FaqsPage';
import GalleryPage from './pages/GalleryPage';
import HomePage from './pages/HomePage';
import MembersPage from './pages/MembersPage';
import NewsPage from './pages/NewsPage';

function getInitialDark() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const [isDark, setIsDark] = useState(getInitialDark);
  const [shareToastOpen, setShareToastOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (isDark) {
      root.classList.add('dark');
      if (meta) meta.setAttribute('content', 'dark');
    } else {
      root.classList.remove('dark');
      if (meta) meta.setAttribute('content', 'light');
    }
  }, [isDark]);

  function handleToggleTheme() {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kdwa-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }

  function handleShare() {
    if (navigator.share) {
      navigator
        .share({
          title: 'Keonjhar District Wushu Association',
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      setShareToastOpen(true);
      setTimeout(() => setShareToastOpen(false), 2400);
    }
  }

  return (
    <BrowserRouter>
      <ScrollManager />
      <div className="min-h-screen flex flex-col">
        <Navbar isDark={isDark} onToggleTheme={handleToggleTheme} onShare={handleShare} />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/dojos" element={<DojosPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>

        <Footer />

        {shareToastOpen && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-gutter-lg py-gutter-sm rounded bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface font-label text-label-md"
          >
            Page link ready to share
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}
