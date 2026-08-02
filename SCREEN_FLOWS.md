# DYFT Screen Flows

**Status:** Interaction design draft

## Design Principles

- The chain map is the product, so authenticated users land on it rather than a generic dashboard.
- A check-in should be decisive: one obvious bottom action, no evidence flow, and no partner approval.
- The app is warm and readable at rest, then unapologetically playful when a chain is frozen or broken.
- The visual language is a modern almanac: warm paper background, ink-like connectors, bold dates, and a fixed accessible member palette.
- Color identifies a person; iconography and text must also communicate state.

## Navigation Model

Authenticated navigation has two tabs:

| Tab | Purpose |
|---|---|
| **Chain** | Opens the chain with the most urgent incomplete due task. The most recently opened chain breaks ties. A chain switcher exposes all chains. |
| **You** | Profile, notification preference, legal pages, sign-out, and account deletion. |

The chain tab owns a stack for creation, invitations, day detail, chain settings, goal edits, member management, and the chain switcher. Full-screen sheets are used for short, focused tasks such as check-in confirmation and invite sharing.

## Screen Inventory

### 1. Welcome

**Purpose:** Explain the product in one screen and start passwordless sign-in.

- DYFT mark, tagline, and a miniature linked-day illustration.
- Primary action: `Start a chain`.
- Secondary action: `I have an invite` when the app was opened normally.
- An invitation deep link bypasses the generic welcome explanation and opens the invitation preview after authentication.

### 2. Email Sign-In

**Purpose:** Passwordless authentication.

- Email field and `Send code` action.
- Six-digit code entry, resend state, and clear error state.
- Show the pending invitation after successful sign-in when applicable.

### 3. Profile Setup

**Purpose:** Collect the minimum identity used by friends and notifications.

- Display name field.
- Continue action.
- No avatar, public directory, contact import, or username search in the initial release.

### 4. Chain Map

**Purpose:** The daily home and primary interaction surface.

- Header: chain name, current streak, member initials in their chain colors, and chain switcher.
- A centered, scrollable vertical connected timeline initially positioned around today.
- Day nodes show only members scheduled that day; an unscheduled member has no segment.
- Nodes are split into member colors when two to four members are scheduled.
- Neutral connected nodes represent days when nobody is scheduled.
- Today has a strong positional and typographic cue.
- Frozen states use a frosted node and connector: desaturated segments, a thin cool-blue ring, and a small pause glyph. This is built from SVG primitives and styles rather than custom assets.
- A breaking second consecutive miss snaps the connector with haptic feedback. The next compliant day begins a visibly fresh connected run from zero.
- Tapping a node opens Day Detail.
- Fixed bottom action adapts to state: `I did my thing`, `Checked in`, `Fix yesterday`, or a disabled explanatory state.

### 5. Day Detail

**Purpose:** Make the shared status explainable before users act on it.

- Full date, chain state, and concise dramatic/playful copy when frozen or broken.
- One row per scheduled member: color, name, goal, completion state, and any available action for the current user.
- Explicitly explain why the chain froze or broke.
- Yesterday shows the correction countdown while grace remains.
- Undoing a completed task displays the potential chain consequence before confirmation.

### 6. Create Chain

**Purpose:** Create a working personal chain before optionally making it shared.

Suggested sequence:

1. Name the chain.
2. Define the creator's goal: goal name and optional short description.
3. Select the schedule: every day or specific weekdays.
4. Select a color from the available accessible palette.
5. Select an icon for the creator's goal.
6. Confirm immutable timezone, prefilled from the device.
7. Create the chain.

After creation, the new chain opens immediately. The creator can either use it alone or invite friends from the header/action sheet.

### 7. Invite Members

**Purpose:** Turn a personal chain into a shared chain without a separate creation path.

- Explain that each friend defines their own goal and schedule after joining.
- Generate/copy/share an expiring invite link.
- Show pending invites and active members.
- Enforce the four-active-member limit before generating or accepting an invitation.
- Receiving member sees a preview, picks an unused palette color, creates their goal, and confirms joining.

### 8. Chain Switcher

**Purpose:** Navigate between chains without making a list the primary landing screen.

- Sheet containing active chains with their current streak, today status, and frozen/broken warning.
- `New chain` action.
- Empty state routes directly to Create Chain.

### 9. Chain Settings

**Purpose:** Manage a chain without hiding its shared consequences.

- Chain name.
- Immutable timezone displayed with an explanation.
- Member list, active/pending status, and removal actions.
- Current user's goal and schedule edit action; changes become active tomorrow.
- Activity history for joins, removals, and chain-level edits.
- Leave chain action.
- Permanent deletion appears only to the final remaining member.

### 10. You

**Purpose:** Keep account management separate from goal activity.

- Display name edit.
- Global notification preference and permission status.
- Privacy policy, terms, and support.
- Sign out and account deletion.

## Key Flows

### New User to First Check-In

1. Welcome.
2. Email code sign-in.
3. Profile setup.
4. Create Chain.
5. Chain Map opens.
6. User taps the fixed `I did my thing` action.
7. Node animates to completed state and streak summary updates.

### Invite Recipient to Shared Check-In

1. Recipient opens invitation link.
2. Recipient signs in or creates an account.
3. Invitation preview explains chain, timezone, and current members.
4. Recipient creates their own goal, schedule, and color.
5. Recipient joins and lands on the Chain Map.
6. Both members' scheduled segments update live as they check in.

### Frozen Day and Recovery

1. A scheduled member does not check in before the chain-day cutoff.
2. The map turns the day into a dramatic frozen node; streak number holds steady.
3. Day Detail explains whose task is missing and shows the one-day correction window.
4. The member either fixes yesterday through the bottom action or the chain continues to the next day.
5. A compliant following day returns the chain to normal; a second noncompliant day breaks the streak and sets it to zero with a connector-snap animation and haptic feedback.

### Undo With Shared Impact

1. A member opens the completed day while grace remains.
2. They choose `Undo check-in`.
3. The confirmation states the result, for example: `This puts the chain on ice. Still undo?`
4. The backend recalculates day state chronologically.
5. The map and other active members update promptly.

## Feedback Tone

Examples are directional, not final copy:

| State | Directional message |
|---|---|
| Completed | `Nice. You did your thing.` |
| Friend pending | `Sam is holding the line.` |
| Frozen | `Chain on ice. Tomorrow decides it.` |
| Recovered | `Saved it. Back in motion.` |
| Broken | `Oof. The chain snapped. Run it back.` |

Never use the playful voice to shame a user. State labels and accessibility descriptions remain direct and factual.

## Open Design Decisions

No open screen-flow decisions remain before visual prototyping.
