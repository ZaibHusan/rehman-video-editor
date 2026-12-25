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

  // Never recreate removed portfolio entries or overwrite the editor's saved fields.
  if (!(await SiteContent.exists({ singletonKey: 'main' }))) {
    await SiteContent.create({ singletonKey: 'main' });
  }

  // Existing billing setup is independent of the public website.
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
