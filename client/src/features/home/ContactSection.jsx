import { useState } from 'react';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getInquiryTopics, submitInquiry } from '../../services/contactService';
import { getContactOffice } from '../../services/siteConfigService';
import Button from '../../components/common/Button';
import SiteImage from '../../components/common/SiteImage';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [contactStatus, setContactStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: office } = useAsyncData(getContactOffice, {
    officeTitle: '',
    officeAddressLines: [],
    officeHours: '',
    mapPinLabel: '',
    mapAriaLabel: 'Location map',
    backgroundPhoto: '',
    formTitle: 'Send a Message',
    submitButtonText: 'Send Message',
    contactHint: '',
  });
  const { data: topics } = useAsyncData(getInquiryTopics, []);

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(trimmedName)) {
      newErrors.name = 'Enter a valid name (2–60 characters).';
    }
    if (!trimmedEmail && !trimmedPhone) {
      newErrors.contact = 'Please provide either your email or phone number.';
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (trimmedPhone && !/^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(trimmedPhone)) {
      newErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!topic) {
      newErrors.topic = 'Please select an inquiry topic.';
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 1000) {
      newErrors.message = 'Message must contain 10–1000 characters.';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setContactStatus('');
      return;
    }

    setSubmitting(true);
    const res = await submitInquiry({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      topic,
      message: trimmedMessage,
    });
    setSubmitting(false);

    setContactStatus(res.message || res.error || 'Demo mode: this message is not sent anywhere yet.');
    if (res.sent) {
      setName('');
      setEmail('');
      setPhone('');
      setTopic('');
      setMessage('');
    }
  }

  const inputClass =
    'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center';
  const errorClass = 'text-red-600 dark:text-red-400 font-body text-body-sm';

  return (
    <section
      id="contact"
      className="relative overflow-hidden py-section bg-gradient-to-b from-light-surface-container-lowest via-light-surface-container-low to-light-surface-variant/75 dark:from-dark-surface dark:via-dark-surface-container-low dark:to-dark-surface-container"
    >
      {office.backgroundPhoto && (
        <SiteImage
          src={office.backgroundPhoto}
          decorative
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
        />
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {/* Office Details */}
          <div className="h-full flex flex-col items-center justify-between text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md">
            <div className="flex flex-col items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                location_on
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {office.officeTitle}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {office.officeAddressLines[0]}
                {office.officeAddressLines[1] && (
                  <>
                    <br />
                    {office.officeAddressLines[1]}
                  </>
                )}
              </p>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {office.officeHours}
              </span>
            </div>

            <div className="w-full h-36 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant relative">
              <svg viewBox="0 0 360 150" className="w-full h-full" aria-label={office.mapAriaLabel}>
                <path
                  d="M20 40 H340 M20 105 H340 M110 15 V135 M245 15 V135"
                  className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="2"
                />
                <circle cx="180" cy="72" r="14" className="fill-light-primary/20 dark:fill-dark-primary/25" />
                <circle cx="180" cy="72" r="6" className="fill-light-primary dark:fill-dark-primary" />
              </svg>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60">
                {office.mapPinLabel}
              </span>
            </div>
          </div>

          {/* Inquiry Form */}
          <form
            noValidate
            onSubmit={handleSubmit}
            className="h-full flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md"
          >
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {office.formTitle}
            </h3>

            <div className="w-full">
              <input
                type="text"
                required
                maxLength={60}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="Full Name *"
                aria-label="Full Name"
                aria-invalid={!!errors.name}
                className={inputClass}
              />
              {errors.name && <p className={errorClass}>{errors.name}</p>}
            </div>

            <div className="w-full">
              <input
                type="email"
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '', contact: '' }));
                }}
                placeholder="Email Address"
                aria-label="Email Address"
                aria-invalid={!!errors.email}
                className={inputClass}
              />
              {errors.email && <p className={errorClass}>{errors.email}</p>}
            </div>

            <div className="w-full">
              <input
                type="tel"
                inputMode="tel"
                maxLength={14}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setErrors((prev) => ({ ...prev, phone: '', contact: '' }));
                }}
                placeholder="Phone Number (+91)"
                aria-label="Phone Number"
                aria-invalid={!!errors.phone}
                className={inputClass}
              />
              {errors.phone && <p className={errorClass}>{errors.phone}</p>}
            </div>

            <p className="w-full text-left font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {office.contactHint}
            </p>

            {errors.contact && (
              <p className={errorClass} role="alert">
                {errors.contact}
              </p>
            )}

            <div className="w-full">
              <select
                required
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setErrors((prev) => ({ ...prev, topic: '' }));
                }}
                aria-label="Select Inquiry Topic"
                aria-invalid={!!errors.topic}
                className={inputClass}
              >
                <option value="">Select Inquiry Topic *</option>
                {topics.map((item) => (
                  <option key={item.id} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              {errors.topic && <p className={errorClass}>{errors.topic}</p>}
            </div>

            <div className="w-full">
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={1000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setErrors((prev) => ({ ...prev, message: '' }));
                }}
                placeholder="Your inquiry (10–1000 characters) *"
                aria-label="Your inquiry"
                aria-invalid={!!errors.message}
                className={inputClass}
              />
              {errors.message && <p className={errorClass}>{errors.message}</p>}
              <p className="text-right font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {message.length}/1000
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              className="px-gutter-lg py-gutter-sm text-label-lg"
            >
              <span>{submitting ? 'Sending...' : office.submitButtonText}</span>
            </Button>

            {contactStatus && (
              <p role="status" className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
                {contactStatus}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
