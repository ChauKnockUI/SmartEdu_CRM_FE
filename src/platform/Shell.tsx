import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { usePlatformAuth } from './lib/auth';
import { BrandMark } from '../shared/components/BrandMark';

/** Icon hai lớp màu đặc cho menu, kiểu icon ứng dụng của Lark. */
const NAV: { to: string; label: string; end?: boolean; icon: ReactNode }[] = [
  {
    to: '/', label: 'Tổng quan', end: true,
    icon: <><rect x="2" y="2" width="16" height="16" rx="4" fill="#3370ff" /><path d="M6 14V9M10 14V6M14 14v-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></>,
  },
  {
    to: '/tenants', label: 'Trung tâm',
    icon: <><path d="M3 18V7.2a2 2 0 0 1 1-1.7l5-2.9a2 2 0 0 1 2 0l5 2.9a2 2 0 0 1 1 1.7V18Z" fill="#0fb5a2" /><path d="M8 18v-4a2 2 0 0 1 4 0v4Z" fill="#fff" /><circle cx="10" cy="8" r="1.6" fill="#fff" /></>,
  },
  {
    to: '/plans', label: 'Gói dịch vụ',
    icon: <><rect x="5" y="2" width="13" height="12" rx="3" fill="#ffc67a" /><rect x="2" y="6" width="13" height="12" rx="3" fill="#ff8800" /><path d="M5.5 11h6M5.5 14.2h3.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" /></>,
  },
  {
    to: '/admins', label: 'Quản trị viên',
    icon: <><path d="M10 1.8 17 4.4v5.2c0 4.2-2.9 7.2-7 8.6-4.1-1.4-7-4.4-7-8.6V4.4Z" fill="#7f3bf5" /><path d="m7 9.8 2.2 2.2L13 8.2" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></>,
  },
];

const TITLES: [RegExp, string][] = [
  [/^\/tenants\/\d+/, 'Chi tiết trung tâm'],
  [/^\/tenants/, 'Trung tâm'],
  [/^\/plans/, 'Gói dịch vụ'],
  [/^\/admins/, 'Quản trị viên'],
  [/^\/account/, 'Tài khoản'],
  [/^\//, 'Tổng quan'],
];
const titleFor = (path: string) => TITLES.find(([re]) => re.test(path))?.[1] ?? 'SmartEdu';

export function Shell() {
  const { status, admin, logout } = usePlatformAuth();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => { document.title = `${titleFor(loc.pathname)} · SmartEdu Super Admin`; }, [loc.pathname]);
  // Màn hẹp: menu cuộn ngang, kéo mục đang mở vào tầm nhìn
  useEffect(() => {
    document.querySelector('.pf-top nav [aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [loc.pathname]);

  if (status === 'anon') return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;

  return (
    <div className="pf pf-app">
      <header className="pf-top">
        <Link to="/" className="pf-brand"><BrandMark size={28} />SmartEdu</Link>
        <nav aria-label="Điều hướng chính">
          {NAV.map(({ to, label, end, icon }) => (
            <NavLink key={to} to={to} end={end}>
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden focusable="false">{icon}</svg>{label}
            </NavLink>
          ))}
        </nav>
        <Dropdown.Root>
          <Dropdown.Trigger className="pf-account"><span>{admin?.full_name ?? 'Tài khoản'}</span></Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content className="pf-portal pf-menu" align="end" sideOffset={6}>
              <Dropdown.Item onSelect={() => nav('/account')}>Tài khoản</Dropdown.Item>
              <Dropdown.Item onSelect={logout}>Đăng xuất</Dropdown.Item>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  );
}
