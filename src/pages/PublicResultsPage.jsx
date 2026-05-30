import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useDashboardData } from '../hooks/useDashboardData';
import { SceneResultCard } from '../dashboard/SceneResultCard';

export default function PublicResultsPage() {
  const { surveyId } = useParams();
  const [survey, setSurvey] = useState(null);
  const [allowed, setAllowed] = useState(null); // null=loading, true/false
  const { data, loading } = useDashboardData(surveyId);

  useEffect(() => {
    supabase
      .from('surveys')
      .select('id, name, slug, status, scenes, distribution')
      .eq('id', surveyId)
      .single()
      .then(({ data }) => {
        if (!data || data.status !== 'published') { setAllowed(false); return; }
        const dist = data.distribution || {};
        setAllowed(!!dist.publicResults);
        setSurvey(data);
      });
  }, [surveyId]);

  if (allowed === null || loading) return <Centered>Loading…</Centered>;
  if (allowed === false) return <Centered>These results are not public.</Centered>;

  const scenes = (survey?.scenes || []).filter(s => s.type !== 'cover' && s.type !== 'exit');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ed-bg)', fontFamily: 'Inter Tight, sans-serif' }}>
      {/* Header */}
      <div style={{ background: 'var(--ed-surface)', borderBottom: '1px solid var(--ed-border)', padding: '20px 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: 'var(--ed-text-3)', textTransform: 'uppercase', marginBottom: 6 }}>Survey results</div>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{survey?.name}</div>
          {data && (
            <div style={{ marginTop: 6, fontSize: 13, color: 'var(--ed-text-3)' }}>
              {data.summary.total} responses · {data.summary.completionRate}% completion rate
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {scenes.map(scene => (
          <SceneResultCard
            key={scene.id}
            scene={scene}
            answers={data?.byScene[scene.id]?.answers || []}
          />
        ))}
        {scenes.length === 0 && <Centered>No questions to display.</Centered>}
        <div style={{ textAlign: 'center', marginTop: 12, fontSize: 11, color: 'var(--ed-text-4)' }}>
          Powered by BlueZinc
        </div>
      </div>
    </div>
  );
}

function Centered({ children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter Tight, sans-serif', fontSize: 15, color: 'var(--ed-text-3)' }}>
      {children}
    </div>
  );
}
