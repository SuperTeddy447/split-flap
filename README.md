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

The same API is available from React DOM and React Native. The platform entry
point is selected by the package export; React Native uses Reanimated while
React DOM uses a small CSS-compatible `requestAnimationFrame` transition.

## API principles

- `value`: any short string, not only `MM:SS`
- `separatorCharacters`: characters rendered as paired separator dots
- `durationMs`: per-character flip duration
- `reduceMotion`: explicit app preference override
- `theme`: partial token override for a custom brand or room
- `accessibilityLabel`: required semantic label; the visual glyphs are not the
  accessibility API

## Timer integration

Use an authoritative timestamp-based timer in the host application and pass its
formatted remaining value to the display. `formatSplitFlapTime` is a pure
formatter; it does not schedule ticks or mutate state.

## License

The library is intended to be released under MIT after the public repository's
ownership and asset audit is complete. The parent Roast & Purr application may
contain separate artwork and media licensing terms.

