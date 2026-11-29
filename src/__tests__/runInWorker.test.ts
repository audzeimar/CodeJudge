import { afterEach, describe, expect, it, vi } from 'vitest';
import { runInWorker, type WorkerLike } from '../lib/runner/runInWorker';
import { runTestCases } from '../lib/runner/runTests';
import type { RunRequest } from '../lib/runner/types';

const request: RunRequest = {
  code: 'function id(x) { return x; }',
  functionName: 'id',
  tests: [{ input: [5], expected: 5, hidden: false }],
};

// fake worker that either answers right away or never answers (like an infinite loop)
function makeFakeWorker(mode: 'answer' | 'hang') {
  const worker: WorkerLike & { terminated: boolean } = {
    onmessage: null,
    onerror: null,
    terminated: false,
    postMessage(message) {
      if (mode === 'answer') {
        queueMicrotask(() => worker.onmessage?.({ data: runTestCases(message) } as MessageEvent));
      }
    },
    terminate() {
      worker.terminated = true;
    },
  };
  return worker;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('runInWorker', () => {
  it('resolves with the worker response', async () => {
    const fake = makeFakeWorker('answer');
    const res = await runInWorker(request, 1000, () => fake);
    expect(res.results[0]?.status).toBe('passed');
    expect(fake.terminated).toBe(true);
  });

  it('terminates the worker and reports timeout when it hangs', async () => {
    vi.useFakeTimers();
    const fake = makeFakeWorker('hang');
    const promise = runInWorker(request, 500, () => fake);
    vi.advanceTimersByTime(500);
    const res = await promise;
    expect(fake.terminated).toBe(true);
    expect(res.results[0]?.status).toBe('timeout');
  });
});
