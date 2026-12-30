import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AdminFieldInput from '../components/admin/AdminFieldInput';
import { getFieldLimit } from '../utils/fieldLimitHelpers';

const SAMPLE_LIMITS = {
  news: { headline: 160, shortSummary: 600 },
  dojos: { studentCount: { min: 0, max: 10000 } },
  siteConfig: {
    branding: { associationShortName: 60 },
    pvmItem: { body: 400 },
    aboutContentBlock: { subtitle: 120, title: 160 },
    affiliatedOrg: { name: 140, role: 180, url: 400 },
    inquiryTopics: { label: 100 },
  },
};

describe('Centralized CMS field limits helpers and AdminFieldInput integration', () => {
  it('resolves collection, SiteConfig, and nested SiteConfig field limits accurately', () => {
    expect(getFieldLimit(SAMPLE_LIMITS, 'news', 'headline').maxLength).toBe(160);
    expect(getFieldLimit(SAMPLE_LIMITS, 'dojos', 'studentCount')).toEqual({
      maxLength: undefined,
      min: 0,
      max: 10000,
    });
    expect(getFieldLimit(SAMPLE_LIMITS, 'branding', 'associationShortName').maxLength).toBe(60);
    expect(getFieldLimit(SAMPLE_LIMITS, 'aboutAssociation', 'purposeBody').maxLength).toBe(400);
    expect(getFieldLimit(SAMPLE_LIMITS, 'aboutAssociation', 'visionBody').maxLength).toBe(400);
    expect(getFieldLimit(SAMPLE_LIMITS, 'aboutAssociation', 'missionBody').maxLength).toBe(400);
    expect(getFieldLimit(SAMPLE_LIMITS, 'aboutContentBlock', 'title').maxLength).toBe(160);
    expect(getFieldLimit(SAMPLE_LIMITS, 'affiliatedOrg', 'url').maxLength).toBe(400);
    expect(getFieldLimit(SAMPLE_LIMITS, 'inquiryTopics', 'label').maxLength).toBe(100);
    expect(getFieldLimit({}, 'news', 'headline').maxLength).toBeUndefined();
  });

  it('applies maxLength and character counter on AdminFieldInput when fieldLimits are present', () => {
    const textHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'headline', label: 'Headline', type: 'text', required: true },
        value: 'Hello',
        fieldLimits: SAMPLE_LIMITS,
        limitScope: 'news',
        onChange: () => {},
      }),
    );
    expect(textHtml).toContain('maxLength="160"');
    expect(textHtml).toContain('5 / 160');

    const textareaHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'shortSummary', label: 'Short Summary', type: 'textarea', required: true },
        value: 'Summary text',
        fieldLimits: SAMPLE_LIMITS,
        limitScope: 'news',
        onChange: () => {},
      }),
    );
    expect(textareaHtml).toContain('maxLength="600"');
    expect(textareaHtml).toContain('12 / 600');

    const noLimitHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'headline', label: 'Headline', type: 'text', required: true },
        value: 'Hello',
        fieldLimits: {},
        limitScope: 'news',
        onChange: () => {},
      }),
    );
    expect(noLimitHtml).not.toContain('maxLength=');
    expect(noLimitHtml).not.toContain(' / ');
  });

  it('forwards fieldLimits into nested SiteConfig editors', () => {
    const blocksHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'detailSections', label: 'Detail Sections', type: 'aboutBlocks' },
        value: [{ id: 'b1', subtitle: 'Sub', title: 'Main Title', body: [], points: [] }],
        fieldLimits: SAMPLE_LIMITS,
        limitScope: 'aboutWushu',
        onChange: () => {},
      }),
    );
    expect(blocksHtml).toContain('maxLength="120"');
    expect(blocksHtml).toContain('3 / 120');
    expect(blocksHtml).toContain('maxLength="160"');
    expect(blocksHtml).toContain('10 / 160');

    const topicsHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: { name: 'topics', label: 'Topics', type: 'inquiryTopics' },
        value: [{ id: 't1', value: 'general', label: 'General' }],
        fieldLimits: SAMPLE_LIMITS,
        limitScope: 'inquiryTopics',
        onChange: () => {},
      }),
    );
    expect(topicsHtml).toContain('maxLength="100"');
    expect(topicsHtml).toContain('7 / 100');
  });
});
