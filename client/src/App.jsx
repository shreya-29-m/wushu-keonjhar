import { useEffect, useState } from 'react';
import EventsAndMedia from './components/EventsAndMedia';
import HeroAndAbout from './components/HeroAndAbout';
import LeadershipSponsorsFaqsContact from './components/LeadershipSponsorsFaqsContact';
import Navbar from './components/Navbar';
import NewsAndDojos from './components/NewsAndDojos';

function getInitialDark() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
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
    <div className="min-h-screen flex flex-col">
      <Navbar isDark={isDark} onToggleTheme={handleToggleTheme} onShare={handleShare} />

      <main className="flex-1">
        <HeroAndAbout />
        <NewsAndDojos />
        <EventsAndMedia />
        <LeadershipSponsorsFaqsContact />
      </main>

      {shareToastOpen && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-gutter-lg py-gutter-sm rounded bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface font-label text-label-md"
        >
          Page link ready to share
        </div>
      )}
    </div>
  );
}
