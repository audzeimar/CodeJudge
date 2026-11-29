import { runTestCases } from './runTests';
import type { RunRequest } from './types';

// runs in a separate thread, so an infinite loop here won't freeze the UI
self.onmessage = (event: MessageEvent<RunRequest>) => {
  const response = runTestCases(event.data);
  self.postMessage(response);
};
