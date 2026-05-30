# Backend

This folder contains the Supabase backend assets for the Garage Mobile app.

## Structure

- `supabase/migrations/` database schema and policy SQL
- `supabase/functions/create-payment-intent/` Stripe payment intent edge function
- `.env.example` required backend secrets reference

## Deploy

1. Install the Supabase CLI.
2. Link your project: `supabase link --project-ref <project-ref>`
3. Apply schema: `supabase db push`
4. Deploy functions: `supabase functions deploy create-payment-intent`
5. Set secrets: `supabase secrets set STRIPE_SECRET_KEY=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...`
