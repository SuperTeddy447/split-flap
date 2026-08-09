import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useReducedMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import type { SplitFlapDisplayProps, SplitFlapTheme } from '../types';

export const defaultSplitFlapTheme: SplitFlapTheme = {
  board: 'rgba(9, 24, 20, 0.92)',
  boardEdge: 'rgba(207, 178, 112, 0.78)',
  flap: 'rgba(14, 24, 20, 0.96)',
  flapLower: 'rgba(5, 13, 11, 0.98)',
  flapEdge: 'rgba(225, 205, 152, 0.34)',
  glyph: '#FFF5DA',
  glyphGlow: '#F0B547',
  crease: 'rgba(3, 8, 7, 0.78)',
  hardware: '#D29A45',
  shadow: '#120C08',
};

export function SplitFlapDisplay({
  accessibilityLabel,
  cellHeight = 58,
  cellWidth = 42,
  durationMs = 210,
  footerLabel,
  fontSize = 36,
  headerLabel,
  onFlip,
  reduceMotion = false,
  separatorCharacters = ':',
  staggerMs = 0,
  text,
  theme: themeOverrides,
  value,
}: SplitFlapDisplayProps) {
  const theme = { ...defaultSplitFlapTheme, ...themeOverrides };
  const motionDisabled = useReducedMotion() || reduceMotion;
  const displayValue = text ?? value;
  const previousValue = useRef(displayValue);

  useEffect(() => {
    if (previousValue.current === displayValue) return;
    const previous = previousValue.current;
    const length = Math.max(previous.length, displayValue.length);
    for (let index = 0; index < length; index += 1) {
      const from = previous[index] ?? '';
      const to = displayValue[index] ?? '';
      if (from !== to) onFlip?.({ index, from, to });
    }
    previousValue.current = displayValue;
  }, [displayValue, onFlip]);

  return (
    <View accessible accessibilityLabel={accessibilityLabel} accessibilityRole="timer" style={[styles.board, { backgroundColor: theme.board, borderColor: theme.boardEdge }]}>
      {headerLabel ? <Text style={[styles.header, { color: theme.glyphGlow }]}>{headerLabel}</Text> : null}
      <View style={styles.row}>
        {Array.from(displayValue).map((character, index) => separatorCharacters.includes(character) ? (
          <View key={`${index}-${character}`} style={[styles.separator, { height: cellHeight }]}>
            <View style={[styles.separatorDot, { backgroundColor: theme.hardware }]} />
            <View style={[styles.separatorDot, { backgroundColor: theme.hardware }]} />
          </View>
        ) : (
          <NativeCell
            key={index}
            cellHeight={cellHeight}
            cellWidth={cellWidth}
            durationMs={durationMs}
            fontSize={fontSize}
            reduceMotion={motionDisabled}
            delayMs={index * Math.max(0, staggerMs)}
            theme={theme}
            value={character}
          />
        ))}
      </View>
      {footerLabel ? <Text style={[styles.footer, { color: theme.glyphGlow }]}>{footerLabel}</Text> : null}
    </View>
  );
}

function NativeCell({ cellHeight, cellWidth, delayMs, durationMs, fontSize, reduceMotion, theme, value }: Readonly<{
  cellHeight: number;
  cellWidth: number;
  delayMs: number;
  durationMs: number;
  fontSize: number;
  reduceMotion: boolean;
  theme: SplitFlapTheme;
  value: string;
}>) {
  const halfHeight = cellHeight / 2;
  const displayed = useRef(value);
  const [outgoing, setOutgoing] = useState(value);
  const [incoming, setIncoming] = useState(value);
  const progress = useSharedValue(1);

  useEffect(() => {
    if (displayed.current === value) return;
    const previous = displayed.current;
    displayed.current = value;
    setOutgoing(previous);
    setIncoming(value);
    progress.value = reduceMotion ? 1 : 0;
    if (!reduceMotion) {
      progress.value = withDelay(delayMs, withTiming(1, { duration: durationMs, easing: Easing.inOut(Easing.cubic) }));
    }
  }, [delayMs, durationMs, progress, reduceMotion, value]);

  const topStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.49, 0.5], [1, 1, 0], Extrapolation.CLAMP),
    transform: [{ perspective: 520 }, { translateY: halfHeight / 2 }, { rotateX: `${interpolate(progress.value, [0, 0.5, 1], [0, -90, -90], Extrapolation.CLAMP)}deg` }, { translateY: -halfHeight / 2 }],
  }));
  const bottomStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.49, 0.5, 1], [0, 0, 1, 1], Extrapolation.CLAMP),
    transform: [{ perspective: 520 }, { translateY: -halfHeight / 2 }, { rotateX: `${interpolate(progress.value, [0, 0.5, 1], [90, 90, 0], Extrapolation.CLAMP)}deg` }, { translateY: halfHeight / 2 }],
  }));
  const glyph = { color: theme.glyph, fontSize, height: cellHeight, lineHeight: cellHeight, textShadowColor: theme.glyphGlow } as const;

  return (
    <View style={[styles.cell, { height: cellHeight, width: cellWidth, backgroundColor: theme.flap, borderColor: theme.flapEdge }]}>
      <Half character={incoming} glyph={glyph} height={halfHeight} position="top" theme={theme} width={cellWidth} />
      <Half character={outgoing} glyph={glyph} height={halfHeight} position="bottom" theme={theme} width={cellWidth} />
      <Animated.View style={[styles.animatedHalf, styles.top, { height: halfHeight, width: cellWidth, backgroundColor: theme.flap }, topStyle]}>
        <Glyph character={outgoing} glyph={glyph} position="top" />
      </Animated.View>
      <Animated.View style={[styles.animatedHalf, styles.bottom, { height: halfHeight, width: cellWidth, backgroundColor: theme.flapLower }, bottomStyle]}>
        <Glyph character={incoming} glyph={glyph} position="bottom" />
      </Animated.View>
      <View style={[styles.crease, { backgroundColor: theme.crease }]} />
    </View>
  );
}

function Half({ character, glyph, height, position, theme, width }: Readonly<{ character: string; glyph: ViewStyle; height: number; position: 'top' | 'bottom'; theme: SplitFlapTheme; width: number }>) {
  return <View style={[styles.staticHalf, position === 'top' ? styles.top : styles.bottom, { backgroundColor: position === 'top' ? theme.flap : theme.flapLower, height, width }]}><Glyph character={character} glyph={glyph} position={position} /></View>;
}

function Glyph({ character, glyph, position }: Readonly<{ character: string; glyph: ViewStyle; position: 'top' | 'bottom' }>) {
  return <Text numberOfLines={1} style={[styles.glyph, glyph, position === 'bottom' && styles.bottomGlyph]}>{character}</Text>;
}

const styles = StyleSheet.create({
  board: { overflow: 'hidden', paddingHorizontal: 9, paddingTop: 6, paddingBottom: 5, borderWidth: 1.25, borderRadius: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 10 },
  cell: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 4 },
  crease: { position: 'absolute', top: '50%', left: 0, right: 0, height: 1.5, marginTop: -0.75, zIndex: 5 },
  animatedHalf: { position: 'absolute', left: 0, overflow: 'hidden', backfaceVisibility: 'hidden' },
  staticHalf: { position: 'absolute', left: 0, overflow: 'hidden' },
  top: { top: 0 },
  bottom: { bottom: 0 },
  bottomGlyph: { top: '-100%' },
  glyph: { position: 'absolute', top: 0, left: 0, fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontWeight: '700', textAlign: 'center', includeFontPadding: false, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  header: { marginBottom: 4, fontSize: 6.5, fontWeight: '800', letterSpacing: 1.75, textAlign: 'center' },
  footer: { marginTop: 4, fontSize: 5.5, fontWeight: '800', letterSpacing: 1.45, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  separator: { width: 11, alignItems: 'center', justifyContent: 'center', gap: 8 },
  separatorDot: { width: 4, height: 4, borderRadius: 1 },
});
