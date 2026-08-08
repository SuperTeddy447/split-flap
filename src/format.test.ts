import { formatSplitFlapTime } from './format';

describe('formatSplitFlapTime', () => {
  it('formats a timestamp-derived value as minutes and seconds', () => {
    expect(formatSplitFlapTime(1_458_000)).toBe('24:18');
  });

  it('supports hours without owning timer state', () => {
    expect(formatSplitFlapTime(3_723_000, { hours: true })).toBe('01:02:03');
  });

  it('clamps expired values to zero', () => {
    expect(formatSplitFlapTime(-1)).toBe('00:00');
  });
});
