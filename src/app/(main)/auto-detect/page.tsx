'use client';

import { SmsParserClient } from '@/components/auto-detect/sms-parser-client';

export default function AutoDetectPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Auto-Detect Expense from SMS
        </h1>
        <p className="text-muted-foreground">
          Simulate parsing expenses from SMS messages using AI.
        </p>
      </div>
      <SmsParserClient />
    </div>
  );
}
