import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_SERVICES_ITEMS } from '../components/ServicesSection/servicesData.js';

export const DEFAULT_PORTFOLIO_DATA = {
  siteContent: {
    brand: {
      name: 'Rehman',
      shortName: 'Rehman',
      tagline: 'Short-form video for brands and agencies',
      whatsappNumber: '923315680061',
      phoneDisplay: '+92 331 5680061',
      email: 'rhaji0965@gmail.com',
      location: 'Kohat, KPK, Pakistan',
      logo: { url: '/media/rehman-logo.webp' },
      portrait: { url: '/media/rehman-portrait.webp' },
      socials: {
        instagram: 'https://www.instagram.com/hrehman_video_editor/',
        tiktok: 'https://www.tiktok.com/@video_editor338',
        whatsappChannel: 'https://whatsapp.com/channel/0029Vb6IZD1IyPtXceJt2i0N',
        linktree: 'https://linktr.ee/hRehman1',
        drivePortfolio: 'https://drive.google.com/drive/folders/1AOQMhfyB9Mn37KsHgo85Vukw7vOuSAWw',
      },
    },
    hero: {
      eyebrow: 'Short-Form Video Editor & Motion Artist',
      brandHeadlineBefore: 'Short-form video that ',
      brandHeadlineHighlight: 'stops the scroll',
      brandHeadlineAfter: ' and fills your calendar.',
      brandSubheadline:
        'I edit raw footage into Reels, TikToks and YouTube Shorts with animated captions, motion graphics and sound design.',
      primaryCtaText: 'See the work ↓',
      secondaryCtaBrandText: 'Build your monthly plan',
      bgVideoUrl: '/media/hero-showreel.mp4',
      bgPosterUrl: '/media/hero-poster.jpg',
      gestureServices: [
        'Viral Reels & Hooks',
        'Motion Graphics & Captions',
        'Talking-Head & Real Estate',
      ],
      facts: [
        { value: '3+ Yrs', label: 'in video editing and motion graphics' },
        { value: '9:16', label: 'vertical video for each platform' },
        { value: 'Review', label: 'every video checked before delivery' },
      ],
    },
    marqueeItems: [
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
    clientLogos: [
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
    about: {
      eyebrow: 'ABOUT',
      heading: "Hi, I'm Rehman.",
      bio: 'I’m a video editor and motion graphics artist based in Pakistan. I help brands, founders and agencies worldwide turn raw footage into Reels, TikToks and YouTube Shorts. I focus on the first three seconds, add captions and graphics, and check every frame before delivery.',
      ctaText: 'See my work ↓',
      introVideoUrl: '/media/intro-showreel.mp4',
      introPosterUrl: '/media/intro-poster.jpg',
      stats: [
        { value: '3+', label: 'Years of experience' },
        { value: '650+', label: 'Videos edited' },
        { value: '90+', label: 'Clients served' },
        { value: '15M+', label: 'Organic views' },
      ],
    },
    services: {
      eyebrow: 'MY SERVICES',
      headingBefore: 'What I ',
      headingHighlight: 'craft for you.',
      items: DEFAULT_SERVICES_ITEMS,
    },
    processSteps: [
      {
        number: '01',
        title: 'Brief',
        description:
          'We’ll discuss your audience, goals and preferred video style on WhatsApp or a call.',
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
    agencies: {
      eyebrow: 'WHITE-LABEL FOR AGENCIES',
      heading: 'Offer more videos without hiring editors.',
      description:
        'I edit videos under your agency’s name, follow your briefs and meet your delivery schedule.',
      ctaText: 'Build an agency plan →',
      perks: [
        { number: '01', text: 'Files, captions and covers without my branding.' },
        { number: '02', text: 'I work in Drive, Slack, Frame.io, Notion or WhatsApp.' },
        { number: '03', text: 'Monthly editing for multiple clients.' },
        { number: '04', text: 'Client details stay private. An NDA is available on request.' },
      ],
    },
    planBuilder: {
      eyebrow: 'BUILD A PLAN',
      headingBefore: 'Plan your ',
      headingHighlight: 'monthly videos.',
      subtext:
        'Choose how many reels you need, your industry and where you’ll post. Then review your WhatsApp message.',
      basePricePerReelUsd: 25,
      niches: [
        { name: 'Real Estate', ratePerReelUsd: 30 },
        { name: 'Talking Head', ratePerReelUsd: 25 },
        { name: 'Automotive', ratePerReelUsd: 30 },
        { name: 'Dental & Clinics', ratePerReelUsd: 28 },
        { name: 'DTC & E-commerce', ratePerReelUsd: 32 },
        { name: 'Restaurants', ratePerReelUsd: 25 },
        { name: 'Others', ratePerReelUsd: 25 },
      ],
      platforms: ['Instagram', 'TikTok', 'YouTube Shorts', 'Facebook'],
      budgets: ['Under $300', '$300–$600', '$600–$1,200', '$1,200–$2,500', '$2,500+', 'Not sure yet'],
      addons: [
        { id: 'hooks', label: 'Opening lines and scripts', priceUsd: 40, defaultChecked: true },
        { id: 'motion', label: 'Motion graphics', priceUsd: 60, defaultChecked: true },
        { id: 'covers', label: 'Custom cover frames', priceUsd: 30, defaultChecked: false },
        { id: 'captions', label: 'Captions and hashtags', priceUsd: 25, defaultChecked: false },
        { id: 'whitelabel', label: 'White-label delivery', priceUsd: 0, defaultChecked: false },
        { id: 'rush', label: 'Rush delivery in 24–48 hours', priceUsd: 75, defaultChecked: false },
      ],
    },
    faqs: [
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
    whatsappBot: {
      botName: 'Rehman',
      statusText: 'Online · I reply personally',
      greetingMessage:
        "Assalam-o-Alaikum! 👋 I’m Rehman. What kind of video do you need edited?",
      placeholderText: 'Type your message...',
      quickReplies: [
        'I need to edit video right now',
        'I need monthly video editing',
        'What is your package pricing?',
      ],
    },
  },
  reels: [
    {
      _id: 'r1',
      title: 'Aziziyah Mushrifah Tower Ad',
      niche: 'Real Estate',
      clientHandle: '@aziziyah_properties',
      captionHook: 'Masjid An-Nabawi 14 Min Drive · Luxury ROI',
      video: { url: '/media/reel-realestate-1.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
      featuredInHero: true,
    },
    {
      _id: 'r2',
      title: '80,000 Riyal Annual Yield Reel',
      niche: 'Real Estate',
      clientHandle: '@madinah_estates',
      captionHook: '3D Map Route + Motion Callouts',
      video: { url: '/media/reel-realestate-2.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
      featuredInHero: false,
    },
    {
      _id: 'r3',
      title: 'Why Leaders React Too Late',
      niche: 'Talking Head',
      clientHandle: '@elenaleads',
      captionHook: 'Kinetic Red Hook + Street B-Roll',
      video: { url: '/media/reel-1.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: true,
    },
    {
      _id: 'r4',
      title: 'Amazon FBA Space Breakdown',
      niche: 'Talking Head',
      clientHandle: '@fbagrowthlab',
      captionHook: 'Neon Highlight Captions + Cutaways',
      video: { url: '/media/reel-talkinghead-1.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
      featuredInHero: false,
    },
    {
      _id: 'r5',
      title: 'Fleet Driver Earnings Motion Reel',
      niche: 'Automotive',
      clientHandle: '@apexfleet',
      captionHook: 'Custom Green Car Cutout + Motion UI',
      video: { url: '/media/reel-3.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: true,
    },
    {
      _id: 'r6',
      title: '10X Mindset Podcast Clip',
      niche: 'Talking Head',
      clientHandle: '@mindsetpod',
      captionHook: 'Studio Lighting Polish + Sound Risers',
      video: { url: '/media/reel-2.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: false,
    },
    {
      _id: 'r7',
      title: 'Smile Transformation Hook',
      niche: 'Dental & Clinics',
      clientHandle: '@primedental',
      captionHook: '3-Second Visual Hook + Clean Subtitles',
      video: { url: '/media/reel-1.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: false,
    },
    {
      _id: 'r8',
      title: 'DTC Product Launch UGC Ad',
      niche: 'DTC & E-commerce',
      clientHandle: '@vasofuel',
      captionHook: 'High-CTR Scroll Stopper + Motion Badges',
      video: { url: '/media/reel-3.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: false,
    },
    {
      _id: 'r9',
      title: 'Chef Signature Platter Reel',
      niche: 'Restaurants',
      clientHandle: '@nooshcafe',
      captionHook: 'Cuts to the beat Cuts + Sound Design',
      video: { url: '/media/reel-2.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
      featuredInHero: false,
    },
  ],
  viralVideos: [
    {
      _id: 'v1',
      title: 'Saudi Real Estate ROI Motion Breakdown',
      clientName: 'Aziziyah Properties',
      niche: 'Real Estate',
      platform: 'Instagram',
      viewsLabel: '1.4M+ Views',
      metricNote: '38K+ shares · High-intent investor inquiries',
      liveUrl: 'https://www.instagram.com/hrehman_video_editor/',
      video: { url: '/media/reel-realestate-1.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
    },
    {
      _id: 'v2',
      title: 'Founder Street Hook — Leadership Truth',
      clientName: 'Elena Executive Coaching',
      niche: 'Talking Head',
      platform: 'TikTok',
      viewsLabel: '2.1M+ Views',
      metricNote: '74% 3-second hook retention · Viral organic reach',
      liveUrl: 'https://www.tiktok.com/@video_editor338',
      video: { url: '/media/reel-1.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
    },
    {
      _id: 'v3',
      title: 'Motion Cutout Brand Explainer Reel',
      clientName: 'Apex Fleet UK',
      niche: 'Automotive',
      platform: 'Instagram',
      viewsLabel: '920K+ Views',
      metricNote: '3.4x ROAS · Custom Alight Motion & CapCut graphics',
      liveUrl: 'https://www.instagram.com/hrehman_video_editor/',
      video: { url: '/media/reel-3.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
    },
    {
      _id: 'v4',
      title: 'Amazon FBA Story & Retention Edit',
      clientName: 'FBA Growth Lab',
      niche: 'DTC & E-commerce',
      platform: 'TikTok',
      viewsLabel: '1.1M+ Views',
      metricNote: 'Saved 29K+ times · Live on TikTok',
      liveUrl: 'https://www.tiktok.com/@video_editor338',
      video: { url: '/media/reel-talkinghead-1.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
    },
  ],
  testimonials: [
    {
      _id: 't1',
      clientName: 'Tariq Al-Harbi',
      role: 'Real Estate Founder · KSA',
      quote: 'Rehman turned our raw phone property walk-throughs into luxury motion reels that brought daily WhatsApp leads.',
      video: { url: '/media/reel-realestate-2.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
    },
    {
      _id: 't2',
      clientName: 'Fiona Carter',
      role: 'Creator & Vlogger · UK',
      quote: 'Fastest turnaround I have ever had on Fiverr — hooks, captions, and pacing doubled our average watch time.',
      video: { url: '/media/reel-1.mp4' },
      poster: { url: '/media/hero-poster.jpg' },
    },
    {
      _id: 't3',
      clientName: 'Usman Siddiqui',
      role: 'E-Commerce Coach',
      quote: 'We send raw talking-head clips and get back agency-grade motion graphics every week without babysitting.',
      video: { url: '/media/reel-talkinghead-1.mp4' },
      poster: { url: '/media/intro-poster.jpg' },
    },
  ],
};

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: {
    siteContent: DEFAULT_PORTFOLIO_DATA.siteContent,
    reels: DEFAULT_PORTFOLIO_DATA.reels,
    viralVideos: DEFAULT_PORTFOLIO_DATA.viralVideos,
    testimonials: DEFAULT_PORTFOLIO_DATA.testimonials,
    selectedNiche: 'All',
    loading: false,
    error: null,
    hasFetched: false,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setPortfolioBundle: (state, action) => {
      const payload = action.payload || {};
      if (payload.siteContent) {
        const sc = structuredClone(payload.siteContent);
        if (sc.brand?.name) sc.brand.name = sc.brand.name.replace(/^(?:H\.?\s+)+/i, '');
        if (sc.brand?.shortName) {
          sc.brand.shortName = sc.brand.shortName.replace(/^(?:H\.?\s+)+/i, '');
        }
        if (sc.whatsappBot?.botName) {
          sc.whatsappBot.botName = sc.whatsappBot.botName.replace(/^(?:H\.?\s+)+/i, '');
        }
        if (!Array.isArray(sc.clientLogos) || !sc.clientLogos.some((item) => item?.logoUrl)) {
          sc.clientLogos = DEFAULT_PORTFOLIO_DATA.siteContent.clientLogos;
        }
        if (!sc.hero?.eyebrow) {
          sc.hero = {
            ...DEFAULT_PORTFOLIO_DATA.siteContent.hero,
            ...sc.hero,
            eyebrow: DEFAULT_PORTFOLIO_DATA.siteContent.hero.eyebrow,
          };
        }
        if (!Array.isArray(sc.services?.items) || sc.services.items.length === 0) {
          sc.services = DEFAULT_PORTFOLIO_DATA.siteContent.services;
        }
        if (!Array.isArray(sc.whatsappBot?.quickReplies) || sc.whatsappBot.quickReplies.length === 0) {
          sc.whatsappBot = {
            ...DEFAULT_PORTFOLIO_DATA.siteContent.whatsappBot,
            ...sc.whatsappBot,
            quickReplies: DEFAULT_PORTFOLIO_DATA.siteContent.whatsappBot.quickReplies,
          };
        }
        if (sc.about?.introVideoUrl?.includes('res.cloudinary.com') && !sc.about.introVideoUrl.includes('/upload/f_auto')) {
          sc.about.introVideoUrl = sc.about.introVideoUrl.replace('/upload/', '/upload/f_auto,q_auto:best/');
        }
        state.siteContent = sc;
      }
      const optimizeVideoItem = (item) => {
        if (!item?.video?.url || !item.video.url.includes('res.cloudinary.com')) return item;
        const nextUrl = item.video.url.includes('/upload/f_auto') || item.video.url.includes('/upload/q_auto')
          ? item.video.url
          : item.video.url.replace('/upload/', '/upload/f_auto,q_auto:best/');
        return { ...item, video: { ...item.video, url: nextUrl } };
      };
      if (Array.isArray(payload.reels) && payload.reels.length > 0) {
        state.reels = payload.reels.map(optimizeVideoItem);
      }
      if (Array.isArray(payload.viralVideos) && payload.viralVideos.length > 0) {
        state.viralVideos = payload.viralVideos.map(optimizeVideoItem);
      }
      if (Array.isArray(payload.testimonials) && payload.testimonials.length > 0) {
        state.testimonials = payload.testimonials.map(optimizeVideoItem);
      }
      state.hasFetched = true;
      state.loading = false;
      state.error = null;
    },
    setSelectedNiche: (state, action) => {
      state.selectedNiche = action.payload;
    },
  },
});

export const {
  setLoading,
  setError,
  setPortfolioBundle,
  setSelectedNiche,
} = portfolioSlice.actions;

export default portfolioSlice.reducer;
