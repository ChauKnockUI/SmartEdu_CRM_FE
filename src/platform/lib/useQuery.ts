import { useCallback, useEffect, useRef, useState } from 'react';

export interface QueryState<T> {
  data: T | undefined;
  error: Error | null;
  /** Lần tải đầu tiên (chưa có dữ liệu). */
  loading: boolean;
  /** Đang tải lại, vẫn giữ dữ liệu cũ trên màn hình. */
  refreshing: boolean;
  updatedAt: number | null;
  reload: () => void;
}

interface QueryOptions {
  /** Có `key` thì mở lại trang sẽ hiện ngay dữ liệu lần trước, rồi cập nhật khi máy chủ trả lời. */
  key?: string;
  /** false: chưa tải (ví dụ hộp thoại còn đóng). */
  enabled?: boolean;
}

const cache = new Map<string, unknown>();
/** Gọi khi đăng nhập hoặc đăng xuất để người sau không thấy dữ liệu của phiên trước. */
export const clearQueryCache = () => cache.clear();

/** Tải dữ liệu theo `deps`; giữ dữ liệu cũ khi tải lại để bố cục không nhảy. */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[], { key, enabled = true }: QueryOptions = {}): QueryState<T> {
  const [data, setData] = useState<T | undefined>(() => (key ? (cache.get(key) as T | undefined) : undefined));
  const [error, setError] = useState<Error | null>(null);
  const [pending, setPending] = useState(enabled);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    if (key && cache.has(key)) setData(cache.get(key) as T);
    setPending(true);
    fnRef.current()
      .then((d) => {
        if (!alive) return;
        if (key) cache.set(key, d);
        setData(d); setError(null); setUpdatedAt(Date.now());
      })
      .catch((e) => { if (alive) setError(e instanceof Error ? e : new Error(String(e))); })
      .finally(() => { if (alive) setPending(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, key, enabled, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading: pending && data === undefined, refreshing: pending && data !== undefined, updatedAt, reload };
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
