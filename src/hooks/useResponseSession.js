import { useRef } from 'react';
import { supabase } from '../lib/supabase';
import { nanoid } from '../lib/nanoid.js';

// Manages one survey-taking session: creates a response row, saves answers
export function useResponseSession(surveyId) {
  const responseIdRef = useRef(null);
  const startedAtRef = useRef(null);

  async function startSession(respondentId, respondentEmail = null) {
    startedAtRef.current = Date.now();
    const { data, error } = await supabase
      .from('responses')
      .insert({
        survey_id: surveyId,
        respondent_id: respondentId,
        respondent_email: respondentEmail || null,
        status: 'in_progress',
      })
      .select('id')
      .single();
    if (error) { console.error('Failed to start session:', error.message); return; }
    responseIdRef.current = data.id;
  }

  async function saveAnswer(scene, value) {
    if (!responseIdRef.current) return;
    // Upsert so re-answering a scene overwrites the previous answer
    await supabase.from('response_answers').upsert({
      response_id: responseIdRef.current,
      survey_id: surveyId,
      scene_id: scene.id,
      scene_type: scene.type,
      value,
    }, { onConflict: 'response_id,scene_id' });
  }

  async function completeSession() {
    if (!responseIdRef.current) return;
    const timeTaken = startedAtRef.current ? Date.now() - startedAtRef.current : null;
    await supabase
      .from('responses')
      .update({ status: 'completed', completed_at: new Date().toISOString(), time_taken_ms: timeTaken })
      .eq('id', responseIdRef.current);
  }

  return { startSession, saveAnswer, completeSession };
}
