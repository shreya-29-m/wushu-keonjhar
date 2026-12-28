import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import AdminFieldInput from '../components/admin/AdminFieldInput';
import CloudinaryImageUpload from '../components/admin/CloudinaryImageUpload';
import GalleryMediaForm from '../components/admin/GalleryMediaForm';
import VideoPlayOverlay from '../components/common/VideoPlayOverlay';
import AlbumModal from '../components/gallery/AlbumModal';
import { resolveGalleryItemImage } from '../services/galleryService';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../utils/videoUtils';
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

    // Default 120000ms timeout + custom override + AbortError translation
    const timeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    await uploadAdminPhoto({ dataUrl: 'data:image/webp;base64,AAAA', fileName: 'test.webp', purpose: 'gallery' }, opts);
    expect(timeoutSpy).toHaveBeenLastCalledWith(expect.any(Function), 120000);
    timeoutSpy.mockRestore();

    const hangingFetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () =>
          reject(init.signal.reason || new DOMException('Aborted', 'AbortError')),
        );
      });

    await expect(
      uploadAdminPhoto(
        { dataUrl: 'data:image/webp;base64,AAAA', fileName: 'slow.webp', purpose: 'gallery' },
        { ...opts, fetchImpl: hangingFetch, timeoutMs: 15 },
      ),
    ).rejects.toThrow('Photo upload timed out. Please try again with a smaller image or stable connection.');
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
    expect(formHtml).toContain('id="gm-video-source"');
    expect(formHtml).toContain('Upload Video (Cloudinary)');
    expect(formHtml).toContain('Upload Custom Thumbnail');

    const customThumbFormHtml = renderToStaticMarkup(
      createElement(GalleryMediaForm, {
        draft: {
          mediaType: 'video',
          videoSource: 'cloudinary',
          albumIds: ['championships'],
          title: 'Cloudinary Highlight',
          captureDate: '2026-12-23',
          videoUrl: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v1/kdwa-gallery/videos/clip.mp4',
          customThumbnailUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/thumb.webp',
        },
        setDraft: () => {},
        albums: [{ id: 'championships', albumName: 'District Championships' }],
        editingId: 'vid-1',
        canPhotosCreate: true,
        canPhotosEdit: true,
        canVideosCreate: true,
        canVideosEdit: true,
        onToggleAlbum: () => {},
        onSubmit: (e) => e.preventDefault(),
        onCancelEdit: () => {},
      }),
    );
    expect(customThumbFormHtml).toContain('Remove Custom Thumbnail');
    expect(customThumbFormHtml).toContain('Replace Cloudinary Video');

    expect(getYouTubeThumbnailUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    );

    const uploaderHtml = renderToStaticMarkup(createElement(CloudinaryImageUpload, { onUploaded: () => {} }));
    expect(uploaderHtml).toContain('Choose from Library');

    const albumVideoHtml = renderToStaticMarkup(
      createElement(AlbumModal, {
        album: {
          albumName: 'Highlights',
          items: [
            {
              id: 'v-cld',
              mediaType: 'video',
              videoSource: 'cloudinary',
              title: 'Cloudinary Clip',
              videoUrl: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v1/clip.mp4',
              thumbnailUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/thumb.webp',
            },
            {
              id: 'p-1',
              mediaType: 'photo',
              title: 'Podium Photo',
              mediaUrl: 'gallery/podium.webp',
            },
          ],
        },
        onClose: () => {},
      }),
    );
    expect(albumVideoHtml).toContain('<video');
    expect(albumVideoHtml).toContain('autoPlay=""');
    expect(albumVideoHtml).toContain('https://res.cloudinary.com/kdwa-cloud/video/upload/v1/clip.mp4');
    expect(albumVideoHtml).toContain('aria-label="Play video: Cloudinary Clip"');
    expect(albumVideoHtml).toContain('aria-label="Podium Photo"');

    const albumYouTubeHtml = renderToStaticMarkup(
      createElement(AlbumModal, {
        album: {
          albumName: 'YouTube Highlights',
          items: [
            {
              id: 'v-yt',
              mediaType: 'video',
              videoSource: 'youtube',
              title: 'YouTube Clip',
              videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
              mediaUrl: 'gallery/yt.webp',
            },
          ],
        },
        onClose: () => {},
      }),
    );
    expect(albumYouTubeHtml).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&amp;autoplay=1');
    expect(getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ', { autoplay: true })).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&autoplay=1',
    );

    const albumPhotoOnlyHtml = renderToStaticMarkup(
      createElement(AlbumModal, {
        album: {
          albumName: 'Photos Only',
          items: [{ id: 'p-only', mediaType: 'photo', title: 'Arena Shot', mediaUrl: 'gallery/arena.webp' }],
        },
        onClose: () => {},
      }),
    );
    expect(albumPhotoOnlyHtml).not.toContain('Play video');
    expect(albumPhotoOnlyHtml).not.toContain('M8 5v14l11-7z');

    const playOverlayHtml = renderToStaticMarkup(createElement(VideoPlayOverlay));
    expect(playOverlayHtml).toContain('bg-black/65');
    expect(playOverlayHtml).toContain('M8 5v14l11-7z');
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

  it('opens AlbumModal at initialIndex and resolves photo mediaUrl over stale thumbnail fields', () => {
    const album = {
      id: 'alb-sync',
      albumName: 'Sync Album',
      items: [
        {
          id: 'item-0',
          mediaType: 'photo',
          title: 'First Photo',
          mediaUrl: 'https://res.cloudinary.com/demo/image/upload/first.webp',
        },
        {
          id: 'item-1',
          mediaType: 'photo',
          title: 'Snake River Photo',
          mediaUrl: 'https://res.cloudinary.com/demo/image/upload/snake-river.webp',
          thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/stale-thumb.webp',
          customThumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/stale-custom.webp',
        },
      ],
    };

    const modalHtml = renderToStaticMarkup(createElement(AlbumModal, { album, initialIndex: 1, onClose: () => {} }));
    expect(modalHtml).toContain('Snake River Photo');
    expect(modalHtml).toContain('snake-river.webp');
    expect(modalHtml).not.toContain('stale-thumb.webp');
    expect(modalHtml).not.toContain('stale-custom.webp');

    expect(
      resolveGalleryItemImage({
        mediaType: 'video',
        mediaUrl: 'https://res.cloudinary.com/demo/image/upload/gen.jpg',
        thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/thumb.jpg',
        customThumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/custom.jpg',
      }),
    ).toBe('https://res.cloudinary.com/demo/image/upload/custom.jpg');
  });
});
