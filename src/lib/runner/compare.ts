// small epsilon so 0.1 + 0.2 still equals 0.3
const EPSILON = 1e-9;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// deep equality for JSON-like values (what our problem files can contain)
export function deepEqual(actual: unknown, expected: unknown): boolean {
  if (typeof actual === 'number' && typeof expected === 'number') {
    // handle NaN because NaN !== NaN in JS
    if (Number.isNaN(actual) && Number.isNaN(expected)) return true;
    if (actual === expected) return true; // also covers Infinity
    return Math.abs(actual - expected) < EPSILON;
  }

  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false;
    return actual.every((item, i) => deepEqual(item, expected[i]));
  }

  if (isPlainObject(actual) && isPlainObject(expected)) {
    const actualKeys = Object.keys(actual);
    const expectedKeys = Object.keys(expected);
    if (actualKeys.length !== expectedKeys.length) return false;
    return expectedKeys.every(
      (key) => Object.hasOwn(actual, key) && deepEqual(actual[key], expected[key]),
    );
  }

  return actual === expected;
}

// turns any value into a short readable string for the results panel
export function formatValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (typeof value === 'number' && Number.isNaN(value)) return 'NaN';
  if (typeof value === 'function') return '[Function]';
  if (typeof value === 'bigint') return `${value}n`;
  try {
    const text = JSON.stringify(value);
    // JSON.stringify returns undefined for symbols
    return text ?? String(value);
  } catch {
    // circular objects end up here
    return String(value);
  }
}
