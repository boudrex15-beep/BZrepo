import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useDashboardData(surveyId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!surveyId) return;
    load();
  }, [surveyId]);

  async function load() {
    setLoading(true);
    try {
      // Run all queries in parallel
      const [responsesResult, answersResult] = await Promise.all([
        supabase
          .from('responses')
          .select('id, respondent_id, started_at, completed_at, time_taken_ms, status')
          .eq('survey_id', surveyId)
          .order('started_at', { ascending: false }),
        supabase
          .from('response_answers')
          .select('scene_id, scene_type, value, response_id')
          .eq('survey_id', surveyId),
      ]);

      if (responsesResult.error) throw responsesResult.error;
      if (answersResult.error) throw answersResult.error;

      const responses = responsesResult.data || [];
      const answers = answersResult.data || [];

      // Summary stats
      const total = responses.length;
      const completed = responses.filter(r => r.status === 'completed').length;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      const timings = responses.filter(r => r.time_taken_ms).map(r => r.time_taken_ms);
      const avgTime = timings.length > 0 ? Math.round(timings.reduce((a, b) => a + b, 0) / timings.length) : null;

      // Aggregate answers per scene
      const byScene = {};
      for (const ans of answers) {
        if (!byScene[ans.scene_id]) byScene[ans.scene_id] = { scene_type: ans.scene_type, answers: [] };
        byScene[ans.scene_id].answers.push(ans.value);
      }

      setData({ responses, answers, summary: { total, completed, completionRate, avgTime }, byScene });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return { data, loading, error, reload: load };
}

export function formatTime(ms) {
  if (!ms) return '—';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}
