import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import ProblemsPage from './pages/ProblemsPage';
import SolvePage from './pages/SolvePage';
import ReviewPage from './pages/ReviewPage';
import StatsPage from './pages/StatsPage';

export default function App() {
  return (
    <div className="app">
      <header className="navbar">
        <span className="logo">CodeJudge</span>
        <nav>
          <NavLink to="/">Problems</NavLink>
          <NavLink to="/review">Review</NavLink>
          <NavLink to="/stats">Stats</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ProblemsPage />} />
          <Route path="/solve/:id" element={<SolvePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/stats" element={<StatsPage />} />
          {/* unknown urls go back to the problem list */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
