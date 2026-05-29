// ─────────────────────────────────────────────────────────────────────────────
// LEFT RAIL — SCENE LIST
// Vertical list of survey scenes. Click to select. Drag handle reorders.
// "+ Add scene" opens a type picker. Right-click stub for duplicate/skip.
// ─────────────────────────────────────────────────────────────────────────────

const __SPEC = window.AuthoringSpec;

function SceneCard({ scene, idx, isSelected, onSelect, onDragStart, onDragOver, onDrop, onDelete }) {
  const meta = __SPEC.TYPES.scene[scene.type] || { glyph: '?', label: scene.type };
  const tags = [];
  if (scene.validation?.required) tags.push('required');
  if (scene.behavior?.autoAdvance) tags.push('auto');
  if (scene.liveData?.showAggregate) tags.push('live data');
  if ((scene.options || []).length > 0 && (scene.type === 'mcq' || scene.type === 'media')) tags.push(`${scene.options.length} options`);
  return (
    <div
      className={'ed-scene-card' + (isSelected ? ' is-selected' : '')}
      draggable
      onDragStart={(e) => onDragStart(idx, e)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(idx, e); }}
      onDrop={(e) => { e.preventDefault(); onDrop(idx, e); }}
      onClick={onSelect}
    >
      <div className="ed-scene-handle" title="Drag to reorder">
        <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="2" cy="3" r="1.2"/><circle cx="8" cy="3" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="8" cy="7" r="1.2"/><circle cx="2" cy="11" r="1.2"/><circle cx="8" cy="11" r="1.2"/></svg>
      </div>
      <div className="ed-scene-num">{String(idx + 1).padStart(2, '0')}</div>
      <div className="ed-scene-type">{meta.label}</div>
      <div className="ed-scene-title">
        {scene.content.title || <span style={{ color: 'var(--ed-text-3)' }}>Untitled</span>}
      </div>
      {tags.length > 0 && (
        <div className="ed-scene-meta">
          {tags.map((t, i) => (
            <React.Fragment key={t}>
              {i > 0 && <span className="ed-dot-sm"/>}
              <span>{t}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

function AddScenePicker({ onPick, onClose }) {
  const types = Object.entries(__SPEC.TYPES.scene);
  return (
    <div style={{
      position: 'absolute', top: 50, left: 14, right: 14, zIndex: 20,
      background: 'var(--ed-surface)',
      border: '1px solid var(--ed-border)',
      borderRadius: 10,
      boxShadow: 'var(--ed-shadow-md)',
      padding: 8,
    }}>
      <div style={{ padding: '4px 6px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="ed-eyebrow">Add scene</div>
        <button className="ed-btn" data-variant="ghost" data-size="sm" onClick={onClose}>✕</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {types.map(([id, meta]) => (
          <button
            key={id}
            className="ed-btn"
            data-size="sm"
            onClick={() => onPick(id)}
            style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '8px 10px', height: 'auto', gap: 2, textAlign: 'left' }}
          >
            <div style={{ fontWeight: 600, fontSize: 12 }}>{meta.glyph} &nbsp; {meta.label}</div>
            <div style={{ fontSize: 10.5, color: 'var(--ed-text-3)', fontWeight: 400 }}>{meta.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ScenesList({ scenes, selectedId, onSelect, onAdd, onReorder, onDelete }) {
  const [adding, setAdding] = React.useState(false);
  const dragFromRef = React.useRef(null);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div className="ed-left-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="ed-eyebrow">Scenes</div>
          <div className="ed-pill ed-mono" style={{ padding: '1px 6px', fontSize: 10 }}>{scenes.length}</div>
        </div>
        <button className="ed-btn" data-size="sm" onClick={() => setAdding(true)}>+ Add</button>
      </div>

      {adding && <AddScenePicker onPick={(t) => { onAdd(t); setAdding(false); }} onClose={() => setAdding(false)}/>}

      <div className="ed-scroll" style={{ flex: 1, padding: '0 0 12px' }}>
        {scenes.map((s, i) => (
          <SceneCard
            key={s.id}
            scene={s}
            idx={i}
            isSelected={s.id === selectedId}
            onSelect={() => onSelect(s.id)}
            onDragStart={(from) => { dragFromRef.current = from; }}
            onDragOver={() => {}}
            onDrop={(to) => {
              const from = dragFromRef.current;
              if (from != null && from !== to) onReorder(from, to);
              dragFromRef.current = null;
            }}
            onDelete={() => onDelete(s.id)}
          />
        ))}

        {/* Footer: linear/conditional flow toggle (stub) */}
        <div style={{ marginTop: 14, padding: '12px 14px 0', borderTop: '1px solid var(--ed-border)' }}>
          <div className="ed-eyebrow" style={{ marginBottom: 8 }}>Flow</div>
          <div className="ed-seg">
            <button className="ed-seg-btn is-active">Linear</button>
            <button className="ed-seg-btn">Branched</button>
          </div>
          <div className="ed-help" style={{ marginTop: 6 }}>
            Branched routes scenes based on previous answers.
            <span className="ed-stub-tag" style={{ marginLeft: 6 }}>STUB</span>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ScenesList });
