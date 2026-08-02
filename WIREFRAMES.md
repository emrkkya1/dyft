# DYFT Wireframes

**Status:** Low-fidelity layout reference

These wireframes establish hierarchy and interaction placement. They are not pixel-perfect mockups; `VISUAL_DESIGN.md` defines color, motion, and state treatment.

## Welcome

```text
------------------------------------------------
|                                                |
|                    DYFT                        |
|                                                |
|            do your thing.                      |
|             don't ruin ours.                   |
|                                                |
|        o----o----o                             |
|       /  /  /  /  \\                            |
|      o----o----o                                |
|                                                |
|                                                |
|          [ Start a chain ]                     |
|                                                |
|       Got an invite? Open link                 |
|                                                |
------------------------------------------------
```

## Chain Map: Normal Day

```text
------------------------------------------------
| DYFT             Reading Club           [v]    |
| 12 day streak       ME  SA  JO                  |
|                                                |
|                  JULY                          |
|                                                |
|        Mon  14     o                            |
|                     |                          |
|        Tue  15     o                            |
|                     |                          |
|        Wed  16    ( A | S )                     |
|                     |                          |
|        Thu  17     o       Today                |
|                     |                          |
|        Fri  18   ( A | S )                      |
|                                                |
| [ Your task: Read 20 pages ]                    |
|                                                |
|          [ I did my thing ]                     |
------------------------------------------------
```

- Initials in header use each member's fixed color.
- Split circles appear only when members are scheduled that day.
- The `A` segment can be a tinted dashed sector when the current user is pending.
- The bottom action is fixed above the device safe area.

## Chain Map: Frozen Day

```text
------------------------------------------------
| DYFT             Reading Club           [v]    |
| 12 day streak       CHAIN ON ICE                |
|                                                |
|                  JULY                          |
|                                                |
|        Fri  18   ( A | S )                      |
|                  frost ring                     |
|                   |||||                         |
|        Sat  19     [ pause ]                    |
|                     |                          |
|        Sun  20   ( A | S )   Today              |
|                                                |
| You missed Saturday. Fix it before midnight.    |
|                                                |
|            [ Fix yesterday ]                    |
------------------------------------------------
```

- The map uses the same structure as normal state; there is no separate failure screen.
- Frost is a cool overlay, thin ring, and pause glyph, all drawn with SVG primitives.
- The displayed streak is held at `12`, not reset.

## Chain Map: Broken and Regrowing

```text
------------------------------------------------
| DYFT             Reading Club           [v]    |
| 0 day streak        OOF. RUN IT BACK.           |
|                                                |
|                  JULY                          |
|                                                |
|        Fri  18   ( A | S )                      |
|                  frost ring                     |
|                   /   \\                        |
|        Sat  19     x      snapped               |
|                                                |
|        Sun  20   ( A | S )   Today              |
|                     |                          |
|        Mon  21    ( A | S )   new run           |
|                                                |
| You are both due today. Start it again.         |
|                                                |
|          [ I did my thing ]                     |
------------------------------------------------
```

- The connector separates with a short haptic when the break occurs.
- The following compliant day starts a clean, continuous connector without creating a new chain.

## Day Detail

```text
------------------------------------------------
| [<]                 Saturday, July 19           |
|                                                |
|                  CHAIN ON ICE                  |
|          One miss. Tomorrow decides it.         |
|                                                |
| [blue]  Emre   Read 20 pages       Missed       |
| [green] Sam    Gym session      Not scheduled   |
|                                                |
| You can still repair this day until              |
| Sunday, 23:59 Europe/Istanbul.                  |
|                                                |
|            [ Fix yesterday ]                    |
------------------------------------------------
```

- Day Detail turns abstract node state into factual member-level explanation.
- Member colors are accompanied by text labels and icons, never color alone.

## Create Chain

```text
------------------------------------------------
| [x]                 New chain                   |
|                                                |
| What are you keeping up?                        |
| [ Read every day                               ] |
| [ A little reading before bed                  ] |
|                                                |
| When?                                          |
| (x) Every day                                  |
| ( ) Pick days       M T W T F S S               |
|                                                |
| Your mark                                      |
| [ book icon v ]    [ blue ] [ orange ]          |
|                    [ green ] [ purple ]         |
|                                                |
| Chain name                                     |
| [ Night readers                                ] |
|                                                |
| Timezone: Europe/Istanbul (cannot change)       |
|                                                |
|             [ Create chain ]                   |
------------------------------------------------
```

- The icon and color belong to the creator's personal goal, not the chain itself.
- Description is optional but should remain short.
- A shared chain uses this same form. Invites happen after creation.

## Invite and Join

```text
------------------------------------------------
| [<]                 Invite friends              |
|                                                |
| Each person sets their own goal.                |
| Two noncompliant days in a row snap the          |
| streak for everyone.                             |
|                                                |
| [ Copy invite link ]     [ Share ]              |
|                                                |
| Members                                        |
| [blue]  Emre       Read every day     Active    |
| [--]    Waiting for a friend                    |
|                                                |
|             3 spots left                        |
------------------------------------------------
```

```text
------------------------------------------------
| [x]                 Join Night readers          |
|                                                |
| Emre reads every day.                            |
| Chain timezone: Europe/Istanbul                  |
|                                                |
| What will you do?                                |
| [ Gym session                                  ] |
| [ Optional description                         ] |
|                                                |
| When?  [ Fri ] [ Sun ]                          |
| Your mark  [ dumbbell v ] [ green ]             |
|                                                |
|              [ Join chain ]                     |
------------------------------------------------
```

## Chain Switcher

```text
------------------------------------------------
|                    Your chains                  |
|                                                |
| [12] Night readers          Due today      [>]  |
| [ 4] Sunday reset           Clear today    [>]  |
| [ 0] Gym buddies            Chain on ice  [>]   |
|                                                |
|              [ New chain ]                      |
------------------------------------------------
```

## You

```text
------------------------------------------------
|                    You                         |
|                                                |
| Emre                                            |
| [ Edit display name ]                           |
|                                                |
| Notifications                    [ enabled ]    |
| Privacy policy                                  |
| Terms                                             |
| Contact support                                  |
|                                                |
| Sign out                                         |
| Delete account                                   |
------------------------------------------------
```
