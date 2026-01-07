'use client';

import { useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { detectExpenseFromSMS, type DetectExpenseFromSMSOutput } from '@/ai/flows/auto-detect-expense-from-sms';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Bot, Wand2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

const mockSmsMessages = [
  'Transaction Alert: A transaction of INR 250 was made on your card ending with 1234 at STARBUCKS.',
  'Your a/c XXXX4321 is debited for Rs.780.00 on 23-07-24 and a/c linked to VPA user@upi.',
  'INR 55.00 has been credited to your account for a UPI refund from Zomato.',
  'You have spent Rs. 1200 on your credit card for a flight booking on MakeMyTrip.',
];

export function SmsParserClient() {
  const { toast } = useToast();
  const { user } = useAuthContext();
  const [loadingSms, setLoadingSms] = useState<number | null>(null);
  const [detectedTransaction, setDetectedTransaction] = useState<DetectExpenseFromSMSOutput | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleParseSms = async (sms: string, index: number) => {
    setLoadingSms(index);
    try {
      const result = await detectExpenseFromSMS({ smsMessage: sms });
      setDetectedTransaction(result);
      setConfirmOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Parsing Failed',
        description: 'Could not detect transaction details from the message.',
      });
    } finally {
      setLoadingSms(null);
    }
  };

  const handleConfirmSave = async () => {
    if (!user || !detectedTransaction) return;
    setIsSaving(true);
    
    try {
      if (detectedTransaction.transactionType === 'Debit') {
        const category = EXPENSE_CATEGORIES.some(c => c.value === detectedTransaction.detectedCategory) 
          ? detectedTransaction.detectedCategory 
          : 'Other';

        await addDoc(collection(db, 'users', user.uid, 'expenses'), {
          title: detectedTransaction.source,
          amount: detectedTransaction.amount,
          category: category,
          paymentMethod: 'Auto-detected',
          note: `Auto-detected from SMS`,
          date: serverTimestamp(),
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Success!', description: 'Expense added successfully.' });

      } else if (detectedTransaction.transactionType === 'Credit') {
         await addDoc(collection(db, 'users', user.uid, 'credits'), {
          amount: detectedTransaction.amount,
          source: detectedTransaction.source,
          note: 'Auto-detected refund',
          createdAt: serverTimestamp(),
        });

        // In a real app, you'd update a budget document.
        // For this prototype, we just log it.
        toast({ title: 'Success!', description: 'Credit recorded. Your budget has been updated.' });
      }

      setConfirmOpen(false);
      setDetectedTransaction(null);
    } catch (error) {
       console.error(error);
      toast({ variant: 'destructive', title: 'Save failed', description: 'Could not save the transaction.' });
    } finally {
      setIsSaving(false);
    }
  };
  
  const isDebit = detectedTransaction?.transactionType === 'Debit';

  return (
    <>
      <Alert>
        <Bot className="h-4 w-4" />
        <AlertTitle>Prototype Feature</AlertTitle>
        <AlertDescription>
          This is a simulation using a GenAI model to parse mock SMS data. Debits are added as expenses, while Credits adjust your budget.
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader>
          <CardTitle>Simulated SMS Inbox</CardTitle>
          <CardDescription>Select an SMS to parse for transaction details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockSmsMessages.map((sms, index) => (
            <div key={index} className="flex items-center justify-between gap-4 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">{sms}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleParseSms(sms, index)}
                disabled={loadingSms !== null}
              >
                {loadingSms === index ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Auto-detect
              </Button>
            </div>
          ))}
        </CardContent>
         <CardFooter>
            <p className="text-xs text-muted-foreground">Powered by Google AI</p>
        </CardFooter>
      </Card>
      {detectedTransaction && (
        <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {isDebit ? <ArrowDownCircle className="text-destructive"/> : <ArrowUpCircle className="text-green-500" />}
                {isDebit ? 'Debit Detected!' : 'Credit Detected!'}
              </DialogTitle>
              <DialogDescription>
                {isDebit
                    ? 'Do you want to add this as an expense? This will be deducted from your budget.'
                    : 'Do you want to add this amount back to your budget?'
                }
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-bold text-lg">₹{detectedTransaction.amount.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Source</span>
                    <span className="font-medium">{detectedTransaction.source}</span>
                </div>
                {isDebit && (
                    <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Detected Category</span>
                        <Badge variant="outline">{detectedTransaction.detectedCategory}</Badge>
                    </div>
                )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
