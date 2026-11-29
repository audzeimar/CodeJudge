import { Link } from 'react-router-dom';
import { problems } from '../lib/problems';

// simple list for now, the real ProblemList component comes in step 2
export default function ProblemsPage() {
  return (
    <section>
      <h1>Problems</h1>
      <ul>
        {problems.map((p) => (
          <li key={p.id}>
            <Link to={`/solve/${p.id}`}>{p.title}</Link> <small>({p.difficulty})</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
