# Chain App Requirements

**Status:** Living draft

## Product Identity

- Working display name: **DYFT**.
- Expanded voice: **Do Your F***ing Thing**.
- Tagline: **Do your thing. Don't ruin ours.**
- Visual direction: a modern almanac with a warm paper canvas, crisp ink-like structure, bold date typography, and vivid accessible member colors.
- Keep public store metadata playful but censored; stronger language may appear selectively inside the app.

## Product Intent

Chain is a lightweight mobile habit app for maintaining personal and shared streaks. Friends can participate in the same chain while each person follows a different goal and weekly schedule. The shared calendar makes responsibility and progress visible without requiring proof or partner approval.

The first release is a lean, store-ready indie product. It should be reliable and compliant enough for Google Play, but it does not need startup-scale infrastructure or broad social features.

## Platforms and Distribution

- Build one Expo application for Android and iOS.
- Develop and test on an Android emulator.
- Preserve iOS compatibility in the shared Expo codebase, but describe iOS as untested for the initial release.
- Publish the initial public release only to Google Play.
- Keep iOS build compatibility, but an App Store release is not part of the initial milestone.
- Host the source on GitHub.
- Adapt the APK build and GitHub Release workflow from `~/explorience`.
- Produce an Android App Bundle separately for Google Play submission.

## Core Concepts

### Chain

A chain is a continuous shared calendar, configuration, and member list. It can contain one member for a personal chain or multiple members for a shared chain.

- A shared chain supports up to four members.
- Each member has their own goal, color, and schedule.
- Each member has exactly one goal in a chain.
- The chain has one immutable timezone, selected at creation and defaulted from the creator's current timezone.
- A chain begins immediately when its creator completes setup. Invited members participate only from their join date forward.
- A broken streak does not archive or replace the chain.

### Goal

A goal describes what one member commits to do. Completion is trust-based: the member checks in without uploading evidence or requesting approval.

Initial schedule types:

- Every day.
- Selected weekdays, such as Friday and Sunday.

Schedule and goal changes affect future days only. Historical calendar days retain the rules that applied to them.

### Chain Day

All members share the same calendar date according to the chain timezone.

For each member, a day is either:

- Not scheduled: the member has no segment in that day's node.
- Pending: the member is scheduled but has not checked in yet.
- Completed: the member checked in for that day.
- Missed: the member's scheduled task was not completed by the cutoff.

If no members are scheduled, the day is a neutral connected day and counts as part of the calendar streak.

## Shared Streak Rules

- A compliant day is one where every scheduled member completes their task, or where nobody is scheduled.
- The first noncompliant day puts the entire chain into a frozen state.
- Freeze is automatic and shared; it is not an item, allowance, or limited resource.
- An isolated frozen day does not break the chain.
- A following compliant day returns the chain to normal.
- Two consecutive noncompliant days break the streak.
- When the streak breaks, its value drops to zero and the chain continues seamlessly with the same members, goals, schedules, and calendar.
- There is no lifetime limit on freezes. Each isolated noncompliant day may freeze the chain again after a compliant recovery day.

Example:

- User A is scheduled every day. User B is scheduled Friday and Sunday.
- Both complete Friday, so the chain is compliant.
- User A misses Saturday, so the shared chain freezes. User B has no Saturday segment.
- If both complete Sunday, the chain survives and returns to normal.
- If either misses Sunday, the streak breaks and becomes zero.

### Late Correction

- A member can check in for a missed day during the following chain day.
- Until that grace window closes, the previous day's frozen state can be repaired.
- Correcting the previous day recalculates the two affected days in chronological order.
- The backend, not a device clock, is authoritative for deadlines and streak transitions.

- A compliant day increments the displayed streak by one.
- A frozen day preserves the current number but does not increment it. The UI prominently communicates that the chain is frozen.
- A corrected frozen day retroactively increments the streak.
- A breaking day sets the streak to zero.

## Primary Experience

### Calendar Map

The calendar-like chain map is the primary product surface, not a secondary history screen.

- Days are circles connected chronologically.
- A day circle is divided into colored segments for the members scheduled that day.
- Each member chooses an unused color from an accessible palette when creating or joining a chain.
- A member's color is immutable within that chain so historical days retain their meaning.
- A completed segment uses the member's assigned color.
- A pending or missed segment must be distinguishable without relying on color alone.
- Members with no task that day have no segment.
- A day with no scheduled members is rendered as a neutral connected node.
- Frozen and breaking days receive a shared visual treatment on the node or connector.
- The current day and each friend's completion status must be understandable at a glance.
- The visualization must remain legible with one to four members and must not depend only on red/green status colors.

### Check-In

- A member can check in only for their own scheduled task.
- Today's check-in is a low-friction fixed action at the bottom of the chain map.
- Yesterday's check-in remains available during the one-day grace window.
- A member may undo a check-in during the same grace window.
- Before an undo that would freeze or break the chain, the UI warns the member about the shared consequence.
- Check-in and undo operations recalculate affected days in chronological order.
- The UI clearly confirms completion and updates the shared day promptly.

### Notifications

At 10:00 PM in the chain timezone on an incomplete scheduled day:

- Notify the responsible member that they have not checked in and ask whether they completed the task.
- Notify other chain members that one or more responsible members have not checked in and show the remaining time before the chain freezes.
- Bundle relevant missing members into one notification per recipient and chain rather than sending one notification per missing member.
- Notification wording should be concise and supportive rather than punitive.
- Notification taps should deep-link to the relevant chain and day.
- Users may disable app notifications globally; per-chain reminder times are not part of the initial release.

Other supported notification events:

- A friend checks in for a shared chain.
- A friend joins a shared chain.
- The chain freezes after an isolated miss.
- The chain breaks after consecutive noncompliant days.

Activity notifications are delivered server-side and should arrive within roughly one minute. The notification system must deduplicate each event so retries do not spam members.

## Accounts and Collaboration

- Authenticate with a passwordless email code.
- Require a lightweight profile with a display name.
- Invite friends using a shareable deep link, with an invite-code fallback when necessary.
- A signed-out recipient authenticates and then resumes the pending invitation.
- Joining a chain must show its members, timezone, and rules before confirmation.
- All active members have equal permission to edit chain-level settings and remove members.
- Members control their own goal and schedule.
- Chain-level edits do not require approval from other members, but they are recorded in activity history and take effect on a future chain day.
- A member who leaves or is removed remains visible on historical days and is excluded beginning the next chain day.
- Any member may leave, but only the final remaining member may permanently delete the chain and its history.
- Completion updates should reach other active members promptly.

## Store-Ready Baseline

- Provide account deletion inside the app.
- Provide accessible privacy policy and terms links.
- Request notification permission contextually, not on first launch without explanation.
- Handle offline, loading, empty, expired-invite, and recoverable error states.
- Cache previously loaded chain data for offline viewing. Check-ins and other writes require a network connection.
- Apply database authorization so users can access only chains they belong to.
- Include production app identifiers, icons, splash assets, versioning, and Play Store metadata.
- Avoid collecting contacts, photos, location, or other data not required by the product.

## Explicitly Out of Scope

- Photos, notes, or other completion evidence.
- Friend approval of check-ins.
- Public profiles, username search, social feeds, comments, or chat.
- Consumable freeze tokens or paid streak recovery.
- Complex recurrence rules beyond every day and selected weekdays.
- Web application.
- Admin dashboard.
- iOS App Store submission for the initial release.
- Infrastructure designed for large-scale usage.

## Open Product Decisions

- Finalize the visual language for pending, frozen, corrected, and broken days.
- Confirm whether the selected creation icon identifies the chain or an individual member goal.
- Finalize the exact four-color member palette.
- Select hosting and a domain for invitation links, Android App Links, privacy policy, and terms.
