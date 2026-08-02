# Supabase Console Setup

Complete these steps in this order. Do not put a service-role key in the mobile `.env` file.

## 1. Create the Project

1. Open [Supabase Dashboard](https://supabase.com/dashboard) and create a new project.
2. Choose a strong database password and a region near intended users.
3. Wait until the project is ready.
4. In **Project Settings > API**, copy the project URL and publishable key.
5. Copy `.env.example` to `.env` locally and set only:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

## 2. Configure Email OTP

1. Go to **Authentication > Providers > Email**.
2. Enable Email and enable **Confirm email**.
3. Disable password sign-in if the dashboard exposes the option; DYFT uses one-time email codes only.
4. In **Authentication > URL Configuration**, add `dyft://` as a redirect URL for development.
5. Add the future HTTPS invitation domain after hosting `site/`, for example `https://YOUR_SITE.pages.dev/**`.
6. In **Authentication > Email Templates**, edit the magic-link template to clearly show the OTP code. Do not expose secrets in templates.
7. For production delivery, configure a custom SMTP provider in **Project Settings > Auth**. Supabase's default mail sender is rate-limited and not suitable for public release.

## 3. Apply Database Schema

1. Open **SQL Editor**.
2. Create a new query.
3. Paste the complete contents of `supabase/migrations/20260802220000_initial.sql`.
4. Run it once on an empty project.
5. Confirm **Database > Tables** contains `profiles`, `chains`, `chain_memberships`, `goal_versions`, `check_ins`, `chain_invitations`, `push_tokens`, `chain_activity`, and `notification_deliveries`.
6. Confirm **Database > Replication** lists `check_ins`, `chain_memberships`, and `goal_versions` in `supabase_realtime`.

## 4. Deploy Reminder Function

1. Install and log in to the Supabase CLI: `npm install -g supabase` then `supabase login`.
2. Link this directory to the project: `supabase link --project-ref YOUR_PROJECT_REF`.
3. Deploy the function: `supabase functions deploy send-reminders --no-verify-jwt`.
4. In **Project Settings > Edge Functions**, confirm `send-reminders` is deployed.
5. The committed `20260802221000_schedule_reminders.sql` migration enables `pg_cron`/`pg_net` and schedules the five-minute trigger automatically when you run `supabase db push`.
6. Test the function from **Edge Functions > send-reminders > Invoke** after creating a chain with a due task. The function sends only at 10:00 PM in each chain timezone.

## 5. Verify Security

1. Create two test users with different email addresses.
2. Create a chain as user A, invite user B, and accept as user B.
3. In the browser REST API or app, verify user B cannot access chains they have not joined.
4. Try a fifth active member; the RPC must reject the join.
5. Try a check-in for an older date; the RPC must reject it.
6. Try changing a chain timezone directly; the database trigger must reject it.
