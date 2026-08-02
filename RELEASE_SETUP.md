# Release and Hosting Setup

## GitHub

1. Create the `emrkkya1/dyft` GitHub repository and push the `main` branch.
2. Push the project, including `package-lock.json`, but never `.env`.
3. In **Settings > Secrets and variables > Actions**, add `EXPO_TOKEN` from `eas login` / Expo account settings.
4. Confirm the **Quality** workflow passes on the first push. It runs install, strict TypeScript, Expo Doctor, and an Android production bundle export.
5. Create the `v1.0.0` GitHub release after the Quality workflow passes.
6. Use **Actions > Build Android Release > Run workflow** with `preview` for an installable APK or `production` for a Play Store AAB build.

## EAS

1. Install EAS CLI: `npm install -g eas-cli`.
2. From this directory run `eas login`.
3. Run `eas init`; this creates the Expo project and adds `extra.eas.projectId` to app configuration. Commit that non-secret project ID.
4. Run `eas build --platform android --profile preview` for a tester APK.
5. Run `eas build --platform android --profile production` for the signed Play Store AAB.
6. Keep Android credentials managed by EAS. Do not commit a keystore.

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
