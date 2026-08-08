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

export type SplitFlapDisplayProps = Readonly<{
  accessibilityLabel: string;
  cellHeight?: number;
  cellWidth?: number;
  durationMs?: number;
  footerLabel?: string;
  fontSize?: number;
  headerLabel?: string;
  reduceMotion?: boolean;
  separatorCharacters?: string;
  theme?: Partial<SplitFlapTheme>;
  value: string;
}>;
