# CodeJudge

Browser-based coding challenge platform and AI code evaluation tool built with **React**, **TypeScript**, and **Vite**—running entirely on the client side with no backend.

> **Status:** Work in progress. The core of Step 1 is done: the test runner (Web Worker with a timeout), value comparison, Zod validation, the problem data, routing and the first tests with CI. The editor UI (Monaco), the AI code review mode, the problem creator and the stats page are still to do.

<!-- TODO: Add live demo link once deployed (GitHub Pages / Vercel) -->
<!-- TODO: Add screenshot or short GIF of the problem solver and test results -->

## What works now

- **Problem catalog:** 6 coding challenges stored as JSON files: FizzBuzz, Reverse String, Two Sum (easy), Valid Parentheses, Maximum Subarray (medium) and Merge Intervals (hard). Each one has a prompt, difficulty, starter code and test cases, including **hidden tests** for edge cases.
- **Test runner in a Web Worker:** User JavaScript runs off the main thread with a timeout (`3000 ms` by default), so an infinite loop only blocks the worker, which then gets terminated without freezing the UI.
- **Detailed test results (runner level):** For every test the runner returns a status (`passed`, `failed`, `error`, `timeout`), the input, expected and actual output, captured logs and execution time. It also reports a compile error when the code doesn't parse or the function is missing.
- **Custom value comparison:** Arrays, plain objects, `NaN` and `-0` are compared correctly.
- **Schema validation:** Problem definitions are validated with **Zod**.
- **Routing:** Pages for the problem list, solving a problem, review and stats (React Router). The list page works; the other pages are placeholders for now.
- **Tests & CI:** 23 tests with **Vitest** and **React Testing Library**. GitHub Actions runs lint (ESLint), format check (Prettier), type check, tests and build on every push.

## Roadmap

- [ ] Split-view solve page with the **Monaco Editor** (`@monaco-editor/react`) and a **Run tests** button connected to the runner
- [ ] Test results panel in the UI
- [ ] AI code review mode (rubric: correctness, performance, readability, best practices) with JSON export
- [ ] Problem creator form with Zod validation
- [ ] Stats page with charts (Recharts) based on attempts saved in localStorage
- [ ] Dark / light theme
- [ ] Live demo deployment

## Tech Stack

- **Frontend:** React, TypeScript (`strict`), Vite, React Router
- **Editor (planned):** `@monaco-editor/react`
- **Charts (planned):** Recharts
- **Validation:** Zod
- **Testing:** Vitest, React Testing Library
- **Tooling & CI:** ESLint, Prettier, GitHub Actions

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test
```

## Design Decisions

- **Web Worker + timeout:** Running untrusted/user code on the main thread would block rendering or hang the tab on infinite loops. Executing inside a Web Worker with a hard timeout lets us kill runaway execution cleanly.
- **Custom value comparison:** Comparing arrays, plain objects, `NaN`, and `-0` in JavaScript requires explicit handling rather than relying solely on `===`.
- **Zod at the data boundary:** Validating JSON problem files with Zod catches malformed inputs or missing test fields early with readable errors.

## Known Limitations

- A Web Worker isolates execution from the main UI thread, but browser workers are not a full security boundary against all possible resource abuse or prototype tricks.
- Execution currently targets JavaScript solutions in the browser without server-side sandboxing.
