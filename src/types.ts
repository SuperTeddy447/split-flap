export type SplitFlapTheme = Readonly<{
  board: string;
  boardEdge: string;
  flap: string;
  flapLower: string;
  flapEdge: string;
  glyph: string;
  glyphGlow: string;
  crease: string;
  hardware: string;
  shadow: string;
}>;

export type SplitFlapFlipEvent = Readonly<{
  index: number;
  from: string;
  to: string;
}>;

type SplitFlapDisplayValue =
  | Readonly<{ value: string; text?: never }>
  | Readonly<{ text: string; value?: never }>;

export type SplitFlapDisplayProps = Readonly<SplitFlapDisplayValue & {
  accessibilityLabel: string;
  cellHeight?: number;
  cellWidth?: number;
  durationMs?: number;
  footerLabel?: string;
  fontSize?: number;
  headerLabel?: string;
  onFlip?: (event: SplitFlapFlipEvent) => void;
  reduceMotion?: boolean;
  separatorCharacters?: string;
  staggerMs?: number;
  theme?: Partial<SplitFlapTheme>;
}>;
