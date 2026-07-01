'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut, Wallet } from 'lucide-react';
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

  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <div className="sticky top-0 z-20 mx-auto w-full max-w-4xl px-4 pt-4 md:px-6">
        <header className="flex items-center justify-between gap-3 rounded-3xl bg-zinc-900 px-3 py-2.5 text-white shadow-lg">
          <div className="flex items-center gap-3 pl-1">
            <div className="flex size-10 items-center justify-center rounded-full bg-white text-zinc-900">
              <Wallet className="size-5" />
            </div>
            <div className="leading-tight">
              <p className="flex items-center gap-2 font-semibold tracking-tight">
                Fintech Wallet
                {refreshing && (
                  <Loader2 className="size-3.5 animate-spin text-white/60" />
                )}
              </p>
              <p className="hidden text-xs text-white/50 sm:block">
                Send, track &amp; understand your money
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pr-1">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-white/50">{user.email}</p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-zinc-900">
              {initials}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Log out"
              className="rounded-full text-white hover:bg-white/10 hover:text-white"
              onClick={() => {
                logout();
                router.replace('/login');
              }}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
      </div>

      <main className="mx-auto w-full max-w-4xl space-y-6 p-4 pt-8 md:p-6 md:pt-10">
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
      </main>
    </>
  );
}
