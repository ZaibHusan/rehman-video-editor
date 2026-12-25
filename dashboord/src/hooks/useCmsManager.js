import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  cleanupDraftUploadApi,
  createReelApi,
  createTestimonialApi,
  createViralApi,
  deleteReelApi,
  deleteTestimonialApi,
  deleteViralApi,
  getAdminCmsApi,
  updateReelApi,
  updateSiteContentApi,
  updateTestimonialApi,
  updateViralApi,
} from '../api/cmsApi.js';
import {
  removeReelItem,
  removeTestimonialItem,
  removeViralItem,
  setCmsBundle,
  setCmsError,
  setCmsLoading,
  setCmsSaving,
  setSiteContentDoc,
  upsertReelItem,
  upsertTestimonialItem,
  upsertViralItem,
} from '../redux/cmsSlice.js';
import {
  createChunkedUploadTask,
  evictCompletedUploadByPublicId,
  formatBytes,
} from '../utils/chunkedUpload.js';
import { useAuth } from './useAuth.js';

const INITIAL_UPLOAD_STATE = {
  activeKey: '',
  targetKey: '',
  fileName: '',
  fileSizeMb: '',
  uploadedLabel: '',
  percent: 0,
  speedLabel: '',
  etaLabel: '',
  chunkIndex: 1,
  totalChunks: 1,
  retryAttempt: 0,
  maxRetries: 4,
  statusNote: '',
  errorMessage: '',
  phase: 'idle', // 'idle' | 'uploading' | 'retrying' | 'paused' | 'processing' | 'done' | 'error'
  completedKey: '',
  canResume: false,
};

export function useCmsManager() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.cms);
  const { notify } = useAuth();

  const [uploadState, setUploadState] = useState(INITIAL_UPLOAD_STATE);
  const activeTaskRef = useRef(null);
  const resumeActionRef = useRef(null);
  const uploadLockRef = useRef(false);

  useEffect(() => {
    return () => {
      if (activeTaskRef.current) {
        activeTaskRef.current.cancel();
        activeTaskRef.current = null;
      }
    };
  }, []);

  const fetchCms = useCallback(async () => {
    try {
      dispatch(setCmsLoading(true));
      const res = await getAdminCmsApi();
      dispatch(setCmsBundle(res.data?.data));
    } catch (err) {
      dispatch(setCmsError(err.response?.data?.message || 'Could not load website content.'));
    }
  }, [dispatch]);

  useEffect(() => {
    if (!state.hasFetched && !state.loading) {
      fetchCms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hasFetched]);

  const pauseActiveUpload = useCallback(() => {
    if (!activeTaskRef.current) return;
    activeTaskRef.current.pause();
    activeTaskRef.current = null;
    uploadLockRef.current = false;
    dispatch(setCmsSaving(false));
    setUploadState((prev) => ({
      ...prev,
      activeKey: prev.activeKey || prev.targetKey,
      phase: 'paused',
      speedLabel: '',
      etaLabel: '',
      percent: Math.floor(100 * (prev.confirmedBytes || 0) / (prev.totalBytes || 1)),
      statusNote: `Paused. Resume from ${formatBytes(prev.confirmedBytes || 0)}.`,
      canResume: Boolean(resumeActionRef.current),
    }));
  }, [dispatch]);

  const cancelActiveUpload = useCallback(() => {
    if (activeTaskRef.current) {
      activeTaskRef.current.cancel();
      activeTaskRef.current = null;
    }
    resumeActionRef.current = null;
    uploadLockRef.current = false;
    dispatch(setCmsSaving(false));
    setUploadState(INITIAL_UPLOAD_STATE);
    notify('Upload cancelled.');
  }, [dispatch, notify]);

  const dismissUploadFeedback = useCallback(() => {
    resumeActionRef.current = null;
    setUploadState(INITIAL_UPLOAD_STATE);
  }, []);

  const resumePausedOrFailedUpload = useCallback(async () => {
    const fn = resumeActionRef.current;
    if (typeof fn === 'function') {
      return fn();
    }
    return false;
  }, []);

  const runManagedFileUpload = useCallback(
    async (file, fieldKey, folder) => {
      const sizeLabel = formatBytes(file?.size || 0);
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        activeKey: fieldKey,
        targetKey: fieldKey,
        fileName: file?.name || 'Video file',
        fileSizeMb: sizeLabel,
        uploadedLabel: `0 KB / ${sizeLabel}`,
        percent: 0,
        phase: 'uploading',
      });

      const task = createChunkedUploadTask({
        file,
        folder,
        onProgress: (patch) => {
          setUploadState((prev) => {
            if (prev.activeKey !== fieldKey && patch.phase !== 'done') return prev;
            return {
              ...prev,
              ...patch,
              activeKey: fieldKey,
              targetKey: fieldKey,
            };
          });
        },
      });

      activeTaskRef.current = task;
      const result = await task.run();
      activeTaskRef.current = null;
      return result;
    },
    []
  );

  const markUploadDone = useCallback((fieldKey, reusedDuplicate = false) => {
    resumeActionRef.current = null;
    uploadLockRef.current = false;
    setUploadState((prev) => ({
      ...prev,
      activeKey: '',
      targetKey: fieldKey,
      percent: 100,
      phase: 'done',
      completedKey: fieldKey,
      speedLabel: reusedDuplicate ? 'Instant (cached)' : '',
      etaLabel: '',
      errorMessage: '',
      canResume: false,
    }));
  }, []);

  const handleUploadFailure = useCallback(
    (fieldKey, err, fallbackMsg) => {
      if (err?.code === 'PAUSED' || err?.code === 'CANCELLED') return;
      activeTaskRef.current = null;
      uploadLockRef.current = false;
      dispatch(setCmsSaving(false));

      const msg =
        err?.response?.data?.message ||
        err?.message ||
        fallbackMsg ||
        'Upload failed. Please check your connection and retry.';

      setUploadState((prev) => ({
        ...prev,
        activeKey: '',
        targetKey: fieldKey,
        phase: 'error',
        speedLabel: '',
        etaLabel: '',
        errorMessage: msg,
        canResume: Boolean(resumeActionRef.current),
      }));
      notify(msg, 'error');
    },
    [dispatch, notify]
  );

  const saveSiteContent = async (partialPayload, silentToast = false) => {
    try {
      dispatch(setCmsSaving(true));
      const res = await updateSiteContentApi(partialPayload);
      dispatch(setSiteContentDoc(res.data?.data));
      if (!silentToast) notify('Website changes saved.');
      return true;
    } catch (err) {
      dispatch(setCmsError(err.response?.data?.message || 'Failed to save changes.'));
      notify(err.response?.data?.message || 'Failed to save changes.', 'error');
      return false;
    }
  };

  /**
   * Uploads a single file (e.g. Intro Video, Intro Thumbnail, Brand Logo) via chunked uploader.
   * Supports optional onUploadedCallback for automatic resume + save!
   */
  const uploadSingleFile = async (
    file,
    key = 'direct',
    folder = 'rehman-portfolio/cms',
    onAfterUpload = null
  ) => {
    if (uploadLockRef.current) return null;

    const execute = async () => {
      if (uploadLockRef.current) return null;
      uploadLockRef.current = true;
      resumeActionRef.current = execute;

      try {
        const media = await runManagedFileUpload(file, key, folder);
        if (typeof onAfterUpload === 'function' && media?.url) {
          setUploadState((prev) => ({
            ...prev,
            phase: 'processing',
            statusNote: 'Saving changes live to website...',
          }));
          const saved = await onAfterUpload(media);
          if (saved === false) throw new Error('Upload complete. Retry to save the changes.');
        }
        if (!media?.url) throw new Error('Upload incomplete. Please retry.');
        markUploadDone(key);
        return media;
      } catch (err) {
        handleUploadFailure(key, err, 'Upload failed. Tap Retry to continue.');
        return null;
      }
    };

    return execute();
  };

  /**
   * Shared helper for Reel, Viral, and Testimonial create/update with chunked media upload:
   * 1. Uploads videoFile (chunked & resumable directly to Cloudinary)
   * 2. Uploads posterFile (if provided)
   * 3. Saves lightweight verified JSON record to backend (cleaning up draft upload if DB save fails!)
   */
  const executeEntitySave = async ({
    fieldKey,
    id,
    fields,
    videoFile,
    posterFile,
    videoFolder,
    posterFolder,
    createApi,
    updateApi,
    upsertAction,
    createdToast,
    updatedToast,
    errorFallback,
    onSuccessReset,
  }) => {
    if (uploadLockRef.current) return false;

    const execute = async () => {
      if (uploadLockRef.current) return false;
      uploadLockRef.current = true;
      resumeActionRef.current = execute;

      let uploadedVideo = null;
      let uploadedPoster = null;

      try {
        dispatch(setCmsSaving(true));

        if (videoFile) {
          uploadedVideo = await runManagedFileUpload(videoFile, fieldKey, videoFolder);
        }
        if (posterFile) {
          uploadedPoster = await runManagedFileUpload(posterFile, fieldKey, posterFolder);
        }

        if (videoFile || posterFile) {
          setUploadState((prev) => ({
            ...prev,
            activeKey: fieldKey,
            targetKey: fieldKey,
            phase: 'processing',
            percent: 99,
            speedLabel: '',
            etaLabel: '',
            statusNote: 'Saving changes to the website…',
          }));
        }

        const payload = {
          ...fields,
          ...(uploadedVideo?.url
            ? { videoUrl: uploadedVideo.url, videoPublicId: uploadedVideo.publicId }
            : {}),
          ...(uploadedPoster?.url
            ? { posterUrl: uploadedPoster.url, posterPublicId: uploadedPoster.publicId }
            : {}),
        };

        let res;
        try {
          res = id ? await updateApi(id, payload) : await createApi(payload);
        } catch (dbErr) {
          // If DB validation/save failed on a brand new upload, clean up unreferenced draft asset non-blockingly
          if (uploadedVideo?.publicId) {
            cleanupDraftUploadApi({
              publicId: uploadedVideo.publicId,
              resourceType: 'video',
            }).catch(() => {});
          }
          if (uploadedPoster?.publicId) {
            cleanupDraftUploadApi({
              publicId: uploadedPoster.publicId,
              resourceType: 'image',
            }).catch(() => {});
          }
          throw dbErr;
        }

        dispatch(upsertAction(res.data?.data));
        if (videoFile || posterFile) {
          markUploadDone(fieldKey);
        } else {
          resumeActionRef.current = null;
          uploadLockRef.current = false;
        }
        notify(id ? updatedToast : createdToast);
        if (typeof onSuccessReset === 'function') onSuccessReset();
        return true;
      } catch (err) {
        if (videoFile || posterFile) {
          handleUploadFailure(fieldKey, err, errorFallback);
        } else {
          uploadLockRef.current = false;
          resumeActionRef.current = null;
          dispatch(setCmsSaving(false));
          notify(err.response?.data?.message || errorFallback, 'error');
        }
        return false;
      }
    };

    return execute();
  };

  // Reels CRUD
  const saveReel = async (id, formInput, videoFile = null, posterFile = null, onSuccessReset = null) => {
    const fields =
      formInput instanceof FormData
        ? Object.fromEntries(
            Array.from(formInput.entries()).filter(([, v]) => typeof v === 'string')
          )
        : formInput;

    return executeEntitySave({
      fieldKey: 'reelForm',
      id,
      fields,
      videoFile,
      posterFile,
      videoFolder: 'rehman-portfolio/reels',
      posterFolder: 'rehman-portfolio/posters',
      createApi: createReelApi,
      updateApi: updateReelApi,
      upsertAction: upsertReelItem,
      createdToast: 'New portfolio reel uploaded & live with Adaptive HLS!',
      updatedToast: 'Portfolio reel updated!',
      errorFallback: 'Unable to save reel.',
      onSuccessReset,
    });
  };

  const removeReel = async (id) => {
    try {
      const target = state.reels.find((r) => r._id === id);
      await deleteReelApi(id);
      if (target?.video?.publicId) evictCompletedUploadByPublicId(target.video.publicId);
      if (target?.poster?.publicId) evictCompletedUploadByPublicId(target.poster.publicId);
      dispatch(removeReelItem(id));
      notify('Reel deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  // Viral Results CRUD
  const saveViral = async (id, formInput, videoFile = null, posterFile = null, onSuccessReset = null) => {
    const fields =
      formInput instanceof FormData
        ? Object.fromEntries(
            Array.from(formInput.entries()).filter(([, v]) => typeof v === 'string')
          )
        : formInput;

    return executeEntitySave({
      fieldKey: 'viralForm',
      id,
      fields,
      videoFile,
      posterFile,
      videoFolder: 'rehman-portfolio/viral',
      posterFolder: 'rehman-portfolio/viral-posters',
      createApi: createViralApi,
      updateApi: updateViralApi,
      upsertAction: upsertViralItem,
      createdToast: 'Most-viewed edit uploaded & live with Adaptive HLS!',
      updatedToast: 'Most-viewed edit updated!',
      errorFallback: 'Could not save this result.',
      onSuccessReset,
    });
  };

  const removeViral = async (id) => {
    try {
      const target = state.viralVideos.find((v) => v._id === id);
      await deleteViralApi(id);
      if (target?.video?.publicId) evictCompletedUploadByPublicId(target.video.publicId);
      if (target?.poster?.publicId) evictCompletedUploadByPublicId(target.poster.publicId);
      dispatch(removeViralItem(id));
      notify('Result deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  // Testimonials CRUD
  const saveTestimonial = async (id, formInput, videoFile = null, posterFile = null, onSuccessReset = null) => {
    const fields =
      formInput instanceof FormData
        ? Object.fromEntries(
            Array.from(formInput.entries()).filter(([, v]) => typeof v === 'string')
          )
        : formInput;

    return executeEntitySave({
      fieldKey: 'testForm',
      id,
      fields,
      videoFile,
      posterFile,
      videoFolder: 'rehman-portfolio/testimonials',
      posterFolder: 'rehman-portfolio/testimonial-posters',
      createApi: createTestimonialApi,
      updateApi: updateTestimonialApi,
      upsertAction: upsertTestimonialItem,
      createdToast: 'Review video uploaded & live with Adaptive HLS!',
      updatedToast: 'Review video updated!',
      errorFallback: 'Unable to save review.',
      onSuccessReset,
    });
  };

  const removeTestimonial = async (id) => {
    try {
      const target = state.testimonials.find((t) => t._id === id);
      await deleteTestimonialApi(id);
      if (target?.video?.publicId) evictCompletedUploadByPublicId(target.video.publicId);
      if (target?.poster?.publicId) evictCompletedUploadByPublicId(target.poster.publicId);
      dispatch(removeTestimonialItem(id));
      notify('Review deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return {
    ...state,
    uploadState,
    refetch: fetchCms,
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
  };
}
