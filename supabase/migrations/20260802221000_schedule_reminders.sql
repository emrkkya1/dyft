-- Invoke the idempotent notification function every minute.
-- It sends activity events promptly and deadline reminders only at 10:00 PM.
create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'dyft-send-reminders',
  '* * * * *',
  $$select net.http_post(
    url := 'https://ddxrojatkvahgqzvacax.supabase.co/functions/v1/send-reminders',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{}'::jsonb
  )$$
);
