import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import PageLayout from './components/layout/PageLayout';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const DojosPage = lazy(() => import('./pages/DojosPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const MembersPage = lazy(() => import('./pages/MembersPage'));
const FaqsPage = lazy(() => import('./pages/FaqsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function getInitialDark() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function scrollToElementId(targetId) {
  if (!targetId) return false;
  const target = document.getElementById(targetId);
  if (!target) return false;
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  return true;
}

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }

    const targetId = hash.slice(1);
    if (scrollToElementId(targetId)) return undefined;

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (scrollToElementId(targetId) || attempts >= 15) {
        window.clearInterval(timer);
      }
    }, 40);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);

  useEffect(() => {
    function handleSameHashClick(e) {
      const anchor = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!anchor) return;
      const url = new URL(anchor.href, window.location.origin);
      if (url.origin === window.location.origin && url.pathname === pathname && url.hash && url.hash === hash) {
        scrollToElementId(url.hash.slice(1));
      }
    }
    document.addEventListener('click', handleSameHashClick);
    return () => document.removeEventListener('click', handleSameHashClick);
  }, [pathname, hash]);

  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-gutter-lg py-section">
      <p
        role="status"
        className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        Loading page...
      </p>
    </div>
  );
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
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route
            element={
              <PageLayout
                isDark={isDark}
                onToggleTheme={handleToggleTheme}
                onShare={handleShare}
                shareToastOpen={shareToastOpen}
              />
            }
          >
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/dojos" element={<DojosPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<AdminLayout isDark={isDark} onToggleTheme={handleToggleTheme} />}>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
