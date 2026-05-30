import Papa from 'papaparse';

/**
 * Build a flat row per answer, joined with scene metadata from the survey.
 * Columns: response_id, respondent_id, respondent_email, started_at,
 *          completed_at, time_taken_ms, status,
 *          scene_order, scene_type, scene_title, scene_eyebrow, value
 */
export function buildExportRows(responses, answers, scenes) {
  const sceneMap = Object.fromEntries(
    (scenes || []).map(s => [s.id, s])
  );
  const responseMap = Object.fromEntries(
    (responses || []).map(r => [r.id, r])
  );

  return answers.map(a => {
    const r = responseMap[a.response_id] || {};
    const s = sceneMap[a.scene_id] || {};
    return {
      response_id:      r.id || a.response_id,
      respondent_id:    r.respondent_id || '',
      respondent_email: r.respondent_email || '',
      started_at:       r.started_at || '',
      completed_at:     r.completed_at || '',
      time_taken_ms:    r.time_taken_ms ?? '',
      status:           r.status || '',
      scene_order:      (s.order ?? '') + 1,
      scene_id:         a.scene_id,
      scene_type:       a.scene_type,
      scene_title:      s.content?.title || '',
      scene_eyebrow:    s.content?.eyebrow || '',
      value:            typeof a.value === 'object' ? JSON.stringify(a.value) : String(a.value ?? ''),
    };
  });
}

export function downloadCSV(rows, filename = 'responses.csv') {
  const csv = Papa.unparse(rows);
  triggerDownload(csv, filename, 'text/csv');
}

export function downloadJSON(responses, answers, scenes, filename = 'responses.json') {
  const payload = {
    exported_at: new Date().toISOString(),
    responses,
    answers,
  };
  triggerDownload(JSON.stringify(payload, null, 2), filename, 'application/json');
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
