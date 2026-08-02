# DYFT Visual Design

**Status:** Build-ready direction for the first visual prototype

## Direction: Modern Almanac

DYFT should feel like an editorial habit journal that acquired a social pulse. The UI is warm, structural, and calm when things are fine. A dark run-summary card and citrus action color create focus; the linked timeline provides the distinctive visual idea.

The voice can become louder at critical moments, but never visually chaotic or shameful.

## Color Tokens

| Token | Value | Use |
|---|---:|---|
| `paper` | `#F4F3ED` | App canvas and large surfaces. |
| `paper-raised` | `#FCFBF6` | Day cards, forms, and bottom action surface. |
| `ink` | `#17201C` | Primary text, run summary, active links, and icons. |
| `ink-muted` | `#68736C` | Secondary text and inactive structure. |
| `rule` | `#D7DDD4` | Hairlines, dividers, and inactive connectors. |
| `lime` | `#D8F04A` | Primary action and current-day emphasis. |
| `ice` | `#6F9CAD` | Frozen-day ring and connector overlay. |
| `ice-wash` | `#E2EFF1` | Frozen-day day-card treatment. |
| `break` | `#C55346` | Broken-day snap markers and destructive actions. |

## Member Palette

Members choose one unused color within a chain. The expanded palette gives personal expression while status always has a non-color cue as well. In a shared chain, unavailable colors are disabled rather than duplicated.

| Slot | Token | Value |
|---|---|---:|
| 1 | `member-blue` | `#466BE8` |
| 2 | `member-coral` | `#E76855` |
| 3 | `member-teal` | `#19A58A` |
| 4 | `member-purple` | `#A86CCB` |
| 5 | `member-indigo` | `#6255C9` |
| 6 | `member-rose` | `#E65B89` |
| 7 | `member-amber` | `#E3A624` |
| 8 | `member-sky` | `#62A7D8` |
| 9 | `member-moss` | `#779A48` |
| 10 | `member-clay` | `#B8734B` |

## Type and Shape

- Use DM Serif Display for chain names and streak values. It gives the app an editorial identity without making controls feel decorative.
- Use Manrope for labels, status copy, and controls.
- Use large, tabular numerals for streak counts and day numbers.
- Use sentence case for controls and clear factual labels for accessibility.
- Use one strong display size for chain/streak emphasis rather than multiple decorative font families.
- Cards use continuous rounded corners; the map itself stays circular and geometric.
- Prefer thin rules and soft paper contrast over drop shadows.

## Chain Map Specification

### Structure

- The map scrolls vertically through history and future context, with month labels as subtle anchors.
- The active chronological line uses a thin curved `ink` path; inactive future structure uses `rule`.
- Each day node is a 64 px segmented ring with a quiet inset center, rather than a flat pie chart.
- A node is divided only among scheduled members. If two members are scheduled, each gets a half; if three or four are scheduled, use equal radial sectors.
- A neutral day is a paper-filled node with an ink outline and no member segments.
- Day labels sit alongside the line, using short weekday and day-of-month text; today receives a small `Today` marker.

### Member Segment States

| State | Rendering | Non-color cue |
|---|---|---|
| Completed | Solid member color. | Filled sector and check mark in Day Detail. |
| Pending | Low-opacity member color. | Dashed sector outline. |
| Missed/frozen | Further desaturated member color beneath ice treatment. | Pause glyph and frozen connector. |
| Corrected | Solid member color. | Small repair/star marker in Day Detail. |
| Broken | Muted historic node with break marker. | Connector ends in a visible snap. |
| Not scheduled | No segment. | Absent by design; Day Detail says `Not scheduled`. |

### Chain State Treatments

- **Normal:** a thin curved ink connector.
- **Frozen:** a dotted cool-blue curve runs through the affected connector. The segmented ring gains an ice treatment and central pause glyph. The streak number holds steady.
- **Broken:** two curved strokes pull apart around the break marker. On transition, it briefly snaps apart with haptic feedback. The next compliant day begins a new ink segment and the displayed streak is zero until it grows.
- **Recovered:** the repaired or following compliant node uses the normal connector with a brief fill animation; Day Detail records the recovery.

## Bottom Check-In Action

The only primary daily action is a fixed bottom bar above the safe area.

| Condition | Label | Behavior |
|---|---|---|
| Today's task pending | `I did my thing` | Records completion immediately. |
| Today's task complete | `Checked in` | Disabled confirmation state. |
| Yesterday missed within grace | `Fix yesterday` | Opens the late-correction confirmation. |
| Not scheduled today | `You're clear today` | Informational disabled state. |
| Offline | `Connect to check in` | Disabled and explains the requirement. |

On completion, the segment fills immediately, a restrained success haptic fires, the streak label updates, and the button becomes `Checked in`. No modal interrupts the map.

## Feedback Voice

- Everyday success: `Nice. You did your thing.`
- Friend pending: `Sam is holding the line.`
- Freeze: `Chain on ice. Tomorrow decides it.`
- Recovery: `Saved it. Back in motion.`
- Break: `Oof. The chain snapped. Run it back.`

Use the explicit DYFT expansion only selectively and never in a system permission prompt, account flow, Google Play listing, or destructive confirmation.

## Accessibility Baseline

- Do not encode completion or risk by color alone.
- Keep text and control contrast at WCAG AA or better against paper surfaces.
- Provide accessible labels that state member, date, scheduled status, and completion status for every map node.
- Respect reduced-motion settings: replace connector snap and fill motion with an immediate state change.
- Use haptics as enhancement only, never as the sole feedback channel.
- Support platform text scaling and avoid clipping the bottom action.
