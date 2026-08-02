# DYFT

**Do your thing. Don't ruin ours.**

DYFT is a shared habit-streak app built with Expo and Supabase. Each member sets a personal goal on a common chain; a missed day freezes the chain, while two consecutive noncompliant days reset it.

## What is included

- Passwordless email OTP sign-in and profile setup.
- Personal daily or weekday goals in shared chains of up to four people.
- Timezone-locked chain calendars, check-ins, one-day corrections, streak states, and live chain switching.
- Deep-link invitations that persist across sign-in and create a new member goal on acceptance.
- Expo push-token registration plus a deployed Supabase Edge Function for reminders and activity notifications.
- Row-level-secured Supabase schema and RPC-only chain mutations.

## Local development

1. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Apply the migrations in `supabase/migrations` to your linked Supabase project.
3. Configure transactional email with [BREVO_SMTP_SETUP.md](BREVO_SMTP_SETUP.md).
4. Install dependencies with `npm ci`.
5. Start the app with `npm run android`, `npm run ios`, or `npm run web`.

## Validation

```sh
npm run typecheck
npx expo-doctor
npx expo export --platform android
```

## Release

The project is versioned at `1.0.0`. Pushing a matching `v*` tag runs the GitHub Actions native Android build and attaches an installable APK to the GitHub Release. See [RELEASE_SETUP.md](RELEASE_SETUP.md) for build, hosting, Android App Links, and Google Play steps. Never commit `.env`, SMTP credentials, GitHub secrets, or signing keys.

## Stack

- Expo SDK 56, Expo Router, React Native, TypeScript, NativeWind
- Supabase Auth, Postgres, RLS, Edge Functions, and Cron
- Expo Notifications and GitHub Actions Android builds

## License

This project is released under the [MIT License](LICENSE).
