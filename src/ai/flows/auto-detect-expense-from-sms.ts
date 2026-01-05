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
  detectedCategory: z.string().describe('The inferred category of the expense.'),
});
export type DetectExpenseFromSMSOutput = z.infer<typeof DetectExpenseFromSMSOutputSchema>;

export async function detectExpenseFromSMS(input: DetectExpenseFromSMSInput): Promise<DetectExpenseFromSMSOutput> {
  return detectExpenseFromSMSFlow(input);
}

const detectExpenseFromSMSPrompt = ai.definePrompt({
  name: 'detectExpenseFromSMSPrompt',
  input: {schema: DetectExpenseFromSMSInputSchema},
  output: {schema: DetectExpenseFromSMSOutputSchema},
  prompt: `You are an AI assistant that extracts expense information from SMS messages.
  Given the following SMS message, extract the transaction amount, transaction type (Debit or Credit), and infer the expense category.
  Return the information in JSON format.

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
