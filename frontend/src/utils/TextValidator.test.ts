import { describe, expect, it } from 'vitest';
import { isValidDetail, isValidTitle } from './TextValidator';

describe('TextValidator', () => {
  it('validates title lengths from 1 to 50 characters', () => {
    expect(isValidTitle('A')).toBe(true);
    expect(isValidTitle('A'.repeat(50))).toBe(true);
    expect(isValidTitle('')).toBe(false);
    expect(isValidTitle('A'.repeat(51))).toBe(false);
    expect(isValidTitle('😀'.repeat(50))).toBe(true);
  });

  it('validates detail lengths from 10 to 2000 characters', () => {
    expect(isValidDetail('A'.repeat(10))).toBe(true);
    expect(isValidDetail('A'.repeat(2000))).toBe(true);
    expect(isValidDetail('A'.repeat(9))).toBe(false);
    expect(isValidDetail('A'.repeat(2001))).toBe(false);
    expect(isValidDetail('😀'.repeat(10))).toBe(true);
  });
});
