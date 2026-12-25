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

  // A cold start may race another function. The indexed upsert leaves
  // existing documents untouched and never inserts sample billing records.
  await SiteContent.init();
  await SiteContent.updateOne(
    { singletonKey: 'main' },
    { $setOnInsert: { singletonKey: 'main' } },
    { upsert: true, setDefaultsOnInsert: true, timestamps: false }
  );
  await saveSnapshot();
}
