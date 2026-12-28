import { useEffect, useState, type ReactNode } from 'react';
import { Layout, Menu, type MenuProps } from 'antd';
import { CloseOutlined, MenuOutlined } from '@ant-design/icons';
import { BrandMark } from './BrandMark';

const { Header, Sider, Content } = Layout;
export type MenuItem = Required<MenuProps>['items'][number];

export function getItem(label: string, key: string, icon?: ReactNode, children?: MenuItem[]): MenuItem {
  return { key, icon, children, label } as MenuItem;
}

/**
 * The centre app frame: dark sidebar with the TailAdmin rail, a header with the menu toggle and
 * page-supplied actions, and the content column. Used by the real app and by the public demo so
 * both stay identical.
 */
export function CrmShell({ menuItems, selectedKey, onNavigate, actions, headerStart, children }: {
  menuItems: MenuItem[];
  selectedKey?: string;
  onNavigate: (key: string) => void;
  /** Right side of the header. */
  actions: ReactNode;
  /** Optional content after the menu toggle, such as a demo marker. */
  headerStart?: ReactNode;
  children: ReactNode;
}) {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches);
  const [collapsed, setCollapsed] = useState(mobile);
  useEffect(() => {
    if (!mobile || collapsed) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setCollapsed(true); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [mobile, collapsed]);
  const [openMenuKeys, setOpenMenuKeys] = useState<string[]>([]);
  // A collapsed menu shows sub-menus as hover popups; keep those apart from the expanded state
  // so a remembered open group does not float over the page.
  const [popupKeys, setPopupKeys] = useState<string[]>([]);
  // TailAdmin rail: a collapsed sidebar shows icons only and opens over the page while pointed at or focused.
  const [railOpen, setRailOpen] = useState(false);
  const rail = collapsed && !mobile;
  const siderCollapsed = collapsed && !(rail && railOpen);
  useEffect(() => { if (!rail) setRailOpen(false); }, [rail]);
  useEffect(() => setPopupKeys([]), [siderCollapsed]);
  useEffect(() => {
    const parent = menuItems.find(item => item && 'children' in item
      && item.children?.some(child => child && String(child.key) === selectedKey));
    if (parent?.key) setOpenMenuKeys(current => Array.from(new Set([...current, String(parent.key)])));
  }, [selectedKey]);

  const sideWidth = 290, railWidth = 90;
  return (
    <Layout className="crm-app" style={{ minHeight: '100vh' }}>
      {mobile && !collapsed && <button type="button" className="crm-nav-backdrop" aria-label="Đóng menu điều hướng" onClick={() => setCollapsed(true)} />}
      <Sider
        className={`crm-sidebar${rail && railOpen ? ' is-floating' : ''}`}
        trigger={null}
        collapsible
        collapsed={siderCollapsed}
        onMouseEnter={() => { if (rail) setRailOpen(true); }}
        onMouseLeave={() => setRailOpen(false)}
        onFocus={() => { if (rail) setRailOpen(true); }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setRailOpen(false); }}
        width={sideWidth}
        breakpoint="md"
        collapsedWidth={mobile ? 0 : railWidth}
        onBreakpoint={broken => { setMobile(broken); setCollapsed(broken); }}
        style={{ overflow: 'auto', height: '100vh', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 40 }}
      >
        <div className="crm-brand">
          <BrandMark size={32} title="SmartEdu" />
          {!siderCollapsed && <span className="crm-brand-name">SmartEdu</span>}
        </div>
        <nav className="crm-nav" aria-label="Điều hướng chính">
          <h2 className="crm-nav-label">{siderCollapsed ? <span aria-label="Menu">···</span> : 'Menu'}</h2>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={selectedKey ? [selectedKey] : []}
            openKeys={siderCollapsed ? popupKeys : openMenuKeys}
            onOpenChange={keys => (siderCollapsed ? setPopupKeys : setOpenMenuKeys)(keys)}
            items={menuItems}
            onClick={({ key }) => { onNavigate(key); if (mobile) setCollapsed(true); }}
          />
        </nav>
      </Sider>

      <Layout className="crm-main-layout" style={{ marginLeft: mobile ? 0 : collapsed ? railWidth : sideWidth, transition: 'margin-left 0.2s' }}>
        <Header className="crm-header">
          <button
            type="button"
            className="crm-header-toggle"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Mở menu điều hướng' : 'Thu gọn menu điều hướng'}
            aria-expanded={!collapsed}
          >
            {mobile && !collapsed ? <CloseOutlined /> : <MenuOutlined />}
          </button>
          {mobile && <span className="crm-header-brand"><BrandMark size={28} title="SmartEdu" /></span>}
          {headerStart}
          <div className="crm-header-actions">{actions}</div>
        </Header>

        <Content className="crm-content">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
