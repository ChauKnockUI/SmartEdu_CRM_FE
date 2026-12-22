import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { usePlatformAuth } from '../lib/auth';
import { BrandMark } from '../../shared/components/BrandMark';
import { Button, Field } from '../ui';

export function LoginPage() {
  const { status, login, notice } = usePlatformAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === 'authed') return <Navigate to={(loc.state as { from?: string } | null)?.from ?? '/'} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await login(email.trim(), password);
      nav((loc.state as { from?: string } | null)?.from ?? '/', { replace: true });
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="pf pf-auth">
      <div className="pf-brand"><BrandMark size={36} />SmartEdu</div>
      <main className="pf-card">
        <h1>Đăng nhập quản trị</h1>
        <form className="pf-form" onSubmit={submit}>
          {notice && !error && <p className="pf-notice" role="status">{notice}</p>}
          {error && <p className="pf-error" role="alert">{error}</p>}
          <Field label="Email">
            {(id) => <input id={id} className="pf-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />}
          </Field>
          <Field label="Mật khẩu">
            {(id) => <input id={id} className="pf-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}
          </Field>
          <Button variant="primary" type="submit" loading={busy} disabled={!email || !password}>Đăng nhập</Button>
        </form>
      </main>
    </div>
  );
}
