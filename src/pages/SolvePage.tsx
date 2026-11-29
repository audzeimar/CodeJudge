import { useParams } from 'react-router-dom';
import { getProblemById } from '../lib/problems';

export default function SolvePage() {
  const { id = '' } = useParams();
  const problem = getProblemById(id);

  if (!problem) {
    return <p>Problem "{id}" not found.</p>;
  }

  return (
    <section>
      <h1>{problem.title}</h1>
      <p>Editor and test runner coming in step 2.</p>
    </section>
  );
}
