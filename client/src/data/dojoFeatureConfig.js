export const INITIAL_DOJO_FEATURE_FORM = {
  dojoName: '',
  districtLocation: 'Keonjhar',
  fullAddress: '',
  headCoachName: '',
  contactPhone: '',
  email: '',
  comment: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export function isValidPhone(phone) {
  return PHONE_RE.test(String(phone || '').trim());
}

export function validateDojoEnquiry(form) {
  const errors = {};
  if (!form.dojoName.trim()) errors.dojoName = 'Dojo name is required.';
  if (!form.districtLocation.trim()) errors.districtLocation = 'District / location is required.';
  if (!form.fullAddress.trim()) errors.fullAddress = 'Full address is required.';
  if (!form.headCoachName.trim()) errors.headCoachName = 'Head coach name is required.';
  if (!isValidPhone(form.contactPhone)) {
    errors.contactPhone = 'Enter a valid 10-digit Indian contact number.';
  }
  const trimmedEmail = String(form.email || '').trim();
  if (trimmedEmail && (trimmedEmail.length > 120 || !EMAIL_RE.test(trimmedEmail))) {
    errors.email = 'Please enter a valid email address.';
  }
  if (String(form.comment || '').trim().length > 500) {
    errors.comment = 'Comment must be 500 characters or fewer.';
  }
  return errors;
}
