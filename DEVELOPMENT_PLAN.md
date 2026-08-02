# Development Plan

**Status:** Draft implementation order

## Planning Assumption

This is a lean store candidate, not a scale-oriented product. The complete agreed scope will be implemented tonight in the order below. The order prioritizes the distinctive calendar experience and correctness of shared streak rules before release polish; it does not remove or defer any requirement.

Development follows a strict working-build rule:

- Make one coherent increment at a time.
- Run the relevant automated checks after every increment.
- Launch and smoke-test each user-visible increment on the Android emulator.
- Fix regressions before starting the next phase.
- Keep commits or checkpoints small enough to identify the change that caused a failure.
- Preserve iOS compatibility, while recording that iOS is untested for the initial release.

Google Play account verification, closed-testing requirements, and review waiting time are external and are not included in coding estimates.

## Phase 0: Release Prerequisites

Resolve decisions that become expensive to change after native builds or public links exist.

- Choose the app name and Android package identifier.
- Choose the four-member accessible color palette.
- Confirm access to Expo/EAS, Supabase, GitHub, Google Play Console, and an email delivery provider.
- Select the HTTPS host and domain for invitation links, Android App Links, privacy policy, terms, and support.
- Create the Supabase project and record development/production environment values outside source control.

**Exit condition:** Native identifiers, backend project, email delivery, and public-link strategy are available.

## Phase 1: Prototype the Core Visual Language

Build the hardest and most product-specific UI against fixture data before connecting a backend.

- Scaffold Expo SDK 56, Expo Router, TypeScript, NativeWind, and `react-native-svg` from the minimal reusable parts of Explorience.
- Create a chain-detail route with a vertically connected calendar map.
- Render one to four split segments, neutral days, pending tasks, completed tasks, frozen days, broken days, and corrected days.
- Verify legibility on small Android screens and with color-blindness simulation.
- Add lightweight interaction for selecting today/yesterday and opening the check-in action.

**Exit condition:** Fixture data can demonstrate every day state and group size without backend code.

## Phase 2: Repository and Quality Foundation

- Initialize Git and the GitHub repository.
- Add environment templates and secret-handling rules.
- Configure typechecking and focused tests for pure date/display utilities.
- Adapt the Explorience GitHub workflow structure, but initially run validation only.
- Add a development EAS profile and verify an Android emulator build.

**Exit condition:** A clean checkout installs reproducibly, passes validation, and launches on Android.

## Phase 3: Database and Rule Engine

Implement authoritative behavior before forms depend on unstable data shapes.

- Create migrations for profiles, chains, memberships, goal versions, check-ins, invitations, push tokens, and activity.
- Add constraints for four-member capacity, unique active colors, one applicable goal version, and valid effective dates.
- Add Row Level Security policies and transactional functions for sensitive multi-row changes.
- Implement the calendar/streak database function using chain timezone and server time.
- Cover neutral, completed, isolated miss, consecutive miss, correction, undo, join, removal, and reset scenarios with repeatable database tests.

**Exit condition:** Given fixture rows and a controlled server timestamp, Postgres returns the expected calendar and streak for all agreed examples.

## Phase 4: Authentication and App Shell

- Implement email-code sign-in, verification, session restoration, and sign-out.
- Create the required profile/display-name step.
- Build the root navigation and authenticated route guard.
- Add chain list empty, loading, cached-offline, and error states.
- Add profile settings, legal links, notification preference, and account deletion entry points.

**Exit condition:** A user can create an account, restore a session, reach an empty home screen, and delete/sign out safely.

## Phase 5: Personal Chain Vertical Slice

- Build chain creation with name, immutable timezone, color, goal, and selected weekdays.
- Connect chain detail to the server-derived calendar.
- Implement today's check-in and current streak display.
- Implement yesterday correction and check-in undo with consequence warnings.
- Persist query reads and clearly disable writes while offline.
- Handle client midnight by invalidating and refetching server-derived state.

**Exit condition:** One user can create and maintain a personal chain across normal, frozen, corrected, and broken states.

## Phase 6: Shared Chains

- Create expiring invitation links and post-auth invitation resumption.
- Build invitation preview, available-color selection, acceptance, expiry, and full-chain handling.
- Render different member schedules and live completion status in the split calendar map.
- Subscribe to relevant Supabase Realtime changes and invalidate affected queries.
- Implement future-effective member leave/removal and goal/schedule edits.
- Implement equal-permission chain settings and activity history.
- Restrict permanent deletion to the final member.

**Exit condition:** Up to four accounts can join, follow different schedules, observe live check-ins, and continue after a streak reset.

## Phase 7: Notifications and Public Links

- Register and refresh Expo push tokens after contextual permission education.
- Deploy the scheduled Supabase Edge Function and duplicate-delivery protection.
- Send the responsible-member and bundled friend reminder variants at chain-local 10:00 PM.
- Deep-link notification taps to the correct chain and date.
- Deploy invitation fallback, Android association, privacy, terms, support, and store-redirect pages.
- Test expired links, app-not-installed links, signed-out acceptance, denied notification permission, and invalid push tokens.

**Exit condition:** Reminders and invitations work through production HTTPS links without being required for streak correctness.

## Phase 8: Store Hardening and Delivery

- Complete accessibility labels, dynamic text checks, contrast, tap targets, and non-color status indicators.
- Test timezone boundaries, daylight-saving transitions, midnight refresh, race conditions, duplicate taps, and grace-window edges.
- Verify loading, retry, stale cache, offline, and destructive confirmation states.
- Finalize icon, adaptive icon, splash screen, screenshots, short/long descriptions, privacy policy, and Play data-safety answers.
- Add CI typecheck/tests followed by version-gated APK build and GitHub Release.
- Create a signed production AAB with EAS and test it through a Play internal-testing track.
- Fix release-blocking crashes and submission issues; defer nonessential polish.

**Exit condition:** The production AAB passes internal testing and all Play listing/compliance fields are ready for submission.

## Tonight's Execution Gates

The phases remain the source of truth for feature order. At each gate, stop and repair the build if its checks fail:

1. **Visual gate:** all calendar states render from fixtures on the Android emulator.
2. **Foundation gate:** a clean install passes typechecking/tests and launches successfully.
3. **Rule gate:** repeatable database tests pass every freeze, correction, undo, and reset scenario.
4. **Account gate:** authentication, session restoration, profile setup, and account deletion work end to end.
5. **Personal gate:** a single user can create, check in, undo, correct, freeze, break, and continue a chain.
6. **Shared gate:** up to four users can join, use different schedules, and observe synchronized status.
7. **Delivery gate:** reminders, invitation links, policies, CI APKs, and the production AAB use production configuration.
8. **Release gate:** the signed artifact passes final emulator smoke testing and Play internal-track checks.

## Verification Strategy

- Database tests own schedule, freeze, grace, reset, capacity, and authorization correctness.
- TypeScript tests cover date labels, visualization geometry, and client-side formatting only.
- Component-level fixture screens exercise every map state and one-to-four-member layout.
- Manual emulator checks cover authentication deep links, notifications, offline cache, and Android lifecycle behavior.
- Play internal testing validates the signed production artifact before public submission.
