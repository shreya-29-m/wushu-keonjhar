export const NAV_LINKS = [
  { id: 'nav-home', label: 'Home', to: '/', showInPrimary: true, showInFooter: false },
  { id: 'nav-about', label: 'About', to: '/#about', showInPrimary: true, showInFooter: true },
  { id: 'nav-news', label: 'News', to: '/news', showInPrimary: true, showInFooter: true },
  { id: 'nav-events', label: 'Events', to: '/events', showInPrimary: true, showInFooter: true },
  { id: 'nav-gallery', label: 'Gallery', to: '/gallery', showInPrimary: true, showInFooter: true },
  { id: 'nav-dojos', label: 'Dojos', to: '/dojos', showInPrimary: true, showInFooter: true },
  { id: 'nav-members', label: 'Members', to: '/members', showInPrimary: true, showInFooter: false },
];

export const MORE_NAV_LINKS = [
  { id: 'nav-achievements', label: 'Achievements', to: '/achievements', showInFooter: true },
  { id: 'nav-faqs', label: 'FAQs', to: '/faqs', showInFooter: false },
  { id: 'nav-contact', label: 'Contact', to: '/contact', showInFooter: false },
];

export const FOOTER_QUICK_LINKS = [
  ...NAV_LINKS.filter((l) => l.showInFooter),
  ...MORE_NAV_LINKS.filter((l) => l.showInFooter),
].sort((a, b) => {
  const order = ['About', 'News', 'Events', 'Gallery', 'Achievements', 'Dojos'];
  return order.indexOf(a.label) - order.indexOf(b.label);
});
