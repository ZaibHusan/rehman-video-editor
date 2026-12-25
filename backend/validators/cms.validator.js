import { z } from 'zod';

export const uploadSignatureSchema = z.object({
  mimeType: z.string().trim().min(3, 'File MIME type is required.'),
  fileSize: z.coerce.number().int().positive('Valid file size is required.'),
  fileName: z.string().trim().optional().default('media'),
  folder: z.string().trim().optional().default('rehman-portfolio/cms'),
});

export const uploadCleanupSchema = z.object({
  publicId: z.string().trim().min(2, 'Asset publicId is required.'),
  resourceType: z.enum(['video', 'image']).optional().default('video'),
});

export const siteContentUpdateSchema = z
  .object({
    brand: z.record(z.any()).optional(),
    hero: z.record(z.any()).optional(),
    marqueeItems: z.array(z.string().trim().min(1)).optional(),
    clientLogos: z
      .array(
        z.object({
          _id: z.any().optional(),
          name: z.string().trim().min(1),
          initials: z.string().trim().max(4).optional().default('CL'),
          niche: z.string().trim().optional().default(''),
          logoUrl: z.string().trim().optional().default(''),
        })
      )
      .optional(),
    about: z.record(z.any()).optional(),
    services: z.record(z.any()).optional(),
    processSteps: z.array(z.record(z.any())).optional(),
    agencies: z.record(z.any()).optional(),
    planBuilder: z.record(z.any()).optional(),
    faqs: z
      .array(
        z.object({
          _id: z.any().optional(),
          question: z.string().trim().min(2),
          answer: z.string().trim().min(2),
        })
      )
      .optional(),
    whatsappBot: z.record(z.any()).optional(),
  })
  .passthrough();

export const reelSchemaValidator = z.object({
  title: z.string().trim().min(1, 'Reel title is required.'),
  niche: z.string().trim().min(1, 'Select an industry category.'),
  clientHandle: z.string().trim().optional().default(''),
  captionHook: z.string().trim().optional().default(''),
  videoUrl: z.string().trim().optional().default(''),
  videoPublicId: z.string().trim().optional().default(''),
  posterUrl: z.string().trim().optional().default(''),
  posterPublicId: z.string().trim().optional().default(''),
  featuredInHero: z.union([z.boolean(), z.string()]).optional().default(false),
  order: z.coerce.number().optional().default(0),
  isActive: z.union([z.boolean(), z.string()]).optional().default(true),
});

export const viralVideoSchemaValidator = z.object({
  title: z.string().trim().min(1, 'Title is required.'),
  clientName: z.string().trim().min(1, 'Client name is required.'),
  niche: z.string().trim().optional().default('Viral Reel'),
  platform: z.enum(['Instagram', 'TikTok', 'YouTube Shorts']).optional().default('Instagram'),
  viewsLabel: z.string().trim().min(1, 'Enter the view count, for example 1.2M+ Views.'),
  metricNote: z.string().trim().optional().default(''),
  liveUrl: z.string().trim().min(4, 'Enter the link to the client social media post.'),
  videoUrl: z.string().trim().optional().default(''),
  videoPublicId: z.string().trim().optional().default(''),
  posterUrl: z.string().trim().optional().default(''),
  posterPublicId: z.string().trim().optional().default(''),
  order: z.coerce.number().optional().default(0),
  isActive: z.union([z.boolean(), z.string()]).optional().default(true),
});

export const testimonialSchemaValidator = z.object({
  clientName: z.string().trim().min(1, 'Client name is required.'),
  role: z.string().trim().min(1, 'Enter the client role or business.'),
  quote: z.string().trim().optional().default(''),
  videoUrl: z.string().trim().optional().default(''),
  videoPublicId: z.string().trim().optional().default(''),
  posterUrl: z.string().trim().optional().default(''),
  posterPublicId: z.string().trim().optional().default(''),
  order: z.coerce.number().optional().default(0),
  isActive: z.union([z.boolean(), z.string()]).optional().default(true),
});
