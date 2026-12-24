import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser, clearAuth, showToast, clearToast } from '../redux/authSlice.js';
import api from '../api/axiosInstance.js';

function authError(error) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
    if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
    if (!navigator.onLine) return 'You are offline. Check your connection and try again.';
    if (error.response?.status === 429) return 'Too many requests. Please wait and try again.';
    return 'The sign-in service is unavailable. Please try again shortly.';
}

async function readSession(signal) {
    const { data } = await api.get('/auth/status', { signal });
    return data?.success === true && data.admin?.role === 'admin' && data.admin.email
        ? data.admin : null;
}

export const useAuth = () => {
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth);
    const notify = useCallback((message, type = 'success') => {
        dispatch(showToast({ message, type }));
        setTimeout(() => dispatch(clearToast()), 3200);
    }, [dispatch]);

    const checkAuthStatus = useCallback(async (signal) => {
        try {
            const admin = await readSession(signal);
            if (!signal?.aborted) dispatch(admin ? setUser(admin) : clearAuth());
        } catch {
            if (!signal?.aborted) dispatch(clearAuth());
        }
    }, [dispatch]);

    const sendOtp = async (email) => {
        try {
            const { data } = await api.post('/auth/send-otp', { email }, { timeout: 45000 });
            if (data?.success === true) return { success: true, email: data.email || email };
            return { success: false, message: data?.message || 'Unable to send the code.' };
        } catch (error) {
            return { success: false, message: authError(error) };
        }
    };

    const verifyOtp = async (email, otp) => {
        try {
            const { data } = await api.post('/auth/verify-otp', { email, otp });
            if (data?.success !== true || data.admin?.email !== email || data.admin.role !== 'admin') {
                return { success: false, message: data?.message || 'Unable to verify this code.' };
            }

            // The browser must return the new HTTP-only cookie for the same account.
            const admin = await readSession();
            if (admin?.email !== email) {
                return { success: false, message: 'Session not confirmed. Enable cookies and request a new code.' };
            }
            dispatch(setUser(admin));
            return { success: true };
        } catch (error) {
            const sessionFailed = error.config?.url === '/auth/status';
            return {
                success: false,
                invalidCode: !sessionFailed && [400, 401].includes(error.response?.status),
                message: sessionFailed && error.response?.status === 401
                    ? 'Session not confirmed. Enable cookies and request a new code.'
                    : authError(error),
            };
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            notify(authError(error), 'error');
        } finally {
            dispatch(clearAuth());
        }
    };

    return { ...auth, checkAuthStatus, sendOtp, verifyOtp, logout, notify };
};
