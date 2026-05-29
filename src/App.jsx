import { useState, useRef, useEffect } from 'react';
import { THEME_PRESETS, newSurvey, newScene } from './spec.js';
import { PreviewCanvas, CanvasTools, CanvasOverlay } from './components/PreviewCanvas.jsx';
import { ScenesList } from './components/ScenesList.jsx';
import { Inspector } from './components/Inspector.jsx';
import { SchemaDrawer } from './components/SchemaDrawer.jsx';

const STORAGE_KEY = 'bz-authoring-wf-v1';

function loadSurvey() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function saveSurvey(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

function ThemeSwatch({ theme }) {
  const p = theme.palette;
  const overlay =
    p.bg === '#0a0a0a'
      ? 'radial-gradient(ellipse at 30% 25%, rgba(212,165,116,0.4), transparent 60%)'
      : p.bg === '#e7e3ff'
      ? 'radial-gradient(circle at 30% 30%, #ff3df0 0, transparent 50%), radial-gradient(circle at 70% 70%, #00cc88 0, transparent 50%)'
      : `radial-gradient(circle at 30% 30%, ${p.accentSoft}, transparent 70%)`;
  return (
    <div className="ed-theme-swatch" style={{ background: p.bg }}>
      <div style={{ position: 'absolute', inset: 0, background: overlay }}/>
      <div style={{ position: 'absolute', bottom: 5, left: 5, right: 5, display: 'flex', gap: 3 }}>
        {[p.text, p.accent, p.text2].map((c, i) => (
          <div key={i} style={{ flex: 1, height: 6, borderRadius: 2, background: c, border: '0.5px solid rgba(255,255,255,0.18)' }}/>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [survey, setSurvey] = useState(() => loadSurvey() || newSurvey({ name: 'Week in review' }));
  const [selectedSceneId, setSelectedSceneId] = useState(() => survey.scenes[0]?.id);
  const [tab, setTab] = useState('Content');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fitMode, setFitMode] = useState('fit');
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    setSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveSurvey({ ...survey, meta: { ...survey.meta, updatedAt: Date.now() } });
      setSaving(false);
    }, 300);
  }, [survey]);

  const sceneIdx = Math.max(0, survey.scenes.findIndex((s) => s.id === selectedSceneId));
  const scene = survey.scenes[sceneIdx];

  const updateScene = (next) => setSurvey((sv) => ({ ...sv, scenes: sv.scenes.map((s) => s.id === next.id ? next : s) }));
  const updateSurvey = (next) => setSurvey(next);
  const updateMeta = (k, v) => setSurvey((sv) => ({ ...sv, meta: { ...sv.meta, [k]: v } }));
  const setTheme = (preset) => setSurvey((sv) => ({ ...sv, theme: { ...sv.theme, preset } }));

  const addScene = (type) => {
    const insertAt = sceneIdx + 1;
    setSurvey((sv) => {
      const next = newScene(type, insertAt);
      const scenes = sv.scenes.slice();
      scenes.splice(insertAt, 0, next);
      scenes.forEach((s, i) => { s.order = i; });
      return { ...sv, scenes };
    });
    setTimeout(() => {
      setSurvey((sv) => {
        const s = sv.scenes[insertAt];
        if (s) setSelectedSceneId(s.id);
        return sv;
      });
    }, 0);
  };

  const deleteScene = (id) => {
    setSurvey((sv) => {
      const scenes = sv.scenes.filter((s) => s.id !== id);
      scenes.forEach((s, i) => { s.order = i; });
      return { ...sv, scenes };
    });
  };

  const reorder = (from, to) => {
    setSurvey((sv) => {
      const scenes = sv.scenes.slice();
      const [moved] = scenes.splice(from, 1);
      scenes.splice(to, 0, moved);
      scenes.forEach((s, i) => { s.order = i; });
      return { ...sv, scenes };
    });
  };

  return (
    <div className="ed-app">
      {/* TOP BAR */}
      <div className="ed-topbar">
        <div className="ed-top-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="ed-logo">b</div>
            <div className="ed-crumb">
              <span style={{ color: 'var(--ed-text-3)' }}>BlueZinc</span>
              <span style={{ color: 'var(--ed-text-4)' }}>/</span>
              <span>Surveys</span>
              <span style={{ color: 'var(--ed-text-4)' }}>/</span>
            </div>
            <input className="ed-name-input" value={survey.meta.name} onChange={(e) => updateMeta('name', e.target.value)} placeholder="Untitled survey"/>
            <div className="ed-pill" data-tone={survey.meta.status === 'published' ? 'ok' : 'warn'} style={{ marginLeft: 4 }}>
              <span className="ed-dot"/>
              {survey.meta.status === 'published' ? 'Published' : 'Draft'}
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ed-status" data-status={saving ? 'saving' : 'saved'}>
              <span className="ed-dot-status"/>
              {saving ? 'Saving…' : 'Saved'}
            </div>
            <button className="ed-btn" onClick={() => setDrawerOpen(true)}>
              <svg className="ed-ic" width="12" height="12" viewBox="0 0 13 13"><path d="M 2 3 H 11 M 2 6.5 H 11 M 2 10 H 11" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round"/></svg>
              Schema
            </button>
            <button className="ed-btn">
              <svg className="ed-ic" width="12" height="12" viewBox="0 0 13 13"><path d="M 2 6.5 H 11 M 8 3.5 L 11 6.5 L 8 9.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Preview
            </button>
            <button className="ed-btn">Share</button>
            <button className="ed-btn" data-variant="primary" onClick={() => updateMeta('status', survey.meta.status === 'published' ? 'draft' : 'published')}>
              {survey.meta.status === 'published' ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        </div>
      </div>

      {/* LEFT RAIL */}
      <div className="ed-left">
        <ScenesList
          scenes={survey.scenes}
          selectedId={selectedSceneId}
          onSelect={setSelectedSceneId}
          onAdd={addScene}
          onReorder={reorder}
          onDelete={(id) => { deleteScene(id); if (id === selectedSceneId) setSelectedSceneId(survey.scenes[0]?.id); }}
        />
      </div>

      {/* CANVAS */}
      <div className="ed-canvas">
        <div className="ed-canvas-grid"/>
        <CanvasTools scene={scene} scenes={survey.scenes} sceneIdx={sceneIdx} fitMode={fitMode} onChangeFit={setFitMode}
          onPrev={() => setSelectedSceneId(survey.scenes[Math.max(0, sceneIdx - 1)].id)}
          onNext={() => setSelectedSceneId(survey.scenes[Math.min(survey.scenes.length - 1, sceneIdx + 1)].id)}
        />
        <CanvasOverlay fitMode={fitMode} onChangeFit={setFitMode} onOpenSchema={() => setDrawerOpen(true)} onOpenPreview={() => {}}/>
        <div className="ed-canvas-stage">
          <PreviewCanvas scene={scene} themePreset={survey.theme.preset} fitMode={fitMode}/>
        </div>
      </div>

      {/* RIGHT RAIL */}
      <div className="ed-right">
        <Inspector scene={scene} update={updateScene} survey={survey} updateSurvey={updateSurvey} tab={tab} onTab={setTab}/>
      </div>

      {/* BOTTOM THEME DOCK */}
      <div className="ed-bottom">
        <div className="ed-bottom-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 12, borderRight: '1px solid var(--ed-border)', height: '100%' }}>
            <div className="ed-eyebrow" style={{ whiteSpace: 'nowrap' }}>Theme preset</div>
          </div>
          {Object.entries(THEME_PRESETS).map(([id, t]) => (
            <div key={id} className={'ed-theme-card' + (survey.theme.preset === id ? ' is-active' : '')} onClick={() => setTheme(id)}>
              <ThemeSwatch theme={t}/>
              <div>
                <div className="ed-theme-name">{t.name}</div>
                <div className="ed-theme-tagline">{t.tagline}</div>
              </div>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="ed-btn" data-size="sm">Customize theme…</button>
            <button className="ed-btn" data-size="sm">+ New preset</button>
          </div>
        </div>
      </div>

      {/* SCHEMA DRAWER */}
      <SchemaDrawer open={drawerOpen} survey={survey} scene={scene} onClose={() => setDrawerOpen(false)}/>
      {drawerOpen && <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', top: 52, right: 520, bottom: 88, left: 0, background: 'rgba(0,0,0,0.18)', zIndex: 99 }}/>}
    </div>
  );
}
