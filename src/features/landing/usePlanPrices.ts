import { useEffect, useState } from 'react';
import { pricingPlans, type PlanCode } from './landingContent';

const FALLBACK = Object.fromEntries(pricingPlans.map((plan) => [plan.code, plan.price])) as Record<PlanCode, string>;

/** Plan prices as set in the SaaS console. Keeps the fallback price for any plan the API does not return. */
export function usePlanPrices(): Record<PlanCode, string> {
  const [prices, setPrices] = useState(FALLBACK);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/platform/plans/public', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        if (controller.signal.aborted || !Array.isArray(json?.data)) return;
        const next = { ...FALLBACK };
        for (const plan of json.data as { code: string; price_monthly: string | number | null }[]) {
          const price = Number(plan.price_monthly ?? NaN);
          if (plan.code in next && Number.isFinite(price)) next[plan.code as PlanCode] = price.toLocaleString('vi-VN');
        }
        setPrices(next);
      })
      .catch(() => { /* API unreachable: the fallback prices stay */ });
    return () => controller.abort();
  }, []);

  return prices;
}
