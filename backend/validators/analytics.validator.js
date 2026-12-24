import { z } from 'zod';

export const trackEventSchema = z.object({
  eventType: z.enum([
    'page_view',
    'button_click',
    'reel_play',
    'viral_click',
    'plan_whatsapp',
    'bot_whatsapp',
    'contact_whatsapp',
  ]),
  label: z.string().trim().max(140).optional().default(''),
  niche: z.string().trim().max(80).optional().default(''),
  sessionId: z.string().trim().max(80).optional().default(''),
  path: z.string().trim().max(140).optional().default('/'),
});
