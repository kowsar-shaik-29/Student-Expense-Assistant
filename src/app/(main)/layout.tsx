'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/hooks/use-auth-context';
import Loading from '@/app/loading';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, userProfile, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (!userProfile?.hasOnboarded) {
        router.replace('/onboarding');
      }
    }
  }, [user, userProfile, loading, router]);

  if (loading || !user || !userProfile?.hasOnboarded) {
    return <Loading />;
  }

  return <>{children}</>;
}
