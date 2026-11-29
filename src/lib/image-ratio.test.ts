import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RATIO,
  fitWidth,
  fitWidthCss,
  ratioFrom,
  whiteOnScrimOverWhite,
} from './image-ratio';

describe('ratioFrom', () => {
  it('divides width by height', () => {
    expect(ratioFrom(1600, 900)).toBeCloseTo(16 / 9);
    expect(ratioFrom(600, 900)).toBeCloseTo(2 / 3);
  });

  it('falls back on zero, negative, NaN, Infinity and missing values', () => {
    expect(ratioFrom(0, 900)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(900, 0)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(-1, 10)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(NaN, 10)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(10, Infinity)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(undefined, 10)).toBe(DEFAULT_RATIO);
    expect(ratioFrom(null, null, 1)).toBe(1);
  });
});

describe('fitWidth', () => {
  it('keeps full width while the height fits', () => {
    expect(fitWidth(16 / 9, 800, 800)).toBe(800);
  });

  it('narrows a portrait box to the max height', () => {
    // 2:3 in an 800px column, max 640px tall: 640 * 2/3
    expect(fitWidth(2 / 3, 800, 640)).toBeCloseTo(426.667, 2);
  });

  it('returns 0 for an empty container or max height', () => {
    expect(fitWidth(1, 0, 600)).toBe(0);
    expect(fitWidth(1, 600, NaN)).toBe(0);
  });

  it('builds the CSS version', () => {
    expect(fitWidthCss(0.75)).toBe('min(100%, 60vh)');
    expect(fitWidthCss(NaN)).toBe('min(100%, 106.667vh)');
  });
});

describe('scrim contrast', () => {
  it('reaches 4.5:1 for white text at 75% black, even over pure white', () => {
    expect(whiteOnScrimOverWhite(0.75)).toBeGreaterThan(10);
  });

  it('needs about 54% black at least', () => {
    expect(whiteOnScrimOverWhite(0.54)).toBeGreaterThanOrEqual(4.5);
    expect(whiteOnScrimOverWhite(0.5)).toBeLessThan(4.5);
  });

  it('shows a flat 35% overlay alone is not enough', () => {
    expect(whiteOnScrimOverWhite(0.35)).toBeLessThan(4.5);
  });
});
