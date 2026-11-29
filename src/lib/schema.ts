import { z } from 'zod';

// one test case = list of arguments passed to the function + the expected return value
export const testCaseSchema = z.object({
  input: z.array(z.unknown()),
  expected: z.unknown(),
  // hidden tests are run on submit but their input isn't shown to the user
  hidden: z.boolean().optional().default(false),
});

export const problemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be kebab-case'),
  title: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string()).default([]),
  description: z.string().min(1),
  // must be a valid JS identifier, because we build code around it in the runner
  functionName: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, 'not a valid JS identifier'),
  starterCode: z.string(),
  tests: z.array(testCaseSchema).min(1, 'problem needs at least one test'),
});

export type TestCase = z.infer<typeof testCaseSchema>;
export type Problem = z.infer<typeof problemSchema>;
export type Difficulty = Problem['difficulty'];

// returns either the parsed problem or a readable error message
export function parseProblem(
  raw: unknown,
): { ok: true; problem: Problem } | { ok: false; error: string } {
  const result = problemSchema.safeParse(raw);
  if (result.success) {
    return { ok: true, problem: result.data };
  }
  const error = result.error.issues
    .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('; ');
  return { ok: false, error };
}
