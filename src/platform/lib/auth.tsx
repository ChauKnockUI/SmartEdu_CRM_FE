import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, tokenExpiry, tokenStore, type PlatformAdmin } from './api';
import { clearQueryCache } from './useQuery';

/**
 * Còn token chưa hết hạn thì coi như đã đăng nhập và hiện trang ngay, không chờ /auth/me.
 * Quyền thật vẫn do máy chủ quyết định: token bị từ chối (401) thì về màn hình đăng nhập.
 */
type Status = 'authed' | 'anon';

interface AuthValue {
  status: Status;
  /** null cho đến khi /auth/me trả lời. */
  admin: PlatformAdmin | null;
  /** Thông báo hiển thị ở màn hình đăng nhập (ví dụ phiên hết hạn). */
  notice: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const EXPIRED = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';

function readSession(): { status: Status; notice: string | null } {
  const token = tokenStore.get();
  if (!token) return { status: 'anon', notice: null };
  const exp = tokenExpiry(token);
  if (exp !== null && exp <= Date.now()) return { status: 'anon', notice: EXPIRED };
  return { status: 'authed', notice: null };
}

const Ctx = createContext<AuthValue | null>(null);

export function PlatformAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession);
  const [admin, setAdmin] = useState<PlatformAdmin | null>(null);

  const end = useCallback((notice: string | null) => {
    tokenStore.clear();
    clearQueryCache();
    setAdmin(null);
    setSession({ status: 'anon', notice });
  }, []);
  const logout = useCallback(() => end(null), [end]);

  useEffect(() => {
    setUnauthorizedHandler(() => end(EXPIRED));
    return () => setUnauthorizedHandler(null);
  }, [end]);

  useEffect(() => {
    if (readSession().status === 'anon') return;
    // 401 đã có bộ xử lý ở trên; lỗi mạng thì giữ phiên, từng trang tự báo lỗi tải dữ liệu.
    api.me().then(setAdmin).catch(() => undefined);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    clearQueryCache();
    tokenStore.set(res.token);
    setAdmin(res.admin);
    setSession({ status: 'authed', notice: null });
  }, []);

  const value = useMemo(() => ({ ...session, admin, login, logout }), [session, admin, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlatformAuth(): AuthValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePlatformAuth phải nằm trong PlatformAuthProvider');
  return v;
}
