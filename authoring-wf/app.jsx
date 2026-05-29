// ─────────────────────────────────────────────────────────────────────────────
// AUTHORING WIREFRAME — main app
// Wires together: TopBar · ScenesList · PreviewCanvas · Inspector · ThemeDock
// State is held here (single Survey object). LocalStorage persists.
// ─────────────────────────────────────────────────────────────────────────────

const __S = window.AuthoringSpec;
const STORAGE_KEY = 'bz-authoring-wf-v1';

function loadSurvey() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function saveSurvey(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
}

function App() {
  const [survey, setSurvey] = React.useState(() => loadSurvey() || __S.newSurvey({ name: 'Week in review' }));
  const [selectedSceneId, setSelectedSceneId] = React.useState(() => survey.scenes[0]?.id);
  const [tab, setTab] = React.useState('Content');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [fitMode, setFitMode] = React.useState('fit');
  const [saving, setSaving] = React.useState(false);
  const saveTimer = React.useRef(null);

  // Persist on changes (debounced)
  React.useEffect(() => {
    setSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveSurvey({ ...survey, meta: { ...survey.meta, updatedAt: Date.now() } });
      setSaving(false);
    }, 300);
  }, [survey]);

  const sceneIdx = Math.max(0, survey.scenes.findIndex((s) => s.id === selectedSceneId));
  const scene = survey.scenes[sceneIdx];

  // ── Mutators ──────────────────────────────────────────────────────────────
  const updateScene = (next) => {
    setSurvey((sv) => ({ ...sv, scenes: sv.scenes.map((s) => s.id === next.id ? next : s) }));
  };
  const updateSurvey = (next) => setSurvey(next);

  const addScene = (type) => {
    const insertAt = sceneIdx + 1;
    setSurvey((sv) => {
      const next = __S.newScene(type, insertAt);
      const scenes = sv.scenes.slice();
      scenes.splice(insertAt, 0, next);
      scenes.forEach((s, i) => s.order = i);
      return { ...sv, scenes };
    });
    // Defer selection to next tick so the new scene exists
    setTimeout(() => {
      setSurvey((sv) => {
        const newScene = sv.scenes[insertAt];
        if (newScene) setSelectedSceneId(newScene.id);
        return sv;
      });
    }, 0);
  };

  const deleteScene = (id) => {
    setSurvey((sv) => {
      const scenes = sv.scenes.filter((s) => s.id !== id);
      scenes.forEach((s, i) => s.order = i);
      return { ...sv, scenes };
    });
  };

  const reorder = (from, to) => {
    setSurvey((sv) => {
      const scenes = sv.scenes.slice();
      const [moved] = scenes.splice(from, 1);
      scenes.splice(to, 0, moved);
      scenes.forEach((s, i) => s.order = i);
      return { ...sv, scenes };
    });
  };

  const setTheme = (preset) => {
    setSurvey((sv) => ({ ...sv, theme: { ...sv.theme, preset } }));
  };

  const updateMeta = (k, v) => setSurvey((sv) => ({ ...sv, meta: { ...sv.meta, [k]: v } }));

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="ed-app">
      {/* ─── TOP BAR ─────────────────────────────────────────────────── */}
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
            <input
              className="ed-name-input"
              value={survey.meta.name}
              onChange={(e) => updateMeta('name', e.target.value)}
              placeholder="Untitled survey"
            />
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

      {/* ─── LEFT RAIL ───────────────────────────────────────────────── */}
      <div className="ed-left">
        <ScenesList
          scenes={survey.scenes}
          selectedId={selectedSceneId}
          onSelect={setSelectedSceneId}
          onAdd={addScene}
          onReorder={reorder}
          onDelete={(id) => {
            deleteScene(id);
            if (id === selectedSceneId) setSelectedSceneId(survey.scenes[0]?.id);
          }}
        />
      </div>

      {/* ─── CANVAS ──────────────────────────────────────────────────── */}
      <div className="ed-canvas">
        <div className="ed-canvas-grid"/>
        <CanvasTools
          themePreset={survey.theme.preset}
          scene={scene}
          scenes={survey.scenes}
          sceneIdx={sceneIdx}
          fitMode={fitMode}
          onChangeFit={setFitMode}
          onPrev={() => { const i = Math.max(0, sceneIdx - 1); setSelectedSceneId(survey.scenes[i].id); }}
          onNext={() => { const i = Math.min(survey.scenes.length - 1, sceneIdx + 1); setSelectedSceneId(survey.scenes[i].id); }}
        />
        <CanvasOverlay
          themePreset={survey.theme.preset}
          fitMode={fitMode}
          onChangeFit={setFitMode}
          onOpenSchema={() => setDrawerOpen(true)}
          onOpenPreview={() => {
            // Map preset → existing prototype file
            const target = survey.theme.preset === 'cinematic' ? 'Cinematic Prototype.html'
                          : survey.theme.preset === 'cleanV2' ? 'Clean Prototype v2.html'
                          : null;
            if (target) window.open(target, '_blank');
          }}
        />
        <div className="ed-canvas-stage">
          <PreviewCanvas
            scene={scene}
            themePreset={survey.theme.preset}
            fitMode={fitMode}
            onChangeFit={setFitMode}
          />
        </div>
      </div>

      {/* ─── RIGHT RAIL ──────────────────────────────────────────────── */}
      <div className="ed-right">
        <Inspector
          scene={scene}
          update={updateScene}
          survey={survey}
          updateSurvey={updateSurvey}
          tab={tab}
          onTab={setTab}
        />
      </div>

      {/* ─── BOTTOM THEME DOCK ───────────────────────────────────────── */}
      <div className="ed-bottom">
        <div className="ed-bottom-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 12, borderRight: '1px solid var(--ed-border)', height: '100%' }}>
            <div className="ed-eyebrow" style={{ whiteSpace: 'nowrap' }}>Theme preset</div>
          </div>
          {Object.entries(__S.THEME_PRESETS).map(([id, t]) => {
            const isActive = survey.theme.preset === id;
            return (
              <div
                key={id}
                className={'ed-theme-card' + (isActive ? ' is-active' : '')}
                onClick={() => setTheme(id)}
              >
                <ThemeSwatch theme={t}/>
                <div>
                  <div className="ed-theme-name">{t.name}</div>
                  <div className="ed-theme-tagline">{t.tagline}</div>
                </div>
              </div>
            );
          })}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="ed-btn" data-size="sm">Customize theme…</button>
            <button className="ed-btn" data-size="sm">+ New preset</button>
          </div>
        </div>
      </div>

      {/* Schema drawer (overlay) */}
      <SchemaDrawer open={drawerOpen} survey={survey} scene={scene} onClose={() => setDrawerOpen(false)}/>

      {/* Backdrop when drawer open */}
      {drawerOpen && <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', top: 52, right: 520, bottom: 88, left: 0, background: 'rgba(0,0,0,0.18)', zIndex: 99 }}/>}
    </div>
  );
}

// ── Small swatch component used in theme dock ──────────────────────────────
function ThemeSwatch({ theme }) {
  const p = theme.palette;
  return (
    <div className="ed-theme-swatch" style={{ background: p.bg }}>
      <div style={{ position: 'absolute', inset: 0,
        background:
          p.bg === '#0a0a0a'
            ? 'radial-gradient(ellipse at 30% 25%, rgba(212,165,116,0.4), transparent 60%)'
            : p.bg === '#e7e3ff'
            ? 'radial-gradient(circle at 30% 30%, #ff3df0 0, transparent 50%), radial-gradient(circle at 70% 70%, #00cc88 0, transparent 50%)'
            : 'radial-gradient(circle at 30% 30%, ' + p.accentSoft + ', transparent 70%)',
      }}/>
      <div style={{ position: 'absolute', bottom: 5, left: 5, right: 5, display: 'flex', gap: 3 }}>
        {[p.text, p.accent, p.text2].map((c, i) => (
          <div key={i} style={{ flex: 1, height: 6, borderRadius: 2, background: c, border: '0.5px solid rgba(255,255,255,0.18)' }}/>
        ))}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
