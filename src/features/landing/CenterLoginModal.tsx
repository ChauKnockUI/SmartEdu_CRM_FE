import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, X } from 'lucide-react';

interface CenterLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
}

export const CenterLoginModal: React.FC<CenterLoginModalProps> = ({ isOpen, onClose, onOpenRegister }) => {
  const [subdomain, setSubdomain] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoToCenter = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = subdomain.trim().toLowerCase();
    if (!clean) {
      setError('Vui lòng nhập tên miền con của trung tâm.');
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

  return (
    <div
      className="lp-modal-overlay"
      data-center="true"
      data-lenis-prevent
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lp-modal" role="dialog" aria-modal="true" aria-labelledby="lp-login-title">
        <button type="button" className="lp-modal-close" aria-label="Đóng" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="lp-modal-head">
          <h3 id="lp-login-title" className="lp-modal-title">Đăng nhập trung tâm</h3>
          <p className="lp-modal-sub">Nhập tên miền riêng của trung tâm để vào trang đăng nhập.</p>
        </div>

        <form onSubmit={handleGoToCenter} className="lp-form">
          <div className="lp-field">
            <label htmlFor="lp-login-subdomain" className="lp-label">Tên miền trung tâm</label>
            <div className="lp-affix">
              <input
                id="lp-login-subdomain"
                className="lp-input"
                type="text"
                autoFocus
                autoComplete="off"
                placeholder="ten-trung-tam"
                value={subdomain}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'lp-login-error' : undefined}
                onChange={(e) => {
                  setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  setError('');
                }}
              />
              <span className="lp-affix-tail">.smartedu.vn</span>
            </div>
            {error && (
              <p id="lp-login-error" className="lp-hint" data-tone="bad">
                {error}
              </p>
            )}
          </div>

          <button type="submit" className="lp-btn lp-btn-primary lp-btn-block">
            Đến trang đăng nhập
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="lp-divider">hoặc xem trước</div>

        <div className="lp-demo-card">
          <div>
            <strong>Trung tâm Anh ngữ Ánh Dương</strong>
            <p>Bản demo có sẵn lead, lớp học, học phí và dự đoán AI. Không cần tài khoản.</p>
          </div>
          <Link to="/demo" className="lp-btn lp-btn-secondary lp-btn-sm" onClick={onClose}>
            Mở bản demo
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <p className="lp-modal-foot">
          Chưa có tài khoản trung tâm?{' '}
          <button
            type="button"
            className="lp-textlink"
            onClick={() => {
              onClose();
              onOpenRegister();
            }}
          >
            Đăng ký dùng thử 14 ngày
          </button>
        </p>
      </div>
    </div>
  );
};
