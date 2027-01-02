import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import SectionTabs from '../../components/SectionTabs/SectionTabs.jsx';
import AdminSkeleton from '../../components/Skeleton/AdminSkeleton.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useCmsManager } from '../../hooks/useCmsManager.js';
import './CmsEditorPage.css';

const TABS = [
  { id: 'hero', label: 'Brand, Hero & Chat' },
  { id: 'about', label: 'About & Services' },
  { id: 'reels', label: 'Portfolio Reels' },
  { id: 'viral', label: 'Most Viewed' },
  { id: 'reviews', label: 'Reviews, Steps & FAQs' },
];

function formatFileSize(file) {
  if (!file?.size) return '';
  const mb = file.size / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
}

function UploadProgressBox({
  uploadState,
  fieldKey,
  onPause,
  onResume,
  onCancel,
  onDismiss,
  successLabel = 'Uploaded & live on website!',
}) {
  const isTarget = uploadState?.targetKey === fieldKey || uploadState?.activeKey === fieldKey;
  const phase = isTarget ? uploadState?.phase : 'idle';
  const isJustDone = !isTarget && uploadState?.completedKey === fieldKey;

  if (isTarget && ['uploading', 'retrying', 'paused', 'processing'].includes(phase)) {
    const isProcessing = phase === 'processing';
    const isPaused = phase === 'paused';
    const isRetrying = phase === 'retrying';
    const multiChunk = (uploadState.totalChunks || 1) > 1;

    const metrics = [
      uploadState.uploadedLabel || uploadState.fileSizeMb,
      !isPaused && !isProcessing ? uploadState.speedLabel : '',
      !isPaused ? uploadState.etaLabel : '',
      multiChunk && !isProcessing
        ? `Chunk ${uploadState.chunkIndex || 1}/${uploadState.totalChunks}`
        : '',
    ].filter(Boolean);

    return (
      <div
        className={`adm-progress-card ${isPaused ? 'is-paused' : ''} ${isRetrying ? 'is-retrying' : ''}`}
        role="status"
        aria-live="polite"
      >
        <div className="adm-progress-card__top">
          <span className="adm-progress-card__title">
            {isPaused ? (
              <Pause size={16} />
            ) : isRetrying ? (
              <AlertTriangle size={16} />
            ) : (
              <Loader2 size={16} className="adm-spin" />
            )}
            <span>
              {isProcessing
                ? 'Saving changes…'
                : isPaused
                  ? `Paused: ${uploadState.fileName}`
                  : isRetrying
                    ? `Reconnecting: ${uploadState.fileName}`
                    : `Uploading ${uploadState.fileName}`}
            </span>
          </span>
          <strong className="adm-progress-card__pct">{uploadState.percent}%</strong>
        </div>

        <div className="adm-progress-track" role="progressbar" aria-label="File upload" aria-valuenow={uploadState.percent}>
          <div
            className="adm-progress-fill"
            style={{ width: `${uploadState.percent}%` }}
          />
        </div>

        <div className="adm-progress-card__footer">
          <small className="adm-progress-card__sub">
            {uploadState.statusNote ||
              (metrics.length > 0
                ? metrics.join(' · ')
                : 'Chunked resumable upload active')}
          </small>

          {!isProcessing && (
            <div className="adm-progress-card__actions">
              {phase === 'uploading' && onPause && (
                <button
                  type="button"
                  className="adm-progress-btn"
                  onClick={onPause}
                >
                  <Pause size={12} />
                  <span>Pause</span>
                </button>
              )}
              {isPaused && onResume && (
                <button
                  type="button"
                  className="adm-progress-btn adm-progress-btn--primary"
                  onClick={onResume}
                >
                  <Play size={12} />
                  <span>Resume</span>
                </button>
              )}
              {onCancel && (
                <button
                  type="button"
                  className="adm-progress-btn adm-progress-btn--danger"
                  onClick={onCancel}
                >
                  <X size={12} />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isTarget && phase === 'error') {
    return (
      <div className="adm-progress-card is-error" role="alert">
        <div className="adm-progress-card__top">
          <span className="adm-progress-card__title">
            <AlertTriangle size={16} />
            <span>Upload interrupted{uploadState.fileName ? ` · ${uploadState.fileName}` : ''}</span>
          </span>
          {uploadState.percent > 0 && (
            <strong className="adm-progress-card__pct">{uploadState.percent}%</strong>
          )}
        </div>
        <small className="adm-progress-card__sub adm-progress-card__sub--err">
          {uploadState.errorMessage || 'Network connection failed. Previously uploaded chunks are saved.'}
        </small>
        <div className="adm-progress-card__actions">
          {uploadState.canResume && onResume && (
            <button
              type="button"
              className="adm-progress-btn adm-progress-btn--primary"
              onClick={onResume}
            >
              <RotateCcw size={12} />
              <span>Retry / Resume</span>
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              className="adm-progress-btn"
              onClick={onDismiss}
            >
              <X size={12} />
              <span>Dismiss</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if ((isTarget && phase === 'done') || isJustDone) {
    return (
      <div className="adm-upload-done" role="status">
        <CheckCircle2 size={16} />
        <span>{successLabel}</span>
      </div>
    );
  }

  return null;
}

export default function CmsEditorPage() {
  const {
    siteContent,
    reels,
    viralVideos,
    testimonials,
    loading,
    saving,
    uploadState,
    saveSiteContent,
    uploadSingleFile,
    pauseActiveUpload,
    resumePausedOrFailedUpload,
    cancelActiveUpload,
    dismissUploadFeedback,
    saveReel,
    removeReel,
    saveViral,
    removeViral,
    saveTestimonial,
    removeTestimonial,
  } = useCmsManager();
  const { notify } = useAuth();

  const [tab, setTab] = useState('hero');
  const [editedContent, setEditedContent] = useState(null);
  const [newIndustryInput, setNewIndustryInput] = useState('');
  const [newPlatformInput, setNewPlatformInput] = useState('');
  const [newTickerInput, setNewTickerInput] = useState('');
  const [socialPlatformForm, setSocialPlatformForm] = useState({
    open: false,
    editId: null,
    name: '',
    url: '',
    logoFile: null,
    logoPreviewUrl: '',
    existingLogo: null,
  });

  const draft = editedContent || siteContent;
  const hasUnsavedText = Boolean(editedContent);
  const setDraft = (next) => setEditedContent(structuredClone(next));

  const fixedIndustries = useMemo(() => {
    const fromPlan = (draft?.planBuilder?.niches || [])
      .map((n) => (typeof n === 'string' ? n : n?.name))
      .filter(Boolean);
    const fromReels = (reels || []).map((r) => r?.niche).filter(Boolean);
    return Array.from(new Set([...fromPlan, ...fromReels]));
  }, [draft?.planBuilder?.niches, reels]);

  const [reelForm, setReelForm] = useState({
    id: null,
    title: '',
    niche: '',
    captionHook: '',
    featuredInHero: false,
    videoFile: null,
    posterFile: null,
    previewUrl: '',
    posterPreviewUrl: '',
    hasExistingVideo: false,
  });

  const [viralForm, setViralForm] = useState({
    id: null,
    title: '',
    clientName: '',
    niche: '',
    platform: 'Instagram',
    viewsLabel: '',
    metricNote: '',
    liveUrl: '',
    videoFile: null,
    posterFile: null,
    previewUrl: '',
    posterPreviewUrl: '',
    hasExistingVideo: false,
  });

  const [testForm, setTestForm] = useState({
    id: null,
    clientName: '',
    role: '',
    quote: '',
    videoFile: null,
    posterFile: null,
    previewUrl: '',
    posterPreviewUrl: '',
    hasExistingVideo: false,
  });

  if (loading && !draft) {
    return <AdminSkeleton />;
  }

  if (!draft) return null;

  const isAnyUploading = Boolean(uploadState?.activeKey) || uploadState?.phase === 'paused';

  const progressControls = {
    onPause: pauseActiveUpload,
    onResume: resumePausedOrFailedUpload,
    onCancel: cancelActiveUpload,
    onDismiss: dismissUploadFeedback,
  };

  const replaceObjectUrl = (oldUrl, nextFile) => {
    if (oldUrl && oldUrl.startsWith('blob:')) {
      URL.revokeObjectURL(oldUrl);
    }
    return nextFile ? URL.createObjectURL(nextFile) : oldUrl;
  };

  const selectedReelNiche =
    reelForm.niche && fixedIndustries.includes(reelForm.niche)
      ? reelForm.niche
      : fixedIndustries[0] || '';

  const selectedViralNiche =
    viralForm.niche && fixedIndustries.includes(viralForm.niche)
      ? viralForm.niche
      : fixedIndustries[0] || '';

  // Direct Chunked Upload + Immediate Auto-Save to Website (supports Pause/Resume seamlessly!)
  const handleDirectUploadAndSave = async (
    e,
    fieldKey,
    buildNextDraftAndPayload,
    folder = 'rehman-portfolio/cms'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    await uploadSingleFile(file, fieldKey, folder, async (media) => {
      if (!media?.url) return;
      const currentBase = structuredClone(draft);
      const { nextDraft, savePayload } = buildNextDraftAndPayload(currentBase, media);
      setEditedContent(nextDraft);
      const saved = await saveSiteContent(savePayload, true);
      if (saved) {
        notify('Uploaded & saved live on website!');
      }
      return saved;
    });
  };

  const handleAddIndustry = async () => {
    const clean = newIndustryInput.trim();
    if (!clean) return;
    const exists = fixedIndustries.some((ind) => ind.toLowerCase() === clean.toLowerCase());
    if (exists) {
      setNewIndustryInput('');
      return;
    }
    const currentNiches = Array.isArray(draft.planBuilder?.niches)
      ? draft.planBuilder.niches.map((n) => ({ name: typeof n === 'string' ? n : n?.name })).filter((n) => n.name)
      : [];
    const nextNiches = [...currentNiches, { name: clean }];
    const nextDraft = {
      ...draft,
      planBuilder: { ...draft.planBuilder, niches: nextNiches },
    };
    setDraft(nextDraft);
    setNewIndustryInput('');
    setReelForm((prev) => ({ ...prev, niche: clean }));
    const ok = await saveSiteContent({ planBuilder: nextDraft.planBuilder });
    if (ok) setEditedContent(null);
  };

  const handleRemoveIndustry = async (nameToRemove) => {
    const currentNiches = Array.isArray(draft.planBuilder?.niches)
      ? draft.planBuilder.niches.map((n) => ({ name: typeof n === 'string' ? n : n?.name })).filter((n) => n.name)
      : [];
    const nextNiches = currentNiches.filter((n) => n.name !== nameToRemove);
    const nextDraft = {
      ...draft,
      planBuilder: { ...draft.planBuilder, niches: nextNiches },
    };
    setDraft(nextDraft);
    const ok = await saveSiteContent({ planBuilder: nextDraft.planBuilder });
    if (ok) setEditedContent(null);
  };

  const handleBrandHeroSave = async (e) => {
    e.preventDefault();
    const ok = await saveSiteContent({
      brand: draft.brand,
      hero: draft.hero,
      marqueeItems: draft.marqueeItems,
      whatsappBot: draft.whatsappBot,
    });
    if (ok) setEditedContent(null);
  };

  const socialPlatformsList = Array.isArray(draft.brand?.socialLinks)
    ? draft.brand.socialLinks
    : [];

  const resetSocialPlatformForm = () => {
    if (socialPlatformForm.logoPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(socialPlatformForm.logoPreviewUrl);
    }
    setSocialPlatformForm({
      open: false,
      editId: null,
      name: '',
      url: '',
      logoFile: null,
      logoPreviewUrl: '',
      existingLogo: null,
    });
  };

  const openAddSocialPlatform = () => {
    if (socialPlatformForm.logoPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(socialPlatformForm.logoPreviewUrl);
    }
    setSocialPlatformForm({
      open: true,
      editId: null,
      name: '',
      url: '',
      logoFile: null,
      logoPreviewUrl: '',
      existingLogo: null,
    });
  };

  const openEditSocialPlatform = (item) => {
    if (socialPlatformForm.logoPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(socialPlatformForm.logoPreviewUrl);
    }
    setSocialPlatformForm({
      open: true,
      editId: item.id,
      name: item.name || '',
      url: item.url || '',
      logoFile: null,
      logoPreviewUrl: item.logo?.url || '',
      existingLogo: item.logo?.url ? item.logo : null,
    });
  };

  const normalizeSocialUrl = (rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const handleSubmitSocialPlatform = async () => {
    const cleanName = socialPlatformForm.name.trim();
    const cleanUrl = normalizeSocialUrl(socialPlatformForm.url);

    if (!socialPlatformForm.editId && !socialPlatformForm.logoFile) {
      notify('Please upload the platform logo image first.', 'error');
      return;
    }
    if (!cleanName) {
      notify('Please enter the platform name.', 'error');
      return;
    }
    if (!cleanUrl) {
      notify('Please enter the platform link.', 'error');
      return;
    }

    const persistSocialLinks = async (resolvedLogo) => {
      const currentList = Array.isArray(draft.brand?.socialLinks)
        ? draft.brand.socialLinks
        : [];
      const nextList = socialPlatformForm.editId
        ? currentList.map((item) =>
            item.id === socialPlatformForm.editId
              ? { id: item.id, name: cleanName, url: cleanUrl, logo: resolvedLogo }
              : item
          )
        : [
            ...currentList,
            {
              id: `platform-${Date.now()}`,
              name: cleanName,
              url: cleanUrl,
              logo: resolvedLogo,
            },
          ];

      const nextBrand = {
        ...draft.brand,
        socialLinks: nextList,
        socialLinksInitialized: true,
      };
      if (editedContent) {
        setEditedContent({ ...editedContent, brand: nextBrand });
      }
      const saved = await saveSiteContent({ brand: nextBrand }, true);
      if (saved) {
        notify(
          socialPlatformForm.editId
            ? 'Platform updated & saved!'
            : 'Platform added & saved!'
        );
        resetSocialPlatformForm();
      }
      return saved;
    };

    if (socialPlatformForm.logoFile) {
      await uploadSingleFile(
        socialPlatformForm.logoFile,
        'socialPlatformLogo',
        'rehman-portfolio/socials',
        async (media) => {
          if (!media?.url) return false;
          return persistSocialLinks({
            url: media.url,
            publicId: media.publicId || '',
          });
        }
      );
      return;
    }

    await persistSocialLinks(
      socialPlatformForm.existingLogo || { url: '', publicId: '' }
    );
  };

  const handleDeleteSocialPlatform = async (targetId) => {
    const currentList = Array.isArray(draft.brand?.socialLinks)
      ? draft.brand.socialLinks
      : [];
    const nextList = currentList.filter((item) => item.id !== targetId);
    const nextBrand = {
      ...draft.brand,
      socialLinks: nextList,
      socialLinksInitialized: true,
    };
    if (editedContent) {
      setEditedContent({ ...editedContent, brand: nextBrand });
    }
    const saved = await saveSiteContent({ brand: nextBrand }, true);
    if (saved) {
      if (socialPlatformForm.editId === targetId) {
        resetSocialPlatformForm();
      }
      notify('Platform deleted.');
    }
  };

  const handleAboutServicesSave = async (e) => {
    e.preventDefault();
    const ok = await saveSiteContent({
      brand: draft.brand,
      about: draft.about,
      services: draft.services,
      planBuilder: draft.planBuilder,
    });
    if (ok) setEditedContent(null);
  };

  const handleReviewsFaqsSave = async (e) => {
    e.preventDefault();
    const ok = await saveSiteContent({
      clientLogos: draft.clientLogos,
      processSteps: draft.processSteps,
      faqs: draft.faqs,
    });
    if (ok) setEditedContent(null);
  };

  const resetReelForm = () =>
    setReelForm({
      id: null,
      title: '',
      niche: fixedIndustries[0] || '',
      captionHook: '',
      featuredInHero: false,
      videoFile: null,
      posterFile: null,
      previewUrl: '',
      posterPreviewUrl: '',
      hasExistingVideo: false,
    });

  const submitReel = async (e) => {
    e.preventDefault();
    if (!selectedReelNiche) {
      notify('Add at least one industry category above first.', 'error');
      return;
    }
    if (!reelForm.id && !reelForm.videoFile) {
      notify('Please choose an HD video file first.', 'error');
      return;
    }
    const payload = {
      title: reelForm.title,
      niche: selectedReelNiche,
      captionHook: reelForm.captionHook,
      featuredInHero: String(reelForm.featuredInHero),
    };
    await saveReel(reelForm.id, payload, reelForm.videoFile, reelForm.posterFile, resetReelForm);
  };

  const resetViralForm = () =>
    setViralForm({
      id: null,
      title: '',
      clientName: '',
      niche: fixedIndustries[0] || '',
      platform: 'Instagram',
      viewsLabel: '',
      metricNote: '',
      liveUrl: '',
      videoFile: null,
      posterFile: null,
      previewUrl: '',
      posterPreviewUrl: '',
      hasExistingVideo: false,
    });

  const submitViral = async (e) => {
    e.preventDefault();
    if (!viralForm.id && !viralForm.videoFile) {
      notify('Please choose an HD video file first.', 'error');
      return;
    }
    const payload = {
      title: viralForm.title,
      clientName: viralForm.clientName,
      niche: selectedViralNiche,
      platform: viralForm.platform,
      viewsLabel: viralForm.viewsLabel,
      metricNote: viralForm.metricNote,
      liveUrl: viralForm.liveUrl,
    };
    await saveViral(viralForm.id, payload, viralForm.videoFile, viralForm.posterFile, resetViralForm);
  };

  const resetTestForm = () =>
    setTestForm({
      id: null,
      clientName: '',
      role: '',
      quote: '',
      videoFile: null,
      posterFile: null,
      previewUrl: '',
      posterPreviewUrl: '',
      hasExistingVideo: false,
    });

  const submitTestimonial = async (e) => {
    e.preventDefault();
    if (!testForm.id && !testForm.videoFile) {
      notify('Please choose a review video file first.', 'error');
      return;
    }
    const payload = {
      clientName: testForm.clientName,
      role: testForm.role,
      quote: testForm.quote,
    };
    await saveTestimonial(
      testForm.id,
      payload,
      testForm.videoFile,
      testForm.posterFile,
      resetTestForm
    );
  };

  const avatarTags = [0, 1, 2].map(
    (idx) => draft.hero?.gestureServices?.[idx] ?? ''
  );
  const updateAvatarTag = (idx, value) => {
    const next = [...avatarTags];
    next[idx] = value;
    setDraft({
      ...draft,
      hero: { ...draft.hero, gestureServices: next },
    });
  };

  const chatReplies = [0, 1, 2].map(
    (idx) => draft.whatsappBot?.quickReplies?.[idx] ?? ''
  );
  const updateChatReply = (idx, value) => {
    const next = [...chatReplies];
    next[idx] = value;
    setDraft({
      ...draft,
      whatsappBot: { ...draft.whatsappBot, quickReplies: next },
    });
  };

  const servicesList = Array.isArray(draft.services?.items) ? draft.services.items : [];
  const marqueeList = Array.isArray(draft.marqueeItems) ? draft.marqueeItems : [];
  const currentIntroThumb =
    draft.brand?.portrait?.url || draft.about?.introPosterUrl;
  const cleanAboutCta = (draft.about?.ctaText || '').replace(/\s*[↓→]\s*$/, '');

  return (
    <div className="adm-cms">
      <div className="adm-page-head">
        <div>
          <h1>Edit Website</h1>
          <p>Videos &amp; pictures upload with live progress and save automatically.</p>
        </div>
        {hasUnsavedText && (
          <span className="adm-unsaved-pill">Unsaved text edits — click Save below</span>
        )}
      </div>

      <SectionTabs label="website sections" options={TABS} value={tab} onChange={setTab} />

      {/* =========================================================
          TAB 1: BRAND, HERO & WHATSAPP CHAT BUBBLE
         ========================================================= */}
      {tab === 'hero' && (
        <form className="adm-cms__stack" onSubmit={handleBrandHeroSave}>
          <div className="adm-card adm-cms__form-block">
            <h2>1. Brand, Logo &amp; Social Links</h2>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Brand Name</label>
                <input
                  value={draft.brand?.name || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brand: {
                        ...draft.brand,
                        name: e.target.value,
                        shortName: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>WhatsApp Number (with country code)</label>
                <input
                  value={draft.brand?.whatsappNumber || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, whatsappNumber: e.target.value },
                    })
                  }
                  placeholder="923315680061"
                />
              </div>
              <div className="adm-field">
                <label>Public Email</label>
                <input
                  value={draft.brand?.email || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, email: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Footer Tagline</label>
                <input
                  value={draft.brand?.tagline || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, tagline: e.target.value } })
                  }
                />
              </div>

              <div className="adm-field">
                <label>Navbar &amp; Footer Logo</label>
                <div className="adm-media-row">
                  {draft.brand?.logo?.url && (
                    <img
                      src={draft.brand.logo.url}
                      alt="Brand logo"
                      className="adm-cms__thumb-sm"
                    />
                  )}
                  {uploadState.activeKey !== 'brandLogo' && (
                    <label className={`adm-upload-box adm-upload-box--sm ${isAnyUploading ? 'is-disabled' : ''}`}>
                      <Upload size={15} />
                      <span>Change Logo Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={isAnyUploading}
                        onChange={(e) =>
                          handleDirectUploadAndSave(e, 'brandLogo', (base, media) => {
                            const nextBrand = {
                              ...base.brand,
                              logo: { url: media.url, publicId: media.publicId },
                            };
                            return {
                              nextDraft: { ...base, brand: nextBrand },
                              savePayload: { brand: nextBrand },
                            };
                          })
                        }
                      />
                    </label>
                  )}
                </div>
                <UploadProgressBox
                  uploadState={uploadState}
                  fieldKey="brandLogo"
                  {...progressControls}
                  successLabel="New logo uploaded & saved live!"
                />
              </div>
            </div>

            <div className="adm-subpanel adm-social-panel">
              <div className="adm-block-head">
                <div>
                  <h3>
                    Social &amp; Portfolio Platforms ({socialPlatformsList.length})
                  </h3>
                  <p className="adm-social-panel__sub">
                    Add any platform with its logo, name, and link. Edit or delete anytime.
                  </p>
                </div>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  disabled={saving || isAnyUploading}
                  onClick={openAddSocialPlatform}
                >
                  <Plus size={14} />
                  <span>Add a Platform</span>
                </button>
              </div>

              {socialPlatformForm.open && (
                <div className="adm-social-composer">
                  <div className="adm-social-composer__head">
                    <strong>
                      {socialPlatformForm.editId ? 'Update Platform' : 'Add New Platform'}
                    </strong>
                    <button
                      type="button"
                      className="adm-social-composer__close"
                      onClick={resetSocialPlatformForm}
                      aria-label="Close platform form"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="adm-social-composer__body">
                    <div className="adm-field">
                      <label>
                        1. Platform Logo {socialPlatformForm.editId ? '' : '*'}
                      </label>
                      <div className="adm-social-composer__logo-row">
                        {socialPlatformForm.logoPreviewUrl ? (
                          <img
                            src={socialPlatformForm.logoPreviewUrl}
                            alt="Platform logo preview"
                            className="adm-social-logo-preview"
                          />
                        ) : (
                          <div className="adm-social-logo-preview adm-social-logo-preview--empty">
                            <ImageIcon size={18} />
                          </div>
                        )}

                        {uploadState.activeKey !== 'socialPlatformLogo' && (
                          <label
                            className={`adm-upload-box adm-upload-box--sm ${
                              socialPlatformForm.logoFile ? 'has-file' : ''
                            } ${isAnyUploading ? 'is-disabled' : ''}`}
                          >
                            <Upload size={14} />
                            <span>
                              {socialPlatformForm.logoFile
                                ? `Selected: ${socialPlatformForm.logoFile.name}`
                                : socialPlatformForm.logoPreviewUrl
                                  ? 'Change Logo Image'
                                  : 'Upload Logo Image'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              disabled={isAnyUploading}
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                e.target.value = '';
                                if (!file) return;
                                setSocialPlatformForm((prev) => ({
                                  ...prev,
                                  logoFile: file,
                                  logoPreviewUrl: replaceObjectUrl(
                                    prev.logoPreviewUrl,
                                    file
                                  ),
                                }));
                              }}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label>2. Platform Name *</label>
                        <input
                          value={socialPlatformForm.name}
                          placeholder="Enter platform name"
                          onChange={(e) =>
                            setSocialPlatformForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSubmitSocialPlatform();
                            }
                          }}
                        />
                      </div>

                      <div className="adm-field">
                        <label>3. Platform Link *</label>
                        <input
                          value={socialPlatformForm.url}
                          placeholder="https://..."
                          onChange={(e) =>
                            setSocialPlatformForm((prev) => ({
                              ...prev,
                              url: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSubmitSocialPlatform();
                            }
                          }}
                        />
                      </div>
                    </div>

                    <UploadProgressBox
                      uploadState={uploadState}
                      fieldKey="socialPlatformLogo"
                      {...progressControls}
                      successLabel="Platform logo uploaded & saved!"
                    />

                    <div className="adm-cms__btn-row">
                      <button
                        type="button"
                        className="adm-btn adm-btn--navy"
                        disabled={saving || isAnyUploading}
                        onClick={handleSubmitSocialPlatform}
                      >
                        {uploadState.activeKey === 'socialPlatformLogo' ? (
                          <Loader2 size={14} className="adm-spin" />
                        ) : socialPlatformForm.editId ? (
                          <Save size={14} />
                        ) : (
                          <Plus size={14} />
                        )}
                        <span>
                          {uploadState.activeKey === 'socialPlatformLogo'
                            ? `Uploading (${uploadState.percent}%)...`
                            : socialPlatformForm.editId
                              ? 'Update Platform'
                              : 'Add Platform'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost"
                        disabled={saving || isAnyUploading}
                        onClick={resetSocialPlatformForm}
                      >
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {socialPlatformsList.length > 0 ? (
                <div className="adm-social-grid">
                  {socialPlatformsList.map((item) => {
                    const isEditing = socialPlatformForm.editId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`adm-social-card ${isEditing ? 'is-editing' : ''}`}
                      >
                        {item.logo?.url ? (
                          <img
                            src={item.logo.url}
                            alt={item.name}
                            className="adm-social-card__logo"
                          />
                        ) : (
                          <div
                            className="adm-social-card__logo adm-social-card__logo--empty"
                            title="Click Edit to upload platform logo"
                          >
                            {(item.name || 'PL').slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="adm-social-card__info">
                          <div className="adm-social-card__title-row">
                            <strong>{item.name}</strong>
                            {!item.logo?.url && (
                              <span className="adm-social-card__nologo">Add logo</span>
                            )}
                          </div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="adm-social-card__url"
                            title={item.url}
                          >
                            <span>{item.url}</span>
                            <ExternalLink size={11} />
                          </a>
                        </div>

                        <div className="adm-social-card__actions">
                          <button
                            type="button"
                            className="adm-social-card__edit"
                            disabled={saving || isAnyUploading}
                            onClick={() => openEditSocialPlatform(item)}
                            title={`Edit ${item.name}`}
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="adm-icon-del"
                            disabled={saving || isAnyUploading}
                            onClick={() => handleDeleteSocialPlatform(item.id)}
                            title={`Delete ${item.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                !socialPlatformForm.open && (
                  <div className="adm-social-empty">
                    No platforms added yet. Click <strong>Add a Platform</strong> to upload a logo, name, and link.
                  </div>
                )
              )}
            </div>
          </div>

          <div className="adm-card adm-cms__form-block">
            <h2>2. Homepage Hero Section</h2>
            <div className="adm-field">
              <label>Hero Greeting Line (Above Headline)</label>
              <input
                value={draft.hero?.eyebrow || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hero: { ...draft.hero, eyebrow: e.target.value } })
                }
              />
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Headline Start</label>
                <input
                  value={draft.hero?.brandHeadlineBefore || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, brandHeadlineBefore: e.target.value },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Red Highlighted Words</label>
                <input
                  value={draft.hero?.brandHeadlineHighlight || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, brandHeadlineHighlight: e.target.value },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Headline End</label>
                <input
                  value={draft.hero?.brandHeadlineAfter || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, brandHeadlineAfter: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Hero Description</label>
              <textarea
                rows={2}
                value={draft.hero?.brandSubheadline || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hero: { ...draft.hero, brandSubheadline: e.target.value } })
                }
              />
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Primary Button Text (shown when portfolio reels exist)</label>
                <input
                  value={(draft.hero?.primaryCtaText || '').replace(/\s*↓\s*$/, '')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: {
                        ...draft.hero,
                        primaryCtaText: e.target.value.replace(/\s*↓\s*$/, ''),
                      },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Secondary Button Text</label>
                <input
                  value={draft.hero?.secondaryCtaBrandText || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, secondaryCtaBrandText: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="adm-subpanel">
              <h3>3 Floating Avatar Tags (shown one by one beside your avatar)</h3>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label>1st Tag (Top)</label>
                  <input
                    value={avatarTags[0]}
                    onChange={(e) => updateAvatarTag(0, e.target.value)}
                    placeholder="e.g. Viral Reels & Hooks"
                  />
                </div>
                <div className="adm-field">
                  <label>2nd Tag (Middle)</label>
                  <input
                    value={avatarTags[1]}
                    onChange={(e) => updateAvatarTag(1, e.target.value)}
                    placeholder="e.g. Motion Graphics & Captions"
                  />
                </div>
                <div className="adm-field">
                  <label>3rd Tag (Bottom)</label>
                  <input
                    value={avatarTags[2]}
                    onChange={(e) => updateAvatarTag(2, e.target.value)}
                    placeholder="e.g. Talking-Head & Real Estate"
                  />
                </div>
              </div>
            </div>

            <div className="adm-subpanel">
              <div className="adm-block-head">
                <h3>3 Hero Highlight Facts</h3>
                {(draft.hero?.facts || []).length < 3 && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--navy"
                    onClick={() => {
                      const next = [...(draft.hero?.facts || []), { value: '', label: '' }];
                      setDraft({ ...draft, hero: { ...draft.hero, facts: next } });
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Fact</span>
                  </button>
                )}
              </div>
              {draft.hasPresetFact && (
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.hero?.factsReviewed)}
                    onChange={(e) => setDraft({
                      ...draft,
                      hero: { ...draft.hero, factsReviewed: e.target.checked },
                    })}
                  />
                  <span>Publish the original experience figure. I’ve checked it.</span>
                </label>
              )}
              <div className="adm-grid-3">
                {(draft.hero?.facts || []).map((fact, idx) => (
                  <div key={idx} className="adm-fact-pair">
                    <div className="adm-service-edit-card__top">
                      <span className="adm-pill">Fact {idx + 1}</span>
                      <button
                        type="button"
                        className="adm-icon-del"
                        title="Remove fact"
                        onClick={() => {
                          const next = (draft.hero?.facts || []).filter((_, i) => i !== idx);
                          setDraft({ ...draft, hero: { ...draft.hero, facts: next } });
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="adm-field">
                      <label>Value</label>
                      <input
                        value={fact.value || ''}
                        onChange={(e) => {
                          const next = [...(draft.hero?.facts || [])];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft({ ...draft, hero: { ...draft.hero, facts: next } });
                        }}
                      />
                    </div>
                    <div className="adm-field">
                      <label>Text</label>
                      <input
                        value={fact.label || ''}
                        onChange={(e) => {
                          const next = [...(draft.hero?.facts || [])];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft({ ...draft, hero: { ...draft.hero, facts: next } });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="adm-subpanel">
              <h3>Scrolling Strip Below Hero</h3>
              <div className="adm-chip-list">
                {marqueeList.map((item, idx) => (
                  <span key={idx} className="adm-manage-chip">
                    {item}
                    <button
                      type="button"
                      onClick={() => {
                        const next = marqueeList.filter((_, i) => i !== idx);
                        setDraft({ ...draft, marqueeItems: next });
                      }}
                      aria-label={`Remove ${item}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="adm-inline-add">
                <input
                  value={newTickerInput}
                  onChange={(e) => setNewTickerInput(e.target.value)}
                  placeholder="Add a phrase to scrolling strip..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const clean = newTickerInput.trim();
                      if (clean) {
                        setDraft({ ...draft, marqueeItems: [...marqueeList, clean] });
                        setNewTickerInput('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const clean = newTickerInput.trim();
                    if (clean) {
                      setDraft({ ...draft, marqueeItems: [...marqueeList, clean] });
                      setNewTickerInput('');
                    }
                  }}
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          <div className="adm-card adm-cms__form-block">
            <h2>3. WhatsApp Chat Bubble &amp; 3 Customer Quick Options</h2>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Display Name</label>
                <input
                  value={draft.whatsappBot?.botName || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      whatsappBot: { ...draft.whatsappBot, botName: e.target.value },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Online Status Text</label>
                <input
                  value={draft.whatsappBot?.statusText || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      whatsappBot: { ...draft.whatsappBot, statusText: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Greeting Message</label>
              <textarea
                rows={2}
                value={draft.whatsappBot?.greetingMessage || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    whatsappBot: { ...draft.whatsappBot, greetingMessage: e.target.value },
                  })
                }
              />
            </div>

            <div className="adm-subpanel">
              <h3>3 Quick-Reply Options Shown to Customers</h3>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label>Quick Message 1</label>
                  <input
                    value={chatReplies[0]}
                    onChange={(e) => updateChatReply(0, e.target.value)}
                    placeholder="I need to edit video right now"
                  />
                </div>
                <div className="adm-field">
                  <label>Quick Message 2</label>
                  <input
                    value={chatReplies[1]}
                    onChange={(e) => updateChatReply(1, e.target.value)}
                    placeholder="I need monthly video editing"
                  />
                </div>
                <div className="adm-field">
                  <label>Quick Message 3</label>
                  <input
                    value={chatReplies[2]}
                    onChange={(e) => updateChatReply(2, e.target.value)}
                    placeholder="What is your package pricing?"
                  />
                </div>
              </div>
            </div>

            <div>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                <Save size={15} />
                <span>{saving ? 'Saving...' : 'Save Brand, Hero & Chat'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* =========================================================
          TAB 2: ABOUT (CLEAR INTRO VIDEO + THUMBNAIL UPLOAD) & SERVICES
         ========================================================= */}
      {tab === 'about' && (
        <form className="adm-cms__stack" onSubmit={handleAboutServicesSave}>
          <div className="adm-card adm-cms__form-block">
            <h2>1. About Section, Intro Video &amp; Thumbnail</h2>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>About Heading</label>
                <input
                  value={draft.about?.heading || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Button Text (arrow icon added automatically)</label>
                <input
                  value={cleanAboutCta}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      about: {
                        ...draft.about,
                        ctaText: e.target.value.replace(/\s*[↓→]\s*$/, ''),
                      },
                    })
                  }
                  placeholder="See my work"
                />
              </div>
            </div>

            <div className="adm-field">
              <label>About Bio</label>
              <textarea
                rows={3}
                value={draft.about?.bio || ''}
                onChange={(e) =>
                  setDraft({ ...draft, about: { ...draft.about, bio: e.target.value } })
                }
              />
            </div>

            {/* Intro Video + Intro Thumbnail Cards with Live Percentage Progress & Auto-Save */}
            <div className="adm-grid-2">
              <div className="adm-subpanel">
                <h3>Intro Video (Cloudinary HD)</h3>

                {uploadState.activeKey !== 'introVid' && (
                  <label className={`adm-upload-box ${isAnyUploading ? 'is-disabled' : ''}`}>
                    <Video size={18} />
                    <span>Choose New Intro Video (MP4 / MOV)</span>
                    <input
                      type="file"
                      accept="video/*"
                      hidden
                      disabled={isAnyUploading}
                      onChange={(e) =>
                        handleDirectUploadAndSave(e, 'introVid', (base, media) => {
                          const nextAbout = {
                            ...base.about,
                            introVideoUrl: media.url,
                            introVideoPublicId: media.publicId || '',
                          };
                          return {
                            nextDraft: { ...base, about: nextAbout },
                            savePayload: { about: nextAbout },
                          };
                        })
                      }
                    />
                  </label>
                )}

                <UploadProgressBox
                  uploadState={uploadState}
                  fieldKey="introVid"
                  {...progressControls}
                  successLabel="New Intro Video uploaded & saved live with Adaptive HLS!"
                />

                {uploadState.activeKey !== 'introVid' && draft.about?.introVideoUrl && (
                  <div className="adm-media-preview-block">
                    {uploadState.completedKey !== 'introVid' && (
                      <span className="adm-cloud-badge">
                        <CheckCircle2 size={13} /> Current active video on website:
                      </span>
                    )}
                    <video
                      preload="none"
                      key={draft.about.introVideoUrl}
                      src={draft.about.introVideoUrl}
                      poster={currentIntroThumb}
                      className="adm-cms__preview-vid"
                      controls
                      muted
                    />
                  </div>
                )}
              </div>

              <div className="adm-subpanel">
                <h3>Intro Video Thumbnail / Portrait Picture</h3>

                {uploadState.activeKey !== 'introThumb' && (
                  <label className={`adm-upload-box ${isAnyUploading ? 'is-disabled' : ''}`}>
                    <ImageIcon size={18} />
                    <span>Choose New Thumbnail / Portrait Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={isAnyUploading}
                      onChange={(e) =>
                        handleDirectUploadAndSave(e, 'introThumb', (base, media) => {
                          const nextBrand = {
                            ...base.brand,
                            portrait: { url: media.url, publicId: media.publicId },
                          };
                          const nextAbout = {
                            ...base.about,
                            introPosterUrl: media.url,
                          };
                          return {
                            nextDraft: { ...base, brand: nextBrand, about: nextAbout },
                            savePayload: { brand: nextBrand, about: nextAbout },
                          };
                        })
                      }
                    />
                  </label>
                )}

                <UploadProgressBox
                  uploadState={uploadState}
                  fieldKey="introThumb"
                  {...progressControls}
                  successLabel="New Thumbnail uploaded & saved live on website!"
                />

                {uploadState.activeKey !== 'introThumb' && currentIntroThumb && (
                  <div className="adm-media-preview-block">
                    {uploadState.completedKey !== 'introThumb' && (
                      <span className="adm-cloud-badge">
                        <CheckCircle2 size={13} /> Current active thumbnail on website:
                      </span>
                    )}
                    <img
                      src={currentIntroThumb}
                      alt="Intro thumbnail"
                      className="adm-cms__preview-img"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="adm-subpanel">
              <div className="adm-block-head">
                <h3>Key Experience Stats (only stats with numbers appear on website)</h3>
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const next = [...(draft.about?.stats || []), { value: '', label: '' }];
                    setDraft({ ...draft, about: { ...draft.about, stats: next } });
                  }}
                >
                  <Plus size={14} />
                  <span>Add Stat</span>
                </button>
              </div>
              {draft.hasPresetStats && (
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.about.statsReviewed)}
                    onChange={(e) => setDraft({
                      ...draft,
                      about: { ...draft.about, statsReviewed: e.target.checked },
                    })}
                  />
                  <span>Publish the original stats. I’ve checked these numbers.</span>
                </label>
              )}
              <div className="adm-grid-2">
                {(draft.about?.stats || []).map((st, idx) => (
                  <div key={idx} className="adm-fact-pair">
                    <div className="adm-service-edit-card__top">
                      <span className="adm-pill">Stat {idx + 1}</span>
                      <button
                        type="button"
                        className="adm-icon-del"
                        title="Remove stat"
                        onClick={() => {
                          const next = (draft.about?.stats || []).filter((_, i) => i !== idx);
                          setDraft({ ...draft, about: { ...draft.about, stats: next } });
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="adm-field">
                      <label>Number</label>
                      <input
                        value={st.value || ''}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, stats: next } });
                        }}
                      />
                    </div>
                    <div className="adm-field">
                      <label>Label</label>
                      <input
                        value={st.label || ''}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, stats: next } });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="adm-card adm-cms__form-block">
            <div className="adm-block-head">
              <h2>2. My Services Section ({servicesList.length} Services)</h2>
              <button
                type="button"
                className="adm-btn adm-btn--navy"
                onClick={() => {
                  const next = [
                    ...servicesList,
                    {
                      id: `service-${Date.now()}`,
                      title: '',
                      tag: '',
                    },
                  ];
                  setDraft({
                    ...draft,
                    services: { ...draft.services, items: next },
                  });
                }}
              >
                <Plus size={14} />
                <span>Add Service</span>
              </button>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Section Heading Start</label>
                <input
                  value={draft.services?.headingBefore || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      services: { ...draft.services, headingBefore: e.target.value },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Red Highlighted Words</label>
                <input
                  value={draft.services?.headingHighlight || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      services: { ...draft.services, headingHighlight: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="adm-grid-2">
              {servicesList.map((svc, idx) => (
                <div key={svc.id || idx} className="adm-service-edit-card">
                  <div className="adm-service-edit-card__top">
                    <span className="adm-pill">#{String(idx + 1).padStart(2, '0')}</span>
                    <button
                      type="button"
                      className="adm-icon-del"
                      title="Remove service"
                      onClick={() => {
                        const next = servicesList.filter((_, i) => i !== idx);
                        setDraft({
                          ...draft,
                          services: { ...draft.services, items: next },
                        });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="adm-grid-2">
                    <div className="adm-field">
                      <label>Service Name</label>
                      <input
                        required
                        value={svc.title || ''}
                        onChange={(e) => {
                          const next = [...servicesList];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setDraft({
                            ...draft,
                            services: { ...draft.services, items: next },
                          });
                        }}
                      />
                    </div>
                    <div className="adm-field">
                      <label>Short Tag</label>
                      <input
                        value={svc.tag || ''}
                        onChange={(e) => {
                          const next = [...servicesList];
                          next[idx] = { ...next[idx], tag: e.target.value };
                          setDraft({
                            ...draft,
                            services: { ...draft.services, items: next },
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="adm-card adm-cms__form-block">
            <h2>3. Monthly Plan Builder Section</h2>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Heading Start</label>
                <input
                  value={draft.planBuilder?.headingBefore || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      planBuilder: { ...draft.planBuilder, headingBefore: e.target.value },
                    })
                  }
                />
              </div>
              <div className="adm-field">
                <label>Highlighted Words</label>
                <input
                  value={draft.planBuilder?.headingHighlight || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      planBuilder: { ...draft.planBuilder, headingHighlight: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Plan Builder Description</label>
              <textarea
                rows={2}
                value={draft.planBuilder?.subtext || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    planBuilder: { ...draft.planBuilder, subtext: e.target.value },
                  })
                }
              />
            </div>

            <div className="adm-subpanel">
              <h3>Platforms Shown in Plan Builder</h3>
              <div className="adm-chip-list">
                {(draft.planBuilder?.platforms || []).map((plat, idx) => (
                  <span key={idx} className="adm-manage-chip">
                    {plat}
                    <button
                      type="button"
                      onClick={() => {
                        const next = (draft.planBuilder?.platforms || []).filter((_, i) => i !== idx);
                        setDraft({
                          ...draft,
                          planBuilder: { ...draft.planBuilder, platforms: next },
                        });
                      }}
                      aria-label={`Remove ${plat}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="adm-inline-add">
                <input
                  value={newPlatformInput}
                  onChange={(e) => setNewPlatformInput(e.target.value)}
                  placeholder="Add a platform (e.g. LinkedIn)..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const clean = newPlatformInput.trim();
                      if (clean) {
                        const cur = draft.planBuilder?.platforms || [];
                        if (!cur.some((p) => p.toLowerCase() === clean.toLowerCase())) {
                          setDraft({
                            ...draft,
                            planBuilder: { ...draft.planBuilder, platforms: [...cur, clean] },
                          });
                        }
                        setNewPlatformInput('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const clean = newPlatformInput.trim();
                    if (clean) {
                      const cur = draft.planBuilder?.platforms || [];
                      if (!cur.some((p) => p.toLowerCase() === clean.toLowerCase())) {
                        setDraft({
                          ...draft,
                          planBuilder: { ...draft.planBuilder, platforms: [...cur, clean] },
                        });
                      }
                      setNewPlatformInput('');
                    }
                  }}
                >
                  <Plus size={14} />
                  <span>Add Platform</span>
                </button>
              </div>
            </div>

            <div>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                <Save size={15} />
                <span>{saving ? 'Saving...' : 'Save About, Services & Plan Builder'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* =========================================================
          TAB 3: PORTFOLIO REELS + FIXED INDUSTRY CATEGORIES
         ========================================================= */}
      {tab === 'reels' && (
        <div className="adm-cms__stack">
          <div className="adm-card adm-cms__form-block">
            <h2>1. Fixed Industry Categories (Prevents Misspellings)</h2>
            <p className="adm-helper-text">
              Choose from these fixed categories below, or add a new industry once here.
            </p>

            <div className="adm-chip-list">
              {fixedIndustries.map((ind) => (
                <span key={ind} className="adm-manage-chip">
                  {ind}
                  <button
                    type="button"
                    onClick={() => handleRemoveIndustry(ind)}
                    title={`Remove ${ind}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>

            <div className="adm-inline-add">
              <input
                value={newIndustryInput}
                onChange={(e) => setNewIndustryInput(e.target.value)}
                placeholder="Type a new industry (e.g. Podcast Clips, Fitness)..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddIndustry();
                  }
                }}
              />
              <button
                type="button"
                className="adm-btn adm-btn--navy"
                onClick={handleAddIndustry}
                disabled={saving}
              >
                <Plus size={14} />
                <span>Add New Industry</span>
              </button>
            </div>
          </div>

          <form className="adm-card adm-cms__form-block" onSubmit={submitReel}>
            <h2>{reelForm.id ? 'Edit Portfolio Reel' : '2. Upload New Portfolio Reel'}</h2>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Reel Title *</label>
                <input
                  required
                  value={reelForm.title}
                  onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                  placeholder="e.g. Luxury Villa Walkthrough"
                />
              </div>

              <div className="adm-field">
                <label>Industry Category *</label>
                <select
                  value={selectedReelNiche}
                  onChange={(e) => setReelForm({ ...reelForm, niche: e.target.value })}
                >
                  {fixedIndustries.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label>Short Style Note (optional)</label>
                <input
                  value={reelForm.captionHook}
                  onChange={(e) => setReelForm({ ...reelForm, captionHook: e.target.value })}
                  placeholder="e.g. Motion Captions + SFX"
                />
              </div>
            </div>

            <div className="adm-field">
              <label>HD Video File (Cloudinary — thumbnail picked automatically) *</label>
              <label className={`adm-upload-box ${reelForm.videoFile ? 'has-file' : ''} ${isAnyUploading ? 'is-disabled' : ''}`}>
                <Video size={17} />
                <span>
                  {reelForm.videoFile
                    ? `Ready: ${reelForm.videoFile.name} (${formatFileSize(reelForm.videoFile)})`
                    : reelForm.hasExistingVideo
                      ? 'Replace existing video (optional)'
                      : 'Choose HD Video (MP4 / MOV)'}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  disabled={isAnyUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setReelForm({
                      ...reelForm,
                      videoFile: file,
                      posterFile: null,
                      previewUrl: file
                        ? replaceObjectUrl(reelForm.previewUrl, file)
                        : reelForm.previewUrl,
                    });
                  }}
                />
              </label>
            </div>

            {reelForm.previewUrl && (
              <video
                preload={reelForm.previewUrl.startsWith('blob:') ? 'metadata' : 'none'}
                src={reelForm.previewUrl}
                poster={reelForm.posterPreviewUrl || undefined}
                className="adm-cms__preview-vid"
                controls
                muted
              />
            )}

            <UploadProgressBox
              uploadState={uploadState}
              fieldKey="reelForm"
              {...progressControls}
              successLabel="Reel video uploaded & added to your live portfolio (Adaptive HLS ready)!"
            />

            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={reelForm.featuredInHero}
                onChange={(e) => setReelForm({ ...reelForm, featuredInHero: e.target.checked })}
              />
              <span>Show in homepage top 3 phones</span>
            </label>

            <div className="adm-cms__btn-row">
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                {uploadState.activeKey === 'reelForm' ? (
                  <Loader2 size={15} className="adm-spin" />
                ) : (
                  <Plus size={15} />
                )}
                <span>
                  {uploadState.activeKey === 'reelForm'
                    ? `Uploading (${uploadState.percent}%)...`
                    : reelForm.id
                      ? 'Save Reel Changes'
                      : 'Upload & Add Reel'}
                </span>
              </button>
              {reelForm.id && (
                <button type="button" className="adm-btn adm-btn--ghost" onClick={resetReelForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="adm-cms__items-grid">
            {reels.map((r) => (
              <div key={r._id} className="adm-item-card">
                <div className="adm-item-card__head">
                  <span className="adm-pill">{r.niche}</span>
                  {r.featuredInHero && <span className="adm-pill adm-pill--red">Top Phone</span>}
                </div>
                <strong>{r.title}</strong>
                {r.captionHook && <small>{r.captionHook}</small>}
                <div className="adm-item-card__actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost"
                    onClick={() =>
                      setReelForm({
                        id: r._id,
                        title: r.title,
                        niche: r.niche,
                        captionHook: r.captionHook || '',
                        featuredInHero: Boolean(r.featuredInHero),
                        videoFile: null,
                        posterFile: null,
                        previewUrl: r.video?.url || '',
                        posterPreviewUrl: r.poster?.url || '',
                        hasExistingVideo: Boolean(r.video?.url),
                      })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={() => removeReel(r._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 4: MOST VIEWED CLIENT EDITS
         ========================================================= */}
      {tab === 'viral' && (
        <div className="adm-cms__stack">
          <form className="adm-card adm-cms__form-block" onSubmit={submitViral}>
            <h2>
              {viralForm.id
                ? 'Edit Most Viewed Client Edit'
                : 'Add Client Edit That Got Most Views'}
            </h2>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Video Title *</label>
                <input
                  required
                  value={viralForm.title}
                  onChange={(e) => setViralForm({ ...viralForm, title: e.target.value })}
                  placeholder="e.g. Viral Property Tour"
                />
              </div>
              <div className="adm-field">
                <label>Client Name *</label>
                <input
                  required
                  value={viralForm.clientName}
                  onChange={(e) => setViralForm({ ...viralForm, clientName: e.target.value })}
                  placeholder="e.g. Aziziyah Properties"
                />
              </div>
              <div className="adm-field">
                <label>Views Count Badge *</label>
                <input
                  required
                  value={viralForm.viewsLabel}
                  onChange={(e) => setViralForm({ ...viralForm, viewsLabel: e.target.value })}
                  placeholder="e.g. 1.4M+ Views"
                />
              </div>
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Platform</label>
                <select
                  value={viralForm.platform}
                  onChange={(e) => setViralForm({ ...viralForm, platform: e.target.value })}
                >
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube Shorts">YouTube Shorts</option>
                </select>
              </div>
              <div className="adm-field">
                <label>Industry Category</label>
                <select
                  value={selectedViralNiche}
                  onChange={(e) => setViralForm({ ...viralForm, niche: e.target.value })}
                >
                  {fixedIndustries.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
              <div className="adm-field">
                <label>Short Result Note (optional)</label>
                <input
                  value={viralForm.metricNote}
                  onChange={(e) => setViralForm({ ...viralForm, metricNote: e.target.value })}
                  placeholder="e.g. 38K+ shares · Organic"
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Client&apos;s Real Social Media Post Link (for visitors to verify views) *</label>
              <input
                required
                type="url"
                value={viralForm.liveUrl}
                onChange={(e) => setViralForm({ ...viralForm, liveUrl: e.target.value })}
                placeholder="https://www.instagram.com/reel/..."
              />
            </div>

            <div className="adm-field">
              <label>HD Video File (Cloudinary — thumbnail picked automatically) *</label>
              <label className={`adm-upload-box ${viralForm.videoFile ? 'has-file' : ''} ${isAnyUploading ? 'is-disabled' : ''}`}>
                <Video size={17} />
                <span>
                  {viralForm.videoFile
                    ? `Ready: ${viralForm.videoFile.name} (${formatFileSize(viralForm.videoFile)})`
                    : viralForm.hasExistingVideo
                      ? 'Replace existing video (optional)'
                      : 'Choose HD Video (MP4 / MOV)'}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  disabled={isAnyUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setViralForm({
                      ...viralForm,
                      videoFile: file,
                      posterFile: null,
                      previewUrl: file
                        ? replaceObjectUrl(viralForm.previewUrl, file)
                        : viralForm.previewUrl,
                    });
                  }}
                />
              </label>
            </div>

            {viralForm.previewUrl && (
              <video
                preload={viralForm.previewUrl.startsWith('blob:') ? 'metadata' : 'none'}
                src={viralForm.previewUrl}
                poster={viralForm.posterPreviewUrl || undefined}
                className="adm-cms__preview-vid"
                controls
                muted
              />
            )}

            <UploadProgressBox
              uploadState={uploadState}
              fieldKey="viralForm"
              {...progressControls}
              successLabel="Most-viewed edit uploaded & live on website (Adaptive HLS ready)!"
            />

            <div className="adm-cms__btn-row">
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                {uploadState.activeKey === 'viralForm' ? (
                  <Loader2 size={15} className="adm-spin" />
                ) : (
                  <Plus size={15} />
                )}
                <span>
                  {uploadState.activeKey === 'viralForm'
                    ? `Uploading (${uploadState.percent}%)...`
                    : viralForm.id
                      ? 'Save Result Changes'
                      : 'Upload & Add Result'}
                </span>
              </button>
              {viralForm.id && (
                <button type="button" className="adm-btn adm-btn--ghost" onClick={resetViralForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="adm-cms__items-grid">
            {viralVideos.map((v) => (
              <div key={v._id} className="adm-item-card">
                <div className="adm-item-card__head">
                  <span className="adm-pill adm-pill--red">{v.viewsLabel}</span>
                  <span className="adm-pill">{v.platform}</span>
                </div>
                <strong>{v.title}</strong>
                <small>{v.clientName}</small>
                <div className="adm-item-card__actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost"
                    onClick={() =>
                      setViralForm({
                        id: v._id,
                        title: v.title,
                        clientName: v.clientName,
                        niche: v.niche || fixedIndustries[0] || '',
                        platform: v.platform || 'Instagram',
                        viewsLabel: v.viewsLabel,
                        metricNote: v.metricNote || '',
                        liveUrl: v.liveUrl,
                        videoFile: null,
                        posterFile: null,
                        previewUrl: v.video?.url || '',
                        posterPreviewUrl: v.poster?.url || '',
                        hasExistingVideo: Boolean(v.video?.url),
                      })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={() => removeViral(v._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 5: CLIENT REVIEWS, LOGOS, WORKFLOW STEPS & FAQS
         ========================================================= */}
      {tab === 'reviews' && (
        <div className="adm-cms__stack">
          <form className="adm-card adm-cms__form-block" onSubmit={submitTestimonial}>
            <h2>{testForm.id ? 'Edit Client Video Review' : '1. Add Client Video Review'}</h2>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Client Name *</label>
                <input
                  required
                  value={testForm.clientName}
                  onChange={(e) => setTestForm({ ...testForm, clientName: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Client Role / Business *</label>
                <input
                  required
                  value={testForm.role}
                  onChange={(e) => setTestForm({ ...testForm, role: e.target.value })}
                  placeholder="e.g. Founder · Real Estate"
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Short Quote</label>
              <textarea
                rows={2}
                value={testForm.quote}
                onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label>Review Video File (Cloudinary HD — thumbnail picked automatically) *</label>
              <label className={`adm-upload-box ${testForm.videoFile ? 'has-file' : ''} ${isAnyUploading ? 'is-disabled' : ''}`}>
                <Video size={17} />
                <span>
                  {testForm.videoFile
                    ? `Ready: ${testForm.videoFile.name} (${formatFileSize(testForm.videoFile)})`
                    : testForm.hasExistingVideo
                      ? 'Replace existing video (optional)'
                      : 'Choose HD Video (MP4 / MOV)'}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  disabled={isAnyUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setTestForm({
                      ...testForm,
                      videoFile: file,
                      posterFile: null,
                      previewUrl: file
                        ? replaceObjectUrl(testForm.previewUrl, file)
                        : testForm.previewUrl,
                    });
                  }}
                />
              </label>
            </div>

            {testForm.previewUrl && (
              <video
                preload={testForm.previewUrl.startsWith('blob:') ? 'metadata' : 'none'}
                src={testForm.previewUrl}
                poster={testForm.posterPreviewUrl || undefined}
                className="adm-cms__preview-vid"
                controls
                muted
              />
            )}

            <UploadProgressBox
              uploadState={uploadState}
              fieldKey="testForm"
              {...progressControls}
              successLabel="Client review video uploaded & live on website (Adaptive HLS ready)!"
            />

            <div className="adm-cms__btn-row">
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                {uploadState.activeKey === 'testForm' ? (
                  <Loader2 size={15} className="adm-spin" />
                ) : (
                  <Plus size={15} />
                )}
                <span>
                  {uploadState.activeKey === 'testForm'
                    ? `Uploading (${uploadState.percent}%)...`
                    : testForm.id
                      ? 'Save Review Changes'
                      : 'Upload & Add Review'}
                </span>
              </button>
              {testForm.id && (
                <button type="button" className="adm-btn adm-btn--ghost" onClick={resetTestForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="adm-cms__items-grid">
            {testimonials.map((t) => (
              <div key={t._id} className="adm-item-card">
                <span className="adm-pill">{t.role}</span>
                <strong>{t.clientName}</strong>
                <small>{t.quote}</small>
                <div className="adm-item-card__actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost"
                    onClick={() =>
                      setTestForm({
                        id: t._id,
                        clientName: t.clientName,
                        role: t.role,
                        quote: t.quote || '',
                        videoFile: null,
                        posterFile: null,
                        previewUrl: t.video?.url || '',
                        posterPreviewUrl: t.poster?.url || '',
                        hasExistingVideo: Boolean(t.video?.url),
                      })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={() => removeTestimonial(t._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form className="adm-cms__stack" onSubmit={handleReviewsFaqsSave}>
            <div className="adm-card adm-cms__form-block">
              <div className="adm-block-head">
                <h2>2. Brands I&apos;ve Worked With (Logos)</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const next = [
                      ...(draft.clientLogos || []),
                      { name: '', initials: '', niche: '', logoUrl: '' },
                    ];
                    setDraft({ ...draft, clientLogos: next });
                  }}
                >
                  <Plus size={14} />
                  <span>Add Brand Logo</span>
                </button>
              </div>

              <div className="adm-grid-2">
                {(draft.clientLogos || []).map((logo, idx) => {
                  const logoKey = `logo-${idx}`;
                  return (
                    <div key={idx} className="adm-logo-edit-card">
                      {logo.logoUrl ? (
                        <img src={logo.logoUrl} alt={logo.name} className="adm-cms__logo-round" />
                      ) : (
                        <div className="adm-cms__logo-round adm-cms__logo-round--empty">
                          {(logo.name || 'BR').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="adm-logo-edit-card__fields">
                        <input
                          required
                          value={logo.name || ''}
                          placeholder="Brand name"
                          onChange={(e) => {
                            const next = [...(draft.clientLogos || [])];
                            next[idx] = {
                              ...next[idx],
                              name: e.target.value,
                              initials: e.target.value.slice(0, 2).toUpperCase() || 'CL',
                            };
                            setDraft({ ...draft, clientLogos: next });
                          }}
                        />
                        {uploadState.activeKey !== logoKey && (
                          <div className="adm-logo-edit-card__btns">
                            <label className={`adm-upload-box adm-upload-box--sm ${isAnyUploading ? 'is-disabled' : ''}`}>
                              <Upload size={13} />
                              <span>Upload Logo</span>
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                disabled={isAnyUploading || !logo.name?.trim()}
                                onChange={(e) =>
                                  handleDirectUploadAndSave(e, logoKey, (base, media) => {
                                    const next = [...(base.clientLogos || [])];
                                    next[idx] = { ...next[idx], logoUrl: media.url };
                                    return {
                                      nextDraft: { ...base, clientLogos: next },
                                      savePayload: { clientLogos: next },
                                    };
                                  })
                                }
                              />
                            </label>
                            <button
                              type="button"
                              className="adm-icon-del"
                              onClick={() => {
                                const next = (draft.clientLogos || []).filter((_, i) => i !== idx);
                                setDraft({ ...draft, clientLogos: next });
                              }}
                              title="Delete brand"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                        <UploadProgressBox
                          uploadState={uploadState}
                          fieldKey={logoKey}
                          {...progressControls}
                          successLabel="Logo saved!"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="adm-card adm-cms__form-block">
              <div className="adm-block-head">
                <h2>3. How We Work ({(draft.processSteps || []).length} Steps)</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const cur = draft.processSteps || [];
                    const nextNum = String(cur.length + 1).padStart(2, '0');
                    const next = [
                      ...cur,
                      {
                        number: nextNum,
                        title: '',
                        description: '',
                        deliverables: ['', '', '', ''],
                      },
                    ];
                    setDraft({ ...draft, processSteps: next });
                  }}
                >
                  <Plus size={14} />
                  <span>Add Step</span>
                </button>
              </div>
              {(draft.processSteps || []).map((step, idx) => (
                <div key={idx} className="adm-step-edit-block">
                  <div className="adm-service-edit-card__top">
                    <span className="adm-pill">Step {String(idx + 1).padStart(2, '0')}</span>
                    <button
                      type="button"
                      className="adm-icon-del"
                      title="Delete step"
                      onClick={() => {
                        const next = (draft.processSteps || [])
                          .filter((_, i) => i !== idx)
                          .map((s, i) => ({ ...s, number: String(i + 1).padStart(2, '0') }));
                        setDraft({ ...draft, processSteps: next });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="adm-grid-2">
                    <div className="adm-field">
                      <label>Step {String(idx + 1).padStart(2, '0')} Title</label>
                      <input
                        value={step.title || ''}
                        onChange={(e) => {
                          const next = [...draft.processSteps];
                          next[idx] = {
                            ...next[idx],
                            number: String(idx + 1).padStart(2, '0'),
                            title: e.target.value,
                          };
                          setDraft({ ...draft, processSteps: next });
                        }}
                      />
                    </div>
                    <div className="adm-field">
                      <label>Description</label>
                      <input
                        value={step.description || ''}
                        onChange={(e) => {
                          const next = [...draft.processSteps];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setDraft({ ...draft, processSteps: next });
                        }}
                      />
                    </div>
                  </div>
                  <div className="adm-grid-2">
                    {(step.deliverables || []).map((deliv, dIdx) => (
                      <div key={dIdx} className="adm-field">
                        <label>Point {dIdx + 1}</label>
                        <input
                          value={deliv || ''}
                          onChange={(e) => {
                            const next = [...draft.processSteps];
                            const nextDeliv = [...(next[idx].deliverables || [])];
                            nextDeliv[dIdx] = e.target.value;
                            next[idx] = { ...next[idx], deliverables: nextDeliv };
                            setDraft({ ...draft, processSteps: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="adm-card adm-cms__form-block">
              <div className="adm-block-head">
                <h2>4. Frequently Asked Questions</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--navy"
                  onClick={() => {
                    const next = [
                      ...(draft.faqs || []),
                      { question: '', answer: '' },
                    ];
                    setDraft({ ...draft, faqs: next });
                  }}
                >
                  <Plus size={14} />
                  <span>Add FAQ</span>
                </button>
              </div>

              {(draft.faqs || []).map((faq, idx) => (
                <div key={idx} className="adm-faq-edit-row">
                  <div className="adm-faq-edit-row__head">
                    <strong>Question {idx + 1}</strong>
                    <button
                      type="button"
                      className="adm-icon-del"
                      onClick={() => {
                        const next = (draft.faqs || []).filter((_, i) => i !== idx);
                        setDraft({ ...draft, faqs: next });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="adm-field">
                    <input
                      required
                      value={faq.question || ''}
                      onChange={(e) => {
                        const next = [...draft.faqs];
                        next[idx] = { ...next[idx], question: e.target.value };
                        setDraft({ ...draft, faqs: next });
                      }}
                    />
                  </div>
                  <div className="adm-field">
                    <textarea
                      rows={2}
                      required
                      value={faq.answer || ''}
                      onChange={(e) => {
                        const next = [...draft.faqs];
                        next[idx] = { ...next[idx], answer: e.target.value };
                        setDraft({ ...draft, faqs: next });
                      }}
                    />
                  </div>
                </div>
              ))}

              <div>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || isAnyUploading}>
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Logos, Steps & FAQs'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
