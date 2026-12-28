import { useId } from 'react';
import { Empty } from 'antd';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AttendanceSummary } from '../../shared/utils/attendance';
import { Disclosure } from '../../shared/components/Disclosure';
import { getLeadStatus } from '../crm/leadStatus';

const integerFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
export const formatCurrency = (value: number) => `${integerFormat.format(value)} đ`;
export const formatPercent = (value: number) => value > 0 && value < 0.05 ? '<0,1%' : `${decimalFormat.format(value)}%`;

function formatAxisMoney(value: number) {
  if (Math.abs(value) >= 1_000_000) return `${decimalFormat.format(value / 1_000_000)} tr`;
  if (Math.abs(value) >= 1_000) return `${decimalFormat.format(value / 1_000)} nghìn`;
  return integerFormat.format(value);
}

type RevenuePoint = { month: string; revenue: number };
type SourcePoint = { name: string; value: number };
export type LeadStagePoint = {
  stage: string; label: string; count: number; percentage: number; color: string; staleCount?: number;
};

type Bar = { id: string; label: string; count: number; percent: number; color?: string; note?: string };
type RingSegment = { count: number; color: string };
// Sources have no order or status meaning: one hue in decreasing strength keeps them apart from stage colours.
// Validated categorical order (CVD-safe adjacent pairs); the legend carries counts, so no colour stands alone.
const sourceColors = ['#465fff', '#15b79e', '#fd853a', '#7a5af8', '#ee46bc', '#98a2b3'];

function ringBackground(items: RingSegment[], total: number, gap = 0) {
  const segments = items.filter(item => item.count > 0);
  if (segments.length < 2) return segments[0]?.color;
  let counted = 0;
  return `conic-gradient(${segments.map(item => {
    const start = counted / total * 100;
    counted += item.count;
    const end = counted / total * 100;
    const inset = Math.min(gap / 2, (end - start) / 4);
    if (!inset) return `${item.color} ${start}% ${end}%`;
    return `transparent ${start}% ${start + inset}%, ${item.color} ${start + inset}% ${end - inset}%, transparent ${end - inset}% ${end}%`;
  }).join(', ')})`;
}

function ChartBars({ label, rows }: { label: string; rows: Bar[] }) {
  return <figure className="crm-chart-bars" aria-label={label}>
    <ul>
      {rows.map(row => <li key={row.id}>
        <div className="crm-chart-bar-label">
          <span>{row.label}</span>
          <span><strong>{integerFormat.format(row.count)}</strong> <span className="crm-chart-muted">({formatPercent(row.percent)})</span></span>
        </div>
        <div className="crm-chart-bar-track" aria-hidden="true">
          <div style={{ width: `${row.percent}%`, backgroundColor: row.color }} />
        </div>
        {row.note && <span className="crm-chart-bar-note">{row.note}</span>}
      </li>)}
    </ul>
  </figure>;
}

export function LeadStageChart({ stages, showNeedsCare = false }: { stages: LeadStagePoint[]; showNeedsCare?: boolean }) {
  if (!stages.some(stage => stage.count > 0)) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu Lead" />;
  return <ChartBars label="Số Lead và tỷ trọng theo trạng thái hiện tại"
    rows={stages.map(stage => ({
      id: stage.stage, label: stage.label, count: stage.count, percent: stage.percentage, color: getLeadStatus(stage.stage)?.hex ?? stage.color,
      note: showNeedsCare && stage.staleCount ? `${stage.staleCount} Lead cần liên hệ lại` : undefined,
    }))} />;
}

export function LeadSourcesChart({ sources = [] }: { sources?: SourcePoint[] }) {
  const counts = new Map<string, number>();
  for (const source of sources) {
    if (source.value > 0) counts.set(source.name, (counts.get(source.name) ?? 0) + source.value);
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  if (!total) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu nguồn Lead" />;
  const ranked = [...counts.entries()]
    .sort(([firstName, firstCount], [secondName, secondCount]) => secondCount - firstCount || firstName.localeCompare(secondName, 'vi'));
  const shownCount = ranked.length > sourceColors.length ? sourceColors.length - 1 : ranked.length;
  const remaining = ranked.slice(shownCount);
  const segments = ranked.slice(0, shownCount).map(([name, count], index) => ({ name, count, color: sourceColors[index] }));
  if (remaining.length) segments.push({
    name: `${remaining.length} nguồn còn lại`,
    count: remaining.reduce((sum, [, count]) => sum + count, 0),
    color: '#98a2b3',
  });
  const formatSourceValue = (count: number) => `${integerFormat.format(count)} (${formatPercent(count / total * 100)})`;

  return <figure className="crm-source-chart" aria-label="Số Lead và tỷ trọng theo nguồn">
    <div className="crm-source-chart-body">
      <div className="crm-source-chart-ring" style={{ background: ringBackground(segments, total, 0.6) }}>
        <div><strong>{integerFormat.format(total)}</strong><span>Tổng Lead</span></div>
      </div>
      <dl className="crm-source-chart-legend">
        {segments.map(({ name, color, count }, index) => <div key={`${index}:${name}`}>
          <dt><span aria-hidden="true" style={{ backgroundColor: color }} />{name}</dt>
          <dd><strong>{integerFormat.format(count)}</strong> <span>{formatPercent(count / total * 100)}</span></dd>
        </div>)}
      </dl>
    </div>
    {remaining.length > 0 && <Disclosure label="Chi tiết các nguồn còn lại">
      <dl className="crm-chart-values">
        {remaining.map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{formatSourceValue(count)}</dd></div>)}
      </dl>
    </Disclosure>}
  </figure>;
}

export function RevenueChart({ months = [] }: { months?: RevenuePoint[] }) {
  const areaId = useId().replace(/:/g, '');
  if (!months.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu doanh thu" />;
  return <figure className="crm-revenue-chart" aria-label="Doanh thu theo tháng, đơn vị đồng">
    <ResponsiveContainer width="100%" height={225}>
      <AreaChart data={months} margin={{ top: 10, right: 12, bottom: 0, left: 1 }} accessibilityLayer>
        <defs><linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#465fff" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#465fff" stopOpacity={0} />
        </linearGradient></defs>
        <CartesianGrid vertical={false} stroke="#e4e7ec" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} minTickGap={10}
          tick={{ fontSize: 12, fill: '#667085' }} />
        <YAxis width={60} tickCount={5} tickLine={false} axisLine={false} tickFormatter={formatAxisMoney}
          tick={{ fontSize: 12, fill: '#667085' }} />
        <Tooltip formatter={value => [formatCurrency(Number(value)), 'Doanh thu']} />
        <Area type="monotone" dataKey="revenue" name="Doanh thu" stroke="#465fff" strokeWidth={2}
          fill={`url(#${areaId})`} dot={{ r: 4, fill: '#465fff', stroke: '#fff', strokeWidth: 2 }}
          activeDot={{ r: 5 }} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
    <Disclosure label="Xem số liệu theo tháng">
      <dl className="crm-chart-values">
        {months.map(item => <div key={item.month}><dt>{item.month}</dt><dd>{formatCurrency(item.revenue)}</dd></div>)}
      </dl>
    </Disclosure>
  </figure>;
}

const attendanceLabels = [
  { key: 'present', label: 'Có mặt', color: 'var(--attendance-present)' },
  { key: 'late', label: 'Đi muộn', color: 'var(--attendance-late)' },
  { key: 'absent', label: 'Vắng không phép', color: 'var(--attendance-absent)' },
  { key: 'excused', label: 'Vắng có phép', color: 'var(--attendance-excused)' },
] as const;

export function AttendanceChart({ summary, embedded = false }: { summary: AttendanceSummary; embedded?: boolean }) {
  const background = ringBackground(attendanceLabels.map(item => ({ count: summary[item.key], color: item.color })), summary.marked);

  return <figure className={`crm-attendance-chart${embedded ? ' crm-attendance-chart-embedded' : ''}`} aria-label="Phân bố điểm danh">
    <figcaption>
      {embedded && <strong>Chuyên cần</strong>}
      <span>{integerFormat.format(summary.marked)} {embedded ? 'buổi đã điểm danh' : 'lượt điểm danh'}</span>
    </figcaption>
    <div className="crm-attendance-chart-body">
      <div className="crm-attendance-chart-ring" style={{ background }}>
        <div className="crm-attendance-chart-rate">
          <strong>{summary.rate == null ? '—' : formatPercent(summary.rate)}</strong><span>Tham gia</span>
        </div>
      </div>
      <dl className="crm-attendance-chart-legend">
        {attendanceLabels.map(item => <div key={item.key}>
          <dt><span aria-hidden="true" style={{ backgroundColor: item.color }} />{item.label}</dt>
          <dd>{integerFormat.format(summary[item.key])}</dd>
        </div>)}
      </dl>
    </div>
  </figure>;
}
