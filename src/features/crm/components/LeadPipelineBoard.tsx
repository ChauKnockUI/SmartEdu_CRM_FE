import { useMemo, useState } from 'react';
import {
  Button,
  Switch,
  Tooltip,
  message,
} from 'antd';
import {
  ArrowRightOutlined,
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
}

export type PipelineStageKey = LeadStatus;

interface PipelineColumnDef {
  key: PipelineStageKey;
  label: string;
  color: string;
  nextStage?: PipelineStageKey;
  nextLabel?: string;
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
    if (showLostColumn || includeLost) return PIPELINE_COLUMNS;
    return PIPELINE_COLUMNS.filter((col) => col.key !== 'lost');
  }, [showLostColumn, includeLost]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs text-gray-600">
          <Switch size="small" checked={showLostColumn || includeLost} disabled={includeLost} onChange={setShowLostColumn} />
          Hiện lead thất bại
        </label>
        <span className="text-xs text-gray-500">{loading ? 'Đang tải...' : `${leads.length} lead trên trang này`}</span>
      </div>

      <div className="crm-board">
        {visibleColumns.map((col) => {
          const colLeads = columnsData[col.key] || [];
          return (
            <section key={col.key} className="crm-board-column" aria-label={col.label}>
              <header className="crm-board-column-head">
                <span className="crm-board-dot" style={{ backgroundColor: col.color }} />
                <span className="crm-board-column-title">{col.label}</span>
                <span className="crm-board-count">{colLeads.length}</span>
              </header>

              <div className="crm-board-cards">
                {colLeads.length === 0 ? (
                  <div className="crm-board-empty">Chưa có lead</div>
                ) : (
                  colLeads.map((lead) => {
                    const contactBlocked = leadContactBlockReason(lead);
                    const care = getLeadCareState(lead);
                    const score = ['enrolled', 'lost'].includes(lead.status) ? null : getLeadScore(lead);
                    const overdue = !!(care && lead.last_contacted && lead.assigned_to && care.waiting !== null);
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
                        <div className="crm-lead-card-meta">
                          {[lead.course?.name, getLeadSourceLabel(lead.lead_source, sourceOptions)].filter(Boolean).join(' · ')}
                        </div>
                        {lead.phone && (
                          <a className="crm-lead-card-phone" href={!contactBlocked ? `tel:${lead.phone}` : undefined}
                            title="Gọi trên thiết bị; ghi nhận kết quả sau cuộc gọi." onClick={(e) => e.stopPropagation()}>
                            <PhoneOutlined /> {lead.phone}
                          </a>
                        )}
                        <div className="crm-lead-card-foot" onClick={(e) => e.stopPropagation()}>
                          <span className={lead.assignedUser ? 'crm-lead-owner' : 'crm-lead-owner is-missing'}>
                            {lead.assignedUser?.full_name || 'Chưa phân công'}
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
                          <Button type="link" size="small" className="px-0" loading={movingLeadId === lead.id}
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
