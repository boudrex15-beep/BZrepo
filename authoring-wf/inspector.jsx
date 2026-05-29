// ─────────────────────────────────────────────────────────────────────────────
// RIGHT RAIL — INSPECTOR
// Tabs: Content · Layout · Style · Logic · Data
// All inputs are bound to the selected scene (or, when no scene, the survey).
// ─────────────────────────────────────────────────────────────────────────────

const __SPEC2 = window.AuthoringSpec;

// ── Reusable field rows ─────────────────────────────────────────────────────
function FieldRow({ label, help, children, stack = false }) {
  return (
    <div style={{ marginBottom: 12 }}>
      {stack ? (
        <>
          <label className="ed-label">{label}</label>
          {children}
        </>
      ) : (
        <div className="ed-row">
          <label className="ed-label">{label}</label>
          {children}
        </div>
      )}
      {help && <div className="ed-help">{help}</div>}
    </div>
  );
}

function ToggleRow({ label, value, onChange, help }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label className="ed-label" style={{ marginBottom: 0 }}>{label}</label>
        <div className={'ed-toggle' + (value ? ' is-on' : '')} onClick={() => onChange(!value)}/>
      </div>
      {help && <div className="ed-help">{help}</div>}
    </div>
  );
}

function SegmentedRow({ label, value, options, onChange }) {
  return (
    <FieldRow label={label} stack>
      <div className="ed-seg" style={{ flexWrap: 'wrap' }}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return (
            <button key={v} className={'ed-seg-btn' + (value === v ? ' is-active' : '')} onClick={() => onChange(v)}>{l}</button>
          );
        })}
      </div>
    </FieldRow>
  );
}

// ── CONTENT tab ─────────────────────────────────────────────────────────────
function ContentTab({ scene, update }) {
  const updateContent = (k, v) => update({ ...scene, content: { ...scene.content, [k]: v } });

  return (
    <div className="ed-tab-body ed-scroll">
      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Copy</div></div>
        <FieldRow label="Eyebrow" stack>
          <input className="ed-input" value={scene.content.eyebrow || ''} onChange={(e) => updateContent('eyebrow', e.target.value)} placeholder="e.g. Question 1 · pick one"/>
        </FieldRow>
        <FieldRow label="Title" stack help="Question or scene title. Use *emphasis* for serif italic accents.">
          <textarea className="ed-input ed-textarea" value={scene.content.title || ''} onChange={(e) => updateContent('title', e.target.value)} placeholder="What's the question?"/>
        </FieldRow>
        <FieldRow label="Subtitle" stack>
          <input className="ed-input" value={scene.content.subtitle || ''} onChange={(e) => updateContent('subtitle', e.target.value)}/>
        </FieldRow>
        <FieldRow label="Body" stack help="Supporting text shown below the title.">
          <textarea className="ed-input ed-textarea" value={scene.content.body || ''} onChange={(e) => updateContent('body', e.target.value)} placeholder="Optional supporting text."/>
        </FieldRow>
        {scene.type === 'text' && (
          <FieldRow label="Placeholder" stack>
            <input className="ed-input" value={scene.content.placeholder || ''} onChange={(e) => updateContent('placeholder', e.target.value)} placeholder="e.g. Honestly, even just…"/>
          </FieldRow>
        )}
      </div>

      {(scene.type === 'mcq' || scene.type === 'yn' || scene.type === 'ranking' || scene.type === 'media') && (
        <OptionsEditor scene={scene} update={update}/>
      )}

      {scene.type === 'rating' && (
        <RatingEditor scene={scene} update={update}/>
      )}
    </div>
  );
}

function OptionsEditor({ scene, update }) {
  const opts = scene.options || [];
  const setOpt = (i, patch) => {
    const next = opts.slice();
    next[i] = { ...next[i], ...patch };
    update({ ...scene, options: next });
  };
  const addOpt = () => {
    const nextId = String.fromCharCode(65 + opts.length);   // A,B,C,…
    update({ ...scene, options: [...opts, { id: nextId, label: 'New option', sublabel: '' }] });
  };
  const removeOpt = (i) => update({ ...scene, options: opts.filter((_, j) => j !== i) });
  const moveOpt = (i, dir) => {
    const j = i + dir; if (j < 0 || j >= opts.length) return;
    const next = opts.slice();
    [next[i], next[j]] = [next[j], next[i]];
    update({ ...scene, options: next });
  };

  return (
    <div className="ed-section">
      <div className="ed-section-head">
        <div className="ed-section-title">Options ({opts.length})</div>
        <button className="ed-btn" data-size="sm" onClick={addOpt} disabled={opts.length >= 8}>+ Add</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {opts.map((o, i) => (
          <div key={i} style={{ border: '1px solid var(--ed-border)', borderRadius: 8, padding: 8, background: 'var(--ed-surface)' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
              <input
                className="ed-input"
                value={o.id || ''}
                onChange={(e) => setOpt(i, { id: e.target.value.slice(0, 4) })}
                style={{ width: 50, fontFamily: 'DM Mono', textAlign: 'center' }}
              />
              <input
                className="ed-input"
                value={o.label || ''}
                onChange={(e) => setOpt(i, { label: e.target.value })}
                placeholder="Label"
                style={{ flex: 1 }}
              />
              <button className="ed-btn" data-variant="ghost" data-size="sm" onClick={() => moveOpt(i, -1)} title="Up">↑</button>
              <button className="ed-btn" data-variant="ghost" data-size="sm" onClick={() => moveOpt(i, 1)} title="Down">↓</button>
              <button className="ed-btn" data-variant="ghost" data-size="sm" onClick={() => removeOpt(i)} title="Delete">✕</button>
            </div>
            <input
              className="ed-input"
              value={o.sublabel || ''}
              onChange={(e) => setOpt(i, { sublabel: e.target.value })}
              placeholder="Sub-label (optional)"
            />
          </div>
        ))}
        {opts.length === 0 && (
          <div className="ed-empty">No options yet. Add one to get started.</div>
        )}
      </div>
    </div>
  );
}

function RatingEditor({ scene, update }) {
  const spec = (scene.options && scene.options[0]) || { min: 1, max: 10, step: 1, anchors: ['', ''] };
  const setSpec = (patch) => update({ ...scene, options: [{ ...spec, ...patch }] });
  return (
    <div className="ed-section">
      <div className="ed-section-head"><div className="ed-section-title">Scale</div></div>
      <SegmentedRow
        label="Preset"
        value={`${spec.min}-${spec.max}`}
        options={[{ value: '1-5', label: '1–5' }, { value: '1-7', label: '1–7' }, { value: '1-10', label: '1–10' }, { value: '0-10', label: 'NPS' }]}
        onChange={(v) => { const [a, b] = v.split('-').map(Number); setSpec({ min: a, max: b }); }}
      />
      <div className="ed-row">
        <label className="ed-label">Anchors</label>
        <div style={{ display: 'flex', gap: 6 }}>
          <input className="ed-input" value={spec.anchors?.[0] || ''} onChange={(e) => setSpec({ anchors: [e.target.value, spec.anchors?.[1] || ''] })} placeholder="low"/>
          <input className="ed-input" value={spec.anchors?.[1] || ''} onChange={(e) => setSpec({ anchors: [spec.anchors?.[0] || '', e.target.value] })} placeholder="high"/>
        </div>
      </div>
    </div>
  );
}

// ── LAYOUT tab ──────────────────────────────────────────────────────────────
function LayoutTab({ scene, update }) {
  const variants = Object.entries(__SPEC2.TYPES.layoutVariant)
    .filter(([_, v]) => v.appliesTo.includes(scene.type));
  const updateLayout = (k, v) => update({ ...scene, layout: { ...scene.layout, [k]: v } });

  return (
    <div className="ed-tab-body ed-scroll">
      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Variant</div></div>
        {variants.length === 0 ? (
          <div className="ed-empty">No layout variants for this scene type. Theme default applies.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {variants.map(([id, v]) => (
              <label key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', border: `1px solid ${scene.layout.variant === id ? 'var(--ed-text)' : 'var(--ed-border)'}`, borderRadius: 8, cursor: 'pointer', background: 'var(--ed-surface)' }}>
                <input
                  type="radio"
                  checked={scene.layout.variant === id}
                  onChange={() => updateLayout('variant', id)}
                  style={{ accentColor: 'var(--ed-text)' }}
                />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{v.label}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--ed-text-3)', fontFamily: 'DM Mono' }}>{id}</div>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Alignment</div></div>
        <SegmentedRow
          label="Text align"
          value={scene.layout.alignment || 'left'}
          options={['left', 'center', 'right']}
          onChange={(v) => updateLayout('alignment', v)}
        />
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Progress chrome</div></div>
        <ToggleRow
          label="Show progress"
          value={scene.layout.showProgress ?? (scene.type !== 'cover' && scene.type !== 'exit')}
          onChange={(v) => updateLayout('showProgress', v)}
          help="Step dots, bar, or theme default."
        />
        <ToggleRow
          label="Show back arrow"
          value={scene.behavior?.allowBack ?? true}
          onChange={(v) => update({ ...scene, behavior: { ...scene.behavior, allowBack: v } })}
        />
      </div>
    </div>
  );
}

// ── STYLE tab ───────────────────────────────────────────────────────────────
function StyleTab({ scene, update }) {
  const updateStyle = (k, v) => update({ ...scene, styleOverrides: { ...scene.styleOverrides, [k]: v } });
  const swatches = [
    { id: null, label: 'Theme default', color: 'transparent' },
    { id: 'peach',    label: 'Peach',    color: '#f3d4bd' },
    { id: 'blue',     label: 'Soft blue', color: '#c8d6ec' },
    { id: 'lavender', label: 'Lavender', color: '#d6c5e8' },
    { id: 'sage',     label: 'Sage',     color: '#c6dec3' },
    { id: 'gold',     label: 'Gold',     color: '#ecd49a' },
  ];
  return (
    <div className="ed-tab-body ed-scroll">
      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Background tint</div></div>
        <FieldRow label="Override" stack help="Per-scene tint that overrides the theme's ambient default.">
          <div className="ed-swatch-row">
            {swatches.map((s) => (
              <div
                key={s.id || 'none'}
                className={'ed-swatch' + (scene.styleOverrides?.background === s.id ? ' is-active' : '')}
                onClick={() => updateStyle('background', s.id)}
                title={s.label}
                style={{
                  background: s.color,
                  position: 'relative',
                }}
              >
                {s.id === null && (
                  <svg width="22" height="22" viewBox="0 0 22 22" style={{ position: 'absolute', inset: 0 }}><line x1="2" y1="20" x2="20" y2="2" stroke="#c4bfb2" strokeWidth="1.5"/></svg>
                )}
              </div>
            ))}
          </div>
        </FieldRow>
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Accent override</div></div>
        <FieldRow label="Accent" stack help="Override theme accent for this scene only.">
          <div className="ed-swatch-row">
            {[null, '#2a5cd6', '#c75a36', '#d4a574', '#2f8d5b', '#ff3df0'].map((c) => (
              <div
                key={c || 'none'}
                className={'ed-swatch' + (scene.styleOverrides?.accent === c ? ' is-active' : '')}
                onClick={() => updateStyle('accent', c)}
                style={{ background: c || 'transparent', position: 'relative' }}
              >
                {c === null && <svg width="22" height="22" viewBox="0 0 22 22" style={{ position: 'absolute', inset: 0 }}><line x1="2" y1="20" x2="20" y2="2" stroke="#c4bfb2" strokeWidth="1.5"/></svg>}
              </div>
            ))}
          </div>
        </FieldRow>
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Eyebrow chip</div></div>
        <SegmentedRow
          label="Tone"
          value={scene.styleOverrides?.eyebrowTone || 'default'}
          options={['default', 'live', 'subtle', 'hidden']}
          onChange={(v) => updateStyle('eyebrowTone', v === 'default' ? null : v)}
        />
      </div>
    </div>
  );
}

// ── LOGIC tab ───────────────────────────────────────────────────────────────
function LogicTab({ scene, update, survey, updateSurvey }) {
  const updateBehavior = (k, v) => update({ ...scene, behavior: { ...scene.behavior, [k]: v } });
  const updateValidation = (k, v) => update({ ...scene, validation: { ...scene.validation, [k]: v } });

  return (
    <div className="ed-tab-body ed-scroll">
      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Validation</div></div>
        <ToggleRow label="Required" value={!!scene.validation?.required} onChange={(v) => updateValidation('required', v)}/>
        {scene.type === 'text' && (
          <>
            <FieldRow label="Min length" help="Minimum characters to enable submit.">
              <input className="ed-input" type="number" min="0" value={scene.validation?.minLength || 0} onChange={(e) => updateValidation('minLength', Number(e.target.value))}/>
            </FieldRow>
            <FieldRow label="Max length">
              <input className="ed-input" type="number" min="1" value={scene.validation?.maxLength || 280} onChange={(e) => updateValidation('maxLength', Number(e.target.value))}/>
            </FieldRow>
          </>
        )}
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Behavior</div></div>
        <ToggleRow label="Auto-advance" value={!!scene.behavior?.autoAdvance} onChange={(v) => updateBehavior('autoAdvance', v)} help="Skip the Continue tap after answering."/>
        {scene.behavior?.autoAdvance && (
          <FieldRow label="Delay (ms)">
            <input className="ed-input" type="number" min="0" step="50" value={scene.behavior?.autoAdvanceDelay || 600} onChange={(e) => updateBehavior('autoAdvanceDelay', Number(e.target.value))}/>
          </FieldRow>
        )}
        <ToggleRow label="Keyboard shortcuts" value={scene.behavior?.kbdShortcuts !== false} onChange={(v) => updateBehavior('kbdShortcuts', v)} help="A/B/C/D, Y/N, 1–10, ↵, ←/→"/>
      </div>

      <div className="ed-section">
        <div className="ed-section-head">
          <div className="ed-section-title">Branching <span className="ed-stub-tag">STUB</span></div>
        </div>
        <div className="ed-empty">
          Send respondents to a different scene based on this answer.<br/>
          <span style={{ fontFamily: 'DM Mono', fontSize: 10 }}>logic.rules: [{`{ when, op, value, goTo }`}]</span>
        </div>
      </div>
    </div>
  );
}

// ── DATA tab ────────────────────────────────────────────────────────────────
function DataTab({ scene, update, survey, updateSurvey }) {
  const updateLive = (k, v) => update({ ...scene, liveData: { ...scene.liveData, [k]: v } });
  return (
    <div className="ed-tab-body ed-scroll">
      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Live aggregate</div></div>
        <ToggleRow label="Show aggregate" value={!!scene.liveData?.showAggregate} onChange={(v) => updateLive('showAggregate', v)} help='Reveals "X% picked this" after answering.'/>
        <ToggleRow label="Show percentile" value={!!scene.liveData?.showPercentile} onChange={(v) => updateLive('showPercentile', v)} help='Adds "you’re in the Nth percentile" beneath rating.'/>
        <FieldRow label="Source" stack help="Where aggregates come from. Survey-level setting is the default.">
          <select className="ed-input" value={scene.liveData?.sourceId || ''} onChange={(e) => updateLive('sourceId', e.target.value || null)}>
            <option value="">— inherit from survey —</option>
            <option value="mock">Mock data</option>
            <option value="rest">REST endpoint</option>
            <option value="supabase">Supabase</option>
            <option value="firestore">Firestore</option>
          </select>
        </FieldRow>
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Survey-level data</div></div>
        <FieldRow label="Provider" stack>
          <select className="ed-input" value={survey.liveData.provider} onChange={(e) => updateSurvey({ ...survey, liveData: { ...survey.liveData, provider: e.target.value } })}>
            <option value="mock">Mock</option>
            <option value="rest">REST</option>
            <option value="supabase">Supabase</option>
            <option value="firestore">Firestore</option>
          </select>
        </FieldRow>
        <FieldRow label="Endpoint" stack>
          <input className="ed-input" value={survey.liveData.endpoint || ''} onChange={(e) => updateSurvey({ ...survey, liveData: { ...survey.liveData, endpoint: e.target.value } })} placeholder="https://api.example.com/agg"/>
        </FieldRow>
        <FieldRow label="Cache (s)">
          <input className="ed-input" type="number" min="0" value={survey.liveData.cacheSec} onChange={(e) => updateSurvey({ ...survey, liveData: { ...survey.liveData, cacheSec: Number(e.target.value) } })}/>
        </FieldRow>
      </div>

      <div className="ed-section">
        <div className="ed-section-head"><div className="ed-section-title">Distribution</div></div>
        <FieldRow label="Short link" stack>
          <input className="ed-input" value={survey.distribution.shortLink || ''} onChange={(e) => updateSurvey({ ...survey, distribution: { ...survey.distribution, shortLink: e.target.value } })} placeholder="bzn.cc/abc123"/>
        </FieldRow>
        <ToggleRow label="Allow embed" value={survey.distribution.embedAllowed} onChange={(v) => updateSurvey({ ...survey, distribution: { ...survey.distribution, embedAllowed: v } })}/>
      </div>
    </div>
  );
}

// ── Inspector shell ─────────────────────────────────────────────────────────
function Inspector({ scene, update, survey, updateSurvey, tab, onTab }) {
  if (!scene) {
    return (
      <div style={{ padding: 18 }}>
        <div className="ed-eyebrow" style={{ marginBottom: 10 }}>Inspector</div>
        <div className="ed-empty">Select a scene to edit.</div>
      </div>
    );
  }

  const sceneMeta = __SPEC2.TYPES.scene[scene.type];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '12px 16px 10px', borderBottom: '1px solid var(--ed-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="ed-eyebrow">{sceneMeta?.label || scene.type}</div>
          <div className="ed-pill ed-mono" style={{ fontSize: 9.5 }}>id: {scene.id}</div>
        </div>
        <div style={{ marginTop: 4, fontSize: 13.5, fontWeight: 600, color: 'var(--ed-text)', lineHeight: 1.2 }}>
          {scene.content.title || <span style={{ color: 'var(--ed-text-3)' }}>Untitled scene</span>}
        </div>
      </div>

      {/* Tabs */}
      <div className="ed-tabs">
        {['Content', 'Layout', 'Style', 'Logic', 'Data'].map((t) => (
          <button key={t} className={'ed-tab' + (tab === t ? ' is-active' : '')} onClick={() => onTab(t)}>{t}</button>
        ))}
      </div>

      {/* Body */}
      {tab === 'Content' && <ContentTab scene={scene} update={update}/>}
      {tab === 'Layout' && <LayoutTab scene={scene} update={update}/>}
      {tab === 'Style' && <StyleTab scene={scene} update={update}/>}
      {tab === 'Logic' && <LogicTab scene={scene} update={update} survey={survey} updateSurvey={updateSurvey}/>}
      {tab === 'Data' && <DataTab scene={scene} update={update} survey={survey} updateSurvey={updateSurvey}/>}
    </div>
  );
}

Object.assign(window, { Inspector });
