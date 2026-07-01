'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { api, ApiError } from '@/lib/api';
import { formatMoney, toMinor } from '@/lib/format';
import type { Account } from '@/lib/types';

export function BalanceCard({
  account,
  loading,
  onChange,
}: {
  account: Account | null;
  loading?: boolean;
  onChange: () => Promise<void>;
}) {
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  async function deposit() {
    const minor = toMinor(amount);
    if (minor === null) {
      toast.error('Enter a valid amount');
      return;
    }
    setBusy(true);
    try {
      await api('/accounts/deposit', {
        method: 'POST',
        body: { amountMinor: minor, description: 'Deposit' },
      });
      setAmount('');
      await onChange();
      toast.success(`Added ${formatMoney(minor)}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Deposit failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Balance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Available balance
          </p>
          {loading ? (
            <Skeleton className="h-10 w-40" />
          ) : (
            <div className="text-4xl font-semibold tracking-tight tabular-nums">
              {account
                ? formatMoney(account.balanceMinor, account.currency)
                : '—'}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Amount (e.g. 50.00)"
            value={amount}
            inputMode="decimal"
            onChange={(e) => setAmount(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && deposit()}
          />
          <Button onClick={deposit} disabled={busy}>
            {busy ? 'Adding…' : 'Add funds'}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Add funds to your wallet.
        </p>
      </CardContent>
    </Card>
  );
}
