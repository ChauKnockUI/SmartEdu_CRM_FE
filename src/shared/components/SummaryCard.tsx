import type { ReactNode } from 'react';
import { Card, Col } from 'antd';
import { Link } from 'react-router';
import { InfoHint } from './InfoHint';

/** Colour is only applied when the value is above zero, so an empty "overdue" figure never looks alarming. */
export type SummaryTone = 'default' | 'warning' | 'danger' | 'success';

const money = (value: number) => `${value.toLocaleString('vi-VN', { maximumFractionDigits: 0 })} đ`;

/**
 * The one KPI tile used across the app (TailAdmin metric card): an icon box, a label, a number and an optional caption.
 */
export function SummaryCard({ title, value, prefix, suffix, currency, to, note, caption, attention, tone = 'default', span = 6 }: {
  title: string; value: number | null; prefix?: ReactNode; suffix?: ReactNode;
  currency?: boolean; to?: string; note?: ReactNode; caption?: ReactNode; attention?: boolean;
  tone?: SummaryTone; span?: 6 | 8 | 12;
}) {
  const effectiveTone = attention ? 'warning' : tone;
  const coloured = effectiveTone !== 'default' && value !== null && value > 0;
  const display = value === null ? <span className="crm-kpi-empty">Chưa có dữ liệu</span> : <>
    {currency ? money(value) : value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}
    {!currency && suffix && <span className="crm-kpi-suffix">{suffix}</span>}
  </>;
  const number = <div className={`crm-kpi-value${currency && value !== null ? ' is-money' : ''}${coloured ? ` is-${effectiveTone}` : ''}`}>{display}</div>;
  return <Col xs={currency ? 24 : 12} sm={12} lg={span}><Card size="small" className={`crm-kpi${to ? ' is-link' : ''}`}>
    {prefix && <div className="crm-kpi-top">
      <span className="crm-kpi-icon" aria-hidden="true">{prefix}</span>
      {note && <InfoHint label={`Thông tin ${title}`}>{note}</InfoHint>}
    </div>}
    <div className="crm-kpi-label"><span className="crm-kpi-heading">{title}</span>
      {!prefix && note && <InfoHint label={`Thông tin ${title}`}>{note}</InfoHint>}
    </div>
    {to ? <Link to={to} className="block" aria-label={`Xem ${title}`}>{number}</Link> : number}
    {caption && <div className="crm-kpi-caption">{caption}</div>}
  </Card></Col>;
}
