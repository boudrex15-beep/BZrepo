import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { listSurveys, createSurvey, deleteSurvey, duplicateSurvey } from '../hooks/useSurveys';
import { supabase } from '../lib/supabase';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function SurveyCard({ survey, responseCounts, onOpen, onOpenResults, onDuplicate, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const sceneCount = Array.isArray(survey.scenes) ? survey.scenes.length : 0;
  const rc = responseCounts[survey.id];

  return (
    <div className="lib-card" onClick={() => onOpen(survey.id)}>
      <div className="lib-card-preview">
        <div className="lib-card-scene-count">{sceneCount} scene{sceneCount !== 1 ? 's' : ''}</div>
      </div>
      <div className="lib-card-body">
        <div className="lib-card-name">{survey.name || 'Untitled survey'}</div>
        <div className="lib-card-meta">
          <span className={'lib-card-status lib-card-status--' + survey.status}>
            {survey.status === 'published' ? '● Published' : '○ Draft'}
          </span>
          <span className="lib-card-time">{timeAgo(survey.updated_at)}</span>
        </div>
        {rc && rc.total > 0 && (
          <div className="lib-card-responses" onClick={(e) => { e.stopPropagation(); onOpenResults(survey.id); }}>
            {rc.total} response{rc.total !== 1 ? 's' : ''} · {rc.completionRate}% complete →
          </div>
        )}
      </div>
      <div className="lib-card-actions" onClick={(e) => e.stopPropagation()}>
        <button className="lib-card-menu-btn" onClick={() => setMenuOpen(v => !v)}>···</button>
        {menuOpen && (
          <div className="lib-card-menu">
            <button onClick={() => { onOpen(survey.id); setMenuOpen(false); }}>Edit</button>
            <button onClick={() => { onOpenResults(survey.id); setMenuOpen(false); }}>Results</button>
            <button onClick={() => { onDuplicate(survey); setMenuOpen(false); }}>Duplicate</button>
            <button className="lib-card-menu-danger" onClick={() => { onDelete(survey.id); setMenuOpen(false); }}>Delete</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SurveyLibrary() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState([]);
  const [responseCounts, setResponseCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSurveys();
  }, []);

  // Close menus when clicking elsewhere
  useEffect(() => {
    const close = () => document.querySelectorAll('.lib-card-menu').forEach(m => m.remove);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  async function loadSurveys() {
    try {
      setLoading(true);
      const data = await listSurveys();
      setSurveys(data);

      // Fetch response counts for all surveys in one query
      if (data.length > 0) {
        const ids = data.map(s => s.id);
        const { data: responses } = await supabase
          .from('responses')
          .select('survey_id, status')
          .in('survey_id', ids);
        if (responses) {
          const counts = {};
          for (const r of responses) {
            if (!counts[r.survey_id]) counts[r.survey_id] = { total: 0, completed: 0 };
            counts[r.survey_id].total++;
            if (r.status === 'completed') counts[r.survey_id].completed++;
          }
          // Add completion rate
          for (const id of Object.keys(counts)) {
            const c = counts[id];
            c.completionRate = c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;
          }
          setResponseCounts(counts);
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    setCreating(true);
    try {
      const survey = await createSurvey('Untitled survey');
      navigate(`/editor/${survey.id}`);
    } catch (e) {
      setError(e.message);
      setCreating(false);
    }
  }

  async function handleDuplicate(survey) {
    try {
      await duplicateSurvey(survey);
      await loadSurveys();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this survey? This cannot be undone.')) return;
    try {
      await deleteSurvey(id);
      setSurveys(sv => sv.filter(s => s.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="lib-shell">
      <div className="lib-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ed-logo">b</div>
          <span style={{ fontWeight: 600, color: 'var(--ed-text-1, var(--ed-text))' }}>BlueZinc</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--ed-text-3)' }}>{user?.email}</span>
          <button className="ed-btn" onClick={signOut}>Sign out</button>
        </div>
      </div>

      <div className="lib-body">
        <div className="lib-header">
          <div>
            <div className="lib-heading">Surveys</div>
            <div className="lib-sub">Your survey workspace</div>
          </div>
          <button className="ed-btn" data-variant="primary" onClick={handleCreate} disabled={creating}>
            {creating ? 'Creating…' : '+ New survey'}
          </button>
        </div>

        {error && <div className="lib-error">{error}</div>}

        {loading ? (
          <div className="lib-loading">Loading surveys…</div>
        ) : surveys.length === 0 ? (
          <div className="lib-empty">
            <div className="lib-empty-icon">◻</div>
            <div className="lib-empty-title">No surveys yet</div>
            <div className="lib-empty-sub">Create your first survey to get started.</div>
            <button className="ed-btn" data-variant="primary" style={{ marginTop: 16 }} onClick={handleCreate} disabled={creating}>
              {creating ? 'Creating…' : '+ New survey'}
            </button>
          </div>
        ) : (
          <div className="lib-grid">
            {surveys.map(s => (
              <SurveyCard
                key={s.id}
                survey={s}
                responseCounts={responseCounts}
                onOpen={(id) => navigate(`/editor/${id}`)}
                onOpenResults={(id) => navigate(`/dashboard/${id}`)}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
