import React, { useState } from 'react';
import { X, ArrowRight, Building2, Sparkles } from 'lucide-react';

interface CenterLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
}

export const CenterLoginModal: React.FC<CenterLoginModalProps> = ({
  isOpen,
  onClose,
  onOpenRegister,
}) => {
  const [subdomain, setSubdomain] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGoToCenter = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = subdomain.trim().toLowerCase();
    if (!clean) {
      setError('Vui lòng nhập tên miền con của trung tâm');
      return;
    }

    const host = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;

    if (host === 'localhost' || host === '127.0.0.1') {
      window.location.href = `${protocol}//${clean}.localhost${port}/login`;
    } else {
      const parts = host.split('.');
      const baseDomain = parts.length > 2 ? parts.slice(-2).join('.') : host;
      window.location.href = `${protocol}//${clean}.${baseDomain}${port}/login`;
    }
  };

  const handleGoToDemo = () => {
    const host = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;

    if (host === 'localhost' || host === '127.0.0.1') {
      window.location.href = `${protocol}//anhduong.localhost${port}/login`;
    } else {
      const parts = host.split('.');
      const baseDomain = parts.length > 2 ? parts.slice(-2).join('.') : host;
      window.location.href = `${protocol}//anhduong.${baseDomain}${port}/login`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70">
      <div className="relative w-full max-w-md p-6 bg-white rounded-2xl border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">Đăng nhập Trung tâm</h3>
            <p className="text-sm text-slate-500">Truy cập vào không gian làm việc của trung tâm bạn</p>
          </div>
        </div>

        {/* Quick Demo Access Card */}
        <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-blue-200">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700 mb-1">
                <Sparkles className="w-3 h-3 mr-1" />
                Dữ liệu mẫu trải nghiệm
              </span>
              <h4 className="font-semibold text-slate-900 text-sm">Trung tâm Anh ngữ Ánh Dương</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Đã có sẵn danh sách Leads, Lớp học, Dự đoán AI và Tài chính.
              </p>
            </div>
          </div>
          <button
            onClick={handleGoToDemo}
            className="mt-3 w-full inline-flex items-center justify-center text-sm font-medium px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Vào xem Demo ngay
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </button>
        </div>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-slate-400 font-medium">hoặc nhập tên miền của bạn</span>
          </div>
        </div>

        <form onSubmit={handleGoToCenter} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên miền con (Subdomain)
            </label>
            <div className="relative flex rounded-lg">
              <input
                type="text"
                placeholder="ten-trung-tam"
                value={subdomain}
                onChange={(e) => {
                  setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  setError('');
                }}
                className="block w-full rounded-l-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-slate-300 bg-slate-100 text-slate-600 text-xs">
                .smartedu.vn
              </span>
            </div>
            {error && <p className="text-xs text-rose-600 mt-1 font-medium">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Đi đến trang đăng nhập
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-slate-500">
          Chưa có tài khoản trung tâm?{' '}
          <button
            onClick={() => {
              onClose();
              onOpenRegister();
            }}
            className="font-semibold text-blue-600 hover:text-blue-700 underline"
          >
            Đăng ký dùng thử 14 ngày miễn phí
          </button>
        </div>
      </div>
    </div>
  );
};
