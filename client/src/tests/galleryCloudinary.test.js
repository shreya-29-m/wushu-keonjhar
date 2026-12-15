import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AdminFieldInput from '../components/admin/AdminFieldInput';
import GalleryMediaForm from '../components/admin/GalleryMediaForm';
import GalleryMediaPanel from '../components/admin/GalleryMediaPanel';
import { ADMIN_COLLECTIONS, buildInitialFormState } from '../components/admin/adminSchemas';
import { siteConfigFormToPayload, siteConfigSectionToForm } from '../components/admin/siteConfigSchemas';
import MemberCard from '../components/cards/MemberCard';
import SponsorCard from '../components/cards/SponsorCard';
import { getCloudinaryStatus, uploadAdminPhoto } from '../services/adminService';
import { getImageUrl } from '../services/mediaService';

describe('Cloudinary Gallery & CMS Schema completeness', () => {
  it('calls Cloudinary status and photo upload admin endpoints and resolves HTTPS Cloudinary URLs cleanly', async () => {
    const calls = [];
    const mockFetch = async (url, init) => {
      calls.push({ url, method: init.method, body: init.body });
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({
          configured: true,
          mediaUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/test.webp',
        }),
      };
    };

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch, token: 'jwt-123' };
    const status = await getCloudinaryStatus(opts);
    expect(status.configured).toBe(true);

    const uploaded = await uploadAdminPhoto(
      { dataUrl: 'data:image/webp;base64,AAAA', fileName: 'test.webp', purpose: 'gallery' },
      opts,
    );
    expect(uploaded.mediaUrl).toContain('res.cloudinary.com');
    expect(getImageUrl(uploaded.mediaUrl)).toBe(uploaded.mediaUrl);
    expect(calls[0].url).toBe('http://localhost:4000/api/admin/media/cloudinary-status');
    expect(calls[1].url).toBe('http://localhost:4000/api/admin/media/upload-photo');
  });

  it('renders GalleryMediaPanel with Cloudinary photo upload & multi-album UI without video hosting controls', () => {
    const mediaManager = {
      id: 'u-media',
      role: 'district_admin',
      permissions: ['photos.view', 'photos.create', 'photos.edit', 'gallery.view'],
    };
    const html = renderToStaticMarkup(createElement(GalleryMediaPanel, { user: mediaManager }));
    expect(html).toContain('Photos &amp; Videos');
    expect(html).toContain('Assign to Albums *');
    expect(html).toContain('Upload Photo to Cloudinary');
    expect(html).toContain('Filter media by album');
    expect(html).not.toContain('Upload Video File');
  });

  it('supports Dojo trainingStyles checkboxGroup and Member hierarchy fields in admin schemas', () => {
    const dojosCol = ADMIN_COLLECTIONS.find((c) => c.key === 'dojos');
    const membersCol = ADMIN_COLLECTIONS.find((c) => c.key === 'members');

    const trainingField = dojosCol.fields.find((f) => f.name === 'trainingStyles');
    expect(trainingField).toBeDefined();
    expect(trainingField.type).toBe('checkboxGroup');

    const initialDojo = buildInitialFormState(dojosCol.fields);
    expect(initialDojo.trainingStyles).toEqual(['Taolu']);

    const checkboxHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: trainingField,
        value: ['Taolu', 'Sanda'],
        onChange: () => {},
      }),
    );
    expect(checkboxHtml).toContain('Training Styles *');
    expect(checkboxHtml).toContain('Sanda');

    expect(membersCol.fields.some((f) => f.name === 'reportsTo')).toBe(true);
    expect(membersCol.fields.some((f) => f.name === 'isCertifiedCoach')).toBe(true);
  });

  it('wires About PVM fields, Achievement/Testimonial CMS fields, and stored Member/Sponsor alt texts', () => {
    const aboutForm = siteConfigSectionToForm('aboutAssociation', {
      sidePhoto: 'dojos/kalinga.webp',
      sidePhotoAlt: 'Custom dojo interior',
      pvmItems: [
        { id: 'pvm-purpose', title: 'Purpose', accent: 'primary', body: 'Updated purpose' },
        { id: 'pvm-vision', title: 'Vision', accent: 'secondary', body: 'Updated vision' },
        { id: 'pvm-mission', title: 'Mission', accent: 'primary', body: 'Updated mission' },
      ],
    });
    expect(aboutForm.purposeBody).toBe('Updated purpose');
    expect(aboutForm.sidePhotoAlt).toBe('Custom dojo interior');

    const aboutPayload = siteConfigFormToPayload('aboutAssociation', { ...aboutForm, missionBody: 'New mission' });
    expect(aboutPayload.purposeBody).toBeUndefined();
    expect(aboutPayload.pvmItems[2].body).toBe('New mission');

    const achFields = ADMIN_COLLECTIONS.find((c) => c.key === 'achievements').fields;
    expect(achFields.some((f) => f.name === 'medalLine')).toBe(true);
    expect(achFields.some((f) => f.name === 'athleteAlt')).toBe(true);

    const testFields = ADMIN_COLLECTIONS.find((c) => c.key === 'testimonials').fields;
    expect(testFields.some((f) => f.name === 'roleDisplay')).toBe(true);
    expect(testFields.some((f) => f.name === 'displayOrder')).toBe(true);

    const memberHtml = renderToStaticMarkup(
      createElement(MemberCard, {
        member: {
          id: 'm-1',
          fullName: 'Coach Name',
          officialTitle: 'Head Coach',
          roleCategory: 'Head Coaches',
          shortBio: 'Bio',
          profilePhoto: 'members/coach.webp',
          profilePhotoAlt: 'Custom coach alt description',
        },
      }),
    );
    expect(memberHtml).toContain('alt="Custom coach alt description"');

    const sponsorHtml = renderToStaticMarkup(
      createElement(SponsorCard, {
        sponsor: {
          id: 's-1',
          organizationName: 'Sponsor Name',
          organizationLogo: 'sponsors/org.webp',
          logoAlt: 'Official sponsor badge alt',
        },
      }),
    );
    expect(sponsorHtml).toContain('alt="Official sponsor badge alt"');
  });

  it('renders video metadata inputs (shortTitle, duration, category, desc) when mediaType is video', () => {
    const formHtml = renderToStaticMarkup(
      createElement(GalleryMediaForm, {
        draft: {
          mediaType: 'video',
          albumIds: ['championships'],
          title: 'Changquan Gold Routine',
          altText: '',
          captureDate: '2026-02-15',
          shortCaption: 'Finals',
          mediaUrl: 'gallery/changquan-taolu-routine.webp',
          videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
          shortTitle: 'Changquan Gold',
          duration: '02:18',
          category: 'Taolu Highlight',
          desc: 'Routine recap description',
        },
        setDraft: () => {},
        albums: [{ id: 'championships', albumName: 'District Championships' }],
        editingId: '',
        canPhotosCreate: true,
        canPhotosEdit: true,
        canVideosCreate: true,
        canVideosEdit: true,
        onToggleAlbum: () => {},
        onSubmit: (e) => e.preventDefault(),
        onCancelEdit: () => {},
      }),
    );
    expect(formHtml).toContain('id="gm-short-title"');
    expect(formHtml).toContain('id="gm-duration"');
    expect(formHtml).toContain('id="gm-category"');
    expect(formHtml).toContain('id="gm-desc"');
  });

  it('renders AboutBlocksEditor and AffiliatedLinksEditor through AdminFieldInput', () => {
    const blocksHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'detailSections', label: 'About Blocks', type: 'aboutBlocks', itemPrefix: 'about-block' },
        value: [{ id: 'b1', subtitle: 'Sub', title: 'Block One', body: ['Para 1'], points: ['Pt 1'] }],
        onChange: () => {},
      }),
    );
    expect(blocksHtml).toContain('+ Add Content Block');
    expect(blocksHtml).toContain('Move Up');
    expect(blocksHtml).toContain('Move Down');
    expect(blocksHtml).toContain('Block One');

    const linksHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'affiliatedLinks', label: 'Affiliated Orgs', type: 'affiliatedLinks' },
        value: [{ id: 'a1', name: 'IWUF', role: 'Global Body', url: 'https://www.iwuf.org/' }],
        onChange: () => {},
      }),
    );
    expect(linksHtml).toContain('+ Add Organization');
    expect(linksHtml).toContain('https://www.iwuf.org/');
  });
});
