import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPublicPortfolioApi } from '../api/portfolioApi.js';
import {
  setError,
  setLoading,
  setPortfolioBundle,
  setSelectedNiche,
} from '../redux/portfolioSlice.js';

export function usePortfolio() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.portfolio);

  const fetchPortfolio = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const res = await getPublicPortfolioApi();
      if (res.data?.data) {
        dispatch(setPortfolioBundle(res.data.data));
      }
    } catch (err) {
      // Keep default seeded state seamlessly if backend is unreachable
      dispatch(setError(err.response?.data?.message || null));
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (!state.hasFetched && !state.loading) {
      fetchPortfolio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hasFetched]);

  return {
    ...state,
    refetch: fetchPortfolio,
    selectNiche: (niche) => dispatch(setSelectedNiche(niche)),
  };
}
