import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api, tokenExpiry, tokenStore } from '../lib/api';
import { usePlatformAuth } from '../lib/auth';
import { fmtDateTime } from '../lib/format';
import { Button, Field } from '../ui';

const MIN_PW = 12;

export function AccountPage() {
  const { admin, logout } = usePlatformAuth();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exp = tokenExpiry(tokenStore.get());
  const mismatch = again.length > 0 && again !== next;
  const valid = cur.length > 0 && next.length >= MIN_PW && next === again && next !== cur;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!valid) return;
    setBusy(true); setError(null);
    try {
      await api.changePassword(cur, next);
      toast.success('Đã đổi mật khẩu');
      setCur(''); setNext(''); setAgain('');
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="pf-page">
      <div className="pf-title"><h1>Tài khoản</h1></div>

      <div className="pf-two">
        <section className="pf-card" aria-labelledby="acc-h">
          <h2 id="acc-h">Hồ sơ</h2>
          <dl className="pf-dl">
            <dt>Họ tên</dt><dd>{admin?.full_name ?? '—'}</dd>
            <dt>Email</dt><dd>{admin?.email ?? '—'}</dd>
            <dt>Phiên hết hạn</dt><dd>{exp ? fmtDateTime(new Date(exp).toISOString()) : '—'}</dd>
          </dl>
          <Button style={{ marginTop: 14 }} onClick={logout}>Đăng xuất</Button>
        </section>

        <section className="pf-card" aria-labelledby="pw-h">
          <h2 id="pw-h">Đổi mật khẩu</h2>
          <form className="pf-form" style={{ marginTop: 14 }} onSubmit={submit}>
            <Field label="Mật khẩu hiện tại">{(id) => <input id={id} className="pf-input" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />}</Field>
            <Field label="Mật khẩu mới" hint={`Tối thiểu ${MIN_PW} ký tự.`} error={next && next.length < MIN_PW ? `Còn thiếu ${MIN_PW - next.length} ký tự` : next && next === cur ? 'Phải khác mật khẩu hiện tại' : null}>
              {(id) => <input id={id} className="pf-input" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />}
            </Field>
            <Field label="Nhập lại mật khẩu mới" error={mismatch ? 'Không khớp' : null}>
              {(id) => <input id={id} className="pf-input" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />}
            </Field>
            {error && <p className="pf-field"><span className="err" role="alert">{error}</span></p>}
            <div><Button variant="primary" type="submit" loading={busy} disabled={!valid}>Đổi mật khẩu</Button></div>
          </form>
        </section>
      </div>
    </div>
  );
}
