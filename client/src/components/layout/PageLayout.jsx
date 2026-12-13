import { Outlet } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';

export default function PageLayout({ isDark, onToggleTheme, onShare, shareToastOpen }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isDark={isDark} onToggleTheme={onToggleTheme} onShare={onShare} />

      <main className="flex-1">
        <Outlet />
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
  );
}
