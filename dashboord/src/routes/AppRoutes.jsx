import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardEntrance from '../components/entrance/DashboardEntrance.jsx';
import AdminSkeleton from '../components/Skeleton/AdminSkeleton.jsx';
import Toast from '../components/Toast/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import DashboardLayout from '../layouts/DashboardLayout/DashboardLayout.jsx';
import LoadingScreen from '../components/LoadingScreen/LoadingScreen.jsx';
import LoginPage from '../pages/Login/LoginPage.jsx';
import ProtectRoutes from '../utils/ProtectRoutes.jsx';

const AnalyticsPage = lazy(() => import('../pages/Analytics/AnalyticsPage.jsx'));
const CmsEditorPage = lazy(() => import('../pages/CmsEditor/CmsEditorPage.jsx'));
const FinanceLedgerPage = lazy(() => import('../pages/FinanceLedger/FinanceLedgerPage.jsx'));

export default function AppRoutes() {
  const { checkAuthStatus, isLoading } = useAuth();
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    checkAuthStatus(controller.signal);
    return () => controller.abort();
  }, [checkAuthStatus]);

  if (isLoading) return <LoadingScreen />;

  return (
    <DashboardEntrance active={entering} setActive={setEntering}>
      <Toast />
      <Suspense fallback={<AdminSkeleton />}>
        <Routes>
          <Route path="/login" element={<LoginPage onVerified={() => setEntering(true)} />} />
          <Route
            element={
              <ProtectRoutes>
                <DashboardLayout />
              </ProtectRoutes>
            }
          >
            <Route path="/" element={<AnalyticsPage />} />
            <Route path="/cms" element={<CmsEditorPage />} />
            <Route path="/finance" element={<FinanceLedgerPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </DashboardEntrance>
  );
}
