import mongoose from 'mongoose';

const mediaFieldSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: 'seed-media' },
  },
  { _id: false }
);

const siteContentSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'main', unique: true, index: true },
    brand: {
      name: { type: String, default: 'Rehman' },
      shortName: { type: String, default: 'Rehman' },
      tagline: { type: String, default: 'Short-form video for brands and agencies' },
      whatsappNumber: { type: String, default: '923315680061' },
      phoneDisplay: { type: String, default: '+92 331 5680061' },
      email: { type: String, default: 'rhaji0965@gmail.com' },
      location: { type: String, default: 'Kohat, KPK, Pakistan' },
      logo: { type: mediaFieldSchema, default: () => ({ url: '/media/rehman-logo.webp', publicId: 'seed-logo' }) },
      portrait: { type: mediaFieldSchema, default: () => ({ url: '/media/rehman-portrait.webp', publicId: 'seed-portrait' }) },
      socials: {
        instagram: { type: String, default: 'https://www.instagram.com/hrehman_video_editor/' },
        tiktok: { type: String, default: 'https://www.tiktok.com/@video_editor338' },
        whatsappChannel: { type: String, default: 'https://whatsapp.com/channel/0029Vb6IZD1IyPtXceJt2i0N' },
        linktree: { type: String, default: 'https://linktr.ee/hRehman1' },
        fiverr: { type: String, default: 'https://linktr.ee/hRehman1' },
        drivePortfolio: { type: String, default: 'https://drive.google.com/drive/folders/1AOQMhfyB9Mn37KsHgo85Vukw7vOuSAWw' },
      },
    },
    hero: {
      eyebrow: { type: String, default: 'Short-Form Video Editor & Motion Artist' },
      brandHeadlineBefore: { type: String, default: 'Short-form video that ' },
      brandHeadlineHighlight: { type: String, default: 'stops the scroll' },
      brandHeadlineAfter: { type: String, default: ' and fills your calendar.' },
      brandSubheadline: {
        type: String,
        default:
          'I edit raw footage into Reels, TikToks and YouTube Shorts with animated captions, motion graphics and sound design.',
      },
      primaryCtaText: { type: String, default: 'See the work ↓' },
      secondaryCtaBrandText: { type: String, default: 'Build your monthly plan' },
      bgVideoUrl: { type: String, default: '/media/hero-showreel.mp4' },
      bgPosterUrl: { type: String, default: '/media/hero-poster.jpg' },
      gestureServices: {
        type: [String],
        default: ['Viral Reels & Hooks', 'Motion Graphics & Captions', 'Talking-Head & Real Estate'],
      },
      facts: {
        type: [
          {
            value: String,
            label: String,
          },
        ],
        default: [
          { value: '3+ Yrs', label: 'in video editing and motion graphics' },
          { value: '9:16', label: 'vertical video for each platform' },
          { value: 'Review', label: 'every video checked before delivery' },
        ],
      },
    },
    marqueeItems: {
      type: [String],
      default: [
        'Hooks in the first 3 seconds',
        'Captions for muted videos',
        'Motion graphics',
        'Real estate reels',
        'Talking-head edits',
        'Restaurants & cafés',
        'Dental & aesthetic clinics',
        'DTC & e-commerce',
        'Sound design & pacing',
      ],
    },
    clientLogos: {
      type: [
        {
          name: String,
          initials: String,
          niche: String,
          logoUrl: String,
        },
      ],
      default: [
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
      ],
    },
    about: {
      eyebrow: { type: String, default: 'ABOUT' },
      heading: { type: String, default: "Hi, I'm Rehman." },
      bio: {
        type: String,
        default:
          'I’m a video editor and motion graphics artist based in Pakistan. I help brands, founders and agencies worldwide turn raw footage into Reels, TikToks and YouTube Shorts. I focus on the first three seconds, add captions and graphics, and check every frame before delivery.',
      },
      ctaText: { type: String, default: 'See my work ↓' },
      introVideoUrl: { type: String, default: '/media/intro-showreel.mp4' },
      introPosterUrl: { type: String, default: '/media/intro-poster.jpg' },
      stats: {
        type: [
          {
            value: String,
            label: String,
          },
        ],
        default: [
          { value: '3+', label: 'Years of experience' },
          { value: '650+', label: 'Videos edited' },
          { value: '90+', label: 'Clients served' },
          { value: '15M+', label: 'Organic views' },
        ],
      },
    },
    services: {
      eyebrow: { type: String, default: 'MY SERVICES' },
      headingBefore: { type: String, default: 'What I ' },
      headingHighlight: { type: String, default: 'craft for you.' },
      items: {
        type: [
          {
            id: String,
            title: String,
            tag: String,
          },
        ],
        default: [
          { id: 'instagram-reels', title: 'Instagram Reels', tag: '9:16 Vertical' },
          { id: 'tiktok-editing', title: 'TikTok Editing', tag: 'Cuts to the beat' },
          { id: 'youtube-shorts', title: 'YouTube Shorts', tag: 'Seamless loops' },
          { id: 'dynamic-captions', title: 'Dynamic Captions', tag: 'Animated text' },
          { id: 'color-grading', title: 'Color Grading', tag: 'Film tones' },
          { id: 'sound-design', title: 'Sound Design', tag: 'Sound effects' },
          { id: 'cinematic-transitions', title: 'Cinematic Transitions', tag: 'Speed changes' },
          { id: 'pitch-deck-videos', title: 'Pitch Deck Videos', tag: '16:9 video' },
          { id: 'motion-graphics', title: 'Motion Graphics', tag: '2D and 3D' },
          { id: 'thumbnail-design', title: 'Thumbnail Design', tag: 'Bold covers' },
        ],
      },
    },
    processSteps: {
      type: [
        {
          number: String,
          title: String,
          description: String,
          deliverables: [String],
        },
      ],
      default: [
        {
          number: '01',
          title: 'Brief',
          description:
            "We’ll discuss your audience, goals and preferred video style on WhatsApp or a call.",
          deliverables: [
            'Your offer and audience',
            'Competitor reels reviewed',
            'Platforms and posting schedule',
            'Visual style and brand colors',
          ],
        },
        {
          number: '02',
          title: 'Hooks & scripts',
          description:
            'I’ll suggest ways to open your video. You choose one before I start editing.',
          deliverables: [
            'Opening ideas for the first 3 seconds',
            'Script or key talking points',
            'Opening text for the screen',
            'Music and sound effects selected',
          ],
        },
        {
          number: '03',
          title: 'Footage',
          description:
            'Send clips, podcasts or Zoom recordings via Google Drive or WhatsApp. Phone footage works too.',
          deliverables: [
            'Phone filming tips',
            'Raw footage via Google Drive',
            'Interviews, podcasts and creator videos',
            'Extra footage and images',
          ],
        },
        {
          number: '04',
          title: 'Edit',
          description:
            'I’ll edit your clips into a vertical video with captions, graphics and sound.',
          deliverables: [
            'Captions for muted videos',
            'Custom motion graphics & titles',
            'Sound effects and music mixing',
            'Color and audio cleanup',
          ],
        },
        {
          number: '05',
          title: 'Review',
          description:
            'Watch the draft and send timestamps for any changes. I’ll revise it for your approval.',
          deliverables: [
            'Quick revisions',
            'Revisions included',
            'Clearly labeled drafts',
            'Approval via WhatsApp',
          ],
        },
        {
          number: '06',
          title: 'Deliver',
          description:
            'You’ll get 1080p or 4K videos ready to post on Instagram Reels, TikTok and YouTube Shorts.',
          deliverables: [
            'Vertical videos ready to post',
            'Custom covers on request',
            'Captions and opening lines',
            'Organized Google Drive folder',
          ],
        },
      ],
    },
    agencies: {
      eyebrow: { type: String, default: 'WHITE-LABEL FOR AGENCIES' },
      heading: { type: String, default: 'Offer more videos without hiring editors.' },
      description: {
        type: String,
        default:
          'I edit videos under your agency’s name, follow your briefs and meet your delivery schedule.',
      },
      ctaText: { type: String, default: 'Build an agency plan →' },
      perks: {
        type: [
          {
            number: String,
            text: String,
          },
        ],
        default: [
          { number: '01', text: 'Files, captions and covers without my branding.' },
          { number: '02', text: 'I work in Drive, Slack, Frame.io, Notion or WhatsApp.' },
          { number: '03', text: 'Monthly editing for multiple clients.' },
          { number: '04', text: 'Client details stay private. An NDA is available on request.' },
        ],
      },
    },
    planBuilder: {
      eyebrow: { type: String, default: 'BUILD A PLAN' },
      headingBefore: { type: String, default: 'Plan your ' },
      headingHighlight: { type: String, default: 'monthly videos.' },
      subtext: {
        type: String,
        default:
          'Choose how many reels you need, your industry and where you’ll post. Then review your WhatsApp message.',
      },
      basePricePerReelUsd: { type: Number, default: 25 },
      niches: {
        type: [
          {
            name: String,
            ratePerReelUsd: Number,
          },
        ],
        default: [
          { name: 'Real Estate', ratePerReelUsd: 30 },
          { name: 'Talking Head', ratePerReelUsd: 25 },
          { name: 'Automotive', ratePerReelUsd: 30 },
          { name: 'Dental & Clinics', ratePerReelUsd: 28 },
          { name: 'DTC & E-commerce', ratePerReelUsd: 32 },
          { name: 'Restaurants', ratePerReelUsd: 25 },
          { name: 'Others', ratePerReelUsd: 25 },
        ],
      },
      platforms: {
        type: [String],
        default: ['Instagram', 'TikTok', 'YouTube Shorts', 'Facebook'],
      },
      budgets: {
        type: [String],
        default: ['Under $300', '$300–$600', '$600–$1,200', '$1,200–$2,500', '$2,500+', 'Not sure yet'],
      },
      addons: {
        type: [
          {
            id: String,
            label: String,
            priceUsd: Number,
            defaultChecked: Boolean,
          },
        ],
        default: [
          { id: 'hooks', label: 'Opening lines and scripts', priceUsd: 40, defaultChecked: true },
          { id: 'motion', label: 'Motion graphics', priceUsd: 60, defaultChecked: true },
          { id: 'covers', label: 'Custom cover frames', priceUsd: 30, defaultChecked: false },
          { id: 'captions', label: 'Captions and hashtags', priceUsd: 25, defaultChecked: false },
          { id: 'whitelabel', label: 'White-label delivery', priceUsd: 0, defaultChecked: false },
          { id: 'rush', label: 'Rush delivery in 24–48 hours', priceUsd: 75, defaultChecked: false },
        ],
      },
    },
    faqs: {
      type: [
        {
          question: String,
          answer: String,
        },
      ],
      default: [
        {
          question: 'Do you film, or do we send raw footage?',
          answer:
            'You provide the footage. Send phone clips, podcast recordings or creator videos via Google Drive.',
        },
        {
          question: 'How soon will I get my videos?',
          answer:
            'A single reel usually takes 24–48 hours. I deliver monthly plans in weekly batches. Rush delivery is available.',
        },
        {
          question: 'How do revisions work?',
          answer:
            'Revisions are included. Send timestamps and notes on WhatsApp or Google Drive so I know what to change.',
        },
        {
          question: 'Can my agency deliver videos under its own name?',
          answer:
            'Yes. I deliver organized files without my logo or watermark and keep your client details private.',
        },
        {
          question: 'Which platforms do you edit for?',
          answer:
            'I edit vertical videos for Instagram Reels, TikTok, YouTube Shorts and Facebook Reels.',
        },
        {
          question: 'How do I get a quote?',
          answer:
            'Build a plan or message me on WhatsApp. Tell me your preferred style and how many videos you need. I’ll quote in PKR or USD.',
        },
      ],
    },
    whatsappBot: {
      botName: { type: String, default: 'Rehman' },
      statusText: { type: String, default: 'Online · I reply personally' },
      greetingMessage: {
        type: String,
        default:
          "Assalam-o-Alaikum! 👋 I’m Rehman. What kind of video do you need edited?",
      },
      placeholderText: { type: String, default: 'Type your message...' },
      quickReplies: {
        type: [String],
        default: [
          'I need to edit video right now',
          'I need monthly video editing',
          'What is your package pricing?',
        ],
      },
    },
  },
  { timestamps: true }
);

export const SiteContent = mongoose.model('SiteContent', siteContentSchema);
