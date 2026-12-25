import {
  cleanupDraftUploadService,
  createReelService,
  createTestimonialService,
  createViralVideoService,
  deleteReelService,
  deleteTestimonialService,
  deleteViralVideoService,
  getAdminCmsBundleService,
  getPublicPortfolioBundleService,
  getUploadSignatureService,
  updateReelService,
  updateSiteContentService,
  updateTestimonialService,
  updateViralVideoService,
  uploadMediaChunkService,
  uploadSingleMediaService,
} from '../services/cms.service.js';

export async function getPublicPortfolioController(_req, res) {
  const data = await getPublicPortfolioBundleService();
  return res.status(200).json({
    success: true,
    message: 'Portfolio content loaded.',
    data,
  });
}

export async function getAdminCmsController(_req, res) {
  const data = await getAdminCmsBundleService();
  return res.status(200).json({
    success: true,
    message: 'Admin CMS content loaded.',
    data,
  });
}

export async function getUploadSignatureController(req, res) {
  const data = await getUploadSignatureService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Upload ticket generated.',
    data,
  });
}

export async function uploadMediaChunkController(req, res) {
  const data = await uploadMediaChunkService(req.file, req.body);
  return res.status(200).json({
    success: true,
    message: data.done ? 'Chunked media upload finalized.' : 'Chunk received.',
    data,
  });
}

export async function cleanupDraftUploadController(req, res) {
  const data = await cleanupDraftUploadService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Draft media cleanup processed.',
    data,
  });
}

export async function updateSiteContentController(req, res) {
  const data = await updateSiteContentService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Website content updated successfully.',
    data,
  });
}

export async function uploadMediaController(req, res) {
  const data = await uploadSingleMediaService(req.file, req.body?.folder || 'rehman-portfolio/cms');
  return res.status(200).json({
    success: true,
    message: 'Media uploaded successfully.',
    data,
  });
}

export async function createReelController(req, res) {
  const data = await createReelService(req.body, req.files);
  return res.status(201).json({
    success: true,
    message: 'Portfolio reel added.',
    data,
  });
}

export async function updateReelController(req, res) {
  const data = await updateReelService(req.params.id, req.body, req.files);
  return res.status(200).json({
    success: true,
    message: 'Portfolio reel updated.',
    data,
  });
}

export async function deleteReelController(req, res) {
  const data = await deleteReelService(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Portfolio reel deleted.',
    data,
  });
}

export async function createViralVideoController(req, res) {
  const data = await createViralVideoService(req.body, req.files);
  return res.status(201).json({
    success: true,
    message: 'Viral result added.',
    data,
  });
}

export async function updateViralVideoController(req, res) {
  const data = await updateViralVideoService(req.params.id, req.body, req.files);
  return res.status(200).json({
    success: true,
    message: 'Viral result updated.',
    data,
  });
}

export async function deleteViralVideoController(req, res) {
  const data = await deleteViralVideoService(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Viral result deleted.',
    data,
  });
}

export async function createTestimonialController(req, res) {
  const data = await createTestimonialService(req.body, req.files);
  return res.status(201).json({
    success: true,
    message: 'Testimonial added.',
    data,
  });
}

export async function updateTestimonialController(req, res) {
  const data = await updateTestimonialService(req.params.id, req.body, req.files);
  return res.status(200).json({
    success: true,
    message: 'Testimonial updated.',
    data,
  });
}

export async function deleteTestimonialController(req, res) {
  const data = await deleteTestimonialService(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Testimonial deleted.',
    data,
  });
}
