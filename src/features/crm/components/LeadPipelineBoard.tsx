import { useMemo, useState, type CSSProperties } from 'react';
import {
  Button,
  Switch,
  Tooltip,
  message,
} from 'antd';
import {
  ArrowRightOutlined,
  BookOutlined,
  ClockCircleOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import type { LeadSourceOption } from '@/services/api/lead.service';
import { MarkLostModal, updateCrmLead, type UpdatePipelineLead } from './MarkLostModal';
import { getLeadSourceLabel } from '../leadSources';
import { getLeadScore } from '../leadScore';
import { leadContactBlockReason, leadTransitionBlockReason } from '../leadAssignment';
import { getLeadCareState } from '../leadFilters';
import { InitialAvatar } from '@/shared/components/InitialAvatar';
import { LEAD_STATUSES, LEAD_OPEN_STAGES, LEAD_ACTIONS, LEAD_MESSAGES, type LeadStatus } from '../leadStatus';

interface LeadPipelineBoardProps {
  sourceOptions: LeadSourceOption[];
  leads: any[];
  loading: boolean;
  onRefresh: () => void;
  onConvert: (lead: any) => void;
  includeLost?: boolean;
  leadBasePath?: string;
  onUpdateLead?: UpdatePipelineLead;
  /** Controlled "show lost" switch, for pages that place it in their own toolbar. */
  showLost?: boolean;
  onShowLostChange?: (show: boolean) => void;
}

export type PipelineStageKey = LeadStatus;

interface PipelineColumnDef {
  key: PipelineStageKey;
  label: string;
  color: string;
  nextStage?: PipelineStageKey;
  nextLabel?: string;
}

// Who to call first: before any contact the profile score decides; once contact has started the
// care plan computed by the backend (follow-up promised, days without contact, refusal...) decides,
// with the score only breaking ties. Closed stages keep the newest leads on top.
const CARE_STAGES: PipelineStageKey[] = ['contacted', 'interested', 'trial'];
const PRIORITY_RANK: Record<string, number> = { high: 0, normal: 1, low: 2, none: 3 };
const COLUMN_ORDER_NOTE: Partial<Record<PipelineStageKey, string>> = {
  new: 'Xếp theo điểm AI, cao trước',
  contacted: 'Xếp theo mức cần chăm sóc',
  interested: 'Xếp theo mức cần chăm sóc',
  trial: 'Xếp theo mức cần chăm sóc',
};

const scoreDesc = (a: any, b: any) => (getLeadScore(b) ?? -1) - (getLeadScore(a) ?? -1);
const olderFirst = (a: any, b: any) => dayjs(a.createdAt).valueOf() - dayjs(b.createdAt).valueOf();
const dueTime = (lead: any) => {
  const due = lead.aiAssessment?.care?.due_at;
  return due ? dayjs(due).valueOf() : Number.POSITIVE_INFINITY;
};

function orderColumn(stage: PipelineStageKey, leads: any[]) {
  if (stage === 'new') return [...leads].sort((a, b) => scoreDesc(a, b) || olderFirst(a, b));
  if (!CARE_STAGES.includes(stage)) return leads;
  return [...leads].sort((a, b) =>
    (PRIORITY_RANK[a.aiAssessment?.care?.priority] ?? 1) - (PRIORITY_RANK[b.aiAssessment?.care?.priority] ?? 1)
    || dueTime(a) - dueTime(b) || scoreDesc(a, b) || olderFirst(a, b));
}

// Card-sized wording for the backend care reasons; the full sentence stays in the tooltip.
const SHORT_REASONS: Record<string, string> = {
  'Khách đã hẹn gọi lại': 'Hẹn gọi lại',
  'Đã ít nhất 3 ngày chưa liên hệ': 'Quá 3 ngày chưa liên hệ',
  'Khách đang có tương tác hoặc nhu cầu rõ ràng': 'Đang có nhu cầu rõ',
  'Khách đã từ chối; tránh gọi lặp lại': 'Đã từ chối, tạm dừng gọi',
  'Tiếp tục theo dõi phản hồi của khách': 'Theo dõi phản hồi',
  'Đã gọi nhiều lần nhưng chưa kết nối': 'Gọi nhiều lần chưa được',
  'Thông tin liên hệ có thể chưa đúng': 'Kiểm tra lại số liên hệ',
  'Điểm chuyển đổi đang cao': 'Điểm cao, tư vấn đăng ký',
  'Điểm chuyển đổi thấp; cần bổ sung tư vấn thay vì bỏ qua lead': 'Điểm thấp, cần tư vấn thêm',
  'Chưa có điểm AI mới; tiếp tục chăm sóc theo dữ liệu CRM': 'Chưa có điểm mới',
  'Chưa có lần liên hệ với khách được ghi nhận': 'Chưa liên hệ',
};

function careLine(lead: any) {
  const plan = lead.aiAssessment?.care;
  const reason = plan?.reasons?.[0]?.replace(/\.$/, '');
  if (!plan || plan.priority === 'none' || !reason) return null;
  const due = plan.priority === 'high' && plan.due_at ? dayjs(plan.due_at) : null;
  const overdue = !!due?.isBefore(dayjs());
  // The days-without-contact reason already says it is late.
  const when = !due ? '' : overdue ? (reason.startsWith('Đã ít nhất') ? '' : ' · quá hạn') : due.isSame(dayjs(), 'day') ? ` · trước ${due.format('HH:mm')}` : '';
  return { priority: plan.priority as string, overdue, text: `${SHORT_REASONS[reason] || reason}${when}`,
    detail: [`${reason}.`, plan.action].filter(Boolean).join(' ') };
}

const PIPELINE_COLUMNS: PipelineColumnDef[] = LEAD_STATUSES.map((stage, index) => {
  const next = stage.value !== 'lost' ? LEAD_OPEN_STAGES[index + 1] : undefined;
  return { key: stage.value, label: stage.label, color: stage.hex, nextStage: next?.value,
    nextLabel: next ? next.value === 'enrolled' ? LEAD_ACTIONS.convert : `Chuyển sang ${next.label}` : undefined };
});

export function LeadPipelineBoard({
  sourceOptions,
  leads,
  loading,
  onRefresh,
  onConvert,
  includeLost = false,
  leadBasePath = '/crm/leads',
  onUpdateLead = updateCrmLead,
  showLost,
  onShowLostChange,
}: LeadPipelineBoardProps) {
  const navigate = useNavigate();

  const [showLostColumn, setShowLostColumn] = useState(false);

  const [lostTargetLead, setLostTargetLead] = useState<any | null>(null);

  const [movingLeadId, setMovingLeadId] = useState<number | null>(null);

  const columnsData = useMemo(() => {
    const grouped: Record<PipelineStageKey, any[]> = {
      new: [],
      contacted: [],
      interested: [],
      trial: [],
      enrolled: [],
      lost: [],
    };

    leads.forEach((lead) => {
      const stage = (lead.status as PipelineStageKey) || 'new';
      if (grouped[stage]) {
        grouped[stage].push(lead);
      } else {
        grouped.new.push(lead);
      }
    });

    (Object.keys(grouped) as PipelineStageKey[]).forEach(stage => { grouped[stage] = orderColumn(stage, grouped[stage]); });
    return grouped;
  }, [leads]);

  const handleMoveStage = async (leadId: number, targetStage: PipelineStageKey) => {
    if (movingLeadId !== null) return;
    const lead = leads.find(item => item.id === leadId);
    if (!lead) return;
    const reason = leadTransitionBlockReason(lead, targetStage);
    if (reason) {
      message.warning(reason);
      return;
    }
    if (targetStage === 'enrolled') {
      onConvert(lead);
      return;
    }
    if (targetStage === 'lost') {
      setLostTargetLead(lead);
      return;
    }

    try {
      setMovingLeadId(leadId);
      await onUpdateLead(leadId, { status: targetStage });
      message.success(LEAD_MESSAGES.stageUpdated);
      onRefresh();
    } catch (err: any) {
      message.error(err.message || LEAD_MESSAGES.stageFailed);
    } finally {
      setMovingLeadId(null);
    }
  };

  const visibleColumns = useMemo(() => {
    if ((showLost ?? showLostColumn) || includeLost) return PIPELINE_COLUMNS;
    return PIPELINE_COLUMNS.filter((col) => col.key !== 'lost');
  }, [showLost, showLostColumn, includeLost]);

  const lostShown = showLost ?? showLostColumn;
  return (
    <div>
      {!onShowLostChange && <div className="crm-board-bar">
        <label className="crm-switch-label">
          <Switch size="small" checked={lostShown || includeLost} disabled={includeLost} onChange={setShowLostColumn} />
          Hiện lead thất bại
        </label>
      </div>}

      <div className="crm-board" aria-busy={loading}>
        {visibleColumns.map((col) => {
          const colLeads = columnsData[col.key] || [];
          return (
            <section key={col.key} className="crm-board-column" aria-label={col.label}>
              <header className="crm-board-column-head">
                <span className="crm-board-column-title">{col.label}</span>
                <span className="crm-board-count" style={{ '--stage': col.color } as CSSProperties}>{colLeads.length}</span>
              </header>
              {COLUMN_ORDER_NOTE[col.key] && colLeads.length > 1 && <p className="crm-board-column-note">{COLUMN_ORDER_NOTE[col.key]}</p>}

              <div className="crm-board-cards">
                {colLeads.length === 0 ? (
                  <div className="crm-board-empty">Chưa có lead</div>
                ) : (
                  colLeads.map((lead) => {
                    const contactBlocked = leadContactBlockReason(lead);
                    const care = getLeadCareState(lead);
                    const score = ['enrolled', 'lost'].includes(lead.status) ? null : getLeadScore(lead);
                    const overdue = !!(care && lead.last_contacted && lead.assigned_to && care.waiting !== null);
                    const source = getLeadSourceLabel(lead.lead_source, sourceOptions);
                    const careNote = CARE_STAGES.includes(col.key) ? careLine(lead) : null;
                    const next = col.nextStage
                      ? { label: col.nextLabel || 'Tiếp theo', blocked: leadTransitionBlockReason(lead, col.nextStage), run: () => handleMoveStage(lead.id, col.nextStage!) }
                      : null;

                    return (
                      <article key={lead.id} className="crm-lead-card" tabIndex={0} role="link"
                        aria-label={`Mở lead ${lead.full_name}`}
                        onClick={() => navigate(`${leadBasePath}/${lead.id}`)}
                        onKeyDown={event => { if (event.key === 'Enter') navigate(`${leadBasePath}/${lead.id}`); }}>
                        <div className="crm-lead-card-head">
                          <strong title={lead.full_name}>{lead.full_name}</strong>
                          {score !== null && <Tooltip title="Điểm chuyển đổi tham khảo"><span className="crm-lead-score">{score}%</span></Tooltip>}
                        </div>
                        <div className="crm-lead-card-info">
                          {lead.phone && (
                            <a className="crm-lead-card-phone" href={!contactBlocked ? `tel:${lead.phone}` : undefined}
                              title="Gọi trên thiết bị; ghi nhận kết quả sau cuộc gọi." onClick={(e) => e.stopPropagation()}>
                              <PhoneOutlined /> {lead.phone}
                            </a>
                          )}
                          {lead.course?.name && <span className="crm-lead-card-course" title={lead.course.name}><BookOutlined /> {lead.course.name}</span>}
                        </div>
                        {source && <span className="crm-lead-source">{source}</span>}
                        {careNote && (
                          <Tooltip title={careNote.detail}>
                            <span className={`crm-lead-care is-${careNote.priority}${careNote.overdue ? ' is-overdue' : ''}`}>{careNote.text}</span>
                          </Tooltip>
                        )}
                        <div className="crm-lead-card-foot" onClick={(e) => e.stopPropagation()}>
                          <span className={lead.assignedUser ? 'crm-lead-owner' : 'crm-lead-owner is-missing'}>
                            {lead.assignedUser && <InitialAvatar name={lead.assignedUser.full_name} size="sm" />}
                            <span>{lead.assignedUser?.full_name || 'Chưa phân công'}</span>
                          </span>
                          {care && lead.assigned_to ? (
                            <Tooltip title={`${care.reason}${care.waiting === null ? '' : overdue
                              ? ` · ${care.waiting} ngày chưa liên hệ lại` : ` · Tạo ${care.waiting} ngày trước`}`}>
                              <span className={overdue ? 'crm-lead-wait is-late' : 'crm-lead-wait'}>
                                <ClockCircleOutlined /> {overdue ? `${care.waiting} ngày` : 'Chưa liên hệ'}
                              </span>
                            </Tooltip>
                          ) : lead.last_contacted ? (
                            <span className="crm-lead-wait">{dayjs(lead.last_contacted).format('DD/MM')}</span>
                          ) : null}
                        </div>
                        {next && !next.blocked && <div className="crm-lead-card-actions" onClick={(e) => e.stopPropagation()}>
                          <Button size="small" block loading={movingLeadId === lead.id}
                            disabled={movingLeadId !== null} onClick={next.run}>{next.label} <ArrowRightOutlined /></Button>
                        </div>}
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      <MarkLostModal
        onUpdateLead={onUpdateLead}
        open={!!lostTargetLead}
        lead={lostTargetLead}
        onCancel={() => setLostTargetLead(null)}
        onSuccess={() => {
          setLostTargetLead(null);
          onRefresh();
        }}
      />
    </div>
  );
}
