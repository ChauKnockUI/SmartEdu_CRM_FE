import type React from 'react';
import { Breadcrumb, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useLocation } from 'react-router';
import type { BreadcrumbProps } from 'antd';
import { useDetailNavigation } from '../hooks/useDetailNavigation';
import { isDetailPath } from '../utils/navigation';

interface PageHeaderProps {
  title?: string;
  /** Only used on detail pages; list pages show the title alone. */
  breadcrumbs?: BreadcrumbProps['items'];
  description?: string;
  actions?: React.ReactNode;
  back?: boolean;
  /** Extra content under the title, such as status tags or contact details. */
  meta?: React.ReactNode;
  /** Marks the page as a detail page outside the app routes (the demo) and handles its back button. */
  onBack?: () => void;
}

// The list each detail page belongs to: the breadcrumb is always "List › Item".
const parentLists: [RegExp, string, string][] = [
  [/^\/crm\/leads\//, 'Lead', '/crm/leads'],
  [/^\/lms\/students\//, 'Học viên', '/lms/students'],
  [/^\/lms\/teachers\//, 'Giảng viên', '/lms/teachers'],
  [/^\/lms\/courses\//, 'Khóa học', '/lms/courses'],
  [/^\/lms\/rooms\//, 'Phòng học', '/lms/rooms'],
  [/^\/lms\/classes\//, 'Lớp học', '/lms/classes'],
];
// Section names add a level without a destination, so they are left out.
const sectionTitles = new Set(['Dashboard', 'Tổng quan', 'LMS', 'Đào tạo', 'CRM', 'Tài chính', 'AI & Insights']);

export function PageHeader({ title, breadcrumbs, description, actions, back, meta, onBack }: PageHeaderProps) {
  const location = useLocation();
  const { goBack } = useDetailNavigation();
  const detail = !!onBack || isDetailPath(location.pathname);
  const showBack = back ?? detail;
  const parent = parentLists.find(([pattern]) => pattern.test(location.pathname));
  const trail = !detail ? [] : breadcrumbs?.length
    ? breadcrumbs.filter(item => !sectionTitles.has(String(item?.title)))
    : parent ? [{ title: parent[1], href: parent[2] }, ...(title ? [{ title }] : [])] : [];
  return (
    <header className="crm-page-header">
      <div className="crm-page-header-copy">
        {trail.length > 1 && (
          <Breadcrumb items={trail} className="crm-page-breadcrumb"
            itemRender={item => item.href ? <Link to={item.href}>{item.title}</Link> : item.title} />
        )}
        <div className="crm-page-heading">
          {showBack && <Button type="text" size="small" icon={<ArrowLeftOutlined />} onClick={onBack ?? goBack}
            aria-label="Quay lại trang trước" title="Quay lại trang trước">{!title ? 'Quay lại' : null}</Button>}
          {title && <h1>{title}</h1>}
        </div>
        {meta && <div className="crm-page-meta">{meta}</div>}
        {description && <p className="crm-page-description">{description}</p>}
      </div>
      {actions && <div className="crm-page-header-actions">{actions}</div>}
    </header>
  );
}
