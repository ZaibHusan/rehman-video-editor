import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAnalyticsSummaryApi } from '../api/analyticsApi.js';
import {
  setAnalyticsError,
  setAnalyticsLoading,
  setAnalyticsSummary,
} from '../redux/analyticsSlice.js';

export function useAnalyticsDashboard() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.analytics);

  const fetchSummary = useCallback(
    async (silent = false) => {
      try {
        if (!silent) dispatch(setAnalyticsLoading(true));
        const res = await getAnalyticsSummaryApi();
        dispatch(setAnalyticsSummary(res.data?.data || null));
      } catch (err) {
        dispatch(setAnalyticsError(err.response?.data?.message || 'Unable to load analytics.'));
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (!state.hasFetched && !state.loading) {
      fetchSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hasFetched]);

  return {
    ...state,
    refetch: () => fetchSummary(false),
    silentRefresh: () => fetchSummary(true),
  };
}
