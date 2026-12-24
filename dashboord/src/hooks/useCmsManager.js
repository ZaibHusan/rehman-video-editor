import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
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
  uploadCmsMediaApi,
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
import { useAuth } from './useAuth.js';

export function useCmsManager() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.cms);
  const { notify } = useAuth();

  // Live upload progress state shared across any active media upload
  const [uploadState, setUploadState] = useState({
    activeKey: '',
    fileName: '',
    fileSizeMb: '',
    percent: 0,
    phase: 'idle', // 'idle' | 'uploading' | 'processing' | 'done' | 'error'
    completedKey: '',
  });
  const trickleTimerRef = useRef(null);

  const clearTrickle = () => {
    if (trickleTimerRef.current) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
  };

  const startUploadProgress = (key, file) => {
    clearTrickle();
    const sizeMb = file?.size ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '';
    setUploadState({
      activeKey: key,
      fileName: file?.name || 'Media file',
      fileSizeMb: sizeMb,
      percent: 4,
      phase: 'uploading',
      completedKey: '',
    });
  };

  const handleProgressTick = (key, pct) => {
    setUploadState((prev) => {
      if (prev.activeKey !== key) return prev;
      const nextPct = Math.max(prev.percent, pct);
      if (nextPct >= 90 && !trickleTimerRef.current) {
        trickleTimerRef.current = window.setInterval(() => {
          setUploadState((curr) => {
            if (curr.activeKey !== key || curr.percent >= 98) return curr;
            return { ...curr, percent: curr.percent + 1, phase: 'processing' };
          });
        }, 650);
      }
      return {
        ...prev,
        percent: nextPct,
        phase: nextPct >= 90 ? 'processing' : 'uploading',
      };
    });
  };

  const finishUploadProgress = (key, ok = true) => {
    clearTrickle();
    if (ok) {
      setUploadState((prev) => ({
        ...prev,
        activeKey: '',
        percent: 100,
        phase: 'done',
        completedKey: key,
      }));
    } else {
      setUploadState({
        activeKey: '',
        fileName: '',
        fileSizeMb: '',
        percent: 0,
        phase: 'error',
        completedKey: '',
      });
    }
  };

  useEffect(() => () => clearTrickle(), []);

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

  const uploadSingleFile = async (file, key = 'direct') => {
    try {
      startUploadProgress(key, file);
      const fd = new FormData();
      fd.append('file', file);
      const res = await uploadCmsMediaApi(fd, (pct) => handleProgressTick(key, pct));
      finishUploadProgress(key, true);
      return res.data?.data || null;
    } catch (err) {
      finishUploadProgress(key, false);
      notify(err.response?.data?.message || 'Upload failed. Please try again.', 'error');
      return null;
    }
  };

  // Reels CRUD
  const saveReel = async (id, formData, videoFileForProgress = null) => {
    const key = 'reelForm';
    try {
      dispatch(setCmsSaving(true));
      if (videoFileForProgress) startUploadProgress(key, videoFileForProgress);
      const onProg = videoFileForProgress ? (pct) => handleProgressTick(key, pct) : undefined;
      const res = id
        ? await updateReelApi(id, formData, onProg)
        : await createReelApi(formData, onProg);
      dispatch(upsertReelItem(res.data?.data));
      if (videoFileForProgress) finishUploadProgress(key, true);
      notify(id ? 'Portfolio reel updated!' : 'New portfolio reel uploaded & live!');
      return true;
    } catch (err) {
      dispatch(setCmsSaving(false));
      if (videoFileForProgress) finishUploadProgress(key, false);
      notify(err.response?.data?.message || 'Unable to save reel.', 'error');
      return false;
    }
  };

  const removeReel = async (id) => {
    try {
      await deleteReelApi(id);
      dispatch(removeReelItem(id));
      notify('Reel deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  // Viral Results CRUD
  const saveViral = async (id, formData, videoFileForProgress = null) => {
    const key = 'viralForm';
    try {
      dispatch(setCmsSaving(true));
      if (videoFileForProgress) startUploadProgress(key, videoFileForProgress);
      const onProg = videoFileForProgress ? (pct) => handleProgressTick(key, pct) : undefined;
      const res = id
        ? await updateViralApi(id, formData, onProg)
        : await createViralApi(formData, onProg);
      dispatch(upsertViralItem(res.data?.data));
      if (videoFileForProgress) finishUploadProgress(key, true);
      notify(id ? 'Most-viewed edit updated!' : 'Most-viewed edit uploaded & live!');
      return true;
    } catch (err) {
      dispatch(setCmsSaving(false));
      if (videoFileForProgress) finishUploadProgress(key, false);
      notify(err.response?.data?.message || 'Could not save this result.', 'error');
      return false;
    }
  };

  const removeViral = async (id) => {
    try {
      await deleteViralApi(id);
      dispatch(removeViralItem(id));
      notify('Result deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  // Testimonials CRUD
  const saveTestimonial = async (id, formData, videoFileForProgress = null) => {
    const key = 'testForm';
    try {
      dispatch(setCmsSaving(true));
      if (videoFileForProgress) startUploadProgress(key, videoFileForProgress);
      const onProg = videoFileForProgress ? (pct) => handleProgressTick(key, pct) : undefined;
      const res = id
        ? await updateTestimonialApi(id, formData, onProg)
        : await createTestimonialApi(formData, onProg);
      dispatch(upsertTestimonialItem(res.data?.data));
      if (videoFileForProgress) finishUploadProgress(key, true);
      notify(id ? 'Review video updated!' : 'Review video uploaded & live!');
      return true;
    } catch (err) {
      dispatch(setCmsSaving(false));
      if (videoFileForProgress) finishUploadProgress(key, false);
      notify(err.response?.data?.message || 'Unable to save review.', 'error');
      return false;
    }
  };

  const removeTestimonial = async (id) => {
    try {
      await deleteTestimonialApi(id);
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
    saveReel,
    removeReel,
    saveViral,
    removeViral,
    saveTestimonial,
    removeTestimonial,
  };
}
