import { useState, useEffect, useRef } from 'react';
import { Button, Descriptions, Dropdown, Empty, Modal, Spin, message, type MenuProps } from 'antd';
import {
  AlertOutlined,
  BellOutlined,
  BookOutlined,
  CalendarOutlined,
  CustomerServiceOutlined,
  DashboardOutlined,
  DollarOutlined,
  DownOutlined,
  LogoutOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  ExclamationCircleFilled,
  ClockCircleFilled,
  InfoCircleFilled,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth, type UserRole } from '../contexts/AuthContext';
import { RoleGuide } from './RoleGuide';
import { notificationService, type NotificationItem } from '../../services/api/notification.service';
import { activeMenuKey, type NavigationContext } from '../utils/navigation';
import { CrmShell, getItem, type MenuItem } from './CrmShell';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const roleLabels = { admin: 'Quản trị viên', sale: 'Sale', teacher: 'Giảng viên', student: 'Học viên' };

type MarkTarget = number | 'all';
interface NotificationState {
  scope: string;
  items: NotificationItem[];
  unread: number;
  loading: boolean;
  error: string;
  markError: { target: MarkTarget; message: string } | null;
  pending: MarkTarget[];
  open: boolean;
}

const emptyNotifications = (scope: string): NotificationState => ({
  scope, items: [], unread: 0, loading: !!scope, error: '', markError: null, pending: [], open: false,
});

// Only app paths are navigable, including when a mark request fails.
function internalNotificationLink(link?: string | null): string | null {
  if (!link || !/^\/(?!\/)/.test(link) || /[\\\s\u0000-\u001f\u007f]/.test(link)) return null;
  try {
    const url = new URL(link, window.location.origin);
    return url.origin === window.location.origin && /^\/(?!\/)/.test(url.pathname)
      ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

function leafMenuKeys(items: MenuItem[]): string[] {
  return items.flatMap(item => !item ? [] : 'children' in item && item.children
    ? leafMenuKeys(item.children as MenuItem[]) : item.key ? [String(item.key)] : []);
}

// Sub-items carry no icons: the group icon already identifies the section.
const financeItems = [
  getItem('Khoản phải thu', '/finance/invoices'),
  getItem('Thu học phí', '/finance/payments'),
  getItem('Công nợ', '/finance/debts'),
];

export function getMenuItemsForRole(role: UserRole): MenuItem[] {
  if (role === 'sale') {
    return [
      getItem('Tổng quan', '/dashboard', <DashboardOutlined />),
      getItem('Lead', '/crm/leads', <CustomerServiceOutlined />),
      getItem('Học viên phụ trách', '/lms/students', <TeamOutlined />),
      getItem('Tài chính', '/finance', <DollarOutlined />, financeItems),
    ];
  }

  if (role === 'teacher') {
    return [
      getItem('Tổng quan', '/dashboard', <DashboardOutlined />),
      getItem('Đào tạo', '/lms', <BookOutlined />, [
        getItem('Lịch dạy', '/lms/myschedule'),
        getItem('Lớp học', '/lms/classes'),
        getItem('Học viên trong lớp', '/lms/students'),
      ]),
      getItem('Cảnh báo bỏ học', '/ai/predictions', <AlertOutlined />),
    ];
  }

  if (role === 'student') {
    return [
      getItem('Tổng quan', '/dashboard', <DashboardOutlined />),
      getItem('Lịch học', '/lms/myschedule', <CalendarOutlined />),
      getItem('Lớp học của tôi', '/lms/classes', <BookOutlined />),
      getItem('Hồ sơ của tôi', '/lms/my-profile', <UserOutlined />),
    ];
  }

  return [
    getItem('Tổng quan', '/dashboard', <DashboardOutlined />),
    getItem('Lead', '/crm/leads', <CustomerServiceOutlined />),
    getItem('Đào tạo', '/lms', <BookOutlined />, [
      getItem('Học viên', '/lms/students'),
      getItem('Giảng viên', '/lms/teachers'),
      getItem('Khóa học', '/lms/courses'),
      getItem('Phòng học', '/lms/rooms'),
      getItem('Lớp học', '/lms/classes'),
      getItem('Lịch học', '/lms/schedule'),
      getItem('Xếp lớp', '/lms/scheduling'),
    ]),
    getItem('Tài chính', '/finance', <DollarOutlined />, financeItems),
    getItem('Cảnh báo bỏ học', '/ai/predictions', <AlertOutlined />),
    getItem('Cài đặt', '/settings/email', <SettingOutlined />),
  ];
}

export function AdminLayout() {
  const [guideVisible, setGuideVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();
  const menuItems = getMenuItemsForRole(user?.role || 'admin');
  const selectedMenuKey = user?.role === 'student' && /^\/lms\/students\/[^/]+\/?$/.test(location.pathname)
    ? '/lms/my-profile' : activeMenuKey(location.pathname, leafMenuKeys(menuItems), (location.state as NavigationContext | null)?.menuKey);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems: MenuProps['items'] = [
    { key: 'account', icon: <UserOutlined />, label: 'Thông tin tài khoản', onClick: () => setAccountVisible(true) },
    ...(user?.role === 'student' ? [{ key: 'profile', icon: <ReadOutlined />, label: 'Hồ sơ của tôi',
      onClick: () => navigate('/lms/my-profile') }] : []),
    { key: 'divider-1', type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true, onClick: handleLogout },
  ];

  const notificationScope = user && token ? JSON.stringify([user.id, user.role, token]) : '';
  const currentNotificationScope = useRef(notificationScope);
  currentNotificationScope.current = notificationScope;
  const notificationRequest = useRef(0);
  const notificationActions = useRef<{
    scope: string;
    refresh: () => void;
    mark: (target: MarkTarget) => void;
  } | null>(null);
  const [notificationState, setNotificationState] = useState(() => emptyNotifications(''));
  // Hide the previous actor's data during render, before effect cleanup runs.
  const visibleNotifications = notificationState.scope === notificationScope
    ? notificationState : emptyNotifications(notificationScope);
  const { items: notifications, unread: unreadCount, loading: loadingNotifs,
    error: notifError, markError, pending: pendingMarks, open: notifOpen } = visibleNotifications;

  useEffect(() => {
    setNotificationState(emptyNotifications(notificationScope));
    if (!notificationScope || !token) return;
    const controller = new AbortController();
    const options = { token, signal: controller.signal };
    const isCurrent = () => !controller.signal.aborted && currentNotificationScope.current === notificationScope;
    const update = (change: (previous: NotificationState) => NotificationState) => {
      if (isCurrent()) setNotificationState(previous =>
        isCurrent() && previous.scope === notificationScope ? change(previous) : previous);
    };
    // One queue per actor/token: polls never overlap marks or overwrite their result.
    let queue = Promise.resolve();
    const enqueue = (operation: () => Promise<void>) => {
      queue = queue.then(async () => { if (isCurrent()) await operation(); });
    };
    let refreshQueued = false;
    let refreshVersion = 0;
    const pending = new Set<MarkTarget>();
    const refresh = () => {
      if (!isCurrent()) return;
      refreshVersion++;
      if (refreshQueued) return;
      refreshQueued = true;
      enqueue(async () => {
        const version = refreshVersion;
        const request = ++notificationRequest.current;
        update(previous => ({ ...previous, loading: true, error: '' }));
        try {
          const res = await notificationService.getMyNotifications(30, options);
          if (request === notificationRequest.current) update(previous => ({
            ...previous, items: res.data || [], unread: res.unread_count || 0,
          }));
        } catch (error) {
          if (request === notificationRequest.current) update(previous => ({
            ...previous, error: error instanceof Error ? error.message : 'Không tải được thông báo.',
          }));
        } finally {
          update(previous => ({ ...previous, loading: false }));
          refreshQueued = false;
          // Focus/open/events during a request still receive a fresh snapshot afterwards.
          if (version !== refreshVersion) refresh();
        }
      });
    };
    const mark = (target: MarkTarget) => {
      if (!isCurrent() || pending.has(target) || pending.has('all') || (target === 'all' && pending.size > 0)) return;
      pending.add(target);
      update(previous => ({ ...previous, pending: [...pending], markError: null }));
      enqueue(async () => {
        const request = ++notificationRequest.current;
        try {
          if (target === 'all') await notificationService.markAllAsRead(options);
          else await notificationService.markAsRead(target, options);
          if (request === notificationRequest.current) update(previous => {
            const wasUnread = previous.items.some(item => item.id === target && !item.is_read);
            return { ...previous,
              items: previous.items.map(item => target === 'all' || item.id === target ? { ...item, is_read: true } : item),
              unread: target === 'all' ? 0 : Math.max(0, previous.unread - (wasUnread ? 1 : 0)),
            };
          });
        } catch (error) {
          if (isCurrent() && request === notificationRequest.current) {
            const text = error instanceof Error ? error.message : 'Không đánh dấu đã đọc được.';
            update(previous => ({ ...previous, markError: { target, message: text } }));
            // Item navigation closes the popup; the failure must still be visible.
            message.error(text);
          }
        } finally {
          pending.delete(target);
          update(previous => ({ ...previous, pending: [...pending] }));
          refresh();
        }
      });
    };
    notificationActions.current = { scope: notificationScope, refresh, mark };
    refresh();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    window.addEventListener('crm:notifications-changed', refresh);
    return () => {
      controller.abort();
      notificationRequest.current++;
      notificationActions.current = null;
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('crm:notifications-changed', refresh);
    };
  }, [notificationScope, token]);

  const fetchNotifications = () => {
    if (notificationActions.current?.scope === notificationScope) notificationActions.current.refresh();
  };
  const markNotification = (target: MarkTarget) => {
    if (notificationActions.current?.scope === notificationScope) notificationActions.current.mark(target);
  };
  const setNotifOpen = (open: boolean) => setNotificationState(previous =>
    previous.scope === notificationScope ? { ...previous, open } : previous);
  const handleMarkAsRead = (notif: NotificationItem) => {
    if (currentNotificationScope.current !== notificationScope) return;
    if (!notif.is_read) markNotification(notif.id);
    setNotifOpen(false);
    const link = internalNotificationLink(notif.link);
    if (link) navigate(link);
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'overdue_attendance':
        return <ExclamationCircleFilled className="text-red-500 text-lg" />;
      case 'attendance_reminder':
        return <ClockCircleFilled className="text-amber-500 text-lg" />;
      case 'system_alert':
        return <ExclamationCircleFilled className="text-orange-500 text-lg" />;
      default:
        return <InfoCircleFilled className="text-blue-500 text-lg" />;
    }
  };

  const firstName = user?.name?.trim().split(/\s+/).pop() || 'Tài khoản';
  return (
    <CrmShell menuItems={menuItems} selectedKey={selectedMenuKey} onNavigate={key => navigate(key)} actions={<>
      <button type="button" className="crm-header-icon" onClick={() => setGuideVisible(true)}
        title="Hướng dẫn sử dụng" aria-label="Hướng dẫn sử dụng">
        <QuestionCircleOutlined />
      </button>
      <Dropdown
        open={notifOpen}
        onOpenChange={(open) => {
          setNotifOpen(open);
          if (open) fetchNotifications();
        }}
        trigger={['click']}
        placement="bottomRight"
        popupRender={() => (
          <div className="crm-notifications w-80 sm:w-96 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">Thông báo</span>
                {unreadCount > 0 && <span className="text-[13px] text-gray-500">{unreadCount} chưa đọc</span>}
              </div>
              {unreadCount > 0 && (
                <Button
                  type="link"
                  size="small"
                  className="p-0 text-[13px]"
                  loading={pendingMarks.includes('all')}
                  disabled={pendingMarks.length > 0}
                  onClick={() => markNotification('all')}
                >
                  Đã đọc tất cả
                </Button>
              )}
            </div>

            {loadingNotifs && (
              <div role="status" className="px-4 py-3 text-[13px] text-gray-500 flex items-center gap-2">
                <Spin size="small" /> Đang tải thông báo...
              </div>
            )}
            {notifError && (
              <div role="alert" className="px-4 py-2 text-[13px] text-red-600 bg-red-50 flex items-center justify-between gap-2">
                <span>{notifError}</span>
                <Button size="small" type="link" disabled={loadingNotifs} onClick={fetchNotifications}>Thử lại</Button>
              </div>
            )}
            {markError && (
              <div role="alert" className="px-4 py-2 text-[13px] text-red-600 bg-red-50 flex items-center justify-between gap-2">
                <span>{markError.message}</span>
                <Button size="small" type="link" disabled={pendingMarks.length > 0}
                  onClick={() => markNotification(markError.target)}>Thử lại</Button>
              </div>
            )}
            <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
              {notifications.length === 0 ? (
                !loadingNotifs && !notifError && <div className="p-8 text-center">
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có thông báo nào" />
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleMarkAsRead(notif)}
                    aria-busy={pendingMarks.includes(notif.id) || pendingMarks.includes('all')}
                    className={`p-3.5 hover:bg-gray-50 cursor-pointer transition-colors flex items-start gap-3 ${
                      !notif.is_read ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">{getNotifIcon(notif.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className={`text-[13px] ${!notif.is_read ? 'font-semibold text-gray-900' : 'text-gray-700'} truncate`}>
                          {notif.title}
                        </span>
                        {pendingMarks.includes(notif.id) ? <Spin size="small" /> : !notif.is_read && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[13px] text-gray-600 line-clamp-2 mb-1.5 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[11px] text-gray-400">
                        {dayjs(notif.createdAt).fromNow()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      >
        <button type="button" className="crm-header-icon" title="Thông báo"
          aria-label={unreadCount > 0 ? `Mở thông báo, ${unreadCount} chưa đọc` : 'Mở thông báo'}>
          <BellOutlined />
          {unreadCount > 0 && <span className="crm-header-dot" aria-hidden="true" />}
        </button>
      </Dropdown>
      <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight"
        popupRender={menu => <div className="crm-user-pop">
          <div className="crm-user-pop-head">
            <strong>{user?.name || 'Tài khoản'}</strong>
            <span>{user?.email || (user?.role ? roleLabels[user.role] : '')}</span>
          </div>
          {menu}
        </div>}>
        <button type="button" className="crm-user" aria-label="Mở menu tài khoản">
          <span className="crm-user-avatar" aria-hidden="true">{user?.name?.trim().split(/\s+/).pop()?.[0]?.toUpperCase() || 'U'}</span>
          <span className="crm-user-name">{firstName}</span>
          <DownOutlined className="crm-user-caret" />
        </button>
      </Dropdown>
    </>}>
      <Outlet />

      <RoleGuide visible={guideVisible} onClose={() => setGuideVisible(false)} role={user?.role || 'admin'} />
      <Modal title="Thông tin tài khoản" open={accountVisible && !!user} onCancel={() => setAccountVisible(false)}
        footer={<Button onClick={() => setAccountVisible(false)}>Đóng</Button>} width={480}>
        <Descriptions bordered column={1} size="small" className="crm-detail-descriptions">
          <Descriptions.Item label="Họ và tên">{user?.name || 'Chưa có thông tin'}</Descriptions.Item>
          <Descriptions.Item label="Email">{user?.email || 'Chưa có thông tin'}</Descriptions.Item>
          <Descriptions.Item label="Vai trò">{user?.role ? roleLabels[user.role] : 'Chưa có thông tin'}</Descriptions.Item>
        </Descriptions>
      </Modal>
    </CrmShell>
  );
}
