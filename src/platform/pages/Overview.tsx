import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, type Stats, type TenantStatus } from '../lib/api';
import { daysLabel, daysUntil, fmtDate, num, STATUS_LABEL } from '../lib/format';
import { useQuery } from '../lib/useQuery';
import { CreateTenantModal, ExtendModal } from '../modals';
import { Button, ErrorBlock, Segment, Skel, StatusPill } from '../ui';

const STATUSES: TenantStatus[] = ['active', 'trial', 'suspended', 'closed'];
const RANGES = [3, 6, 12] as const;
type Range = (typeof RANGES)[number];
type Month = NonNullable<Stats['history']>[number];

const compact = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
/** 4500000 -> "4,5 tr" */
const short = (n: number) => (n >= 1e9 ? `${compact.format(n / 1e9)} tỷ` : n >= 1e6 ? `${compact.format(n / 1e6)} tr` : n >= 1e3 ? `${compact.format(n / 1e3)} k` : String(n));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const monthNo = (m: Month) => new Date(m.month).getMonth() + 1;
const monthYear = (m: Month) => `Tháng ${monthNo(m)}/${new Date(m.month).getFullYear()}`;

/** Trần trục tung "tròn" ngay trên giá trị lớn nhất: 1, 2, 4, 5, 10 × 10^n. */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 4, 5, 10].find((k) => k * p >= v) ?? 10) * p;
}

/* ─── Biểu đồ ───────────────────────────────────────────────────────────── */
function RevenueChart({ data }: { data: Month[] }) {
  const top = niceMax(Math.max(...data.map((m) => m.revenue)));
  const last = data.length - 1;
  return (
    <div className="pf-chart">
      <div className="axis" aria-hidden><span>{short(top)}</span><span>{short(top / 2)}</span><span>0</span></div>
      <ul className="bars">
        {data.map((m, i) => (
          <li key={m.month} tabIndex={0} aria-label={`${monthYear(m)}: ${num(m.revenue)} đồng`}>
            <div className="plot">
              <i style={{ height: `${(m.revenue / top) * 100}%` }} />
              <div className={`tip ${i > last / 2 ? 'end' : ''}`}><b>{num(m.revenue)} ₫</b>{monthYear(m)}{i === last && ', đến hôm nay'}</div>
            </div>
            <span aria-hidden>T{monthNo(m)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MiniBars({ data }: { data: Month[] }) {
  const top = Math.max(1, ...data.map((m) => m.newTenants));
  return (
    <div className="pf-mini" role="img" aria-label={data.map((m) => `${monthYear(m)} ${m.newTenants}`).join(', ')}>
      {data.map((m) => <span key={m.month} title={`${monthYear(m)}: ${m.newTenants}`}><i style={{ height: `${(m.newTenants / top) * 100}%` }} /></span>)}
    </div>
  );
}

function Delta({ now, before }: { now: number; before: number }) {
  if (before <= 0) return null; // Chưa có kỳ trước thì không bịa tỷ lệ
  const pct = Math.round(((now - before) / before) * 100);
  return <span className={`pf-delta ${pct < 0 ? 'down' : 'up'}`}>{pct > 0 ? '+' : ''}{pct}% <span>so với kỳ trước</span></span>;
}

/** Vòng tròn theo trạng thái, tổng ở giữa; chú thích bên cạnh có tên và số nên không phụ thuộc vào màu. */
function StatusDonut({ counts, total }: { counts: Stats['tenants']['byStatus']; total: number }) {
  const R = 40, C = 2 * Math.PI * R, GAP = 3;
  const shown = STATUSES.filter((st) => (counts[st] ?? 0) > 0);
  let at = 0;
  return (
    <div className="pf-donut">
      <div className="ring">
        <svg viewBox="0 0 100 100" aria-hidden focusable="false">
          {total === 0 && <circle cx="50" cy="50" r={R} className="empty" />}
          {shown.map((st) => {
            const len = ((counts[st] ?? 0) / total) * C;
            const gap = shown.length > 1 ? GAP : 0;
            const el = <circle key={st} cx="50" cy="50" r={R} className={st} strokeDasharray={`${Math.max(1, len - gap)} ${C}`} strokeDashoffset={-at} />;
            at += len;
            return el;
          })}
        </svg>
        <p><b>{num(total)}</b>trung tâm</p>
      </div>
      <ul>{STATUSES.map((st) => <li key={st}><Link to={`/tenants?status=${st}`}><i className={st} />{STATUS_LABEL[st]}</Link><b>{num(counts[st])}</b></li>)}</ul>
    </div>
  );
}

/* ─── Trang ─────────────────────────────────────────────────────────────── */
interface Expiring { id: number; name: string; end: string; status: TenantStatus }

export function OverviewPage() {
  const nav = useNavigate();
  const stats = useQuery(() => api.stats(), [], { key: 'stats' });
  const recent = useQuery(() => api.tenants({ limit: 5 }), [], { key: 'tenants:recent' });
  const [range, setRange] = useState<Range>(6);
  const [creating, setCreating] = useState(false);
  const [extending, setExtending] = useState<Expiring | null>(null);

  const s = stats.data;
  const history = s?.history ?? [];
  const cur = history.slice(-range);
  const prev = history.slice(-2 * range, -range);
  const revenue = sum(cur.map((m) => m.revenue));
  // Kỳ trước cắt ở cùng thời điểm trong tháng cuối, vì tháng này chưa hết
  const revenueBefore = sum(prev.map((m, i) => (i === prev.length - 1 ? m.revenueToDate : m.revenue)));

  const expiring = useMemo<Expiring[]>(() => (!s ? [] : [
    ...s.expiringSoon.subscriptions.map((x): Expiring => ({ id: x.tenant.id, name: x.tenant.name, end: x.period_end, status: 'active' })),
    ...s.expiringSoon.trials.map((x): Expiring => ({ id: x.id, name: x.name, end: x.trial_ends_at, status: 'trial' })),
  ].sort((a, b) => a.end.localeCompare(b.end))), [s]);
  const plans = useMemo(() => [...(s?.planDistribution ?? [])].sort((a, b) => b.count - a.count), [s]);
  const planMax = Math.max(1, ...plans.map((p) => p.count));

  if (stats.error && !s) return <div className="pf-page"><ErrorBlock error={stats.error} onRetry={stats.reload} what="số liệu tổng quan" /></div>;

  return (
    <div className="pf-page">
      <div className="pf-title">
        <h1>Tổng quan</h1>
        <Segment label="Khoảng thời gian" value={range} onChange={setRange} options={RANGES.map((r) => ({ id: r, label: `${r} tháng` }))} />
        <Button variant="primary" onClick={() => setCreating(true)}>Tạo trung tâm</Button>
      </div>

      <div className="pf-bento">
        <section className="pf-card wide" aria-labelledby="pf-rev">
          <h2 id="pf-rev">Doanh thu {range} tháng qua</h2>
          <p className="pf-big">{s ? <>{num(revenue)} ₫<Delta now={revenue} before={revenueBefore} /></> : <Skel w={220} h={34} />}</p>
          {!s ? <Skel h={210} /> : revenue > 0 ? <RevenueChart data={cur} /> : <p className="pf-none tall">Chưa có kỳ trả phí nào trong khoảng này.</p>}
        </section>

        <div className="pf-pair">
          <section className="pf-card" aria-labelledby="pf-mrr">
            <h2 id="pf-mrr">Doanh thu định kỳ mỗi tháng</h2>
            <p className="pf-big">{s ? <>{num(s.revenue.mrr)} ₫</> : <Skel w={150} h={30} />}</p>
          </section>
          <section className="pf-card grow" aria-labelledby="pf-new">
            <h2 id="pf-new">Trung tâm mới</h2>
            <p className="pf-big">{s ? <>{num(sum(cur.map((m) => m.newTenants)))}</> : <Skel w={50} h={30} />}</p>
            {s && cur.length > 0 && <MiniBars data={cur} />}
          </section>
        </div>

        <section className="pf-card wide" aria-labelledby="pf-exp">
          <h2 id="pf-exp">Hết hạn trong {s?.expiringSoon.windowDays ?? 7} ngày tới</h2>
          {!s ? <Skel h={90} /> : expiring.length === 0 ? <p className="pf-none">Không có trung tâm nào.</p> : (
            <ul className="pf-list exp">
              {expiring.map((e) => {
                const left = daysUntil(e.end);
                return (
                  <li key={`${e.status}${e.id}`}>
                    <Link to={`/tenants/${e.id}`}>{e.name}</Link>
                    <StatusPill status={e.status} />
                    <span className={left <= 2 ? 'soon' : undefined} title={fmtDate(e.end)}>{daysLabel(left)}</span>
                    <Button sm onClick={() => setExtending(e)} aria-label={`Gia hạn ${e.name}`}>Gia hạn</Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="pf-card" aria-labelledby="pf-st">
          <h2 id="pf-st">Trạng thái</h2>
          {s ? <StatusDonut counts={s.tenants.byStatus} total={s.tenants.total} /> : <Skel h={120} />}
          {s && s.tenants.trialExpired > 0 && <p className="pf-warn"><Link to="/tenants?status=trial">{num(s.tenants.trialExpired)} trung tâm quá hạn dùng thử</Link></p>}
        </section>

        <section className="pf-card wide" aria-labelledby="pf-recent">
          <h2 id="pf-recent">Mới đăng ký</h2>
          {recent.error && !recent.data ? <ErrorBlock error={recent.error} onRetry={recent.reload} what="danh sách trung tâm" />
            : !recent.data ? <Skel h={90} />
            : recent.data.items.length === 0 ? <p className="pf-none">Chưa có trung tâm nào.</p> : (
              <ul className="pf-list new">
                {recent.data.items.map((t) => (
                  <li key={t.id}><Link to={`/tenants/${t.id}`}>{t.name}</Link><StatusPill status={t.status} /><span>{t.plan?.name ?? ''}</span><span className="date">{fmtDate(t.createdAt)}</span></li>
                ))}
              </ul>
            )}
        </section>

        <section className="pf-card" aria-labelledby="pf-plan">
          <h2 id="pf-plan">Theo gói</h2>
          {!s ? <Skel h={90} /> : (
            <ul className="pf-share">
              {plans.map((p) => <li key={p.plan_id ?? 0}><span>{p.name ?? 'Chưa có gói'}</span><b>{num(p.count)}</b><div className="pf-meter"><i style={{ width: `${(p.count / planMax) * 100}%` }} /></div></li>)}
            </ul>
          )}
        </section>
      </div>

      <CreateTenantModal open={creating} onClose={() => setCreating(false)} onCreated={(id) => nav(`/tenants/${id}`)} />
      {extending && <ExtendModal open onClose={() => setExtending(null)} onDone={() => { stats.reload(); recent.reload(); }} tenant={extending} currentEnd={extending.end} />}
    </div>
  );
}
