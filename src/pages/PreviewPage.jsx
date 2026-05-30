import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { RunnerEngine } from '../runner/RunnerEngine.jsx';

export default function PreviewPage() {
  const { surveyId } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('surveys')
      .select('*')
      .eq('id', surveyId)
      .single()
      .then(({ data }) => {
        if (data) setSurvey({
          meta: { id: data.id, name: data.name, slug: data.slug, status: data.status },
          theme: { preset: data.theme_preset || 'cleanV2', overrides: data.theme_overrides || {} },
          scenes: data.scenes || [],
          logic: data.logic || { rules: [] },
        });
        setLoading(false);
      });
  }, [surveyId]);

  if (loading) return <div style={centeredStyle}>Loading preview…</div>;
  if (!survey)  return <div style={centeredStyle}>Survey not found.</div>;

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111' }}>
      {/* Preview banner */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: '#2a5cd6', color: '#fff', textAlign: 'center',
        padding: '10px 16px', fontSize: 13, fontWeight: 600,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
      }}>
        <span>👁 Preview mode — responses are not saved</span>
        <button onClick={() => navigate(`/editor/${surveyId}`)} style={{
          background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)',
          color: '#fff', borderRadius: 6, padding: '4px 12px', fontSize: 12, cursor: 'pointer',
        }}>← Back to editor</button>
      </div>
      <div style={{ position: 'relative', width: 390, height: 844, maxHeight: 'calc(100dvh - 44px)', maxWidth: '100vw', overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.7)', borderRadius: window.innerWidth > 500 ? 40 : 0, marginTop: 44 }}>
        <RunnerEngine survey={survey} isPreview={true} onComplete={() => {}}/>
      </div>
    </div>
  );
}

const centeredStyle = {
  position: 'fixed', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'Inter Tight, sans-serif', fontSize: 16, color: '#1a1a18', background: '#f7f6f3',
};
