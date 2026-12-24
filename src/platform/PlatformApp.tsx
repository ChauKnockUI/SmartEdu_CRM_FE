import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter, Link } from 'react-router';
import { Toaster } from 'sonner';
import './fonts.css';
import './platform.css';
import { PlatformAuthProvider } from './lib/auth';
import { Shell } from './Shell';
import { LoginPage } from './pages/Login';
import { OverviewPage } from './pages/Overview';
import { TenantsPage } from './pages/Tenants';
import { TenantDetailPage } from './pages/TenantDetail';
import { PlansPage } from './pages/Plans';
import { AdminsPage } from './pages/Admins';
import { AccountPage } from './pages/Account';

/** Trên host admin.* chạy ở gốc; khi dev (localhost:5173/platform) chạy dưới /platform. */
const basename = window.location.pathname.startsWith('/platform') ? '/platform' : '/';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <Shell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'tenants', element: <TenantsPage /> },
      { path: 'tenants/:id', element: <TenantDetailPage /> },
      { path: 'plans', element: <PlansPage /> },
      { path: 'admins', element: <AdminsPage /> },
      { path: 'account', element: <AccountPage /> },
      {
        path: '*',
        element: (
          <div className="pf-page">
            <div className="pf-title"><h1>Không tìm thấy trang</h1></div>
            <Link className="pf-btn" to="/">Về Tổng quan</Link>
          </div>
        ),
      },
    ],
  },
], { basename });

export function mountPlatform(el: HTMLElement) {
  createRoot(el).render(
    <StrictMode>
      <PlatformAuthProvider>
        <RouterProvider router={router} />
        <Toaster position="bottom-right" toastOptions={{ style: { fontFamily: '"Google Sans", system-ui, sans-serif', borderRadius: 16, border: 0, boxShadow: '0 8px 32px rgba(31, 35, 41, 0.14)' } }} />
      </PlatformAuthProvider>
    </StrictMode>,
  );
}
