import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addVideosApi,
  createFinanceRecordApi,
  deleteFinanceRecordApi,
  getFinanceDashboardApi,
  recordPaymentApi,
  updateFinanceRecordApi,
} from '../api/financeApi.js';
import {
  setFinanceDashboard,
  setFinanceError,
  setFinanceFilter,
  setFinanceLoading,
  setFinanceSaving,
} from '../redux/financeSlice.js';
import { useAuth } from './useAuth.js';

export function useFinanceLedger() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.finance);
  const { notify } = useAuth();

  const fetchFinance = useCallback(
    async (silent = false) => {
      try {
        if (!silent) dispatch(setFinanceLoading(true));
        const res = await getFinanceDashboardApi();
        dispatch(setFinanceDashboard(res.data?.data));
      } catch (err) {
        dispatch(setFinanceError(err.response?.data?.message || 'Could not load billing records.'));
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (!state.hasFetched && !state.loading) {
      fetchFinance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hasFetched]);

  const createRecord = async (payload) => {
    try {
      dispatch(setFinanceSaving(true));
      await createFinanceRecordApi(payload);
      await fetchFinance(true);
      notify('Project and balance saved.');
      return true;
    } catch (err) {
      dispatch(setFinanceSaving(false));
      notify(err.response?.data?.message || 'Failed to add record.', 'error');
      return false;
    }
  };

  const updateRecord = async (id, payload) => {
    try {
      dispatch(setFinanceSaving(true));
      await updateFinanceRecordApi(id, payload);
      await fetchFinance(true);
      notify('Client record updated!');
      return true;
    } catch (err) {
      dispatch(setFinanceSaving(false));
      notify(err.response?.data?.message || 'Failed to update record.', 'error');
      return false;
    }
  };

  const addPayment = async (id, payload) => {
    try {
      dispatch(setFinanceSaving(true));
      await recordPaymentApi(id, payload);
      await fetchFinance(true);
      notify('Payment recorded. Balance updated.');
      return true;
    } catch (err) {
      dispatch(setFinanceSaving(false));
      notify(err.response?.data?.message || 'Failed to record payment.', 'error');
      return false;
    }
  };

  const addVideos = async (id, payload) => {
    try {
      dispatch(setFinanceSaving(true));
      await addVideosApi(id, payload);
      await fetchFinance(true);
      notify('Videos added to client ledger.');
      return true;
    } catch (err) {
      dispatch(setFinanceSaving(false));
      notify(err.response?.data?.message || 'Failed to add videos.', 'error');
      return false;
    }
  };

  const removeRecord = async (id) => {
    try {
      await deleteFinanceRecordApi(id);
      await fetchFinance(true);
      notify('Record deleted.');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to delete record.', 'error');
    }
  };

  return {
    ...state,
    refetch: () => fetchFinance(false),
    silentRefresh: () => fetchFinance(true),
    setFilter: (status) => dispatch(setFinanceFilter(status)),
    createRecord,
    updateRecord,
    addPayment,
    addVideos,
    removeRecord,
  };
}
