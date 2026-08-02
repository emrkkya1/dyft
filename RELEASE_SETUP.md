# Release and Hosting Setup

## GitHub

1. Create the `emrkkya1/dyft` GitHub repository and push the `main` branch.
2. Push the project, including `package-lock.json`, but never `.env`.
3. In **Settings > Secrets and variables > Actions**, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` so released APKs connect to the live backend.
4. Confirm the **Quality** workflow passes on the first push. It runs install, strict TypeScript, Expo Doctor, and an Android production bundle export.
5. Bump `app.json` and `package.json` to the next matching version, commit, and push an annotated tag such as `v1.0.1`.
6. The **Build and Release APK** workflow prebuilds Android, builds an arm64 release APK with a 4 GB Gradle heap, uploads it as an artifact, and attaches `dyft-v1.0.1.apk` to the GitHub Release.

## Android CI builds

1. No EAS account or EAS build is used.
2. GitHub Actions runs `npx expo prebuild --platform android --no-install`, then Gradle's `assembleRelease` task with Java 17 and `-Xmx4096m` memory limits.
3. The generated APK is installable for internal testing. Before Google Play submission, configure an upload keystore as GitHub Actions secrets and switch the Gradle release signing configuration from its generated default.

## Static Hosting and App Links

1. Create a Cloudflare Pages project from this GitHub repository.
2. Set the build output directory to `site` and use no build command.
3. Deploy and record the generated `pages.dev` URL.
4. Replace the policy URLs in app/store metadata with that URL.
5. Before public invitation links, add `site/.well-known/assetlinks.json` with the final Android SHA-256 signing certificate fingerprint and package `com.emrkkya1.chainapp`.
6. Add the HTTPS domain to Supabase Auth redirect URLs and Android intent filters before switching invitation links from `dyft://` to HTTPS App Links.

## Google Play

1. Create the app in Play Console with package `com.emrkkya1.chainapp`.
2. Upload the production AAB to an internal-testing track first.
3. Complete App content, Data safety, Content rating, Privacy policy URL, and contact email.
4. State that authentication identifiers, user-provided display names/goals/check-ins, and optional device push tokens are collected for app functionality; do not claim collection of contacts, location, photos, or precise device data.
5. Add phone screenshots from the Android emulator and final short/long descriptions without uncensored profanity.
6. Test OTP sign-in, invite acceptance, check-in, reminder permission, and account deletion from the internal track before requesting a public release.
