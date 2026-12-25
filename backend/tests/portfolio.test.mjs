import assert from 'node:assert/strict';
import test from 'node:test';
import { SiteContent } from '../models/SiteContent.model.js';
import { Reel } from '../models/Reel.model.js';
import { Testimonial } from '../models/Testimonial.model.js';
import { ViralVideo } from '../models/ViralVideo.model.js';
import {
  createReelService,
  createTestimonialService,
  createViralVideoService,
  getAdminCmsBundleService,
  getPublicPortfolioBundleService,
} from '../services/cms.service.js';

function mockCms(t, content, items = []) {
  t.mock.method(SiteContent, 'findOne', () => ({ lean: () => content }));
  for (const Model of [Reel, ViralVideo, Testimonial]) {
    t.mock.method(Model, 'find', (query) => ({
      sort: () => ({
        lean: () => items.filter((item) => !query?.isActive || item.isActive),
      }),
    }));
  }
}

test('new and empty portfolios stay free of demo content', async (t) => {
  const site = new SiteContent().toObject();
  assert.equal(site.about.introVideoUrl, '');
  assert.deepEqual(site.clientLogos, []);
  assert.ok(site.about.stats.every((stat) => !stat.value));
  site.services.items = [];
  site.whatsappBot.quickReplies = [];
  mockCms(t, site);
  const bundle = await getPublicPortfolioBundleService();
  assert.deepEqual(bundle.siteContent.services.items, []);
  assert.deepEqual(bundle.siteContent.whatsappBot.quickReplies, []);
  for (const key of ['reels', 'viralVideos', 'testimonials']) assert.deepEqual(bundle[key], []);
});

test('legacy demo files are excluded while edited and unpublished uploads are preserved', async (t) => {
  const site = {
    clientLogos: [
      { name: 'Selgros', logoUrl: '/media/brands/selgros.svg' },
      { name: 'New client', logoUrl: '/uploads/client.svg' },
    ],
    hero: { facts: [{ value: '3+ Yrs', label: 'in video editing and motion graphics' }] },
    about: {
      introVideoUrl: '/media/intro-showreel.mp4',
      stats: [{ value: '650+', label: 'Videos edited' }, { value: '7', label: 'Projects' }],
    },
  };
  mockCms(t, site, [
    { video: { url: '/media/reel-realestate-2.mp4' }, isActive: true },
    { video: { url: '/uploads/one.mp4' }, isActive: true },
    { video: { url: '/uploads/two.mp4' }, isActive: false },
  ]);
  const published = await getPublicPortfolioBundleService();
  const admin = await getAdminCmsBundleService();
  for (const key of ['reels', 'viralVideos', 'testimonials']) {
    assert.deepEqual(published[key].map((item) => item.video.url), ['/uploads/one.mp4']);
    assert.equal(admin[key].length, 2);
  }
  assert.deepEqual(published.siteContent.clientLogos, [site.clientLogos[1]]);
  assert.equal(site.clientLogos.length, 2);
  assert.equal(published.siteContent.about.introVideoUrl, '');
  assert.equal(published.siteContent.about.stats.length, 1);
  assert.equal(admin.siteContent.about.stats.length, 2);
  assert.equal(admin.siteContent.hasPresetFact, true);
  assert.equal(admin.siteContent.hasPresetStats, true);
  assert.equal(published.siteContent.hero.facts.length, 0);
  site.hero.factsReviewed = true;
  site.about.statsReviewed = true;
  site.about.introVideoUrl = '/uploads/intro.mp4';
  const updated = await getPublicPortfolioBundleService();
  assert.equal(updated.siteContent.about.stats.length, 2);
  assert.equal(updated.siteContent.hero.facts.length, 1);
  assert.equal(updated.siteContent.about.introVideoUrl, '/uploads/intro.mp4');
});

test('missing media cannot silently create a demo video', async () => {
  for (const create of [createReelService, createViralVideoService, createTestimonialService]) {
    await assert.rejects(create({}), { statusCode: 400 });
  }
});
