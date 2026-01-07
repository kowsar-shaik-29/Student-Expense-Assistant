'use server';

/**
 * @fileOverview A Genkit flow for automatically detecting expenses from simulated SMS messages.
 *
 * - detectExpenseFromSMS - A function that handles the expense detection process from SMS.
 * - DetectExpenseFromSMSInput - The input type for the detectExpenseFromSMS function.
 * - DetectExpenseFromSMSOutput - The return type for the detectExpenseFromSMS function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectExpenseFromSMSInputSchema = z.object({
  smsMessage: z
    .string()
    .describe('The content of the SMS message to parse for expense details.'),
});
export type DetectExpenseFromSMSInput = z.infer<typeof DetectExpenseFromSMSInputSchema>;

const DetectExpenseFromSMSOutputSchema = z.object({
  amount: z.number().describe('The amount of the transaction.'),
  transactionType: z.enum(['Debit', 'Credit']).describe('The type of transaction (Debit or Credit).'),
  detectedCategory: z.string().describe('The inferred category of the expense (e.g., Food, Travel, Shopping).'),
  source: z.string().describe('The source of the transaction (e.g., STARBUCKS, Zomato, MakeMyTrip, UPI).'),
});
export type DetectExpenseFromSMSOutput = z.infer<typeof DetectExpenseFromSMSOutputSchema>;

export async function detectExpenseFromSMS(input: DetectExpenseFromSMSInput): Promise<DetectExpenseFromSMSOutput> {
  return detectExpenseFromSMSFlow(input);
}

const detectExpenseFromSMSPrompt = ai.definePrompt({
  name: 'detectExpenseFromSMSPrompt',
  input: {schema: DetectExpenseFromSMSInputSchema},
  output: {schema: DetectExpenseFromSMSOutputSchema},
  prompt: `You are an AI assistant that extracts transaction information from SMS messages.
  Given the following SMS message, extract the transaction amount, source (vendor or payment method), transaction type, and infer the expense category.

  - Transaction Type Rules:
    - If the message contains "debited", "spent", "paid", or "transaction of", classify it as "Debit".
    - If the message contains "credited", "refund", or "received", classify it as "Credit".

  - Return the information in the required JSON format.

  SMS Message: {{{smsMessage}}}
  `,
});

const detectExpenseFromSMSFlow = ai.defineFlow(
  {
    name: 'detectExpenseFromSMSFlow',
    inputSchema: DetectExpenseFromSMSInputSchema,
    outputSchema: DetectExpenseFromSMSOutputSchema,
  },
  async input => {
    const {output} = await detectExpenseFromSMSPrompt(input);
    return output!;
  }
);
