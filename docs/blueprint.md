# **App Name**: Student Finance Pal

## Core Features:

- User Authentication: Secure user login and signup using Firebase Authentication with email and password.
- Expense Tracking: Manually add and track expenses with categories, payment methods, and optional notes; expenses are stored in Firestore.
- Deadline Management: Add and manage payment deadlines with reminders, due dates, and options to mark as paid.
- Real-time Data Display: Display expenses and deadlines in real time using Firestore's data synchronization.
- SMS Parsing Simulation: Simulate SMS transaction parsing for auto-detecting and adding expenses from mock transaction data; a tool for amount and type extraction.
- Data Security: Secure all user data by linking it to the authenticated user and filtering queries based on the user ID.
- Dashboard Overview: Display a summary of expenses, upcoming deadlines, and total amount spent on the dashboard.

## Style Guidelines:

- Primary color: Light green (#90EE90) to convey a sense of growth and financial well-being.
- Background color: Very light green (#F0FFF0), almost white, to maintain a clean and unobtrusive design.
- Accent color: Soft yellow (#FFFFE0) to highlight important information and actions.
- Body and headline font: 'PT Sans' for a clean and modern look, ensuring readability and clarity.
- Use simple, easily recognizable icons for expense categories and actions to improve usability.
- Maintain a clean and organized layout with clear sections for expenses, deadlines, and the SMS parsing prototype.
- Subtle animations for adding/editing data entries, showing and dismissing toast messages.