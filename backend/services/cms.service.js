import { emitToAdmins } from '../config/socket.js';
import { Reel } from '../models/Reel.model.js';
import { SiteContent } from '../models/SiteContent.model.js';
import { Testimonial } from '../models/Testimonial.model.js';
import { ViralVideo } from '../models/ViralVideo.model.js';
import {
  appendLocalUploadChunk,
  createSignedUploadTicket,
  deleteFromCloudinary,
  deriveCloudinaryHlsUrl,
  deriveCloudinaryPreviewVideoUrl,
  deriveCloudinaryVideoPoster,
  enrichVideoMedia,
  extractCloudinaryPublicId,
  normalizeTrustedMediaInput,
  optimizeCloudinaryUrl,
  uploadBufferToCloudinary,
} from '../utils/cloudinary.util.js';
import { saveSnapshot } from './seed.service.js';

function toBool(val, fallback = false) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') return val === 'true' || val === '1';
  return fallback;
}

// Retired files can still be referenced by older databases. Match only the
// bundled paths, so replacing a sample with an admin upload keeps the entry.
const isDemoVideo = (url) =>
  /^\/media\/reel-(?:[123]|realestate-[12]|talkinghead-1)\.mp4$/.test(url);
const isDemoPoster = (url) => url === '/media/hero-poster.jpg' || url === '/media/intro-poster.jpg';

function portfolioItems(items) {
  return items.filter((item) => item.video?.url && !isDemoVideo(item.video.url)).map(enrichCollectionItem);
}

const retiredLogos = new Map([
  ['/media/brands/eat-a-cut.svg', 'Eat a Cut'],
  ['/media/brands/selgros.svg', 'Selgros'],
  ['/media/brands/aurelia-estates.svg', 'Aurelia Estates'],
  ['/media/brands/aziziyah-properties.svg', 'Aziziyah Properties'],
  ['/media/brands/vaso-fuel.svg', 'Vaso Fuel'],
  ['/media/brands/aura-aesthetics.svg', 'Aura Aesthetics'],
  ['/media/brands/noosh-cafe.svg', 'Noosh Roastery'],
  ['/media/brands/apex-detailers.svg', 'Apex Detailers'],
  ['/media/brands/prime-dental.svg', 'Prime Dental Care'],
  ['/media/brands/fba-growth.svg', 'FBA Growth Lab'],
]);

function cleanLegacyMedia(content) {
  const next = { ...content };
  if (content.clientLogos) {
    next.clientLogos = content.clientLogos.flatMap((logo) => {
      const originalName = retiredLogos.get(logo.logoUrl);
      if (!originalName) return [logo];
      return logo.name === originalName ? [] : [{ ...logo, logoUrl: '' }];
    });
  }
  if (content.hero) {
    next.hero = { ...content.hero };
    if (next.hero.bgVideoUrl === '/media/hero-showreel.mp4') next.hero.bgVideoUrl = '';
    if (isDemoPoster(next.hero.bgPosterUrl)) next.hero.bgPosterUrl = '';
    const trimmedEyebrow = next.hero.eyebrow?.trim();
    if (
      trimmedEyebrow === 'Short-Form Video Editor & Motion Artist' ||
      trimmedEyebrow === "Hi, I'm Rehman," ||
      trimmedEyebrow === "Hi, I'm Rehman" ||
      trimmedEyebrow === "Hi, I'm H-Rehman" ||
      trimmedEyebrow === "Hi, I'm H-Rehman." ||
      trimmedEyebrow === 'Hi, I’m H-Rehman.' ||
      trimmedEyebrow === 'Hi, I’m H-Rehman'
    ) {
      next.hero.eyebrow = 'Hi I’m H-Rehman';
    }
    const trimmedBefore = next.hero.brandHeadlineBefore?.trim();
    if (
      trimmedBefore === 'Short-form video that' ||
      trimmedBefore === 'a short-form video editor that'
    ) {
      next.hero.brandHeadlineBefore = 'I edit videos that ';
    }
    if (next.hero.brandHeadlineHighlight?.trim().toLowerCase() === 'stops the scroll') {
      next.hero.brandHeadlineHighlight = 'stop the scroll';
    }
    if (next.hero.brandHeadlineAfter?.trim().toLowerCase() === 'and fills your calendar.') {
      next.hero.brandHeadlineAfter = ' and grab attention.';
    }
  }
  if (content.about) {
    next.about = { ...content.about };
    if (next.about.introVideoUrl === '/media/intro-showreel.mp4') next.about.introVideoUrl = '';
    if (isDemoPoster(next.about.introPosterUrl)) next.about.introPosterUrl = '';
  }
  return next;
}

function buildInitialSocialLinksFromLegacy(socials) {
  if (!socials || typeof socials !== 'object') return [];
  const legacyEntries = [
    ['instagram', 'Instagram', socials.instagram],
    ['tiktok', 'TikTok', socials.tiktok],
    ['whatsapp-channel', 'WhatsApp Channel', socials.whatsappChannel],
    ['linktree', 'Linktree', socials.linktree],
    ['drive-portfolio', 'Google Drive', socials.drivePortfolio],
  ];

  return legacyEntries
    .filter(([, , rawUrl]) => typeof rawUrl === 'string' && rawUrl.trim().length > 0)
    .map(([slug, label, rawUrl]) => ({
      id: `platform-${slug}`,
      name: label,
      url: rawUrl.trim(),
      logo: { url: '', publicId: '' },
    }));
}

function enrichSiteContentMedia(siteContent) {
  if (!siteContent) return siteContent;
  const next = cleanLegacyMedia(siteContent);

  if (next.brand) {
    const rawSocialLinks =
      Array.isArray(next.brand.socialLinks) &&
      (next.brand.socialLinks.length > 0 || next.brand.socialLinksInitialized)
        ? next.brand.socialLinks
        : buildInitialSocialLinksFromLegacy(next.brand.socials);

    const enrichedSocialLinks = rawSocialLinks
      .filter((item) => item && (item.name || item.url))
      .map((item, idx) => ({
        id: item.id || `platform-${idx + 1}`,
        name: String(item.name || '').trim(),
        url: String(item.url || '').trim(),
        logo: item.logo?.url
          ? {
              url: optimizeCloudinaryUrl(item.logo.url, false),
              publicId: item.logo.publicId || '',
            }
          : { url: '', publicId: '' },
      }));

    next.brand = {
      ...next.brand,
      ...(next.brand.logo?.url
        ? { logo: { ...next.brand.logo, url: optimizeCloudinaryUrl(next.brand.logo.url, false) } }
        : {}),
      ...(next.brand.portrait?.url
        ? {
            portrait: {
              ...next.brand.portrait,
              url: optimizeCloudinaryUrl(next.brand.portrait.url, false),
            },
          }
        : {}),
      socialLinks: enrichedSocialLinks,
    };
  }

  if (next.about?.introVideoUrl) {
    const introUrl = optimizeCloudinaryUrl(next.about.introVideoUrl, true);
    const introHlsUrl = deriveCloudinaryHlsUrl(next.about.introVideoUrl);
    const introPreviewUrl = deriveCloudinaryPreviewVideoUrl(next.about.introVideoUrl);
    const autoPoster = deriveCloudinaryVideoPoster(next.about.introVideoUrl);
    next.about = {
      ...next.about,
      introVideoUrl: introUrl,
      ...(introHlsUrl ? { introVideoHlsUrl: introHlsUrl } : {}),
      ...(introPreviewUrl ? { introVideoPreviewUrl: introPreviewUrl } : {}),
      introPosterUrl: next.about.introPosterUrl
        ? optimizeCloudinaryUrl(next.about.introPosterUrl, false)
        : autoPoster || '',
    };
  }

  if (next.hero?.bgVideoUrl) {
    const bgUrl = optimizeCloudinaryUrl(next.hero.bgVideoUrl, true);
    const bgHlsUrl = deriveCloudinaryHlsUrl(next.hero.bgVideoUrl);
    next.hero = {
      ...next.hero,
      bgVideoUrl: bgUrl,
      ...(bgHlsUrl ? { bgVideoHlsUrl: bgHlsUrl } : {}),
    };
  }

  return next;
}

function enrichCollectionItem(item) {
  if (!item) return item;
  const { video, poster } = enrichVideoMedia(item.video, isDemoPoster(item.poster?.url) ? null : item.poster);
  return {
    ...item,
    video,
    poster,
  };
}

// Older installations have the same preset metrics. A normal save or
// automatic media upload must never confirm those numbers on its own.
const presetStats = new Map([
  ['Years of experience', '3+'],
  ['Videos edited', '650+'],
  ['Clients served', '90+'],
  ['Organic views', '15M+'],
]);
const isPresetStat = (row) => presetStats.has(row.label) && row.value === presetStats.get(row.label);
const isPresetFact = (row) =>
  row.value === '3+ Yrs' && row.label === 'in video editing and motion graphics';

function publicSiteContent(content) {
  const site = enrichSiteContentMedia(content);
  if (!site) return null;
  if (site.hero?.facts && !site.hero.factsReviewed) {
    site.hero.facts = site.hero.facts.filter((fact) => !isPresetFact(fact));
  }
  if (site.about?.stats && !site.about.statsReviewed) {
    site.about.stats = site.about.stats.filter((stat) => !isPresetStat(stat));
  }
  return site;
}

function adminSiteContent(content) {
  const site = enrichSiteContentMedia(content);
  if (!site) return null;
  return {
    ...site,
    hasPresetFact: Boolean(site.hero?.facts?.some(isPresetFact)),
    hasPresetStats: Boolean(site.about?.stats?.some(isPresetStat)),
  };
}

export async function getPublicPortfolioBundleService() {
  const [siteContent, reels, viralVideos, testimonials] = await Promise.all([
    SiteContent.findOne({ singletonKey: 'main' }).lean(),
    Reel.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
    ViralVideo.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
    Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
  ]);

  return {
    siteContent: publicSiteContent(siteContent),
    reels: portfolioItems(reels),
    viralVideos: portfolioItems(viralVideos),
    testimonials: portfolioItems(testimonials),
  };
}

export async function getAdminCmsBundleService() {
  const [siteContent, reels, viralVideos, testimonials] = await Promise.all([
    SiteContent.findOne({ singletonKey: 'main' }).lean(),
    Reel.find().sort({ order: 1, createdAt: -1 }).lean(),
    ViralVideo.find().sort({ order: 1, createdAt: -1 }).lean(),
    Testimonial.find().sort({ order: 1, createdAt: -1 }).lean(),
  ]);

  return {
    siteContent: adminSiteContent(siteContent),
    reels: portfolioItems(reels),
    viralVideos: portfolioItems(viralVideos),
    testimonials: portfolioItems(testimonials),
  };
}

export async function getUploadSignatureService(payload) {
  return createSignedUploadTicket(payload);
}

export async function uploadMediaChunkService(file, body) {
  if (!file?.buffer) {
    const err = new Error('Missing upload chunk data.');
    err.statusCode = 400;
    throw err;
  }
  return appendLocalUploadChunk({
    uploadId: body.uploadId,
    chunkBuffer: file.buffer,
    startByte: Number(body.startByte) || 0,
    totalBytes: Number(body.totalBytes) || file.buffer.length,
    mimeType: body.mimeType || file.mimetype,
  });
}

export async function cleanupDraftUploadService({ publicId, resourceType = 'video' }) {
  if (!publicId || (!publicId.startsWith('rehman-portfolio/') && !publicId.startsWith('localfile-'))) {
    const err = new Error('Invalid draft upload identifier.');
    err.statusCode = 400;
    throw err;
  }

  // Never delete an asset already referenced by a saved DB record
  const [inReel, inViral, inTest, siteDoc] = await Promise.all([
    Reel.exists({ $or: [{ 'video.publicId': publicId }, { 'poster.publicId': publicId }] }),
    ViralVideo.exists({ $or: [{ 'video.publicId': publicId }, { 'poster.publicId': publicId }] }),
    Testimonial.exists({ $or: [{ 'video.publicId': publicId }, { 'poster.publicId': publicId }] }),
    SiteContent.findOne({ singletonKey: 'main' }).lean(),
  ]);

  const inSite =
    siteDoc?.brand?.logo?.publicId === publicId ||
    siteDoc?.brand?.portrait?.publicId === publicId ||
    (siteDoc?.brand?.socialLinks || []).some((item) => item?.logo?.publicId === publicId) ||
    siteDoc?.about?.introVideoPublicId === publicId ||
    extractCloudinaryPublicId(siteDoc?.about?.introVideoUrl) === publicId ||
    siteDoc?.hero?.bgVideoPublicId === publicId ||
    extractCloudinaryPublicId(siteDoc?.hero?.bgVideoUrl) === publicId;

  if (inReel || inViral || inTest || inSite) {
    return { skipped: true, reason: 'Asset is currently active on the website.' };
  }

  await deleteFromCloudinary(publicId, resourceType);
  return { cleaned: true, publicId };
}

export async function updateSiteContentService(payload) {
  let doc = await SiteContent.findOne({ singletonKey: 'main' });
  if (!doc) {
    doc = new SiteContent({ singletonKey: 'main' });
  }

  // Clean up replaced Brand logo or portrait from Cloudinary
  if (payload.brand?.logo?.publicId && doc.brand?.logo?.publicId && payload.brand.logo.publicId !== doc.brand.logo.publicId) {
    await deleteFromCloudinary(doc.brand.logo.publicId, 'image');
  }
  if (
    payload.brand?.portrait?.publicId &&
    doc.brand?.portrait?.publicId &&
    payload.brand.portrait.publicId !== doc.brand.portrait.publicId
  ) {
    await deleteFromCloudinary(doc.brand.portrait.publicId, 'image');
  }

  // Normalize dynamic social platform entries & clean up replaced/deleted platform logos
  if (Array.isArray(payload.brand?.socialLinks)) {
    const sanitizedLinks = payload.brand.socialLinks
      .filter((item) => item && String(item.name || '').trim() && String(item.url || '').trim())
      .map((item, idx) => {
        const verifiedLogo = item.logo?.url
          ? normalizeTrustedMediaInput(
              { url: item.logo.url, publicId: item.logo.publicId },
              false
            ) || { url: String(item.logo.url).trim(), publicId: String(item.logo.publicId || '').trim() }
          : { url: '', publicId: '' };

        return {
          id: String(item.id || `platform-${Date.now()}-${idx}`).trim(),
          name: String(item.name).trim(),
          url: String(item.url).trim(),
          logo: verifiedLogo,
        };
      });

    const retainedLogoPublicIds = new Set(
      sanitizedLinks.map((item) => item.logo?.publicId).filter(Boolean)
    );
    const previousLogoPublicIds = (doc.brand?.socialLinks || [])
      .map((item) => item?.logo?.publicId)
      .filter(Boolean);

    for (const oldPid of previousLogoPublicIds) {
      if (!retainedLogoPublicIds.has(oldPid)) {
        await deleteFromCloudinary(oldPid, 'image');
      }
    }

    payload.brand.socialLinks = sanitizedLinks;
    payload.brand.socialLinksInitialized = true;
  }

  // Clean up replaced Intro Video from Cloudinary and normalize URL
  if (payload.about?.introVideoUrl) {
    const normalizedIntro = normalizeTrustedMediaInput(
      {
        url: payload.about.introVideoUrl,
        publicId: payload.about.introVideoPublicId,
      },
      true
    );
    if (normalizedIntro) {
      const oldIntroPid =
        doc.about?.introVideoPublicId || extractCloudinaryPublicId(doc.about?.introVideoUrl);
      if (oldIntroPid && oldIntroPid !== normalizedIntro.publicId) {
        await deleteFromCloudinary(oldIntroPid, 'video');
      }
      payload.about.introVideoUrl = normalizedIntro.url;
      payload.about.introVideoPublicId = normalizedIntro.publicId;
    }
  }

  for (const section of [
    'brand',
    'hero',
    'marqueeItems',
    'clientLogos',
    'about',
    'services',
    'processSteps',
    'planBuilder',
    'faqs',
    'whatsappBot',
  ]) {
    if (payload[section] !== undefined) {
      if (Array.isArray(payload[section])) {
        doc[section] = payload[section];
      } else if (typeof payload[section] === 'object' && payload[section] !== null) {
        const current = doc[section]?.toObject ? doc[section].toObject() : doc[section] || {};
        doc[section] = {
          ...current,
          ...payload[section],
          ...(payload[section].socials
            ? { socials: { ...(current.socials || {}), ...payload[section].socials } }
            : {}),
        };
      }
    }
  }

  await doc.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'siteContent' });
  return adminSiteContent(doc.toObject());
}

export async function uploadSingleMediaService(file, folder = 'rehman-portfolio/cms') {
  if (!file) {
    const err = new Error('No media file uploaded.');
    err.statusCode = 400;
    throw err;
  }
  return uploadBufferToCloudinary(file.buffer, file.mimetype, folder);
}

async function resolveCreateMediaPair(body, files, videoFolder, posterFolder) {
  let video;
  let poster;

  if (files.video?.[0]) {
    video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, videoFolder);
  } else if (body.videoUrl) {
    video = normalizeTrustedMediaInput(
      { url: body.videoUrl, publicId: body.videoPublicId },
      true
    );
  }

  if (!video?.url || isDemoVideo(video.url)) {
    const error = new Error('Upload a video before publishing.');
    error.statusCode = 400;
    throw error;
  }

  if (files.poster?.[0]) {
    poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, posterFolder);
  } else if (body.posterUrl) {
    const verifiedPoster = normalizeTrustedMediaInput(
      { url: body.posterUrl, publicId: body.posterPublicId },
      false
    );
    if (verifiedPoster) poster = verifiedPoster;
  }
  if (!poster) {
    const autoPoster = deriveCloudinaryVideoPoster(video.url);
    if (autoPoster) poster = { url: autoPoster, publicId: 'auto-video-poster' };
  }

  return { video, poster };
}

async function applyUpdateMediaPair(doc, body, files, videoFolder, posterFolder) {
  if (files.video?.[0]) {
    await deleteFromCloudinary(doc.video?.publicId, 'video');
    doc.video = await uploadBufferToCloudinary(
      files.video[0].buffer,
      files.video[0].mimetype,
      videoFolder
    );
    if (!files.poster?.[0] && !body.posterUrl) {
      const autoPoster = deriveCloudinaryVideoPoster(doc.video.url);
      if (autoPoster && (!doc.poster?.publicId || doc.poster.publicId.startsWith('auto-'))) {
        doc.poster = { url: autoPoster, publicId: 'auto-video-poster' };
      } else if (autoPoster && !doc.poster?.url) {
        doc.poster = { url: autoPoster, publicId: 'auto-video-poster' };
      }
    }
  } else if (body.videoUrl) {
    const verifiedVideo = normalizeTrustedMediaInput(
      { url: body.videoUrl, publicId: body.videoPublicId },
      true
    );
    if (isDemoVideo(verifiedVideo?.url)) {
      const error = new Error('Upload a video before publishing.');
      error.statusCode = 400;
      throw error;
    }
    if (verifiedVideo) {
      if (doc.video?.publicId && doc.video.publicId !== verifiedVideo.publicId) {
        await deleteFromCloudinary(doc.video.publicId, 'video');
      }
      doc.video = verifiedVideo;
      if (!files.poster?.[0] && !body.posterUrl) {
        const autoPoster = deriveCloudinaryVideoPoster(verifiedVideo.url);
        if (
          autoPoster &&
          (!doc.poster?.publicId ||
            doc.poster.publicId.startsWith('auto-') ||
            doc.poster.publicId.startsWith('seed-') ||
            doc.poster.publicId.startsWith('external-'))
        ) {
          doc.poster = { url: autoPoster, publicId: 'auto-video-poster' };
        }
      }
    }
  }

  if (files.poster?.[0]) {
    await deleteFromCloudinary(doc.poster?.publicId, 'image');
    doc.poster = await uploadBufferToCloudinary(
      files.poster[0].buffer,
      files.poster[0].mimetype,
      posterFolder
    );
  } else if (body.posterUrl) {
    const verifiedPoster = normalizeTrustedMediaInput(
      { url: body.posterUrl, publicId: body.posterPublicId },
      false
    );
    if (verifiedPoster) {
      if (doc.poster?.publicId && doc.poster.publicId !== verifiedPoster.publicId) {
        await deleteFromCloudinary(doc.poster.publicId, 'image');
      }
      doc.poster = verifiedPoster;
    }
  }
}

// --- Reels CRUD ---
export async function createReelService(body, files = {}) {
  const { video, poster } = await resolveCreateMediaPair(
    body,
    files,
    'rehman-portfolio/reels',
    'rehman-portfolio/posters'
  );

  const reel = await Reel.create({
    title: body.title,
    niche: body.niche,
    clientHandle: body.clientHandle || '',
    captionHook: body.captionHook || '',
    video,
    poster,
    featuredInHero: toBool(body.featuredInHero, false),
    order: Number(body.order) || 0,
    isActive: toBool(body.isActive, true),
  });

  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'reels' });
  return enrichCollectionItem(reel.toObject());
}

export async function updateReelService(id, body, files = {}) {
  const reel = await Reel.findById(id);
  if (!reel) {
    const err = new Error('Reel not found.');
    err.statusCode = 404;
    throw err;
  }

  await applyUpdateMediaPair(
    reel,
    body,
    files,
    'rehman-portfolio/reels',
    'rehman-portfolio/posters'
  );

  if (body.title !== undefined) reel.title = body.title;
  if (body.niche !== undefined) reel.niche = body.niche;
  if (body.clientHandle !== undefined) reel.clientHandle = body.clientHandle;
  if (body.captionHook !== undefined) reel.captionHook = body.captionHook;
  if (body.featuredInHero !== undefined) reel.featuredInHero = toBool(body.featuredInHero, reel.featuredInHero);
  if (body.order !== undefined) reel.order = Number(body.order) || 0;
  if (body.isActive !== undefined) reel.isActive = toBool(body.isActive, reel.isActive);

  await reel.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'reels' });
  return enrichCollectionItem(reel.toObject());
}

export async function deleteReelService(id) {
  const reel = await Reel.findById(id);
  if (!reel) {
    const err = new Error('Reel not found.');
    err.statusCode = 404;
    throw err;
  }
  await deleteFromCloudinary(reel.video?.publicId, 'video');
  await deleteFromCloudinary(reel.poster?.publicId, 'image');
  await reel.deleteOne();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'reels' });
  return { id };
}

// --- Viral Videos CRUD ---
export async function createViralVideoService(body, files = {}) {
  const { video, poster } = await resolveCreateMediaPair(
    body,
    files,
    'rehman-portfolio/viral',
    'rehman-portfolio/viral-posters'
  );

  const doc = await ViralVideo.create({
    title: body.title,
    clientName: body.clientName,
    niche: body.niche || 'Viral Reel',
    platform: body.platform || 'Instagram',
    viewsLabel: body.viewsLabel,
    metricNote: body.metricNote || '',
    liveUrl: body.liveUrl,
    video,
    poster,
    order: Number(body.order) || 0,
    isActive: toBool(body.isActive, true),
  });

  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'viralVideos' });
  return enrichCollectionItem(doc.toObject());
}

export async function updateViralVideoService(id, body, files = {}) {
  const doc = await ViralVideo.findById(id);
  if (!doc) {
    const err = new Error('Viral result not found.');
    err.statusCode = 404;
    throw err;
  }

  await applyUpdateMediaPair(
    doc,
    body,
    files,
    'rehman-portfolio/viral',
    'rehman-portfolio/viral-posters'
  );

  for (const field of ['title', 'clientName', 'niche', 'platform', 'viewsLabel', 'metricNote', 'liveUrl']) {
    if (body[field] !== undefined) doc[field] = body[field];
  }
  if (body.order !== undefined) doc.order = Number(body.order) || 0;
  if (body.isActive !== undefined) doc.isActive = toBool(body.isActive, doc.isActive);

  await doc.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'viralVideos' });
  return enrichCollectionItem(doc.toObject());
}

export async function deleteViralVideoService(id) {
  const doc = await ViralVideo.findById(id);
  if (!doc) {
    const err = new Error('Viral result not found.');
    err.statusCode = 404;
    throw err;
  }
  await deleteFromCloudinary(doc.video?.publicId, 'video');
  await deleteFromCloudinary(doc.poster?.publicId, 'image');
  await doc.deleteOne();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'viralVideos' });
  return { id };
}

// --- Testimonials CRUD ---
export async function createTestimonialService(body, files = {}) {
  const { video, poster } = await resolveCreateMediaPair(
    body,
    files,
    'rehman-portfolio/testimonials',
    'rehman-portfolio/testimonial-posters'
  );

  const doc = await Testimonial.create({
    clientName: body.clientName,
    role: body.role,
    quote: body.quote || '',
    video,
    poster,
    order: Number(body.order) || 0,
    isActive: toBool(body.isActive, true),
  });

  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'testimonials' });
  return enrichCollectionItem(doc.toObject());
}

export async function updateTestimonialService(id, body, files = {}) {
  const doc = await Testimonial.findById(id);
  if (!doc) {
    const err = new Error('Testimonial not found.');
    err.statusCode = 404;
    throw err;
  }

  await applyUpdateMediaPair(
    doc,
    body,
    files,
    'rehman-portfolio/testimonials',
    'rehman-portfolio/testimonial-posters'
  );

  for (const field of ['clientName', 'role', 'quote']) {
    if (body[field] !== undefined) doc[field] = body[field];
  }
  if (body.order !== undefined) doc.order = Number(body.order) || 0;
  if (body.isActive !== undefined) doc.isActive = toBool(body.isActive, doc.isActive);

  await doc.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'testimonials' });
  return enrichCollectionItem(doc.toObject());
}

export async function deleteTestimonialService(id) {
  const doc = await Testimonial.findById(id);
  if (!doc) {
    const err = new Error('Testimonial not found.');
    err.statusCode = 404;
    throw err;
  }
  await deleteFromCloudinary(doc.video?.publicId, 'video');
  await deleteFromCloudinary(doc.poster?.publicId, 'image');
  await doc.deleteOne();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'testimonials' });
  return { id };
}
