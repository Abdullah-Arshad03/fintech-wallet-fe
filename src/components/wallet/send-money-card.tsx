'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, ApiError } from '@/lib/api';
import { formatMoney, toMinor } from '@/lib/format';
import type { TransferResult } from '@/lib/types';

export function SendMoneyCard({ onChange }: { onChange: () => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    const minor = toMinor(amount);
    if (!email.trim()) {
      toast.error('Enter a recipient email');
      return;
    }
    if (minor === null) {
      toast.error('Enter a valid amount');
      return;
    }
    setBusy(true);
    try {
      const res = await api<TransferResult>('/transfers', {
        method: 'POST',
        // A fresh key per intended transfer; the disabled button guards double-submit.
        idempotencyKey: crypto.randomUUID(),
        body: {
          recipientEmail: email.trim(),
          amountMinor: minor,
          description: description.trim() || undefined,
        },
      });
      setAmount('');
      setDescription('');
      await onChange();
      toast.success(`Sent ${formatMoney(res.amountMinor)} to ${email.trim()}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Transfer failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send money</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <Label>Recipient email</Label>
          <Input
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Amount</Label>
          <Input
            inputMode="decimal"
            placeholder="25.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Note (helps categorization)</Label>
          <Input
            placeholder="Uber ride, dinner, rent…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <Button className="w-full" onClick={send} disabled={busy}>
          {busy ? 'Sending…' : 'Send'}
        </Button>
      </CardContent>
    </Card>
  );
}
