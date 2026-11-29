import { describe, expect, it } from 'vitest';
import { deepEqual, formatValue } from '../lib/runner/compare';

describe('deepEqual', () => {
  it('compares primitives', () => {
    expect(deepEqual(1, 1)).toBe(true);
    expect(deepEqual('a', 'b')).toBe(false);
    expect(deepEqual(null, undefined)).toBe(false);
  });

  it('treats NaN as equal to NaN', () => {
    expect(deepEqual(NaN, NaN)).toBe(true);
  });

  it('allows tiny floating point differences', () => {
    expect(deepEqual(0.1 + 0.2, 0.3)).toBe(true);
    expect(deepEqual(0.3, 0.31)).toBe(false);
  });

  it('compares nested arrays and objects', () => {
    expect(deepEqual([[1, 2], { a: [3] }], [[1, 2], { a: [3] }])).toBe(true);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(deepEqual([1], { 0: 1 })).toBe(false);
  });
});

describe('formatValue', () => {
  it('formats tricky values', () => {
    expect(formatValue(undefined)).toBe('undefined');
    expect(formatValue(NaN)).toBe('NaN');
    expect(formatValue([1, 'a'])).toBe('[1,"a"]');
    expect(formatValue(() => 1)).toBe('[Function]');
  });

  it('does not crash on circular objects', () => {
    const obj: Record<string, unknown> = {};
    obj.self = obj;
    expect(formatValue(obj)).toBe('[object Object]');
  });
});
