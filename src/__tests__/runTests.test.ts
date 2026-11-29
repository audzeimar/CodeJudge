import { describe, expect, it } from 'vitest';
import { runTestCases } from '../lib/runner/runTests';
import type { TestCase } from '../lib/schema';

const tests: TestCase[] = [
  { input: [1, 2], expected: 3, hidden: false },
  { input: [-1, 1], expected: 0, hidden: true },
];

describe('runTestCases', () => {
  it('passes a correct solution', () => {
    const res = runTestCases({
      code: 'function add(a, b) { return a + b; }',
      functionName: 'add',
      tests,
    });
    expect(res.compileError).toBeUndefined();
    expect(res.results.map((r) => r.status)).toEqual(['passed', 'passed']);
    expect(res.results[1]?.hidden).toBe(true);
  });

  it('marks wrong answers as failed', () => {
    const res = runTestCases({
      code: 'function add(a, b) { return a - b; }',
      functionName: 'add',
      tests,
    });
    expect(res.results[0]?.status).toBe('failed');
    expect(res.results[0]?.actual).toBe('-1');
  });

  it('reports a syntax error as compile error', () => {
    const res = runTestCases({
      code: 'function add(a, b) { return a +; }',
      functionName: 'add',
      tests,
    });
    expect(res.compileError).toMatch(/SyntaxError/);
    expect(res.results).toHaveLength(0);
  });

  it('reports a missing function', () => {
    const res = runTestCases({ code: 'function sum() {}', functionName: 'add', tests });
    expect(res.compileError).toMatch(/"add" was not found/);
  });

  it('catches runtime errors per test', () => {
    const code = 'function add(a) { if (a < 0) throw new Error("negative"); return 3; }';
    const res = runTestCases({ code, functionName: 'add', tests });
    expect(res.results[0]?.status).toBe('passed');
    expect(res.results[1]?.status).toBe('error');
    expect(res.results[1]?.error).toBe('Error: negative');
  });

  it('captures console.log separately for each test', () => {
    const code = 'function add(a, b) { console.log("sum", a + b); return a + b; }';
    const res = runTestCases({ code, functionName: 'add', tests });
    expect(res.results[0]?.logs).toEqual(['"sum" 3']);
    expect(res.results[1]?.logs).toEqual(['"sum" 0']);
  });

  it('does not let the solution mutate the original test input', () => {
    const arrTests: TestCase[] = [{ input: [[3, 1, 2]], expected: [1, 2, 3], hidden: false }];
    const code = 'function sortIt(arr) { return arr.sort((a, b) => a - b); }';
    runTestCases({ code, functionName: 'sortIt', tests: arrTests });
    expect(arrTests[0]?.input).toEqual([[3, 1, 2]]);
  });
});
