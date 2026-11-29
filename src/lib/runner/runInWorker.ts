import { formatValue } from './compare';
import type { RunRequest, RunResponse } from './types';

export const DEFAULT_TIMEOUT_MS = 3000;

// just the parts of Worker we use, so tests can pass a fake one
export interface WorkerLike {
  onmessage: ((event: MessageEvent<RunResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(message: RunRequest): void;
  terminate(): void;
}

function createDefaultWorker(): WorkerLike {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
}

// if the worker gets stuck we only know it timed out, so mark every test that way
function timeoutResponse(request: RunRequest, timeoutMs: number): RunResponse {
  return {
    results: request.tests.map((test, index) => ({
      index,
      status: 'timeout',
      hidden: test.hidden,
      input: test.input.map(formatValue).join(', '),
      expected: formatValue(test.expected),
      actual: '',
      error: `Time limit exceeded (${timeoutMs} ms). Infinite loop?`,
      logs: [],
      timeMs: timeoutMs,
    })),
  };
}

export function runInWorker(
  request: RunRequest,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  createWorker: () => WorkerLike = createDefaultWorker,
): Promise<RunResponse> {
  return new Promise((resolve) => {
    const worker = createWorker();

    // kill worker if it takes too long
    const timer = setTimeout(() => {
      worker.terminate();
      resolve(timeoutResponse(request, timeoutMs));
    }, timeoutMs);

    const finish = (response: RunResponse) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(response);
    };

    worker.onmessage = (event) => finish(event.data);
    worker.onerror = (event) => {
      // stop the error from also showing up in the console as uncaught
      event.preventDefault();
      finish({ compileError: event.message || 'Worker crashed', results: [] });
    };

    worker.postMessage(request);
  });
}
