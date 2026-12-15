import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { getVisibleAdminTabs } from '../components/admin/adminSchemas';
import DojoFeaturedForm from '../components/contact/DojoFeaturedForm';
import ContactSection from '../features/home/ContactSection';
import { INITIAL_DOJO_FEATURE_FORM, isValidPhone, validateDojoEnquiry } from '../data/dojoFeatureConfig';
import { submitDojoFeatureRequest } from '../services/dojoRequestService';

describe('Get Your Dojo Featured enquiry form', () => {
  it('validates required fields and phone format while keeping email and comment optional', () => {
    expect(isValidPhone('+91 9861234567')).toBe(true);
    expect(isValidPhone('12345')).toBe(false);

    const missingErrors = validateDojoEnquiry(INITIAL_DOJO_FEATURE_FORM);
    expect(missingErrors.dojoName).toBeDefined();
    expect(missingErrors.fullAddress).toBeDefined();
    expect(missingErrors.headCoachName).toBeDefined();
    expect(missingErrors.contactPhone).toBeDefined();
    expect(missingErrors.email).toBeUndefined();
    expect(missingErrors.comment).toBeUndefined();

    const validEnquiry = validateDojoEnquiry({
      dojoName: 'Barbil Club',
      districtLocation: 'Barbil, Keonjhar',
      fullAddress: 'Main Road, Barbil',
      headCoachName: 'Rajeshwar Munda',
      contactPhone: '9861234567',
      email: '',
      comment: 'Looking to feature our evening Sanda hall.',
    });
    expect(Object.keys(validEnquiry)).toEqual([]);

    const badEmail = validateDojoEnquiry({
      dojoName: 'Barbil Club',
      districtLocation: 'Barbil, Keonjhar',
      fullAddress: 'Main Road, Barbil',
      headCoachName: 'Rajeshwar Munda',
      contactPhone: '9861234567',
      email: 'bad-email',
      comment: '',
    });
    expect(badEmail.email).toBeDefined();
  });

  it('submits payload to POST /dojo-requests and renders comment field without dojo group select', async () => {
    let calledUrl = '';
    const res = await submitDojoFeatureRequest(
      { dojoName: 'Barbil Club', comment: 'Please contact after 5 PM.' },
      {
        baseUrl: 'http://localhost:4000/api',
        fetchImpl: async (url) => {
          calledUrl = url;
          return {
            ok: true,
            status: 201,
            headers: { get: () => 'application/json' },
            json: async () => ({ submitted: true, id: 'dojo-req-1', status: 'pending', message: 'Recorded' }),
          };
        },
      },
    );
    expect(calledUrl).toBe('http://localhost:4000/api/dojo-requests');
    expect(res.submitted).toBe(true);
    expect(res.status).toBe('pending');

    const contactHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ['/contact?topic=get-dojo-featured'] },
        createElement(ContactSection),
      ),
    );
    expect(contactHtml).toContain('Dojo Name *');
    expect(contactHtml).toContain('Comment (Optional)');
    expect(contactHtml).toContain('Submit Enquiry');
    expect(contactHtml).not.toContain('Select Dojo Group');

    const regularContactHtml = renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: ['/contact?topic=general'] }, createElement(ContactSection)),
    );
    expect(regularContactHtml).toContain('Full Name *');
    expect(regularContactHtml).toContain('Send Message');
    expect(regularContactHtml).not.toContain('Submit Enquiry');

    const formHtml = renderToStaticMarkup(createElement(DojoFeaturedForm, { inputClass: 'inp', errorClass: 'err' }));
    expect(formHtml).toContain('Email Address (Optional)');
  });

  it('exposes Dojo Requests admin tab for users with dojos.view permission', () => {
    const adminTabs = getVisibleAdminTabs({ id: 'u1', role: 'district_admin', permissions: ['dojos.view'] });
    expect(adminTabs.some((t) => t.id === 'dojo-requests')).toBe(true);

    const newsOnlyTabs = getVisibleAdminTabs({ id: 'u2', role: 'district_admin', permissions: ['news.view'] });
    expect(newsOnlyTabs.some((t) => t.id === 'dojo-requests')).toBe(false);
  });
});
