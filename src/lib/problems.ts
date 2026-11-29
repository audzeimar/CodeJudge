import { parseProblem, type Problem } from './schema';

// vite bundles every json file in the folder, so adding a problem = adding a file
const files = import.meta.glob('../data/problems/*.json', { eager: true, import: 'default' });

function loadProblems(): Problem[] {
  const problems: Problem[] = [];
  for (const [path, raw] of Object.entries(files)) {
    const result = parseProblem(raw);
    if (result.ok) {
      problems.push(result.problem);
    } else {
      // skip broken files instead of crashing the whole app
      console.warn(`Invalid problem file ${path}: ${result.error}`);
    }
  }
  const order = { easy: 0, medium: 1, hard: 2 };
  return problems.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
}

export const problems = loadProblems();

export function getProblemById(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}
