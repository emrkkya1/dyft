# Technology and Architecture

**Status:** Selected stack and initial architecture

## Application Identity

- Display name: `DYFT`.
- Expo project/repository working slug: `chain-app`.
- Android package identifier: `com.emrkkya1.chainapp`.
- Keep the package identifier stable after the first Google Play upload even if the display name changes.

## Application Stack

| Area | Technology | Reason |
|---|---|---|
| Mobile framework | Expo SDK 56 and React Native | One Android/iOS codebase and compatibility with the reusable Explorience scaffold. |
| Language | Strict TypeScript | Strong domain modeling for schedules and day states. |
| Navigation | Expo Router | File-based native routing and deep-link support for invitations and notifications. |
| Styling | NativeWind v5 and Tailwind CSS v4 | Reuse the known-working Explorience configuration and iterate quickly on ordinary screens. |
| Chain visualization | `react-native-svg` | Precise split circles, connectors, outlines, and accessible non-color status indicators. |
| Remote state | TanStack Query | Query caching, mutation state, refetching, and integration with realtime invalidation. |
| Persistent read cache | TanStack Query persistence with AsyncStorage | Previously loaded chains remain readable offline without allowing ambiguous offline writes. |
| Authentication session | Supabase Auth with a SecureStore-backed adapter | Passwordless email-code auth with native session persistence. |
| Notifications | Expo Notifications and Expo Push Service | Native device registration and deep-linked reminders without another vendor. |
| Backend | Supabase Postgres, Auth, Realtime, Edge Functions, and Cron | Managed relational data, row-level authorization, live check-ins, and scheduled push delivery. |
| Builds | EAS Build plus GitHub Actions | Play-ready AABs through EAS and downloadable APK releases through GitHub. |

Exact package versions should follow the compatible pins already working in `~/explorience/mobile`, then remove unrelated packages instead of reinstalling the entire dependency set blindly. In particular, retain the known NativeWind/Tailwind/lightningcss compatibility pins unless verification shows they are no longer required.

## Architecture Principles

- Keep authoritative dates, permissions, and streak calculations in Postgres.
- Treat clients as renderers of server-derived chain state and writers of explicit user actions.
- Store historical facts rather than overwriting them so schedule edits and late corrections remain explainable.
- Use chain timezone dates generated from server time; never trust the device clock for deadlines.
- Require connectivity for mutations. Do not queue check-ins offline.
- Optimize for correctness and a small user base, not speculative scale.

## Proposed Data Model

Names may change during schema design, but these responsibilities should remain separate:

### `profiles`

- One row per authenticated user.
- Display name and account timestamps.
- No public directory in the initial release.

### `chains`

- Name, optional chain-level description, timezone, creation timestamp, and current configuration.
- The chain persists across streak resets.
- Active members have equal management permission through backend policies and functions.

### `chain_memberships`

- Chain, user, assigned color, join date, and optional future-effective leave date.
- Colors are selected from a constrained accessible palette and cannot overlap among active members.
- Historical membership rows remain available for old calendar days.
- Enforce a maximum of four active members in a transaction.

### `goal_versions`

- Chain member, goal name, selected weekdays, and effective date range.
- Creating a future version closes the previous version without rewriting history.
- Exactly one version can apply to a member on a given chain date.

### `check_ins`

- Append-oriented ledger keyed by chain, member, and chain date.
- Records completion and undo/correction metadata.
- Mutations are accepted only for today or the previous day in the chain timezone.
- Prefer preserving audit events or timestamps over silently deleting evidence of an undo.

### `chain_invitations`

- Random, expiring token associated with a chain and inviter.
- Supports deep links and post-auth invitation resumption.
- Tracks acceptance and revocation without exposing member email addresses.

### `push_tokens`

- User, Expo push token, platform, and last-seen timestamp.
- Tokens are removed or disabled after permanent push-delivery failures.

### `chain_activity`

- Records member joins/leaves and chain-level setting changes.
- Provides accountability for equal-permission management without implementing an approval workflow.

## Derived Streak State

Do not make a mutable `current_streak` field the sole source of truth. A database function should derive a requested calendar range and summary from memberships, applicable goal versions, check-ins, chain timezone, and server time.

For each chain date, the function derives:

- Which members were scheduled.
- Each scheduled member's pending, completed, or missed status.
- Whether the day is neutral, compliant, frozen, corrected, or breaking.
- The streak value after that day.

The function processes dates chronologically so a correction or undo naturally recalculates later state. A cached summary may be introduced only if real measurements show the derived query is too slow.

## Realtime and Cache Flow

1. TanStack Query loads a chain calendar and persists successful reads locally.
2. Supabase Realtime subscribes to check-ins, membership changes, and goal versions for chains the user belongs to.
3. Relevant realtime events invalidate the affected chain query rather than manually patching complex derived state.
4. A disconnected device may render persisted data with a visible stale/offline indicator.
5. Check-in, undo, invitation, and settings actions remain disabled or fail clearly while offline.

This intentionally favors simple refetching over a custom client state synchronization layer.

## Notification Delivery

- A Supabase Cron job runs at a small interval and invokes an Edge Function.
- The function processes activity events every minute and finds chains at 10:00 PM in their own timezone.
- It identifies scheduled members who have not checked in and sends role-specific messages through the Expo Push Service.
- Other members receive one bundled chain notification rather than one message per missing member.
- Check-ins, member joins, frozen chains, and broken chains enter a durable notification-event queue and are delivered server-side to the relevant members.
- A delivery ledger or deterministic key prevents duplicate reminders for the same chain, date, member, and reminder type.
- Notification payloads contain only IDs and route information; the app fetches authorized details after opening.

Notifications are reminders, not the mechanism that changes streak state. Misses and grace windows remain derivable even if a scheduled job is delayed.

## Security Boundary

- Enable Row Level Security on every user-data table.
- Users may read chain data only while they are active members or when historical access is explicitly retained.
- Expose check-in, invite acceptance, member removal, and schedule changes through transactional database functions when multiple constraints must be enforced together.
- Never ship service-role keys or backend secrets in the Expo bundle.
- Store only Supabase URL and publishable/anonymous client key in `EXPO_PUBLIC_` variables.
- Validate invitation expiry, member capacity, effective dates, and grace-window deadlines on the backend.

## Build and Delivery

### Local Development

- Use Expo Go first while the selected dependencies remain supported.
- Use an Android emulator for Android behavior and a physical iOS device where available.
- Add development builds only if a required native integration cannot be tested in Expo Go.

### GitHub APK Releases

Adapt `~/explorience/.github/workflows/build-release.yml` rather than copying it unchanged:

- Install from a lockfile and run typechecking/tests before building.
- Include only Supabase and Expo configuration required by this app.
- Generate a release APK for direct tester downloads.
- Create a versioned GitHub Release only after validation and build jobs pass.
- Avoid emoji-heavy logs and Explorience-specific artifact names.

### Google Play

- Use the EAS production profile to create a signed Android App Bundle.
- Manage Android signing credentials through EAS rather than committing a keystore.
- Treat EAS submission as optional manual release automation; the initial upload may be manual.
- Keep package name, app version, Android version code, privacy policy, data-safety answers, and store assets release-ready.

### Link and Policy Hosting

A small static HTTPS site is required even though a web application is out of scope. It should host invitation fallback pages, Android App Links association, privacy policy, terms, support contact, and store redirects. Choose the host and domain before deep-link implementation so links do not need to be migrated later.

## Deliberate Omissions

- No custom API server.
- No Redux or broad global client store.
- No offline mutation queue.
- No Firebase alongside Supabase.
- No analytics or crash-reporting SDK until a concrete need is identified.
- No custom native module for the calendar visualization.
