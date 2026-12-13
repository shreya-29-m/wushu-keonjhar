import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import ContactSection from '../features/home/ContactSection';

export default function ContactPage() {
  return (
    <div className="min-h-[70vh]">
      <SubpageBreadcrumb pageName="Contact" icon="mail" subtitle="District Office & Inquiry Form" />
      <ContactSection />
    </div>
  );
}
