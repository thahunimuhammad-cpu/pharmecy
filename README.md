This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Medical Store Management System

A comprehensive web application for managing a medical store's inventory, customers, and sales.

### Features

- Dashboard with key metrics and alerts
- Inventory management (add, edit, delete medicines)
- Customer management
- Billing system for processing sales
- Responsive design with Tailwind CSS

## Setup

### Prerequisites

- Node.js 18+
- Supabase account

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up Supabase:

   - Create a new project at [supabase.com](https://supabase.com)
   - Go to your project's SQL Editor
   - Run the SQL script from `supabase_schema.sql` to create the database tables

3. Configure environment variables:

   - Copy `.env.local` and update with your Supabase credentials:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Database Schema

The application uses the following tables:

- `medicines`: Store medicine information (name, batch, expiry, price, cost, stock)
- `customers`: Customer details (name, phone, email)
- `sales`: Sales transactions (customer, date, total, profit)
- `sale_items`: Items within each sale (medicine, quantity, price)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
