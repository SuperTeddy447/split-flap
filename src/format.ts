export function formatSplitFlapTime(
  remainingMs: number,
  options: Readonly<{ hours?: boolean }> = {},
) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  const padded = (value: number) => String(value).padStart(2, '0');

  return options.hours || hours > 0
    ? `${padded(hours)}:${padded(minutes)}:${padded(seconds)}`
    : `${padded(minutes)}:${padded(seconds)}`;
}
