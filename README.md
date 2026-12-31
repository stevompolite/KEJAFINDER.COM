# Smart Keja Rental Platform

A Next.js and Supabase rental marketplace for public property search, clients, owners, managers and administrators.

## Setup

1. Create a Supabase project.
2. Run `supabase/migration.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase project URL and anon key.
5. Add M-Pesa Daraja credentials for live STK Push payments.
6. Run `npm.cmd install` and `npm.cmd run dev`.
7. Open `http://localhost:3000`.

## M-Pesa posting fees

Owners pay to publish listings:

- House post: KSh 50
- Cleaning service post: KSh 150
- Moving service post: KSh 250

Clients do not pay to create a booking. Daraja STK Push starts a server-side request, the callback verifies the M-Pesa receipt and exact amount, and the callback creates the pending listing or service record only after successful payment.

Never expose `SUPABASE_SERVICE_ROLE_KEY` or M-Pesa secret credentials to browser code.

## Google sign-in setup

1. Create an OAuth 2.0 Web Client in Google Cloud Console.
2. Add this authorized redirect URI:
   `https://wqogjmknevmgqhiudzgh.supabase.co/auth/v1/callback`
3. In Supabase, open **Authentication → Providers → Google**.
4. Enable Google and enter the Google Client ID and Client Secret.
5. In Supabase **Authentication → URL Configuration**, set:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/auth/callback`
6. For production, replace local URLs with your deployed HTTPS domain.

## Security controls

- User roles cannot be changed by users; only an admin or trusted database process may assign roles.
- Supabase RLS separates public listings, owner/manager records, client records, and admin actions.
- Payment tables have no authenticated browser insert/update policy; use a callback handled by Supabase Edge Functions or a service-role backend.
- `/admin` requires a signed-in `admin` profile on the server and database.
- Browser security headers disable MIME sniffing, framing and unnecessary device permissions.
- Before production, enable Supabase MFA for administrator accounts and M-Pesa callback signature verification.
