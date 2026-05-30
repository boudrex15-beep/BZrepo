import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import SurveyLibrary from './pages/SurveyLibrary';
import EditorPage from './pages/EditorPage';
import SurveyRunner from './pages/SurveyRunner';
import PreviewPage from './pages/PreviewPage';
import DashboardPage from './pages/DashboardPage';
import PublicResultsPage from './pages/PublicResultsPage';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function Router() {
  return (
    <Routes>
      {/* Public routes — no auth required */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/s/:slug" element={<SurveyRunner />} />
      <Route path="/results/:surveyId" element={<PublicResultsPage />} />

      {/* Auth-gated routes */}
      <Route path="/" element={<RequireAuth><SurveyLibrary /></RequireAuth>} />
      <Route path="/editor/:surveyId" element={<RequireAuth><EditorPage /></RequireAuth>} />
      <Route path="/preview/:surveyId" element={<RequireAuth><PreviewPage /></RequireAuth>} />
      <Route path="/dashboard/:surveyId" element={<RequireAuth><DashboardPage /></RequireAuth>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
