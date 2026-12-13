import AboutSection from '../components/sections/AboutSection';
import AchievementsSection from '../components/sections/AchievementsSection';
import ContactSection from '../components/sections/ContactSection';
import DojosSection from '../components/sections/DojosSection';
import EventsSection from '../components/sections/EventsSection';
import FaqsSection from '../components/sections/FaqsSection';
import HeroSection from '../components/sections/HeroSection';
import LeadershipSection from '../components/sections/LeadershipSection';
import NewsSection from '../components/sections/NewsSection';
import SponsorsSection from '../components/sections/SponsorsSection';
import VideoHighlightsSection from '../components/sections/VideoHighlightsSection';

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
