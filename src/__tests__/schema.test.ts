import { describe, expect, it } from 'vitest';
import { parseProblem } from '../lib/schema';
import { problems } from '../lib/problems';

const valid = {
  id: 'add',
  title: 'Add',
  difficulty: 'easy',
  description: 'Add two numbers',
  functionName: 'add',
  starterCode: 'function add(a, b) {}',
  tests: [{ input: [1, 2], expected: 3 }],
};

describe('problem schema', () => {
  it('accepts a valid problem and fills defaults', () => {
    const res = parseProblem(valid);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.problem.tags).toEqual([]);
      expect(res.problem.tests[0]?.hidden).toBe(false);
    }
  });

  it('rejects a bad function name', () => {
    const res = parseProblem({ ...valid, functionName: 'add; alert(1)' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toMatch(/functionName/);
  });

  it('rejects a problem without tests', () => {
    expect(parseProblem({ ...valid, tests: [] }).ok).toBe(false);
  });

  it('loads every bundled problem file', () => {
    // if this fails, one of the json files in data/problems is broken
    expect(problems.length).toBe(6);
  });
});
