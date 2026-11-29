# CodeJudge

Browser-based coding challenge platform and AI code evaluation tool built with **React**, **TypeScript**, and **Vite**—running entirely on the client side with no backend.

> **Status:** Step 1 (Core MVP, Web Worker runner, Zod validation, and initial tests) is complete. Step 2 (hidden edge-case tests, AI code review mode, problem creator) and Step 3 (stats, theme toggle, polish) are in progress.

<!-- TODO: Add live demo link once deployed (GitHub Pages / Vercel) -->
<!-- TODO: Add screenshot or short GIF of the problem solver and test results -->

## Features (Step 1)

- **Problem catalog:** JSON-backed coding challenges (e.g., FizzBuzz, Palindrome, Array Sorting, Two Sum, Valid Parentheses) with prompt, difficulty, starter code, and test cases.
- **Split-view workspace:** Problem instructions on the left, **Monaco Editor** (`@monaco-editor/react`) on the right, and a **Run tests** action.
- **Sandboxed execution in a Web Worker:** User JavaScript runs off the main thread with a timeout (`2000 ms`) so infinite loops freeze only the worker and get terminated cleanly without crashing the UI.
- **Detailed test feedback:** Per-test pass/fail status, input, expected vs. actual output, execution time, and clear handling for syntax errors, runtime exceptions, and timeouts.
- **Schema validation & CI:** Problem definitions validated with **Zod**, formatted/linted with **ESLint** and **Prettier**, and checked automatically via **GitHub Actions** on push.

## Tech Stack

- **Frontend:** React, TypeScript (`strict`), Vite, React Router
- **Editor:** `@monaco-editor/react`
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

## Design Decisions (Step 1)

- **Web Worker + timeout:** Running untrusted/user code on the main thread would block rendering or hang the tab on infinite loops. Executing inside a Web Worker with a hard timeout lets us kill runaway execution cleanly.
- **Custom value comparison:** Comparing arrays, plain objects, `NaN`, and `-0` in JavaScript requires explicit handling rather than relying solely on `===`.
- **Zod at the data boundary:** Validating JSON problem files with Zod catches malformed inputs or missing test fields early with readable errors.

## Known Limitations

- A Web Worker isolates execution from the main UI thread, but browser workers are not a full security boundary against all possible resource abuse or prototype tricks.
- Execution currently targets JavaScript solutions in the browser without server-side sandboxing.
