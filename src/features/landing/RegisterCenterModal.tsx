import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Loader2, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import confetti from 'canvas-confetti';
import { pricingPlans } from './landingContent';

interface RegisterCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlanCode?: 'starter' | 'pro' | 'enterprise';
}

const PLAN_MAP = Object.fromEntries(pricingPlans.map((plan) => [
  plan.code, { name: plan.name, price: plan.price + ' đ/tháng' },
]));

interface PublicPlan { id: number; code: string; name: string; price_monthly: string | number; }

export const RegisterCenterModal: React.FC<RegisterCenterModalProps> = ({
  isOpen,
  onClose,
  defaultPlanCode = 'pro',
}) => {
  const [publicPlans, setPublicPlans] = useState<PublicPlan[]>([]);
  const [planError, setPlanError] = useState('');
  const [planLoading, setPlanLoading] = useState(false);
  const [name, setName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'pro' | 'enterprise'>(defaultPlanCode);

  // Subdomain check states
  const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);
  const [isSubdomainAvailable, setIsSubdomainAvailable] = useState<boolean | null>(null);
  const [subdomainReason, setSubdomainReason] = useState<string>('');

  // Submit states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Success state
  const [successData, setSuccessData] = useState<{
    tenant: { id: number; name: string; subdomain: string };
    admin: { id: number; email: string; full_name: string };
    token: string;
  } | null>(null);

  useEffect(() => {
    setSelectedPlan(defaultPlanCode);
  }, [defaultPlanCode]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setPlanLoading(true); setPlanError(''); setPublicPlans([]);
    fetch('/api/platform/plans/public', { signal: controller.signal })
      .then(async response => {
        const json = await response.json();
        if (!response.ok || json.status !== 'success' || !Array.isArray(json.data)) throw new Error('Không thể tải gói dịch vụ. Vui lòng thử lại sau.');
        const valid = json.data.filter((item: PublicPlan) => Number.isInteger(item.id) && item.id > 0 && ['starter', 'pro', 'enterprise'].includes(item.code) && Number.isFinite(Number(item.price_monthly)));
        if (!valid.length) throw new Error('Chưa có gói dịch vụ khả dụng để đăng ký.');
        if (!controller.signal.aborted) setPublicPlans(valid);
      })
      .catch(error => { if (!controller.signal.aborted) setPlanError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setPlanLoading(false); });
    return () => controller.abort();
  }, [isOpen]);

  // Convert name to slug
  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 30);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!subdomain || subdomain === slugify(name)) {
      setSubdomain(slugify(val));
    }
  };

  // Debounce check subdomain
  useEffect(() => {
    if (!subdomain || subdomain.length < 2) {
      setIsSubdomainAvailable(null);
      setSubdomainReason('');
      return;
    }

    const timer = setTimeout(async () => {
      setIsCheckingSubdomain(true);
      try {
        const res = await fetch(`/api/platform/tenants/check-subdomain?subdomain=${encodeURIComponent(subdomain)}`);
        const data = await res.json();
        if (data.status === 'success') {
          setIsSubdomainAvailable(data.data.available);
          setSubdomainReason(data.data.reason || '');
        } else {
          setIsSubdomainAvailable(false);
          setSubdomainReason(data.message || 'Subdomain không hợp lệ');
        }
      } catch {
        setIsSubdomainAvailable(null);
      } finally {
        setIsCheckingSubdomain(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [subdomain]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const actualPlan = publicPlans.find(item => item.code === selectedPlan);
    if (!actualPlan) { setErrorMessage('Gói đã chọn chưa khả dụng. Vui lòng chọn gói đang được cung cấp.'); return; }

    if (!isSubdomainAvailable) {
      setErrorMessage('Vui lòng chọn tên miền con hợp lệ và chưa có người sử dụng.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Mật khẩu quản trị phải có ít nhất 8 ký tự.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        plan_id: actualPlan.id,
        name,
        subdomain,
        contact_phone: phone,
        contact_email: email,
        admin: {
          full_name: fullName,
          email,
          password,
        },
      };

      const res = await fetch('/api/platform/tenants/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || json.status !== 'success') {
        throw new Error(json.message || 'Đăng ký không thành công');
      }

      setSuccessData(json.data);

      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Có lỗi xảy ra trong quá trình khởi tạo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLaunchDashboard = () => {
    if (!successData) return;
    const { tenant, token } = successData;
    const host = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;

    if (host === 'localhost' || host === '127.0.0.1') {
      window.location.href = `${protocol}//${tenant.subdomain}.localhost${port}/dashboard?token=${encodeURIComponent(token)}`;
    } else {
      const parts = host.split('.');
      const baseDomain = parts.length > 2 ? parts.slice(-2).join('.') : host;
      window.location.href = `${protocol}//${tenant.subdomain}.${baseDomain}${port}/dashboard?token=${encodeURIComponent(token)}`;
    }
  };

  const planReady = publicPlans.some((item) => item.code === selectedPlan);

  return (
    <div className="lp-modal-overlay" data-lenis-prevent>
      <div className="lp-modal" data-size="lg" role="dialog" aria-modal="true" aria-labelledby="lp-register-title">
        <button type="button" aria-label="Đóng đăng ký" onClick={onClose} className="lp-modal-close">
          <X size={20} />
        </button>

        {successData ? (
          <div className="lp-success">
            <span className="lp-success-mark">
              <CheckCircle2 size={30} aria-hidden="true" />
            </span>
            <h3 id="lp-register-title" className="lp-modal-title">{successData.tenant.name}</h3>
            <p className="lp-modal-sub">Không gian làm việc riêng của trung tâm đã sẵn sàng.</p>

            <dl className="lp-detail">
              <div>
                <dt>Tên miền truy cập</dt>
                <dd className="lp-detail-accent">{successData.tenant.subdomain}.smartedu.vn</dd>
              </div>
              <div>
                <dt>Tài khoản quản trị</dt>
                <dd>{successData.admin.email}</dd>
              </div>
              <div>
                <dt>Thời hạn dùng thử</dt>
                <dd>14 ngày</dd>
              </div>
            </dl>

            <button type="button" onClick={handleLaunchDashboard} className="lp-btn lp-btn-primary lp-btn-block">
              Vào trang quản trị
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="lp-small">Bạn được đăng nhập luôn, không cần nhập lại mật khẩu.</p>
          </div>
        ) : (
          <>
            <div className="lp-modal-head">
              <h3 id="lp-register-title" className="lp-modal-title">Đăng ký dùng thử 14 ngày</h3>
              <p className="lp-modal-sub">Tạo không gian riêng cho trung tâm và tài khoản quản trị để bắt đầu.</p>
            </div>

            {errorMessage && (
              <div className="lp-alert lp-alert-top" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="lp-form">
              <fieldset className="lp-fieldset">
                <legend className="lp-legend">Trung tâm</legend>
                <div className="lp-field">
                  <label htmlFor="se-register-center-name" className="lp-label">
                    Tên trung tâm <span className="lp-req">*</span>
                  </label>
                  <input
                    id="se-register-center-name"
                    className="lp-input"
                    type="text"
                    required
                    autoFocus
                    placeholder="Ví dụ: Anh ngữ Cambridge Đà Nẵng"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                </div>

                <div className="lp-field">
                  <label htmlFor="se-register-subdomain" className="lp-label">
                    Tên miền con <span className="lp-req">*</span>
                  </label>
                  <div className="lp-affix">
                    <input
                      id="se-register-subdomain"
                      className="lp-input"
                      type="text"
                      required
                      placeholder="cambridge-danang"
                      value={subdomain}
                      aria-describedby="se-register-subdomain-status"
                      aria-invalid={isSubdomainAvailable === false ? true : undefined}
                      onChange={(e) => setSubdomain(slugify(e.target.value))}
                    />
                    <span className="lp-affix-tail">.smartedu.vn</span>
                  </div>
                  <p id="se-register-subdomain-status" className="lp-hint" aria-live="polite"
                    data-tone={isCheckingSubdomain ? undefined : isSubdomainAvailable === true ? 'ok' : isSubdomainAvailable === false ? 'bad' : undefined}>
                    {isCheckingSubdomain && (
                      <>
                        <Loader2 size={14} className="lp-spin" aria-hidden="true" />
                        Đang kiểm tra tên miền…
                      </>
                    )}
                    {!isCheckingSubdomain && isSubdomainAvailable === true && (
                      <>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Dùng được: {subdomain}.smartedu.vn
                      </>
                    )}
                    {!isCheckingSubdomain && isSubdomainAvailable === false && (
                      <>
                        <AlertCircle size={14} aria-hidden="true" />
                        {subdomainReason || 'Tên miền đã được dùng hoặc không hợp lệ'}
                      </>
                    )}
                    {!isCheckingSubdomain && isSubdomainAvailable === null && 'Đây sẽ là địa chỉ nhân viên dùng để đăng nhập.'}
                  </p>
                </div>
              </fieldset>

              <fieldset className="lp-fieldset">
                <legend className="lp-legend">Tài khoản quản trị</legend>
                <div className="lp-grid-2">
                  <div className="lp-field">
                    <label htmlFor="se-register-admin-name" className="lp-label">
                      Họ và tên <span className="lp-req">*</span>
                    </label>
                    <input
                      id="se-register-admin-name"
                      className="lp-input"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Nguyễn Văn A"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="lp-field">
                    <label htmlFor="se-register-phone" className="lp-label">
                      Số điện thoại <span className="lp-req">*</span>
                    </label>
                    <input
                      id="se-register-phone"
                      className="lp-input"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="0912 345 678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="lp-field">
                    <label htmlFor="se-register-email" className="lp-label">
                      Email đăng nhập <span className="lp-req">*</span>
                    </label>
                    <input
                      id="se-register-email"
                      className="lp-input"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="admin@trungtam.edu.vn"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="lp-field">
                    <label htmlFor="se-register-password" className="lp-label">
                      Mật khẩu <span className="lp-req">*</span>
                    </label>
                    <input
                      id="se-register-password"
                      className="lp-input"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Ít nhất 8 ký tự"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
              </fieldset>

              <fieldset className="lp-fieldset">
                <legend className="lp-legend">Gói dùng thử</legend>
                <div className="lp-plan-pick" role="group" aria-label="Chọn gói dùng thử">
                  {(['starter', 'pro', 'enterprise'] as const).map((code) => {
                    const isSelected = selectedPlan === code;
                    const actualPlan = publicPlans.find((item) => item.code === code);
                    const p = actualPlan
                      ? { name: actualPlan.name, price: Number(actualPlan.price_monthly).toLocaleString('vi-VN') + ' đ/tháng' }
                      : PLAN_MAP[code];
                    return (
                      <button
                        type="button"
                        key={code}
                        className="lp-plan-opt"
                        aria-pressed={isSelected}
                        disabled={!actualPlan}
                        onClick={() => setSelectedPlan(code)}
                      >
                        <span className="lp-plan-opt-name">
                          {p.name.split(' ')[0]}
                          {code === 'pro' && <span className="lp-plan-opt-tag">Đề xuất</span>}
                        </span>
                        <span className="lp-plan-opt-price">{p.price.split('/')[0]}<small>/tháng</small></span>
                      </button>
                    );
                  })}
                </div>
                {planLoading && <p role="status" className="lp-hint">Đang tải gói dịch vụ…</p>}
                {planError && (
                  <div className="lp-alert" data-tone="warn" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    <span>{planError} Bạn vẫn có thể mở bản demo trong lúc chờ.</span>
                  </div>
                )}
                {!planLoading && !planError && <p className="lp-hint">Dùng thử 14 ngày. Giá trên là phí theo tháng của từng gói.</p>}
              </fieldset>

              <button
                type="submit"
                disabled={isSubmitting || !isSubdomainAvailable || !planReady}
                className="lp-btn lp-btn-primary lp-btn-block"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="lp-spin" aria-hidden="true" />
                    Đang tạo không gian trung tâm…
                  </>
                ) : (
                  <>
                    Bắt đầu dùng thử 14 ngày
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>

              <div className="lp-trust">
                <span><ShieldCheck size={14} aria-hidden="true" /> Dữ liệu mỗi trung tâm tách biệt</span>
                <span><Globe size={14} aria-hidden="true" /> Dùng ngay trên trình duyệt</span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
