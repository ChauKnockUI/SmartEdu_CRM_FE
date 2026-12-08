import type { ReactNode } from 'react';
import { Card } from 'antd';

export function DashboardCard({ title, extra, children }: {
  title: string; extra?: ReactNode; children: ReactNode;
}) {
  return <Card size="small" title={title} extra={extra}>
    {children}
  </Card>;
}
