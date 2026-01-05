import { SmsParserClient } from '@/components/auto-detect/sms-parser-client';

export default function AutoDetectPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Auto-Detect Expenses</h1>
        <p className="text-muted-foreground">
          Simulate parsing SMS transactions to quickly add expenses.
        </p>
      </div>
      <SmsParserClient />
    </div>
  );
}
