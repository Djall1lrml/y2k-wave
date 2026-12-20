# Y2K Wave

Y2K watches and metallic accessories store with an admin panel.
Next.js 14.2.15 (App Router, TypeScript) and Supabase (Postgres, Auth, Storage, Realtime).

## Brand files

| File | What it is | Replace with |
|---|---|---|
| `public/logo.svg` | Header logo | Your logo, SVG, about 240 x 48 |
| `app/icon.svg` | Browser tab icon | Square SVG, 64 x 64 viewBox |
| `public/images/hero.jpg` | Homepage hero photo | Landscape JPG, about 1600 x 1200, under 400 KB |

Until you add `hero.jpg`, the hero shows a chrome gradient instead.

## 1. Install

Use Node.js 18.18 or newer.

    npm install
    npm ls next        # must show next@14.2.15
    copy .env.example .env.local

Edit `.env.local` and fill in your Supabase URL and publishable key (Project Settings, then API).
Never put a service-role key in this project.

## 2. Create the database

Use a new Supabase project for this store. Free accounts allow two active projects.

In the Supabase SQL Editor, run these files in order. Each one must succeed before you run the next:

1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_policies_storage_realtime.sql`
3. `supabase/migrations/003_wilayas_seed.sql`
4. `supabase/migrations/004_order_functions.sql`
5. `supabase/seed.sql` (optional sample products)

## 3. Create your admin account

1. Supabase, then Authentication, then Users, then Add user. Enter the email and a password.
2. In the SQL Editor, run:

       insert into public.admins (user_id)
       select id from auth.users where email = 'you@example.com';

3. Expect "Success. 1 row affected." Then sign out and back in on the site.

## 4. Run locally

    npm run build
    npm run dev

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin/login

Before customers can order, open Admin, then Delivery, enable the wilayas you serve, and enter their fees.

If login shows "Failed to fetch", try another browser. Brave Shields can block Supabase requests.

## 5. Deploy to Vercel

1. Push the project to a new private GitHub repository.
2. In Vercel, import the repository. Framework: Next.js.
3. Add two environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy.
5. In Supabase, go to Authentication, then URL Configuration. Set Site URL to your Vercel domain, and add `https://your-domain/**` under Redirect URLs.

## Notes

- Customers never insert orders directly. Checkout calls `place_order()`, which reads prices, stock and delivery fees from the database.
- Cancelling or returning an order restores its stock. Reopening it takes the stock out again.
- New-order alerts work only while an admin page is open and alerts are enabled.
- Contact details in the footer are placeholders. Edit `app/layout.tsx`.
