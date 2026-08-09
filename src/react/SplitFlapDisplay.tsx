import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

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
  const theme = useMemo(() => ({ ...defaultSplitFlapTheme, ...themeOverrides }), [themeOverrides]);
  const displayValue = text ?? value;
  const previousValue = useRef(displayValue);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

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

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSystemReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  const motionDisabled = reduceMotion || systemReducedMotion;
  const boardStyle: CSSProperties = { ...styles.board, background: theme.board, borderColor: theme.boardEdge };

  return (
    <div aria-label={accessibilityLabel} aria-live="polite" aria-roledescription="timer" role="timer" style={boardStyle}>
      {headerLabel ? <div style={{ ...styles.header, color: theme.glyphGlow }}>{headerLabel}</div> : null}
      <div style={styles.row}>
        {Array.from(displayValue).map((character, index) => separatorCharacters.includes(character) ? (
          <div key={`${index}-${character}`} style={{ ...styles.separator, height: cellHeight }}><i style={{ ...styles.separatorDot, background: theme.hardware }} /><i style={{ ...styles.separatorDot, background: theme.hardware }} /></div>
        ) : (
          <WebCell key={index} cellHeight={cellHeight} cellWidth={cellWidth} delayMs={index * Math.max(0, staggerMs)} durationMs={durationMs} fontSize={fontSize} reduceMotion={motionDisabled} theme={theme} value={character} />
        ))}
      </div>
      {footerLabel ? <div style={{ ...styles.footer, color: theme.glyphGlow }}>{footerLabel}</div> : null}
    </div>
  );
}

function WebCell({ cellHeight, cellWidth, delayMs, durationMs, fontSize, reduceMotion, theme, value }: Readonly<{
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
  const previous = useRef(value);
  const [outgoing, setOutgoing] = useState(value);
  const [incoming, setIncoming] = useState(value);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (previous.current === value) return;
    const oldValue = previous.current;
    previous.current = value;
    setOutgoing(oldValue);
    setIncoming(value);
    if (reduceMotion) {
      setProgress(1);
      return;
    }
    let frame = 0;
    let timeout: ReturnType<typeof window.setTimeout> | undefined;
    const start = () => {
      const started = performance.now();
      const tick = (now: number) => {
        const next = Math.min(1, (now - started) / durationMs);
        setProgress(next);
        if (next < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    setProgress(0);
    if (delayMs > 0) timeout = window.setTimeout(start, delayMs);
    else start();
    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [delayMs, durationMs, reduceMotion, value]);

  const glyph = { ...styles.glyph, color: theme.glyph, fontSize, lineHeight: `${cellHeight}px`, textShadow: `0 0 8px ${theme.glyphGlow}` };
  const topRotation = progress < 0.5 ? (progress / 0.5) * -90 : -90;
  const bottomRotation = progress < 0.5 ? 90 : 90 - ((progress - 0.5) / 0.5) * 90;
  const topOpacity = progress < 0.5 ? 1 : 0;
  const bottomOpacity = progress < 0.5 ? 0 : 1;
  const transform = (rotation: number) => `perspective(520px) rotateX(${rotation}deg)`;

  return (
    <div style={{ ...styles.cell, width: cellWidth, height: cellHeight, background: theme.flap, borderColor: theme.flapEdge }}>
      <WebHalf character={incoming} glyph={glyph} height={halfHeight} position="top" theme={theme} width={cellWidth} />
      <WebHalf character={outgoing} glyph={glyph} height={halfHeight} position="bottom" theme={theme} width={cellWidth} />
      <div style={{ ...styles.animatedHalf, ...styles.top, height: halfHeight, width: cellWidth, background: theme.flap, opacity: topOpacity, transform: transform(topRotation), transformOrigin: 'center bottom' }}><WebGlyph character={outgoing} glyph={glyph} position="top" /></div>
      <div style={{ ...styles.animatedHalf, ...styles.bottom, height: halfHeight, width: cellWidth, background: theme.flapLower, opacity: bottomOpacity, transform: transform(bottomRotation), transformOrigin: 'center top' }}><WebGlyph character={incoming} glyph={glyph} position="bottom" /></div>
      <div style={{ ...styles.crease, background: theme.crease }} />
    </div>
  );
}

function WebHalf({ character, glyph, height, position, theme, width }: Readonly<{ character: string; glyph: CSSProperties; height: number; position: 'top' | 'bottom'; theme: SplitFlapTheme; width: number }>) {
  return <div style={{ ...styles.staticHalf, ...(position === 'top' ? styles.top : styles.bottom), height, width, background: position === 'top' ? theme.flap : theme.flapLower }}><WebGlyph character={character} glyph={glyph} position={position} /></div>;
}

function WebGlyph({ character, glyph, position }: Readonly<{ character: string; glyph: CSSProperties; position: 'top' | 'bottom' }>) {
  return <span style={{ ...glyph, ...(position === 'bottom' ? styles.bottomGlyph : {}) }}>{character}</span>;
}

const styles: Record<string, CSSProperties> = {
  board: { display: 'inline-block', overflow: 'hidden', padding: '6px 9px 5px', border: '1.25px solid', borderRadius: 8, boxShadow: '0 4px 10px rgba(18,12,8,.28)', fontFamily: 'Menlo, Monaco, monospace' },
  cell: { position: 'relative', overflow: 'hidden', border: '1px solid', borderRadius: 4 },
  staticHalf: { position: 'absolute', left: 0, overflow: 'hidden' },
  animatedHalf: { position: 'absolute', left: 0, overflow: 'hidden', backfaceVisibility: 'hidden' },
  top: { top: 0 },
  bottom: { bottom: 0 },
  glyph: { position: 'absolute', top: 0, left: 0, display: 'block', width: '100%', fontWeight: 700, textAlign: 'center', whiteSpace: 'nowrap' },
  bottomGlyph: { top: '-100%' },
  crease: { position: 'absolute', top: '50%', left: 0, right: 0, height: 1.5, marginTop: -0.75, zIndex: 5 },
  header: { marginBottom: 4, fontSize: 6.5, fontWeight: 800, letterSpacing: 1.75, textAlign: 'center' },
  footer: { marginTop: 4, fontSize: 5.5, fontWeight: 800, letterSpacing: 1.45, textAlign: 'center' },
  row: { display: 'flex', alignItems: 'center', gap: 3 },
  separator: { display: 'flex', flexDirection: 'column', width: 11, alignItems: 'center', justifyContent: 'center', gap: 8 },
  separatorDot: { display: 'block', width: 4, height: 4, borderRadius: 1 },
};
