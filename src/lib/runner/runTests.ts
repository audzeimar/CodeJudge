import { deepEqual, formatValue } from './compare';
import type { RunRequest, RunResponse, TestResult } from './types';

type UserFunction = (...args: unknown[]) => unknown;

function errorMessage(err: unknown): string {
  return err instanceof Error ? `${err.name}: ${err.message}` : String(err);
}

// compile the user's code and pull out the function by name
function compile(code: string, functionName: string, logs: string[]): UserFunction {
  // fake console so console.log output shows up per test instead of devtools
  const fakeConsole = {
    log: (...args: unknown[]) => logs.push(args.map(formatValue).join(' ')),
    error: (...args: unknown[]) => logs.push('[error] ' + args.map(formatValue).join(' ')),
    warn: (...args: unknown[]) => logs.push('[warn] ' + args.map(formatValue).join(' ')),
  };
  const factory = new Function(
    'console',
    `"use strict";\n${code}\nreturn typeof ${functionName} === 'function' ? ${functionName} : undefined;`,
  );
  const fn: unknown = factory(fakeConsole);
  if (typeof fn !== 'function') {
    throw new Error(`Function "${functionName}" was not found in your code`);
  }
  return fn as UserFunction;
}

// runs all tests synchronously. Called inside the worker, but it's a plain
// function so it can be unit tested without a Worker
export function runTestCases({ code, functionName, tests }: RunRequest): RunResponse {
  // the logs array is shared with the fake console, we just reset it per test
  const logs: string[] = [];
  let fn: UserFunction;
  try {
    fn = compile(code, functionName, logs);
  } catch (err) {
    return { compileError: errorMessage(err), results: [] };
  }

  const results: TestResult[] = tests.map((test, index) => {
    logs.length = 0;
    // clone inputs so a function that mutates its arguments can't break the display
    const args = structuredClone(test.input);
    const base = {
      index,
      hidden: test.hidden,
      input: test.input.map(formatValue).join(', '),
      expected: formatValue(test.expected),
    };
    const start = performance.now();
    try {
      const actual = fn(...args);
      const timeMs = performance.now() - start;
      return {
        ...base,
        status: deepEqual(actual, test.expected) ? 'passed' : 'failed',
        actual: formatValue(actual),
        logs: [...logs],
        timeMs,
      };
    } catch (err) {
      return {
        ...base,
        status: 'error',
        actual: '',
        error: errorMessage(err),
        logs: [...logs],
        timeMs: performance.now() - start,
      };
    }
  });

  return { results };
}
