# Split-Flap Display for React and React Native

An accessible, dependency-light split-flap display for timers, status boards,
short labels, and ambient interfaces.

The component is deliberately presentation-only. It does not own intervals,
timestamps, persistence, rewards, analytics, or network state. Pass it a string
and it animates only the characters that changed.

## Usage

```tsx
import { SplitFlapDisplay, formatSplitFlapTime } from '@roast-and-purr/split-flap-display';

<SplitFlapDisplay
  accessibilityLabel="Focus timer, 24 minutes 18 seconds remaining"
  headerLabel="RESERVE BREW"
  footerLabel="SHANGHAI ROASTERY"
  value={formatSplitFlapTime(1_458_000)}
/>
```

For a status board or short message, use `text` instead of `value`:

```tsx
<SplitFlapDisplay
  accessibilityLabel="Brew completed"
  headerLabel="RESERVE BREW"
  text="BREW DONE"
  footerLabel="COLLECT YOUR BEANS"
  onFlip={({ index, from, to }) => {
    // Optional: trigger a one-shot mechanical SFX or analytics event.
    console.log(`flap ${index}: ${from} -> ${to}`);
  }}
 />
```

Pass exactly one of `value` or `text`. They both accept any short string; the
component does not own a timer or decide how the string should be formatted.

The same API is available from React DOM and React Native. The platform entry
point is selected by the package export; React Native uses Reanimated while
React DOM uses a small CSS-compatible `requestAnimationFrame` transition.

## API principles

- `value`: any short string, not only `MM:SS`
- `text`: alias for `value` when the board represents a message or status
- `separatorCharacters`: characters rendered as paired separator dots
- `durationMs`: per-character flip duration
- `staggerMs`: optional delay added per character position for a cascading
  Solari-style flip; defaults to `0`
- `reduceMotion`: explicit app preference override
- `theme`: partial token override for a custom brand or room
- `headerLabel` / `footerLabel`: optional text above and below the flaps
- `onFlip`: optional callback for each changed character (`index`, `from`, `to`)
- `accessibilityLabel`: required semantic label; the visual glyphs are not the
  accessibility API

`defaultSplitFlapTheme` is exported from both platform entry points when you
need to inspect or extend the built-in Shanghai Heritage palette.

For a more mechanical board transition, use a small stagger:

```tsx
<SplitFlapDisplay
  accessibilityLabel="Focus timer"
  value="24:18"
  durationMs={210}
  staggerMs={28}
 />
```

## Timer integration

Use an authoritative timestamp-based timer in the host application and pass its
formatted remaining value to the display. `formatSplitFlapTime` is a pure
formatter; it does not schedule ticks or mutate state. If the host app has a
Reduce Motion preference, pass it through `reduceMotion` so the value updates
without a 3D flip.

## License

This library is released under the MIT License. The parent Roast & Purr
application may contain separate artwork and media licensing terms; this
repository contains only the reusable component code.
