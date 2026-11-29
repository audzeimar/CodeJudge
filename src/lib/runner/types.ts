import type { TestCase } from '../schema';

export interface RunRequest {
  code: string;
  functionName: string;
  tests: TestCase[];
}

export type TestStatus = 'passed' | 'failed' | 'error' | 'timeout';

export interface TestResult {
  index: number;
  status: TestStatus;
  hidden: boolean;
  // already formatted as strings, because postMessage can't clone everything
  input: string;
  expected: string;
  actual: string;
  error?: string;
  logs: string[];
  timeMs: number;
}

export interface RunResponse {
  // set when the code doesn't even compile or the function is missing
  compileError?: string;
  results: TestResult[];
}
