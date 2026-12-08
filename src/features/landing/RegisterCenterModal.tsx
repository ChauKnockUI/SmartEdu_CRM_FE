import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Loader2, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';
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

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-slate-900/70 overflow-y-auto">
      <div className="relative w-full max-w-xl my-8 p-6 md:p-8 bg-white rounded-2xl border border-slate-200">
        <button
          aria-label="Đóng đăng ký"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {successData ? (
          /* SUCCESS STATE */
          <div className="text-center py-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 mb-2">
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              Khởi tạo không gian riêng thành công
            </span>

            <h3 className="text-2xl font-bold text-slate-900 mb-1">{successData.tenant.name}</h3>
            <p className="text-sm text-slate-600 mb-6">
              Hệ thống đã khởi tạo không gian làm việc riêng cho trung tâm của bạn.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2.5 mb-6 text-sm">
              <div className="flex justify-between items-center py-1 border-b border-slate-200">
                <span className="text-slate-500">Tên miền truy cập:</span>
                <span className="font-semibold text-blue-600">
                  {successData.tenant.subdomain}.smartedu.vn
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200">
                <span className="text-slate-500">Tài khoản Quản trị:</span>
                <span className="font-semibold text-slate-800">{successData.admin.email}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Thời hạn dùng thử:</span>
                <span className="text-emerald-700 font-medium">14 ngày</span>
              </div>
            </div>

            <button
              onClick={handleLaunchDashboard}
              className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base flex items-center justify-center transition-colors"
            >
              Truy cập Dashboard của bạn ngay
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
            <p className="text-xs text-slate-400 mt-3">
              Tự động đăng nhập trực tiếp mà không cần nhập lại mật khẩu.
            </p>
          </div>
        ) : (
          /* REGISTRATION FORM */
          <>
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-xs font-semibold text-blue-600 mb-1">
                <Zap className="w-4 h-4 text-blue-600" />
                <span>Đăng ký trung tâm SmartEdu</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Khởi tạo trung tâm của bạn</h3>
              <p className="text-sm text-slate-500 mt-1">
                Điền thông tin trung tâm và tài khoản quản trị để bắt đầu.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-2 text-sm text-rose-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="se-register-center-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên Trung tâm Ngoại ngữ <span className="text-rose-500">*</span>
                </label>
                <input id="se-register-center-name"
                  type="text"
                  required
                  placeholder="Ví dụ: Anh ngữ Cambridge Đà Nẵng"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="se-register-subdomain" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tên miền con mong muốn <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex rounded-lg">
                  <input id="se-register-subdomain"
                    type="text"
                    required
                    placeholder="cambridge-danang"
                    value={subdomain}
                    onChange={(e) => setSubdomain(slugify(e.target.value))}
                    className="w-full rounded-l-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 text-slate-600 text-xs">
                    .smartedu.vn
                  </span>
                </div>

                <div className="mt-1 flex items-center space-x-1.5 text-xs">
                  {isCheckingSubdomain && (
                    <span className="text-slate-500 flex items-center">
                      <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                      Đang kiểm tra tên miền...
                    </span>
                  )}
                  {!isCheckingSubdomain && isSubdomainAvailable === true && (
                    <span className="text-emerald-600 flex items-center font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Tên miền khả dụng: {subdomain}.smartedu.vn
                    </span>
                  )}
                  {!isCheckingSubdomain && isSubdomainAvailable === false && (
                    <span className="text-rose-600 flex items-center font-medium">
                      <AlertCircle className="w-3.5 h-3.5 mr-1" />
                      {subdomainReason || 'Tên miền đã được dùng hoặc không hợp lệ'}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="se-register-admin-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Họ và tên Quản lý <span className="text-rose-500">*</span>
                  </label>
                  <input id="se-register-admin-name"
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="se-register-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    Số điện thoại liên hệ <span className="text-rose-500">*</span>
                  </label>
                  <input id="se-register-phone"
                    type="tel"
                    required
                    placeholder="0912 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="se-register-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Quản trị (Dùng đăng nhập) <span className="text-rose-500">*</span>
                  </label>
                  <input id="se-register-email"
                    type="email"
                    required
                    placeholder="admin@trungtam.edu.vn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="se-register-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Mật khẩu khởi tạo <span className="text-rose-500">*</span>
                  </label>
                  <input id="se-register-password"
                    type="password"
                    required
                    minLength={8}
                    placeholder="Ít nhất 8 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {planLoading && <p role="status" className="text-sm text-slate-500">Đang kiểm tra gói dịch vụ...</p>}
              {planError && <p role="alert" className="text-sm text-rose-600">{planError}</p>}
              <p className="text-xs text-slate-500">Thời gian dùng thử hiện tại: 14 ngày. Mức phí và gói khả dụng hiển thị bên dưới.</p>
              {/* Plan Choice Cards */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Chọn gói trải nghiệm dùng thử
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['starter', 'pro', 'enterprise'] as const).map((code) => {
                    const isSelected = selectedPlan === code;
                    const actualPlan = publicPlans.find(item => item.code === code);
                    const p = actualPlan ? { name: actualPlan.name, price: Number(actualPlan.price_monthly).toLocaleString('vi-VN') + ' đ/tháng' } : PLAN_MAP[code];
                    return (
                      <button
                        type="button"
                        key={code}
                        aria-pressed={isSelected}
                        disabled={!actualPlan}
                        onClick={() => setSelectedPlan(code)}
                        className={`p-2.5 rounded-xl text-left border text-xs transition-colors relative ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        {code === 'pro' && (
                          <span className="absolute -top-2 right-2 text-[10px] font-bold px-1.5 py-0.2 bg-blue-600 text-white rounded">
                            Đề xuất
                          </span>
                        )}
                        <p className={`font-bold ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                          {p.name.split(' ')[0]}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{p.price.split('/')[0]}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !isSubdomainAvailable || !publicPlans.some(item => item.code === selectedPlan)}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Đang cấp phát không gian trung tâm...
                    </>
                  ) : (
                    <>
                      Khởi tạo trung tâm và Bắt đầu dùng thử
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center space-x-4 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Không gian riêng cho trung tâm
                </span>
                <span>•</span>
                <span>Quản lý trên trình duyệt</span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
