import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useSurvey(surveyId) {
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  // Load survey from Supabase on mount
  useEffect(() => {
    if (!surveyId || surveyId === 'test') {
      // Fallback: load from localStorage for the legacy /editor/test route
      try {
        const raw = localStorage.getItem('bz-authoring-wf-v1');
        if (raw) setSurvey(dbRowToSurvey(JSON.parse(raw)));
      } catch {}
      setLoading(false);
      return;
    }

    setLoading(true);
    supabase
      .from('surveys')
      .select('*')
      .eq('id', surveyId)
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setSurvey(dbRowToSurvey(data));
        setLoading(false);
      });
  }, [surveyId]);

  // Debounced save back to Supabase
  const save = useCallback((updatedSurvey) => {
    setSurvey(updatedSurvey);
    setSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      if (!surveyId || surveyId === 'test') {
        // Legacy localStorage fallback
        try { localStorage.setItem('bz-authoring-wf-v1', JSON.stringify(updatedSurvey)); } catch {}
        setSaving(false);
        return;
      }
      const { error } = await supabase
        .from('surveys')
        .update(surveyToDbRow(updatedSurvey))
        .eq('id', surveyId);
      if (error) console.error('Save failed:', error.message);
      setSaving(false);
    }, 500);
  }, [surveyId]);

  return { survey, setSurvey: save, loading, error, saving };
}

// ── Shape converters ─────────────────────────────────────────

// Convert a Supabase DB row → the survey object shape the editor expects
function dbRowToSurvey(row) {
  // If it's already in the app's native shape (from localStorage), return as-is
  if (row.meta) return row;

  return {
    meta: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      status: row.status,
      locale: 'en',
      createdAt: new Date(row.created_at).getTime(),
      updatedAt: new Date(row.updated_at).getTime(),
      estimatedMinutes: 2,
    },
    theme: {
      preset: row.theme_preset || 'cleanV2',
      overrides: row.theme_overrides || {},
    },
    scenes: row.scenes || [],
    logic: row.logic || { rules: [] },
    distribution: row.distribution || {},
    analytics: { provider: 'none', events: [] },
  };
}

// Convert the editor's survey shape → Supabase DB row fields
function surveyToDbRow(survey) {
  return {
    name: survey.meta.name,
    slug: survey.meta.slug,
    status: survey.meta.status,
    theme_preset: survey.theme.preset,
    scenes: survey.scenes,
    logic: survey.logic,
    distribution: survey.distribution,
    theme_overrides: survey.theme.overrides || {},
  };
}
