import { Tooltip } from 'antd';
import dayjs from 'dayjs';
import { getLeadCareState } from '../leadFilters';
import { getLeadGuidance } from '../leadGuidance';
import { hasLeadAssignee } from '../leadAssignment';

/** What to do next with a lead, and how long it has been waiting. */
export function LeadNextStep({ lead, activities }: { lead: any; activities?: any[] }) {
  const closed = ['enrolled', 'lost'].includes(lead.status);
  const title = !closed && !hasLeadAssignee(lead) ? 'Phân công Sale phụ trách' : getLeadGuidance(lead, activities).title;
  const care = getLeadCareState(lead);
  const overdue = !!care && !!lead.assigned_to && !!lead.last_contacted;
  const timing = overdue ? `${care.waiting} ngày chưa liên hệ lại`
    : care ? `Chưa liên hệ${care.waiting === null ? '' : care.waiting ? ` · ${care.waiting} ngày` : ' · mới tạo'}`
    : !closed && lead.last_contacted ? `Liên hệ ${dayjs(lead.last_contacted).format('DD/MM/YYYY')}` : '';
  const since = care?.since;
  return <div className="crm-next-step">
    <div>{title}</div>
    {timing && <Tooltip title={since ? `${overdue ? 'Liên hệ gần nhất' : 'Tạo lead'}: ${dayjs(since).format('DD/MM/YYYY HH:mm')}` : undefined}>
      <span className={overdue ? 'is-overdue' : undefined}>{timing}</span>
    </Tooltip>}
  </div>;
}
