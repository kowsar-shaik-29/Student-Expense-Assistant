import { StudentFinancePalLogo } from '@/components/icons';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <StudentFinancePalLogo className="mb-4 h-14 w-14 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Student Expense Assistant
          </h1>
        </div>
        {children}
      </div>
    </main>
  );
}
