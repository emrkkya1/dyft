# Brevo SMTP Setup

DYFT uses Supabase email OTP authentication. Supabase's built-in email sender is deliberately rate-limited, so use Brevo's free transactional SMTP tier before public testing or release.

## One-time setup

1. Create a Brevo account and verify a sender address or domain in **Senders, Domains & Dedicated IPs**.
2. In **SMTP & API**, create an SMTP key. Keep it secret; it is not an Expo environment variable and must never enter this repository.
3. In Supabase Dashboard, open **Authentication > SMTP Settings** and enable custom SMTP.
4. Enter these values:

| Supabase field | Brevo value |
| --- | --- |
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | The Brevo SMTP login shown in SMTP & API |
| Password | The generated Brevo SMTP key |
| Sender email | Your verified Brevo sender address |
| Sender name | `DYFT` |

5. In **Authentication > Email Templates > Magic Link**, use the eight-digit OTP template with `{{ .Token }}`. Do not use `{{ .ConfirmationURL }}` because the app verifies email codes with `verifyOtp`.
6. In **Authentication > URL Configuration**, add `dyft://` to additional redirect URLs. Add the final HTTPS App Link URL when the public domain is available.
7. Send a test OTP to an address you control, enter it in DYFT, and verify profile creation succeeds.

## Free-tier operating limit

Brevo's free tier allows up to 300 emails/day. Monitor the account before expanding beyond an early release. A verified domain is preferred over a free-mail sender for deliverability and branding.
