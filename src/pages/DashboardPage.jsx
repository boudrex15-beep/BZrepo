import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useDashboardData, formatTime } from '../hooks/useDashboardData';
import { SceneResultCard } from '../dashboard/SceneResultCard';
import { ResponsesTable } from '../dashboard/ResponsesTable';
import { buildExportRows, downloadCSV, downloadJSON } from '../lib/exportData';

function StatCard({ label, value, sub }) {
  return (
    <div className="dash-stat">
      <div className="dash-stat-value">{value}</div>
      <div className="dash-stat-label">{label}</div>
      {sub && <div className="dash-stat-sub">{sub}</div>}
    </div>
  );
}

function SharePanel({ survey, onTogglePublicResults }) {
  const [copied, setCopied] = useState(null);
  const slug = survey?.slug;
  const surveyUrl = slug ? `${window.location.origin}/s/${slug}` : null;
  const resultsUrl = `${window.location.origin}/results/${survey?.id}`;
  const embedCode = surveyUrl ? `<iframe src="${surveyUrl}" width="100%" height="700" frameborder="0"></iframe>` : null;
  const dist = survey?.distribution || {};

  function copy(text, key) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="dash-share-panel">
      <div className="dash-share-section">
        <div className="dash-share-label">Survey link</div>
        {surveyUrl ? (
          <div className="dash-share-row">
            <input className="ed-input dash-share-input" readOnly value={surveyUrl}/>
            <button className="ed-btn" onClick={() => copy(surveyUrl, 'link')}>{copied === 'link' ? '✓ Copied' : 'Copy'}</button>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--ed-text-3)' }}>Publish the survey to get a shareable link.</div>
        )}
      </div>

      <div className="dash-share-section">
        <div className="dash-share-label">Embed code</div>
        {embedCode ? (
          <div className="dash-share-row">
            <input className="ed-input dash-share-input" readOnly value={embedCode} style={{ fontFamily: 'DM Mono', fontSize: 11 }}/>
            <button className="ed-btn" onClick={() => copy(embedCode, 'embed')}>{copied === 'embed' ? '✓ Copied' : 'Copy'}</button>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--ed-text-3)' }}>Publish the survey first.</div>
        )}
        <div className="ed-help" style={{ marginTop: 6 }}>Paste this into any webpage to embed the survey in an iframe.</div>
      </div>

      <div className="dash-share-section">
        <div className="dash-share-label">Public results page</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: 'var(--ed-text-2)' }}>Allow anyone to view aggregate results</div>
          <div className={'ed-toggle' + (dist.publicResults ? ' is-on' : '')} onClick={onTogglePublicResults}/>
        </div>
        {dist.publicResults && (
          <div className="dash-share-row" style={{ marginTop: 8 }}>
            <input className="ed-input dash-share-input" readOnly value={resultsUrl}/>
            <button className="ed-btn" onClick={() => copy(resultsUrl, 'results')}>{copied === 'results' ? '✓ Copied' : 'Copy'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { surveyId } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [tab, setTab] = useState('results');
  const { data, loading, error, reload } = useDashboardData(surveyId);

  useEffect(() => {
    supabase.from('surveys').select('*').eq('id', surveyId).single()
      .then(({ data }) => { if (data) setSurvey(data); });
  }, [surveyId]);

  const scenes = survey ? (survey.scenes || []) : [];
  const surveyName = survey?.name || 'survey';

  function handleExportCSV() {
    if (!data) return;
    const rows = buildExportRows(data.responses, data.answers, scenes);
    downloadCSV(rows, `${surveyName.replace(/\s+/g, '-').toLowerCase()}-responses.csv`);
  }

  function handleExportJSON() {
    if (!data) return;
    downloadJSON(data.responses, data.answers, scenes, `${surveyName.replace(/\s+/g, '-').toLowerCase()}-responses.json`);
  }

  async function handleTogglePublicResults() {
    if (!survey) return;
    const current = survey.distribution?.publicResults || false;
    const updated = { ...survey, distribution: { ...survey.distribution, publicResults: !current } };
    setSurvey(updated);
    await supabase.from('surveys').update({ distribution: updated.distribution }).eq('id', surveyId);
  }

  return (
    <div className="dash-shell">
      {/* Top bar */}
      <div className="dash-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ed-logo">b</div>
          <div className="ed-crumb">
            <span style={{ color: 'var(--ed-text-3)' }}>BlueZinc</span>
            <span style={{ color: 'var(--ed-text-4)' }}>/</span>
            <span>{survey?.name || '…'}</span>
            <span style={{ color: 'var(--ed-text-4)' }}>/</span>
            <span>Results</span>
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {data?.summary.total > 0 && (
            <>
              <button className="ed-btn" onClick={handleExportCSV}>↓ CSV</button>
              <button className="ed-btn" onClick={handleExportJSON}>↓ JSON</button>
            </>
          )}
          <button className="ed-btn" onClick={() => navigate(`/editor/${surveyId}`)}>← Editor</button>
          <button className="ed-btn" onClick={reload}>↺ Refresh</button>
        </div>
      </div>

      <div className="dash-body">
        {/* Summary stats */}
        {!loading && data && (
          <div className="dash-stats-row">
            <StatCard label="Total responses" value={data.summary.total}/>
            <StatCard label="Completed"       value={data.summary.completed} sub={`${data.summary.completionRate}% completion rate`}/>
            <StatCard label="Avg time"        value={formatTime(data.summary.avgTime)}/>
            <StatCard label="Questions"       value={scenes.filter(s => s.type !== 'cover' && s.type !== 'exit').length}/>
          </div>
        )}

        {/* Tabs */}
        <div className="dash-tabs">
          <button className={'dash-tab' + (tab === 'results'   ? ' is-active' : '')} onClick={() => setTab('results')}>Results</button>
          <button className={'dash-tab' + (tab === 'responses' ? ' is-active' : '')} onClick={() => setTab('responses')}>
            Individual responses
            {data && <span className="dash-tab-count">{data.summary.total}</span>}
          </button>
          <button className={'dash-tab' + (tab === 'share'     ? ' is-active' : '')} onClick={() => setTab('share')}>Share &amp; Embed</button>
        </div>

        {loading && <div className="dash-loading">Loading results…</div>}
        {error   && <div className="dash-error">{error}</div>}

        {!loading && data && tab === 'results' && (
          <div className="dash-cards">
            {scenes.filter(s => s.type !== 'cover' && s.type !== 'exit').map(scene => (
              <SceneResultCard key={scene.id} scene={scene} answers={data.byScene[scene.id]?.answers || []}/>
            ))}
            {scenes.filter(s => s.type !== 'cover' && s.type !== 'exit').length === 0 && (
              <div className="dash-empty">This survey has no question scenes yet.</div>
            )}
          </div>
        )}

        {!loading && data && tab === 'responses' && (
          <ResponsesTable responses={data.responses}/>
        )}

        {tab === 'share' && survey && (
          <SharePanel survey={survey} onTogglePublicResults={handleTogglePublicResults}/>
        )}
      </div>
    </div>
  );
}
