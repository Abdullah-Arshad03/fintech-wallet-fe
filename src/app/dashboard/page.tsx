'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BalanceCard } from '@/components/wallet/balance-card';
import { InsightsCard } from '@/components/wallet/insights-card';
import { SendMoneyCard } from '@/components/wallet/send-money-card';
import { TransactionsCard } from '@/components/wallet/transactions-card';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Account, Insights, TransactionList } from '@/lib/types';

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [account, setAccount] = useState<Account | null>(null);
  const [txns, setTxns] = useState<TransactionList | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  const reload = useCallback(async () => {
    setRefreshing(true);
    try {
      const [acc, tx, ins] = await Promise.all([
        api<Account>('/accounts/me'),
        api<TransactionList>('/transactions?limit=100'),
        api<Insights>('/insights'),
      ]);
      setAccount(acc);
      setTxns(tx);
      setInsights(ins);
    } finally {
      setRefreshing(false);
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading || !user) return;
    api<{ categories: string[] }>('/categories')
      .then((r) => setCategories(r.categories))
      .catch(() => {});
    reload().catch(() => setInitialLoading(false));
  }, [loading, user, reload]);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            Fintech Wallet
            {refreshing && (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            )}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user.name} · {user.email}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            logout();
            router.replace('/login');
          }}
        >
          Log out
        </Button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <BalanceCard account={account} loading={initialLoading} onChange={reload} />
        <SendMoneyCard onChange={reload} />
      </div>

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>
        <TabsContent value="transactions" className="pt-4">
          <TransactionsCard
            txns={txns}
            categories={categories}
            loading={initialLoading}
            onChange={reload}
          />
        </TabsContent>
        <TabsContent value="insights" className="pt-4">
          <InsightsCard insights={insights} loading={initialLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
