'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/lib/format';
import type { Insights } from '@/lib/types';

export function InsightsCard({
  insights,
  loading,
}: {
  insights: Insights | null;
  loading?: boolean;
}) {
  if (loading || !insights) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const { month, topSpendingCategories, trend, observations, unusual } = insights;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Income (this month)" value={formatMoney(month.incomeMinor)} tone="pos" />
        <Stat label="Spending (this month)" value={formatMoney(month.spendingMinor)} tone="neg" />
        <Stat
          label="Net"
          value={formatMoney(month.netMinor)}
          tone={month.netMinor >= 0 ? 'pos' : 'neg'}
        />
      </div>

      {trend.length > 0 && <TrendChart trend={trend} />}

      <Card>
        <CardHeader>
          <CardTitle>Top spending categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {topSpendingCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground">No spending yet this month.</p>
          ) : (
            topSpendingCategories.map((c) => {
              const max = topSpendingCategories[0].totalMinor || 1;
              return (
                <div key={c.category} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <Badge variant="secondary">{c.category}</Badge>
                    <span className="font-medium">{formatMoney(c.totalMinor)}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(c.totalMinor / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {observations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Observations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {observations.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {unusual.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Unusual activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {unusual.map((u) => (
              <div key={u.id} className="flex items-center justify-between text-sm">
                <span>
                  {u.description ?? u.category} —{' '}
                  <span className="text-muted-foreground">
                    {formatMoney(u.amountMinor)} vs avg {formatMoney(u.categoryAverageMinor)}
                  </span>
                </span>
                <Badge variant="destructive">{u.category}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function TrendChart({
  trend,
}: {
  trend: { month: string; spendingMinor: number; incomeMinor: number }[];
}) {
  const max = Math.max(
    ...trend.map((t) => Math.max(t.spendingMinor, t.incomeMinor)),
    1,
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-around gap-3" style={{ height: 140 }}>
          {trend.map((t) => (
            <div key={t.month} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="flex w-full items-end justify-center gap-1"
                style={{ height: 100 }}
              >
                <div
                  className="w-3 rounded-t bg-emerald-500/80"
                  style={{ height: `${(t.incomeMinor / max) * 100}%` }}
                  title={`Income ${formatMoney(t.incomeMinor)}`}
                />
                <div
                  className="w-3 rounded-t bg-red-500/80"
                  style={{ height: `${(t.spendingMinor / max) * 100}%` }}
                  title={`Spending ${formatMoney(t.spendingMinor)}`}
                />
              </div>
              <span className="text-xs text-muted-foreground">{t.month.slice(5)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-emerald-500/80" /> Income
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-red-500/80" /> Spending
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'pos' | 'neg';
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={`text-2xl font-semibold ${
            tone === 'pos' ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
