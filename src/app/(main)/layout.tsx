'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/hooks/use-auth-context';
import Loading from '../loading';
import AppHeader from '@/components/layout/header';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
     if (!loading && !user) {
        router.replace('/login');
     }
  }, [user, loading, router]);


  if (loading || !user) {
    return <Loading />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 bg-muted/40 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
