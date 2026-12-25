import { Router } from 'express';
import {
  cleanupDraftUploadController,
  createReelController,
  createTestimonialController,
  createViralVideoController,
  deleteReelController,
  deleteTestimonialController,
  deleteViralVideoController,
  getAdminCmsController,
  getPublicPortfolioController,
  getUploadSignatureController,
  updateReelController,
  updateSiteContentController,
  updateTestimonialController,
  updateViralVideoController,
  uploadMediaChunkController,
  uploadMediaController,
} from '../controllers/cms.controller.js';
import { requireAdminAuth } from '../middlewares/auth.middleware.js';
import { uploadSignRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { uploadChunkMemory, uploadMediaMemory } from '../middlewares/upload.middleware.js';
import { validateBody } from '../middlewares/validator.middleware.js';
import {
  reelSchemaValidator,
  siteContentUpdateSchema,
  testimonialSchemaValidator,
  uploadCleanupSchema,
  uploadSignatureSchema,
  viralVideoSchemaValidator,
} from '../validators/cms.validator.js';

const router = Router();

const mediaFields = uploadMediaMemory.fields([
  { name: 'video', maxCount: 1 },
  { name: 'poster', maxCount: 1 },
]);

// Public Portfolio Bundle
router.get('/public', getPublicPortfolioController);

// Admin CMS Bundle & Singleton Update
router.get('/admin', requireAdminAuth, getAdminCmsController);
router.put('/site-content', requireAdminAuth, validateBody(siteContentUpdateSchema), updateSiteContentController);

// Direct Signed Chunked Upload Ticket, Fallback Chunk Receiver & Draft Cleanup
router.post(
  '/upload-signature',
  uploadSignRateLimiter,
  requireAdminAuth,
  validateBody(uploadSignatureSchema),
  getUploadSignatureController
);
router.post(
  '/upload-chunk',
  requireAdminAuth,
  uploadChunkMemory.single('chunk'),
  uploadMediaChunkController
);
router.post(
  '/upload-cleanup',
  uploadSignRateLimiter,
  requireAdminAuth,
  validateBody(uploadCleanupSchema),
  cleanupDraftUploadController
);

// Legacy single-file multipart upload (kept for small images & compatibility)
router.post('/upload', requireAdminAuth, uploadMediaMemory.single('file'), uploadMediaController);

// Reels CRUD
router.post('/reels', requireAdminAuth, mediaFields, validateBody(reelSchemaValidator), createReelController);
router.put('/reels/:id', requireAdminAuth, mediaFields, validateBody(reelSchemaValidator.partial()), updateReelController);
router.delete('/reels/:id', requireAdminAuth, deleteReelController);

// Viral Results CRUD
router.post('/viral', requireAdminAuth, mediaFields, validateBody(viralVideoSchemaValidator), createViralVideoController);
router.put('/viral/:id', requireAdminAuth, mediaFields, validateBody(viralVideoSchemaValidator.partial()), updateViralVideoController);
router.delete('/viral/:id', requireAdminAuth, deleteViralVideoController);

// Testimonials CRUD
router.post('/testimonials', requireAdminAuth, mediaFields, validateBody(testimonialSchemaValidator), createTestimonialController);
router.put('/testimonials/:id', requireAdminAuth, mediaFields, validateBody(testimonialSchemaValidator.partial()), updateTestimonialController);
router.delete('/testimonials/:id', requireAdminAuth, deleteTestimonialController);

export default router;
