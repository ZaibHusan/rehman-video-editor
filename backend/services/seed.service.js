import { persistLocalSnapshot, restoreSnapshotIfAvailable } from '../config/db.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.model.js';
import { FinanceRecord } from '../models/FinanceRecord.model.js';
import { Reel } from '../models/Reel.model.js';
import { SiteContent } from '../models/SiteContent.model.js';
import { Testimonial } from '../models/Testimonial.model.js';
import { ViralVideo } from '../models/ViralVideo.model.js';

export const ALL_MODELS = {
  siteContents: SiteContent,
  reels: Reel,
  viralVideos: ViralVideo,
  testimonials: Testimonial,
  analyticsEvents: AnalyticsEvent,
  financeRecords: FinanceRecord,
};

export async function saveSnapshot() {
  await persistLocalSnapshot(ALL_MODELS);
}

export async function seedInitialData() {
  await restoreSnapshotIfAvailable(ALL_MODELS);

  // Singleton SiteContent
  let content = await SiteContent.findOne({ singletonKey: 'main' });
  if (!content) {
    content = await SiteContent.create({ singletonKey: 'main' });
  } else {
    let changed = false;
    if (/^H\.?\s+/i.test(content.brand?.name || '')) {
      content.brand.name = content.brand.name.replace(/^(?:H\.?\s+)+/i, '');
      changed = true;
    }
    if (/^H\.?\s+/i.test(content.brand?.shortName || '')) {
      content.brand.shortName = content.brand.shortName.replace(/^(?:H\.?\s+)+/i, '');
      changed = true;
    }
    if (/^H\.?\s+/i.test(content.whatsappBot?.botName || '')) {
      content.whatsappBot.botName = content.whatsappBot.botName.replace(/^(?:H\.?\s+)+/i, '');
      changed = true;
    }
    if (!Array.isArray(content.clientLogos) || !content.clientLogos.some((item) => item?.logoUrl)) {
      content.clientLogos = [
        { name: 'Eat a Cut', initials: 'EC', niche: 'Restaurant', logoUrl: '/media/brands/eat-a-cut.svg' },
        { name: 'Selgros', initials: 'SG', niche: 'Retail Brand', logoUrl: '/media/brands/selgros.svg' },
        { name: 'Aurelia Estates', initials: 'AE', niche: 'Real Estate', logoUrl: '/media/brands/aurelia-estates.svg' },
        { name: 'Aziziyah Properties', initials: 'AP', niche: 'Real Estate', logoUrl: '/media/brands/aziziyah-properties.svg' },
        { name: 'Vaso Fuel', initials: 'VF', niche: 'DTC Brand', logoUrl: '/media/brands/vaso-fuel.svg' },
        { name: 'Aura Aesthetics', initials: 'AA', niche: 'Clinic', logoUrl: '/media/brands/aura-aesthetics.svg' },
        { name: 'Noosh Roastery', initials: 'NR', niche: 'Restaurant', logoUrl: '/media/brands/noosh-cafe.svg' },
        { name: 'Apex Detailers', initials: 'AD', niche: 'Automotive', logoUrl: '/media/brands/apex-detailers.svg' },
        { name: 'Prime Dental Care', initials: 'PD', niche: 'Dental', logoUrl: '/media/brands/prime-dental.svg' },
        { name: 'FBA Growth Lab', initials: 'FG', niche: 'E-Commerce', logoUrl: '/media/brands/fba-growth.svg' },
      ];
      changed = true;
    }
    if (changed) await content.save();
  }

  // 3. Portfolio Reels (using Rehman's real sliced 9:16 vertical clips!)
  const reelCount = await Reel.countDocuments();
  if (reelCount === 0) {
    await Reel.insertMany([
      {
        title: 'Aziziyah Mushrifah Tower Ad',
        niche: 'Real Estate',
        clientHandle: '@aziziyah_properties',
        captionHook: 'Masjid An-Nabawi 14 Min Drive · Luxury ROI',
        video: { url: '/media/reel-realestate-1.mp4', publicId: 'seed-reel-1' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-poster-1' },
        featuredInHero: true,
        order: 1,
      },
      {
        title: '80,000 Riyal Annual Yield Reel',
        niche: 'Real Estate',
        clientHandle: '@madinah_estates',
        captionHook: '3D Map Route + Motion Callouts',
        video: { url: '/media/reel-realestate-2.mp4', publicId: 'seed-reel-2' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-poster-2' },
        featuredInHero: false,
        order: 2,
      },
      {
        title: 'Why Leaders React Too Late',
        niche: 'Talking Head',
        clientHandle: '@elenaleads',
        captionHook: 'Kinetic Red Hook + Street B-Roll',
        video: { url: '/media/reel-1.mp4', publicId: 'seed-reel-3' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-3' },
        featuredInHero: true,
        order: 3,
      },
      {
        title: 'Amazon FBA Space Breakdown',
        niche: 'Talking Head',
        clientHandle: '@fbagrowthlab',
        captionHook: 'Neon Highlight Captions + Cutaways',
        video: { url: '/media/reel-talkinghead-1.mp4', publicId: 'seed-reel-4' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-poster-4' },
        featuredInHero: false,
        order: 4,
      },
      {
        title: 'Fleet Driver Earnings Motion Reel',
        niche: 'Automotive',
        clientHandle: '@apexfleet',
        captionHook: 'Custom Green Car Cutout + Motion UI',
        video: { url: '/media/reel-3.mp4', publicId: 'seed-reel-5' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-5' },
        featuredInHero: true,
        order: 5,
      },
      {
        title: '10X Mindset Podcast Clip',
        niche: 'Talking Head',
        clientHandle: '@mindsetpod',
        captionHook: 'Studio Lighting Polish + Sound Risers',
        video: { url: '/media/reel-2.mp4', publicId: 'seed-reel-6' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-6' },
        featuredInHero: false,
        order: 6,
      },
      {
        title: 'Smile Transformation Hook',
        niche: 'Dental & Clinics',
        clientHandle: '@primedental',
        captionHook: '3-Second Visual Hook + Clean Subtitles',
        video: { url: '/media/reel-1.mp4', publicId: 'seed-reel-7' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-7' },
        featuredInHero: false,
        order: 7,
      },
      {
        title: 'DTC Product Launch UGC Ad',
        niche: 'DTC & E-commerce',
        clientHandle: '@vasofuel',
        captionHook: 'High-CTR Scroll Stopper + Motion Badges',
        video: { url: '/media/reel-3.mp4', publicId: 'seed-reel-8' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-8' },
        featuredInHero: false,
        order: 8,
      },
      {
        title: 'Chef Signature Platter Reel',
        niche: 'Restaurants',
        clientHandle: '@nooshcafe',
        captionHook: 'Beat-Synced Cuts + Sound Design',
        video: { url: '/media/reel-2.mp4', publicId: 'seed-reel-9' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-poster-9' },
        featuredInHero: false,
        order: 9,
      },
    ]);
  }

  // 4. Viral Results / Million-View Proof Section
  const viralCount = await ViralVideo.countDocuments();
  if (viralCount === 0) {
    await ViralVideo.insertMany([
      {
        title: 'Saudi Real Estate ROI Motion Breakdown',
        clientName: 'Aziziyah Properties',
        niche: 'Real Estate',
        platform: 'Instagram',
        viewsLabel: '1.4M+ Views',
        metricNote: '38K+ shares · High-intent investor inquiries',
        liveUrl: 'https://www.instagram.com/hrehman_video_editor/',
        video: { url: '/media/reel-realestate-1.mp4', publicId: 'seed-viral-1' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-vposter-1' },
        order: 1,
      },
      {
        title: 'Founder Street Hook — Leadership Truth',
        clientName: 'Elena Executive Coaching',
        niche: 'Talking Head',
        platform: 'TikTok',
        viewsLabel: '2.1M+ Views',
        metricNote: '74% 3-second hook retention · Viral organic reach',
        liveUrl: 'https://www.tiktok.com/@video_editor338',
        video: { url: '/media/reel-1.mp4', publicId: 'seed-viral-2' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-vposter-2' },
        order: 2,
      },
      {
        title: 'Motion Cutout Brand Explainer Reel',
        clientName: 'Apex Fleet UK',
        niche: 'Automotive',
        platform: 'Instagram',
        viewsLabel: '920K+ Views',
        metricNote: '3.4x ROAS · Custom Alight Motion & CapCut graphics',
        liveUrl: 'https://www.instagram.com/hrehman_video_editor/',
        video: { url: '/media/reel-3.mp4', publicId: 'seed-viral-3' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-vposter-3' },
        order: 3,
      },
      {
        title: 'Amazon FBA Story & Retention Edit',
        clientName: 'FBA Growth Lab',
        niche: 'DTC & E-commerce',
        platform: 'TikTok',
        viewsLabel: '1.1M+ Views',
        metricNote: 'Saved 29K+ times · Live on TikTok',
        liveUrl: 'https://www.tiktok.com/@video_editor338',
        video: { url: '/media/reel-talkinghead-1.mp4', publicId: 'seed-viral-4' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-vposter-4' },
        order: 4,
      },
    ]);
  }

  // 5. Client Video Testimonials
  const testimonialCount = await Testimonial.countDocuments();
  if (testimonialCount === 0) {
    await Testimonial.insertMany([
      {
        clientName: 'Tariq Al-Harbi',
        role: 'Real Estate Founder · KSA',
        quote: 'Rehman turned our raw phone property walk-throughs into luxury motion reels that brought daily WhatsApp leads.',
        video: { url: '/media/reel-realestate-2.mp4', publicId: 'seed-test-1' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-tposter-1' },
        order: 1,
      },
      {
        clientName: 'Fiona Carter',
        role: 'Creator & Vlogger · UK',
        quote: 'Fastest turnaround I have ever had on Fiverr — hooks, captions, and pacing doubled our average watch time.',
        video: { url: '/media/reel-1.mp4', publicId: 'seed-test-2' },
        poster: { url: '/media/hero-poster.jpg', publicId: 'seed-tposter-2' },
        order: 2,
      },
      {
        clientName: 'Usman Siddiqui',
        role: 'E-Commerce Coach',
        quote: 'We send raw talking-head clips and get back agency-grade motion graphics every week without babysitting.',
        video: { url: '/media/reel-talkinghead-1.mp4', publicId: 'seed-test-3' },
        poster: { url: '/media/intro-poster.jpg', publicId: 'seed-tposter-3' },
        order: 3,
      },
    ]);
  }

  // 6. Seed Sample Finance / Debt Records so Rehman immediately sees how his Client Debt Ledger works
  const financeCount = await FinanceRecord.countDocuments();
  if (financeCount === 0) {
    const now = new Date();
    await FinanceRecord.create([
      {
        clientName: 'Aziziyah Properties',
        brandName: 'Madinah Real Estate Group',
        clientPhone: '966544717709',
        projectTitle: '12 Monthly Real Estate Motion Reels',
        reelsCount: 12,
        currency: 'PKR',
        totalAmount: 72000,
        paidAmount: 40000,
        projectDate: now,
        dueDate: new Date(now.getTime() + 5 * 86400000),
        notes: 'Advance received; remaining 32,000 PKR due on batch 2 delivery.',
        payments: [{ amount: 40000, note: 'Initial 55% advance transfer', paidAt: now }],
      },
      {
        clientName: 'ScaleUp Media Agency',
        brandName: 'White-Label Retainer',
        clientPhone: '923315680061',
        projectTitle: '15 Talking-Head Reels Pack',
        reelsCount: 15,
        currency: 'PKR',
        totalAmount: 90000,
        paidAmount: 0,
        projectDate: now,
        dueDate: new Date(now.getTime() + 3 * 86400000),
        notes: 'Delivered all 15 reels — full invoice pending clearance.',
        payments: [],
      },
      {
        clientName: 'FBA Growth Lab',
        brandName: 'Amazon Coaching Brand',
        clientPhone: '',
        projectTitle: '8 Podcast & Hook Clips',
        reelsCount: 8,
        currency: 'PKR',
        totalAmount: 48000,
        paidAmount: 48000,
        projectDate: now,
        dueDate: now,
        notes: 'Cleared in full via Fiverr / Bank transfer.',
        payments: [{ amount: 48000, note: 'Full settlement', paidAt: now }],
      },
    ]);
  }

  await saveSnapshot();
}
