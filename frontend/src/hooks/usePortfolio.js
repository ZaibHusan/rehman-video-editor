import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPublicPortfolioApi } from '../api/portfolioApi.js';
import {
  setError,
  startLoading,
  setPortfolioBundle,
  setSelectedNiche,
} from '../redux/portfolioSlice.js';

export function usePortfolio() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.portfolio);

  const fetchPortfolio = useCallback(async (signal) => {
    dispatch(startLoading());
    try {
      const res = await getPublicPortfolioApi(signal);
      const data = res.data?.data;
      if (!data || typeof data !== 'object') throw new Error('Invalid portfolio response');
      if (!signal?.aborted) dispatch(setPortfolioBundle(data));
    } catch {
      if (!signal?.aborted) dispatch(setError('The portfolio could not load. Please try again.'));
    }
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPortfolio(controller.signal);
    return () => controller.abort();
  }, [fetchPortfolio]);

  return {
    ...state,
    refetch: () => fetchPortfolio(),
    selectNiche: (niche) => dispatch(setSelectedNiche(niche)),
  };
}
