import { useState } from 'react';
import { INITIAL_DOJO_FEATURE_FORM, validateDojoEnquiry } from '../../data/dojoFeatureConfig';
import { submitDojoFeatureRequest } from '../../services/dojoRequestService';
import Button from '../common/Button';

export default function DojoFeaturedForm({ initialName = '', initialEmail = '', inputClass, errorClass }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL_DOJO_FEATURE_FORM,
    headCoachName: initialName,
    email: initialEmail,
  }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  async function handleSubmitEnquiry() {
    const validationErrors = validateDojoEnquiry(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const res = await submitDojoFeatureRequest({
      dojoName: form.dojoName.trim(),
      districtLocation: form.districtLocation.trim(),
      fullAddress: form.fullAddress.trim(),
      headCoachName: form.headCoachName.trim(),
      contactPhone: form.contactPhone.trim(),
      email: form.email.trim(),
      comment: form.comment.trim(),
    });
    setSubmitting(false);
    setResult(res);
    if (res.submitted) {
      setForm(INITIAL_DOJO_FEATURE_FORM);
    }
  }

  return (
    <div className="w-full space-y-gutter-sm">
      <div className="w-full">
        <input
          type="text"
          maxLength={120}
          value={form.dojoName}
          onChange={(e) => setField('dojoName', e.target.value)}
          placeholder="Dojo Name *"
          aria-label="Dojo Name"
          aria-invalid={!!errors.dojoName}
          className={inputClass}
        />
        {errors.dojoName && <p className={errorClass}>{errors.dojoName}</p>}
      </div>

      <div className="w-full">
        <input
          type="text"
          maxLength={120}
          value={form.districtLocation}
          onChange={(e) => setField('districtLocation', e.target.value)}
          placeholder="District / Location *"
          aria-label="District / Location"
          aria-invalid={!!errors.districtLocation}
          className={inputClass}
        />
        {errors.districtLocation && <p className={errorClass}>{errors.districtLocation}</p>}
      </div>

      <div className="w-full">
        <input
          type="text"
          maxLength={300}
          value={form.fullAddress}
          onChange={(e) => setField('fullAddress', e.target.value)}
          placeholder="Full Address *"
          aria-label="Full Address"
          aria-invalid={!!errors.fullAddress}
          className={inputClass}
        />
        {errors.fullAddress && <p className={errorClass}>{errors.fullAddress}</p>}
      </div>

      <div className="w-full">
        <input
          type="text"
          maxLength={100}
          value={form.headCoachName}
          onChange={(e) => setField('headCoachName', e.target.value)}
          placeholder="Head Coach Name *"
          aria-label="Head Coach Name"
          aria-invalid={!!errors.headCoachName}
          className={inputClass}
        />
        {errors.headCoachName && <p className={errorClass}>{errors.headCoachName}</p>}
      </div>

      <div className="w-full">
        <input
          type="tel"
          inputMode="tel"
          maxLength={15}
          value={form.contactPhone}
          onChange={(e) => setField('contactPhone', e.target.value)}
          placeholder="Contact Number (+91) *"
          aria-label="Contact Number"
          aria-invalid={!!errors.contactPhone}
          className={inputClass}
        />
        {errors.contactPhone && <p className={errorClass}>{errors.contactPhone}</p>}
      </div>

      <div className="w-full">
        <input
          type="email"
          maxLength={120}
          value={form.email}
          onChange={(e) => setField('email', e.target.value)}
          placeholder="Email Address (Optional)"
          aria-label="Email Address"
          aria-invalid={!!errors.email}
          className={inputClass}
        />
        {errors.email && <p className={errorClass}>{errors.email}</p>}
      </div>

      <div className="w-full">
        <textarea
          rows={3}
          maxLength={500}
          value={form.comment}
          onChange={(e) => setField('comment', e.target.value)}
          placeholder="Comment (Optional)"
          aria-label="Comment"
          aria-invalid={!!errors.comment}
          className={inputClass}
        />
        {errors.comment && <p className={errorClass}>{errors.comment}</p>}
      </div>

      <Button
        type="button"
        variant="primary"
        disabled={submitting}
        onClick={handleSubmitEnquiry}
        className="px-gutter-lg py-gutter-sm text-label-lg"
      >
        <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
      </Button>

      {result?.error && (
        <p role="alert" className={errorClass}>
          {result.error}
        </p>
      )}
      {result?.submitted && (
        <p role="status" className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
          {result.message}
        </p>
      )}
    </div>
  );
}
