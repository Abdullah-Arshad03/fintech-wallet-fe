'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import type { Transaction, TransactionList } from '@/lib/types';

function isUncategorized(t: Transaction): boolean {
  return !t.category || t.category === 'Uncategorized';
}

export function TransactionsCard({
  txns,
  categories,
  loading,
  onChange,
}: {
  txns: TransactionList | null;
  categories: string[];
  loading?: boolean;
  onChange: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  async function categorize() {
    setBusy(true);
    try {
      const r = await api<{ categorized: number }>('/transactions/categorize', {
        method: 'POST',
      });
      await onChange();
      toast.success(`Categorized ${r.categorized} transaction(s)`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Categorization failed');
    } finally {
      setBusy(false);
    }
  }

  async function correct(txn: Transaction, category: string) {
    try {
      await api(`/transactions/${txn.id}/category`, {
        method: 'PATCH',
        body: { category },
      });
      await onChange();
      toast.success('Updated — similar future transactions will learn from this');
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Update failed');
    }
  }

  const items = txns?.items ?? [];
  const uncategorized = items.filter(isUncategorized).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transactions</CardTitle>
        <CardAction>
          <Button
            size="sm"
            variant={uncategorized > 0 ? 'default' : 'secondary'}
            onClick={categorize}
            disabled={busy || items.length === 0}
          >
            {busy
              ? 'Categorizing…'
              : uncategorized > 0
                ? `Auto-categorize (${uncategorized})`
                : 'Auto-categorize'}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No transactions yet. Add funds or send money to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(t.createdAt)}
                    </TableCell>
                    {/* description with an optional "needs review" hint */}
                    <TableCell>{t.description ?? '—'}</TableCell>
                    <TableCell>
                      <Badge variant={t.type === 'DEBIT' ? 'destructive' : 'secondary'}>
                        {t.type}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        t.type === 'DEBIT' ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      {t.type === 'DEBIT' ? '-' : '+'}
                      {formatMoney(t.amountMinor)}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={isUncategorized(t) ? undefined : t.category!}
                        onValueChange={(v) => correct(t, v)}
                      >
                        <SelectTrigger
                          className={`w-[160px] ${
                            isUncategorized(t)
                              ? 'text-muted-foreground italic'
                              : ''
                          }`}
                        >
                          <SelectValue placeholder="Uncategorized" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
