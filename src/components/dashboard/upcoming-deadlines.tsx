'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import type { Deadline } from '@/lib/types';
import { format, isWithinInterval, addDays } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { DeadlineActions } from '@/components/deadlines/deadline-actions';
import { Skeleton } from '../ui/skeleton';

function DeadlineItem({ deadline }: { deadline: Deadline }) {
    const dueDate = (deadline.dueDate as Timestamp).toDate();
    const isUpcoming = isWithinInterval(dueDate, { start: new Date(), end: addDays(new Date(), 7) });

    return (
        <div className="flex items-start gap-4 group">
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <p className="font-medium">{deadline.title}</p>
                    {isUpcoming && <Badge variant="destructive">Upcoming</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">Due: {format(dueDate, 'PPP')}</p>
            </div>
            <div className="text-right">
                {deadline.amount && <p className="font-semibold">${deadline.amount.toFixed(2)}</p>}
            </div>
            <DeadlineActions deadline={deadline} />
        </div>
    );
}

export default function UpcomingDeadlines() {
  const { user } = useAuthContext();
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const deadlinesCol = collection(db, 'deadlines');
    const q = query(
      deadlinesCol,
      where('userId', '==', user.uid),
      where('isPaid', '==', false),
      orderBy('dueDate', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newDeadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      setDeadlines(newDeadlines);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Deadlines</CardTitle>
        <CardDescription>Unpaid deadlines, sorted by due date.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
                 <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        ) : deadlines.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No upcoming deadlines. You're all caught up!</p>
        ) : (
          <ScrollArea className="h-72">
            <div className="space-y-6 pr-4">
              {deadlines.map(deadline => <DeadlineItem key={deadline.id} deadline={deadline} />)}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
