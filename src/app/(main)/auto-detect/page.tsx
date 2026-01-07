'use client';

import { SmsParserClient } from '@/components/auto-detect/sms-parser-client';

export default function AutoDetectPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          SMS Expense Auto-Detection
        </h1>
        <p className="text-muted-foreground">
          Simulate detecting expenses from SMS messages using AI.
        </p>
      </div>
      <SmsParserClient />
    </div>
  );
}
