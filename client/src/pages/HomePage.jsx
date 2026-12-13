import AboutSection from '../features/home/AboutSection';
import AchievementsSection from '../features/home/AchievementsSection';
import ContactSection from '../features/home/ContactSection';
import DojosSection from '../features/home/DojosSection';
import EventsSection from '../features/home/EventsSection';
import FaqsSection from '../features/home/FaqsSection';
import HeroSection from '../features/home/HeroSection';
import LeadershipSection from '../features/home/LeadershipSection';
import NewsSection from '../features/home/NewsSection';
import SponsorsSection from '../features/home/SponsorsSection';
import VideoHighlightsSection from '../features/home/VideoHighlightsSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <NewsSection />
      <DojosSection />
      <EventsSection />
      <VideoHighlightsSection />
      <AchievementsSection />
      <LeadershipSection />
      <SponsorsSection />
      <FaqsSection />
      <ContactSection />
    </>
  );
}
