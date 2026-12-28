import { createContext, useContext, useEffect, useReducer, useState, type Dispatch } from 'react';
import { Alert, Button, Dropdown, Modal, Space, type MenuProps } from 'antd';
import { AlertOutlined, BookOutlined, CustomerServiceOutlined, DashboardOutlined, DollarOutlined, DownOutlined, HomeOutlined, QuestionCircleOutlined, ReloadOutlined, RocketOutlined } from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { createDemoState, demoReducer, type DemoAction, type DemoState } from './demoData';
import { CrmShell, getItem } from '../../shared/components/CrmShell';
import './demo.css';

const DemoContext = createContext<{ state: DemoState; dispatch: Dispatch<DemoAction> } | null>(null);
export function useDemo() { const context = useContext(DemoContext); if (!context) throw new Error('Demo provider missing'); return context; }

// Same labels and grouping as the centre's admin menu; only the screens the demo offers are listed.
const menuItems = [
  getItem('Tổng quan', '/demo', <DashboardOutlined />),
  getItem('Lead', '/demo/crm/leads', <CustomerServiceOutlined />),
  getItem('Đào tạo', 'demo-lms', <BookOutlined />, [getItem('Học viên', '/demo/lms/students'), getItem('Lớp học', '/demo/lms/classes')]),
  getItem('Tài chính', 'demo-finance', <DollarOutlined />, [getItem('Thu học phí', '/demo/finance/payments')]),
  getItem('Cảnh báo bỏ học', '/demo/ai/predictions', <AlertOutlined />),
];
const sectionKeys = ['/demo/crm/leads', '/demo/lms/students', '/demo/lms/classes', '/demo/finance/payments', '/demo/ai/predictions'];
const selectedKey = (pathname: string) => sectionKeys.find(key => pathname.startsWith(key)) ?? '/demo';

export function DemoLayout() {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => createDemoState());
  const [revision, setRevision] = useState(0);
  const [help, setHelp] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { const old = document.title; document.title = 'SmartEdu CRM — Trải nghiệm demo'; return () => { document.title = old; }; }, []);
  const reset = () => Modal.confirm({
    title: 'Đặt lại dữ liệu mẫu?', content: 'Các thay đổi trong phiên demo sẽ được xóa và bộ dữ liệu ban đầu sẽ được khôi phục.',
    okText: 'Đặt lại', cancelText: 'Giữ lại',
    onOk: () => { dispatch({ type: 'reset', state: createDemoState() }); setRevision(value => value + 1); },
  });
  const register = () => navigate('/landing?register=1');
  const accountItems: MenuProps['items'] = [
    { key: 'reset', icon: <ReloadOutlined />, label: 'Đặt lại dữ liệu mẫu', onClick: reset },
    { key: 'register', icon: <RocketOutlined />, label: 'Đăng ký dùng thử', onClick: register },
    { key: 'divider', type: 'divider' },
    { key: 'home', icon: <HomeOutlined />, label: 'Về trang chủ', onClick: () => navigate('/landing') },
  ];

  return <DemoContext.Provider value={{ state, dispatch }}>
    <CrmShell menuItems={menuItems} selectedKey={selectedKey(location.pathname)} onNavigate={key => navigate(key)}
      headerStart={<div className="crm-demo-flag">
        <span className="crm-demo-badge">Demo</span>
        <span className="crm-demo-note">Dữ liệu minh họa, chỉ lưu trong phiên này</span>
      </div>}
      actions={<>
        <Button type="primary" className="crm-demo-cta" onClick={register}>Đăng ký dùng thử</Button>
        <button type="button" className="crm-header-icon" onClick={() => setHelp(true)} title="Hướng dẫn demo" aria-label="Hướng dẫn demo">
          <QuestionCircleOutlined />
        </button>
        <Dropdown menu={{ items: accountItems }} trigger={['click']} placement="bottomRight"
          popupRender={menu => <div className="crm-user-pop">
            <div className="crm-user-pop-head">
              <strong>Trung tâm Ngoại ngữ Ánh Dương</strong>
              <span>Tài khoản demo</span>
            </div>
            {menu}
          </div>}>
          <button type="button" className="crm-user" aria-label="Mở menu tài khoản demo">
            <span className="crm-user-avatar" aria-hidden="true">A</span>
            <span className="crm-user-name">Ánh Dương</span>
            <DownOutlined className="crm-user-caret" />
          </button>
        </Dropdown>
      </>}>
      <div key={revision}><Outlet /></div>
    </CrmShell>
    <Modal title="Khám phá SmartEdu với dữ liệu mẫu" open={help} onCancel={() => setHelp(false)}
      footer={<Space>
        <Button icon={<ReloadOutlined />} onClick={() => { setHelp(false); reset(); }}>Đặt lại dữ liệu mẫu</Button>
        <Button type="primary" onClick={() => setHelp(false)}>Bắt đầu khám phá</Button>
      </Space>}>
      <ol className="crm-demo-help">
        <li>Lead: mở hồ sơ, ghi nhận tư vấn, phân công và chuyển thành học viên.</li>
        <li>Đào tạo: xem lớp, lịch học và tình hình học viên.</li>
        <li>Tài chính: lọc khoản cần thu và ghi nhận khoản thu mẫu.</li>
        <li>Cảnh báo bỏ học: xem đánh giá rủi ro được chuẩn bị sẵn.</li>
      </ol>
      <Alert type="info" showIcon title="Dữ liệu hoàn toàn giả lập. Không nhập thông tin khách hàng thật. Demo không gửi tin nhắn hoặc tạo thanh toán thật." />
    </Modal>
  </DemoContext.Provider>;
}

