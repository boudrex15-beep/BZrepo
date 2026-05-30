/**
 * RunnerEngine manages the survey flow:
 * - which scene is current
 * - answers collected so far
 * - branching logic (Phase 4)
 * - auto-advance
 * - saving answers to Supabase
 */
import { useState, useEffect, useCallback } from 'react';
import { InteractiveScene } from './InteractiveScene.jsx';

export function RunnerEngine({ survey, isPreview = false, onComplete, sessionHooks }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [started, setStarted] = useState(false);

  const scenes = survey.scenes || [];
  const scene = scenes[sceneIdx];
  const progress = scenes.length > 1 ? Math.round((sceneIdx / (scenes.length - 1)) * 100) : 100;

  // Start the response session when the runner mounts (not in preview mode)
  useEffect(() => {
    if (!isPreview && sessionHooks && !started) {
      setStarted(true);
      sessionHooks.startSession();
    }
  }, []);

  const handleAnswer = useCallback((value) => {
    setAnswers(prev => ({ ...prev, [scene.id]: value }));
  }, [scene]);

  const handleNext = useCallback(async () => {
    const currentAnswer = answers[scene?.id];

    // Validate required fields
    if (scene?.validation?.required && (currentAnswer == null || currentAnswer === '')) return;

    // Save this answer (async, non-blocking)
    if (!isPreview && sessionHooks && scene?.type !== 'cover') {
      sessionHooks.saveAnswer(scene, currentAnswer ?? null);
    }

    // Check branching rules (Phase 4 — placeholder for now)
    const nextIdx = getNextSceneIdx(survey, sceneIdx, answers, scene, currentAnswer);

    if (nextIdx >= scenes.length) {
      // End of survey
      if (!isPreview && sessionHooks) await sessionHooks.completeSession();
      if (onComplete) onComplete(answers);
      setSceneIdx(scenes.length - 1); // Stay on last scene (exit)
    } else {
      setSceneIdx(nextIdx);
    }
  }, [scene, sceneIdx, answers, isPreview, sessionHooks, onComplete]);

  const handleBack = useCallback(() => {
    if (sceneIdx > 0) setSceneIdx(i => i - 1);
  }, [sceneIdx]);

  // Auto-advance
  useEffect(() => {
    if (!scene?.behavior?.autoAdvance) return;
    const delay = (scene.behavior.autoAdvanceDelay ?? 1.5) * 1000;
    const timer = setTimeout(handleNext, delay);
    return () => clearTimeout(timer);
  }, [scene?.id]);

  // Keyboard shortcuts
  useEffect(() => {
    if (scene?.behavior?.kbdShortcuts === false) return;

    function onKey(e) {
      // Don't fire shortcuts while typing in a text input
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

      const type = scene?.type;
      const opts = scene?.options || [];

      if (e.key === 'Enter') { handleNext(); return; }
      if ((e.key === 'ArrowLeft' || e.key === 'Backspace') && sceneIdx > 0) { handleBack(); return; }

      // MCQ / Media: A B C D ...
      if (type === 'mcq' || type === 'media') {
        const match = opts.find(o => o.id?.toUpperCase() === e.key.toUpperCase());
        if (match) { handleAnswer(match.id); return; }
      }

      // Yes/No: Y / N
      if (type === 'yn') {
        const yOpt = opts[0] || { id: 'yes' };
        const nOpt = opts[1] || { id: 'no' };
        if (e.key === 'y' || e.key === 'Y') { handleAnswer(yOpt.id); setTimeout(handleNext, 250); return; }
        if (e.key === 'n' || e.key === 'N') { handleAnswer(nOpt.id); setTimeout(handleNext, 250); return; }
      }

      // Rating / Slider: digit keys 1–9, 0 = 10
      if (type === 'rating' || type === 'slider') {
        if (e.key >= '1' && e.key <= '9') { handleAnswer(Number(e.key)); return; }
        if (e.key === '0') { handleAnswer(10); return; }
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene?.id, scene?.type, sceneIdx, handleAnswer, handleNext, handleBack]);

  if (!scene) return null;

  return (
    <InteractiveScene
      scene={scene}
      themePreset={survey.theme?.preset || 'cleanV2'}
      answer={answers[scene.id]}
      onAnswer={handleAnswer}
      onNext={handleNext}
      onBack={handleBack}
      progress={progress}
      totalScenes={scenes.length}
      currentIndex={sceneIdx}
    />
  );
}

// Evaluate branching rules; return next scene index
function getNextSceneIdx(survey, currentIdx, answers, scene, latestAnswer) {
  const rules = survey.logic?.rules || [];
  for (const rule of rules) {
    if (rule.if?.sceneId !== scene?.id) continue;
    const { operator, value } = rule.if;
    const ans = latestAnswer ?? answers[scene?.id];
    const numAns = Number(ans);
    const numVal = Number(value);
    let match = false;
    switch (operator) {
      case 'eq':       match = String(ans) === String(value); break;
      case 'neq':      match = String(ans) !== String(value); break;
      case 'gt':       match = numAns > numVal; break;
      case 'lt':       match = numAns < numVal; break;
      case 'gte':      match = numAns >= numVal; break;
      case 'lte':      match = numAns <= numVal; break;
      case 'contains': match = String(ans).toLowerCase().includes(String(value).toLowerCase()); break;
      default: break;
    }
    if (match) {
      const targetIdx = (survey.scenes || []).findIndex(s => s.id === rule.then?.goToSceneId);
      if (targetIdx >= 0) return targetIdx;
    }
  }
  return currentIdx + 1;
}
