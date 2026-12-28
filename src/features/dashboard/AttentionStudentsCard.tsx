import { List } from 'antd';
import { Link } from 'react-router';
import { InitialAvatar } from '../../shared/components/InitialAvatar';
import { SupportPriority } from '../../shared/components/DropoutRisk';
import { riskHighlights, type DropoutRiskView } from '../../shared/utils/dropoutRisk';
import { paginationProps } from '../../shared/utils/pagination';
import { DashboardCard } from './DashboardCard';

export interface AttentionStudent { id: string | number; name: string; className?: string; risk: DropoutRiskView; action: string }

/** Students whose support level is high or medium, one row per class. `allLink` only for roles that may open the full list. */
export function AttentionStudentsCard({ items = [], total = items.length, allLink, onOpen }: {
  items?: AttentionStudent[]; total?: number; allLink?: string; onOpen: (path: string) => void;
}) {
  return <DashboardCard title="Học viên cần quan tâm"
    extra={allLink && total > 0 && <Link to={allLink}>Xem tất cả ({total})</Link>}>
    <List className="crm-dashboard-list" rowKey="id" dataSource={items} locale={{ emptyText: 'Chưa có học viên cần quan tâm' }}
      pagination={items.length > 5 ? paginationProps('học viên', { pageSize: 5, showSizeChanger: false }) : false}
      renderItem={item => <List.Item actions={[<SupportPriority key="level" data={item.risk} />]}>
        <div className="crm-person">
          <InitialAvatar name={item.name} />
          <div className="crm-person-text">
            <button type="button" className="crm-person-name" onClick={() => onOpen(item.action)}>{item.name}</button>
            <span>{[item.className, riskHighlights(item.risk)[0]].filter(Boolean).join(' · ')}</span>
          </div>
        </div>
      </List.Item>} />
  </DashboardCard>;
}
