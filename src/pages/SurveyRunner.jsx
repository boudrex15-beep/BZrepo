import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { RunnerEngine } from '../runner/RunnerEngine.jsx';
import { useResponseSession } from '../hooks/useResponseSession.js';
import { nanoid } from '../lib/nanoid.js';

const RESPONDENT_KEY = 'bz-respondent-id';

function getRespondentId() {
  let id = localStorage.getItem(RESPONDENT_KEY);
  if (!id) { id = nanoid(); localStorage.setItem(RESPONDENT_KEY, id); }
  return id;
}

export default function SurveyRunner() {
  const { slug } = useParams();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const respondentId = getRespondentId();
  const session = useResponseSession(survey?.meta?.id);

  useEffect(() => {
    supabase
      .from('surveys')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setError('Survey not found or not published.');
        } else {
          // Convert DB row to the shape RunnerEngine expects
          setSurvey({
            meta: { id: data.id, name: data.name, slug: data.slug, status: data.status },
            theme: { preset: data.theme_preset || 'cleanV2', overrides: data.theme_overrides || {} },
            scenes: data.scenes || [],
            logic: data.logic || { rules: [] },
            distribution: data.distribution || {},
          });
        }
        setLoading(false);
      });
  }, [slug]);

  const sessionHooks = {
    startSession: () => session.startSession(respondentId),
    saveAnswer: (scene, value) => session.saveAnswer(scene, value),
    completeSession: () => session.completeSession(),
  };

  if (loading) return <div style={centeredStyle}>Loading…</div>;
  if (error)   return <div style={{ ...centeredStyle, color: '#c0392b' }}>{error}</div>;
  if (done)    return <CompletionScreen survey={survey}/>;

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111' }}>
      <div style={{ position: 'relative', width: 390, height: 844, maxHeight: '100dvh', maxWidth: '100vw', overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.7)', borderRadius: window.innerWidth > 500 ? 40 : 0 }}>
        <RunnerEngine
          survey={survey}
          isPreview={false}
          sessionHooks={sessionHooks}
          onComplete={() => setDone(true)}
        />
      </div>
    </div>
  );
}

function CompletionScreen({ survey }) {
  const lastScene = survey.scenes[survey.scenes.length - 1];
  // If the last scene is an exit scene, it was already shown by the engine.
  // This screen fires after the exit scene's "Next" is clicked.
  return (
    <div style={{ ...centeredStyle, flexDirection: 'column', gap: 16, background: '#f7f6f3' }}>
      <div style={{ fontSize: 48 }}>✓</div>
      <div style={{ fontSize: 22, fontWeight: 700 }}>All done!</div>
      <div style={{ fontSize: 14, color: '#57544c' }}>Thanks for completing "{survey.meta.name}".</div>
    </div>
  );
}

const centeredStyle = {
  position: 'fixed', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'Inter Tight, sans-serif', fontSize: 16, color: '#1a1a18', background: '#f7f6f3',
};
