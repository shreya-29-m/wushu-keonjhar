import { useState } from 'react';
import { INQUIRY_TOPICS } from '../../data/faqsAndContactData';
import { IMAGES } from '../../data/mediaUrls';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [contactStatus, setContactStatus] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const matched = INQUIRY_TOPICS.find((t) => t.value === topic);
    const label = matched ? matched.label : 'your';
    setContactStatus(
      `Thank you. Your "${label}" inquiry has been received—our district office will respond within 24 hours.`,
    );
    setName('');
    setContact('');
    setTopic('');
    setMessage('');
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden py-section bg-gradient-to-b from-light-surface-container-lowest via-light-surface-container-low to-light-surface-variant/75 dark:from-dark-surface dark:via-dark-surface-container-low dark:to-dark-surface-container"
    >
      <img
        src={IMAGES.dojoInterior}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
      />
      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {/* Office Details + HQ Location Map */}
          <div className="h-full flex flex-col items-center justify-between text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md">
            <div className="flex flex-col items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                location_on
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                District Headquarters
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Keonjhar Indoor Stadium, Mining Road
                <br />
                Keonjhar, Odisha 758001
              </p>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Mon–Sat · 06:00–10:00 &amp; 16:30–19:30
              </span>
            </div>
            <div className="w-full h-36 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant relative">
              <svg viewBox="0 0 360 150" className="w-full h-full" aria-label="Keonjhar Indoor Stadium location map">
                <path
                  d="M20 40 H340 M20 105 H340 M110 15 V135 M245 15 V135"
                  className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="2"
                />
                <circle cx="180" cy="72" r="14" className="fill-light-primary/20 dark:fill-dark-primary/25" />
                <circle cx="180" cy="72" r="6" className="fill-light-primary dark:fill-dark-primary" />
              </svg>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60">
                Mining Road · Keonjhar
              </span>
            </div>
          </div>

          {/* Centered Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="h-full flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md"
          >
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Send a Message
            </h3>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              aria-label="Full Name"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
            />
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or Phone"
              aria-label="Email or Phone"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
            />

            <select
              name="topic"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Select Inquiry Topic"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
            >
              <option value="">Select Inquiry Topic</option>
              {INQUIRY_TOPICS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your inquiry (dojo batch, camp, or event)"
              aria-label="Your inquiry"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
            />
            <button
              type="submit"
              className="btn-3d-primary inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              <span>Send Message</span>
            </button>
            {contactStatus && (
              <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                {contactStatus}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
