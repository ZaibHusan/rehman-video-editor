import { emitToAdmins } from '../config/socket.js';
import { Reel } from '../models/Reel.model.js';
import { SiteContent } from '../models/SiteContent.model.js';
import { Testimonial } from '../models/Testimonial.model.js';
import { ViralVideo } from '../models/ViralVideo.model.js';
import {
  deleteFromCloudinary,
  deriveCloudinaryVideoPoster,
  uploadBufferToCloudinary,
} from '../utils/cloudinary.util.js';
import { saveSnapshot } from './seed.service.js';

function toBool(val, fallback = false) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') return val === 'true' || val === '1';
  return fallback;
}

export async function getPublicPortfolioBundleService() {
  const [siteContent, reels, viralVideos, testimonials] = await Promise.all([
    SiteContent.findOne({ singletonKey: 'main' }).lean(),
    Reel.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
    ViralVideo.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
    Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
  ]);

  return {
    siteContent,
    reels,
    viralVideos,
    testimonials,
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
    siteContent,
    reels,
    viralVideos,
    testimonials,
  };
}

export async function updateSiteContentService(payload) {
  let doc = await SiteContent.findOne({ singletonKey: 'main' });
  if (!doc) {
    doc = new SiteContent({ singletonKey: 'main' });
  }

  for (const section of [
    'brand',
    'hero',
    'marqueeItems',
    'clientLogos',
    'about',
    'services',
    'processSteps',
    'agencies',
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
  return doc.toObject();
}

export async function uploadSingleMediaService(file, folder = 'rehman-portfolio/cms') {
  if (!file) {
    const err = new Error('No media file uploaded.');
    err.statusCode = 400;
    throw err;
  }
  return uploadBufferToCloudinary(file.buffer, file.mimetype, folder);
}

// --- Reels CRUD ---
export async function createReelService(body, files = {}) {
  let video = { url: body.videoUrl || '/media/reel-1.mp4', publicId: 'external-video' };
  let poster = { url: body.posterUrl || '/media/hero-poster.jpg', publicId: 'external-poster' };

  if (files.video?.[0]) {
    video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/reels');
  }
  if (files.poster?.[0]) {
    poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/posters');
  } else if (files.video?.[0]) {
    const autoPoster = deriveCloudinaryVideoPoster(video.url);
    if (autoPoster) poster = { url: autoPoster, publicId: 'auto-video-poster' };
  }

  const reel = await Reel.create({
    title: body.title,
    niche: body.niche,
    clientHandle: body.clientHandle || '@hrehman_edits',
    captionHook: body.captionHook || '',
    video,
    poster,
    featuredInHero: toBool(body.featuredInHero, false),
    order: Number(body.order) || 0,
    isActive: toBool(body.isActive, true),
  });

  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'reels' });
  return reel.toObject();
}

export async function updateReelService(id, body, files = {}) {
  const reel = await Reel.findById(id);
  if (!reel) {
    const err = new Error('Reel not found.');
    err.statusCode = 404;
    throw err;
  }

  if (files.video?.[0]) {
    await deleteFromCloudinary(reel.video?.publicId, 'video');
    reel.video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/reels');
    if (!files.poster?.[0]) {
      const autoPoster = deriveCloudinaryVideoPoster(reel.video.url);
      if (autoPoster) reel.poster = { url: autoPoster, publicId: 'auto-video-poster' };
    }
  } else if (body.videoUrl) {
    reel.video = { url: body.videoUrl, publicId: 'external-video' };
  }

  if (files.poster?.[0]) {
    await deleteFromCloudinary(reel.poster?.publicId, 'image');
    reel.poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/posters');
  } else if (body.posterUrl) {
    reel.poster = { url: body.posterUrl, publicId: 'external-poster' };
  }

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
  return reel.toObject();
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
  let video = { url: body.videoUrl || '/media/reel-1.mp4', publicId: 'external-viral-video' };
  let poster = { url: body.posterUrl || '/media/hero-poster.jpg', publicId: 'external-viral-poster' };

  if (files.video?.[0]) {
    video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/viral');
  }
  if (files.poster?.[0]) {
    poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/viral-posters');
  } else if (files.video?.[0]) {
    const autoPoster = deriveCloudinaryVideoPoster(video.url);
    if (autoPoster) poster = { url: autoPoster, publicId: 'auto-viral-poster' };
  }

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
  return doc.toObject();
}

export async function updateViralVideoService(id, body, files = {}) {
  const doc = await ViralVideo.findById(id);
  if (!doc) {
    const err = new Error('Viral result not found.');
    err.statusCode = 404;
    throw err;
  }

  if (files.video?.[0]) {
    await deleteFromCloudinary(doc.video?.publicId, 'video');
    doc.video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/viral');
    if (!files.poster?.[0]) {
      const autoPoster = deriveCloudinaryVideoPoster(doc.video.url);
      if (autoPoster) doc.poster = { url: autoPoster, publicId: 'auto-viral-poster' };
    }
  } else if (body.videoUrl) {
    doc.video = { url: body.videoUrl, publicId: 'external-viral-video' };
  }

  if (files.poster?.[0]) {
    await deleteFromCloudinary(doc.poster?.publicId, 'image');
    doc.poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/viral-posters');
  } else if (body.posterUrl) {
    doc.poster = { url: body.posterUrl, publicId: 'external-viral-poster' };
  }

  for (const field of ['title', 'clientName', 'niche', 'platform', 'viewsLabel', 'metricNote', 'liveUrl']) {
    if (body[field] !== undefined) doc[field] = body[field];
  }
  if (body.order !== undefined) doc.order = Number(body.order) || 0;
  if (body.isActive !== undefined) doc.isActive = toBool(body.isActive, doc.isActive);

  await doc.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'viralVideos' });
  return doc.toObject();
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
  let video = { url: body.videoUrl || '/media/reel-1.mp4', publicId: 'external-test-video' };
  let poster = { url: body.posterUrl || '/media/intro-poster.jpg', publicId: 'external-test-poster' };

  if (files.video?.[0]) {
    video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/testimonials');
  }
  if (files.poster?.[0]) {
    poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/testimonial-posters');
  } else if (files.video?.[0]) {
    const autoPoster = deriveCloudinaryVideoPoster(video.url);
    if (autoPoster) poster = { url: autoPoster, publicId: 'auto-test-poster' };
  }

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
  return doc.toObject();
}

export async function updateTestimonialService(id, body, files = {}) {
  const doc = await Testimonial.findById(id);
  if (!doc) {
    const err = new Error('Testimonial not found.');
    err.statusCode = 404;
    throw err;
  }

  if (files.video?.[0]) {
    await deleteFromCloudinary(doc.video?.publicId, 'video');
    doc.video = await uploadBufferToCloudinary(files.video[0].buffer, files.video[0].mimetype, 'rehman-portfolio/testimonials');
    if (!files.poster?.[0]) {
      const autoPoster = deriveCloudinaryVideoPoster(doc.video.url);
      if (autoPoster) doc.poster = { url: autoPoster, publicId: 'auto-test-poster' };
    }
  } else if (body.videoUrl) {
    doc.video = { url: body.videoUrl, publicId: 'external-test-video' };
  }

  if (files.poster?.[0]) {
    await deleteFromCloudinary(doc.poster?.publicId, 'image');
    doc.poster = await uploadBufferToCloudinary(files.poster[0].buffer, files.poster[0].mimetype, 'rehman-portfolio/testimonial-posters');
  } else if (body.posterUrl) {
    doc.poster = { url: body.posterUrl, publicId: 'external-test-poster' };
  }

  for (const field of ['clientName', 'role', 'quote']) {
    if (body[field] !== undefined) doc[field] = body[field];
  }
  if (body.order !== undefined) doc.order = Number(body.order) || 0;
  if (body.isActive !== undefined) doc.isActive = toBool(body.isActive, doc.isActive);

  await doc.save();
  await saveSnapshot();
  emitToAdmins('cms:updated', { section: 'testimonials' });
  return doc.toObject();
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
