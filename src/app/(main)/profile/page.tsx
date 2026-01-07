'use client';

import { useState, useEffect } from 'react';
import { useAuthContext } from '@/hooks/use-auth-context';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import type { RewardState } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
    const { user, loading: authLoading } = useAuthContext();
    const [rewards, setRewards] = useState<RewardState>({ id: 'userPoints', points: 0, badge: 'Bronze' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            if (!authLoading) {
                setLoading(false);
                setRewards({ id: 'userPoints', points: 0, badge: 'Bronze' });
            }
            return;
        }

        const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');
        const unsubscribe = onSnapshot(pointsRef, (doc) => {
            if (doc.exists()) {
                setRewards({ id: 'userPoints', ...doc.data() } as RewardState);
            } else {
                setRewards({ id: 'userPoints', points: 0, badge: 'Bronze' });
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching rewards:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, authLoading]);

    const profile = {
        name: user?.displayName || 'Valued Student',
        email: user?.email || 'student@example.com',
        memberSince: 'January 2024' // Mock data
    };

    if (loading || authLoading) {
        return (
             <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
                    <p className="text-muted-foreground">
                        View your details, rewards, and manage settings.
                    </p>
                </div>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64 mt-2" />
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <div className="md:col-span-2"><Skeleton className="h-20 w-full" /></div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
                <p className="text-muted-foreground">
                    View your details, rewards, and manage settings.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{profile.name}</CardTitle>
                    <CardDescription>{profile.email}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Reward Points</h3>
                        <p className="text-2xl font-bold">{rewards?.points ?? '0'}</p>
                    </div>
                     <div className="rounded-lg border p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Current Badge</h3>
                        <p className="text-2xl font-bold">{rewards?.badge ?? 'Bronze'}</p>
                    </div>
                     <div className="rounded-lg border p-4 md:col-span-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Member Since</h3>
                        <p className="text-lg font-semibold">{profile.memberSince}</p>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>Manage your application settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <h4 className="font-medium">Export Data</h4>
                            <p className="text-sm text-muted-foreground">Download your expense data.</p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">Export as PDF</Button>
                            <Button variant="outline" size="sm">Export as CSV</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
