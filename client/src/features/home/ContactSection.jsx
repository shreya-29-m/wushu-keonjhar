import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getInquiryTopics, submitInquiry } from '../../services/contactService';
import { getContactOffice } from '../../services/siteConfigService';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SiteImage from '../../components/common/SiteImage';
import DojoFeaturedForm from '../../components/contact/DojoFeaturedForm';
import HeadquartersCard from './HeadquartersCard';

export default function ContactSection() {
  const [searchParams] = useSearchParams();
  const dojoParam = searchParams.get('dojo') || '';
  const topicParam = searchParams.get('topic') || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topicDraft, setTopicDraft] = useState(null);
  const [messageDraft, setMessageDraft] = useState(null);
  const [consent, setConsent] = useState(false);

  const topic = topicDraft ?? (topicParam || (dojoParam ? 'admission-camp' : ''));
  const message = messageDraft ?? (dojoParam ? `Inquiry regarding ${dojoParam}: ` : '');
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [contactStatus, setContactStatus] = useState('');
  const [contactIsError, setContactIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    data: office,
    error: officeError,
    retry: retryOffice,
  } = useAsyncData(getContactOffice, {
    officeTitle: '',
    officeAddressLines: [],
    officialEmail: '',
    officialPhone: '',
    officeHours: '',
    mapPinLabel: '',
    mapAriaLabel: 'Location map',
    backgroundPhoto: '',
    formTitle: 'Send a Message',
    submitButtonText: 'Send Message',
    contactHint: '',
  });
  const { data: topics, error: topicsError, retry: retryTopics } = useAsyncData(getInquiryTopics, []);
  const loadError = officeError || topicsError;

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!/^[\p{L}][\p{L}\s.'-]{1,79}$/u.test(trimmedName)) {
      newErrors.name = 'Enter a valid name (2–80 characters).';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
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
    if (!consent) {
      newErrors.consent = 'Please confirm consent before sending.';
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

    setContactIsError(Boolean(res.error && !res.sent && !res.demo));
    setContactStatus(res.message || res.error || 'Demo mode: this message is not sent anywhere yet.');
    if (res.sent) {
      setName('');
      setEmail('');
      setPhone('');
      setTopicDraft('');
      setMessageDraft('');
      setConsent(false);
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
        {loadError && (
          <SectionError
            message="Unable to load contact office details."
            onRetry={() => {
              if (officeError) retryOffice();
              if (topicsError) retryTopics();
            }}
            className="mb-gutter-lg"
          />
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <HeadquartersCard
            office={office}
            mapModalOpen={mapModalOpen}
            onOpenMap={() => setMapModalOpen(true)}
            onCloseMap={() => setMapModalOpen(false)}
          />

          {/* Inquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="h-full flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md"
          >
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {office.formTitle}
            </h3>

            {dojoParam && (
              <p className="w-full rounded-sm bg-light-surface-container dark:bg-dark-surface-container px-gutter-md py-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant">
                Pre-filled inquiry for: {dojoParam}
              </p>
            )}

            {topic === 'get-dojo-featured' ? (
              <>
                <div className="w-full">
                  <select
                    required
                    value={topic}
                    onChange={(e) => {
                      setTopicDraft(e.target.value);
                      setErrors((prev) => ({ ...prev, topic: '' }));
                    }}
                    aria-label="Select Inquiry Topic"
                    aria-invalid={!!errors.topic}
                    className={`${inputClass} pl-gutter-md pr-10`}
                  >
                    <option value="">Select Inquiry Topic *</option>
                    {topics.map((item) => (
                      <option key={item.id} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <DojoFeaturedForm
                  initialName={name}
                  initialEmail={email}
                  inputClass={inputClass}
                  errorClass={errorClass}
                />
              </>
            ) : (
              <>
                <div className="w-full">
                  <input
                    type="text"
                    required
                    maxLength={80}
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
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="Email Address *"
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
                    maxLength={15}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="Phone Number (+91, optional)"
                    aria-label="Phone Number"
                    aria-invalid={!!errors.phone}
                    className={inputClass}
                  />
                  {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                </div>

                <p className="w-full text-left font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {office.contactHint}
                </p>

                <div className="w-full">
                  <select
                    required
                    value={topic}
                    onChange={(e) => {
                      setTopicDraft(e.target.value);
                      setErrors((prev) => ({ ...prev, topic: '' }));
                    }}
                    aria-label="Select Inquiry Topic"
                    aria-invalid={!!errors.topic}
                    className={`${inputClass} pl-gutter-md pr-10`}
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
                      setMessageDraft(e.target.value);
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

                <div className="w-full text-left">
                  <label
                    htmlFor="contact-consent"
                    className="flex items-start gap-2.5 cursor-pointer font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    <input
                      id="contact-consent"
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        setErrors((prev) => ({ ...prev, consent: '' }));
                      }}
                      aria-invalid={!!errors.consent}
                      className="mt-0.5 h-4 w-4 rounded border-light-outline-variant dark:border-dark-outline-variant text-light-primary focus:ring-light-primary shrink-0"
                    />
                    <span>I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry. *</span>
                  </label>
                  {errors.consent && <p className={errorClass}>{errors.consent}</p>}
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
                  <p
                    role="status"
                    className={
                      contactIsError
                        ? errorClass
                        : 'font-body text-body-sm text-light-secondary dark:text-dark-secondary'
                    }
                  >
                    {contactStatus}
                  </p>
                )}
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
