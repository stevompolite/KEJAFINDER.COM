# Smart Rent Rental Platform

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

Owners pay to publish listings using a progressive fee:

- First post: KSh 50
- Second post: KSh 150
- Third post: KSh 250
- Each additional post increases by KSh 100

Clients do not pay to create a booking. Daraja STK Push starts a server-side request, the callback verifies the M-Pesa receipt and exact amount, and the callback creates the pending listing or service record only after successful payment.

Never expose `SUPABASE_SERVICE_ROLE_KEY` or M-Pesa secret credentials to browser code.


## Security controls

- User roles cannot be changed by users; only an admin or trusted database process may assign roles.
- Supabase RLS separates public listings, owner/manager records, client records, and admin actions.
- Payment tables have no authenticated browser insert/update policy; use a callback handled by Supabase Edge Functions or a service-role backend.
- `/admin` requires a signed-in `admin` profile on the server and database.
- Browser security headers disable MIME sniffing, framing and unnecessary device permissions.
- Before production, enable Supabase MFA for administrator accounts and M-Pesa callback signature verification.
