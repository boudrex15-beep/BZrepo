/**
 * Interactive scene renderer for the survey runner.
 * Uses the current theme's palette for colors but renders
 * fully interactive controls (clickable options, text inputs, sliders).
 */
import { useState, useEffect } from 'react';
import { THEME_PRESETS } from '../spec.js';

const BG_TINT_COLORS = {
  peach:    '#f3d4bd',
  blue:     '#c8d6ec',
  lavender: '#d6c5e8',
  sage:     '#c6dec3',
  gold:     '#ecd49a',
};

function getPalette(themePreset, styleOverrides = {}) {
  const t = THEME_PRESETS[themePreset];
  const base = { ...(t ? t.palette : THEME_PRESETS.cleanV2.palette) };

  // Apply background tint override
  if (styleOverrides.background && BG_TINT_COLORS[styleOverrides.background]) {
    base.bg = BG_TINT_COLORS[styleOverrides.background];
    // Lighten surface slightly to match the tint
    base.surface = BG_TINT_COLORS[styleOverrides.background] + '88';
  }

  // Apply accent color override
  if (styleOverrides.accent) {
    base.accent = styleOverrides.accent;
    base.accentSoft = styleOverrides.accent + '22';
  }

  return base;
}

// ── Shared shell ─────────────────────────────────────────────
function SceneShell({ palette, children, showProgress, progress, totalScenes, currentIndex }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: palette.bg, color: palette.text,
      display: 'flex', flexDirection: 'column', overflowY: 'auto',
    }}>
      {showProgress && (
        <div style={{ height: 3, background: palette.surface, flexShrink: 0 }}>
          <div style={{ height: '100%', background: palette.accent, width: `${progress}%`, transition: 'width 0.3s ease' }}/>
        </div>
      )}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '32px 28px 28px' }}>
        {children}
      </div>
    </div>
  );
}

function NextBtn({ palette, label = 'Continue', onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        marginTop: 24, width: '100%', padding: '16px 20px', borderRadius: 100,
        background: disabled ? palette.surface : palette.accent,
        color: disabled ? palette.text2 : palette.bg,
        border: 'none', fontWeight: 700, fontSize: 15, cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 0.15s',
      }}
    >{label}</button>
  );
}

// ── Scene renderers ───────────────────────────────────────────

function CoverScene({ scene, palette, onNext }) {
  return (
    <>
      {scene.content.eyebrow && (
        <div style={{ fontSize: 12, fontFamily: 'DM Mono', letterSpacing: '0.1em', textTransform: 'uppercase', color: palette.text2, marginBottom: 16 }}>{scene.content.eyebrow}</div>
      )}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.02em' }}>{scene.content.title || 'Welcome'}</div>
        {scene.content.body && (
          <div style={{ marginTop: 16, fontSize: 15, color: palette.text2, lineHeight: 1.6 }}>{scene.content.body}</div>
        )}
      </div>
      <button
        onClick={onNext}
        style={{
          width: '100%', padding: '18px 20px', borderRadius: 100,
          background: palette.accent, color: palette.bg,
          border: 'none', fontWeight: 700, fontSize: 16, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <span>{scene.content.subtitle || 'Begin survey'}</span>
        <span style={{ width: 28, height: 28, borderRadius: '50%', background: palette.bg, color: palette.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>→</span>
      </button>
    </>
  );
}

function MCQScene({ scene, palette, answer, onAnswer, onNext }) {
  const opts = scene.options || [];
  const selected = answer ?? null;
  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em' }}>{scene.content.title || 'Choose one'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2, lineHeight: 1.5 }}>{scene.content.body}</div>}
      <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {opts.map(o => {
          const isSelected = selected === o.id;
          return (
            <button key={o.id} onClick={() => onAnswer(o.id)} style={{
              padding: '14px 16px', borderRadius: 14, textAlign: 'left', cursor: 'pointer',
              background: isSelected ? palette.accent : palette.surface,
              color: isSelected ? palette.bg : palette.text,
              border: `2px solid ${isSelected ? palette.accent : palette.border}`,
              fontWeight: isSelected ? 700 : 400, fontSize: 14, transition: 'all 0.12s',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <span style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0, fontSize: 11, fontFamily: 'DM Mono',
                background: isSelected ? palette.bg : 'transparent',
                color: isSelected ? palette.accent : palette.text2,
                border: `1.5px solid ${isSelected ? 'transparent' : palette.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{o.id}</span>
              <div>
                <div>{o.label || 'Option'}</div>
                {o.sublabel && <div style={{ fontSize: 12, opacity: 0.75, marginTop: 1 }}>{o.sublabel}</div>}
              </div>
            </button>
          );
        })}
      </div>
      <NextBtn palette={palette} disabled={!selected && scene.validation?.required} onClick={onNext} />
    </>
  );
}

function YNScene({ scene, palette, answer, onAnswer, onNext }) {
  const opts = (scene.options?.length ? scene.options : [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]).slice(0, 2);
  const selected = answer ?? null;
  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em' }}>{scene.content.title || 'Yes or No?'}</div>
      {scene.content.body && <div style={{ marginTop: 10, fontSize: 14, color: palette.text2, lineHeight: 1.5 }}>{scene.content.body}</div>}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%' }}>
          {opts.map(o => {
            const isSelected = selected === o.id;
            return (
              <button key={o.id} onClick={() => { onAnswer(o.id); setTimeout(onNext, 300); }} style={{
                padding: '32px 12px', borderRadius: 18, cursor: 'pointer',
                background: isSelected ? palette.accent : palette.surface,
                color: isSelected ? palette.bg : palette.text,
                border: `2px solid ${isSelected ? palette.accent : palette.border}`,
                fontSize: 22, fontWeight: 800, transition: 'all 0.12s',
              }}>
                {o.label}
                {o.sublabel && <div style={{ fontSize: 12, fontWeight: 400, marginTop: 4, opacity: 0.75 }}>{o.sublabel}</div>}
              </button>
            );
          })}
        </div>
      </div>
      <NextBtn palette={palette} disabled={!selected && scene.validation?.required} onClick={onNext} />
    </>
  );
}

function getRatingSpec(scene) {
  const raw = scene.options?.[0];
  if (raw && typeof raw === 'object' && !raw.label) return raw;
  return { points: 10, anchors: ['', ''] };
}

function RatingScene({ scene, palette, answer, onAnswer, onNext }) {
  const spec = getRatingSpec(scene);
  const points = spec.points ?? 10;
  // For 11-point scale start at 0 (NPS style), otherwise 1
  const start = points === 11 ? 0 : 1;
  const numbers = Array.from({ length: points }, (_, i) => start + i);
  const selected = answer != null ? Number(answer) : null;
  const anchorLow  = spec.anchors?.[0] || scene.content?.subtitle || '';
  const anchorHigh = spec.anchors?.[1] || scene.content?.placeholder || '';
  // Use smaller buttons for larger scales
  const btnSize = points > 7 ? 38 : 46;

  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em' }}>{scene.content.title || 'Rate this'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2, lineHeight: 1.5 }}>{scene.content.body}</div>}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
        {selected != null && (
          <div style={{ textAlign: 'center', fontSize: 64, fontWeight: 800, letterSpacing: '-0.04em', color: palette.accent }}>{selected}</div>
        )}
        <div style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap' }}>
          {numbers.map(n => {
            const isSel = selected === n;
            return (
              <button key={n} onClick={() => onAnswer(n)} style={{
                width: btnSize, height: btnSize, borderRadius: 10,
                border: `2px solid ${isSel ? palette.accent : palette.border}`,
                background: isSel ? palette.accent : palette.surface,
                color: isSel ? palette.bg : palette.text,
                fontWeight: isSel ? 700 : 400, fontSize: 14, cursor: 'pointer', transition: 'all 0.1s',
              }}>{n}</button>
            );
          })}
        </div>
        {(anchorLow || anchorHigh) && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: palette.text2 }}>
            <span>{anchorLow}</span>
            <span>{anchorHigh}</span>
          </div>
        )}
      </div>
      <NextBtn palette={palette} disabled={selected == null && scene.validation?.required} onClick={onNext} />
    </>
  );
}

function TextScene({ scene, palette, answer, onAnswer, onNext }) {
  const val = answer ?? '';
  const minLen = scene.validation?.minLength || 0;
  const maxLen = scene.validation?.maxLength || 1000;
  const tooShort = scene.validation?.required && val.trim().length < Math.max(minLen, 1);
  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.01em' }}>{scene.content.title || 'Tell us more'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2, lineHeight: 1.5 }}>{scene.content.body}</div>}
      <textarea
        value={val}
        onChange={e => onAnswer(e.target.value)}
        placeholder={scene.content.placeholder || 'Type your answer…'}
        maxLength={maxLen}
        style={{
          marginTop: 20, flex: 1, minHeight: 130, padding: '14px 16px', borderRadius: 14,
          background: palette.surface, color: palette.text,
          border: `1.5px solid ${palette.border}`, fontSize: 15, lineHeight: 1.5,
          resize: 'none', outline: 'none', fontFamily: 'inherit',
        }}
      />
      {maxLen < 1000 && (
        <div style={{ marginTop: 6, fontSize: 11, color: palette.text2, textAlign: 'right' }}>{val.length}/{maxLen}</div>
      )}
      <NextBtn palette={palette} disabled={tooShort} onClick={onNext} label="Submit" />
    </>
  );
}

function SliderScene({ scene, palette, answer, onAnswer, onNext }) {
  const min = 0, max = 100;
  const val = answer != null ? Number(answer) : Math.round((max - min) / 2);
  useEffect(() => { if (answer == null) onAnswer(val); }, []);
  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{scene.content.title || 'Drag the slider'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2 }}>{scene.content.body}</div>}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}>
        <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, letterSpacing: '-0.04em', color: palette.accent }}>{val}</div>
        <input type="range" min={min} max={max} value={val} onChange={e => onAnswer(Number(e.target.value))}
          style={{ width: '100%', accentColor: palette.accent, height: 6, cursor: 'pointer' }}/>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: palette.text2 }}>
          <span>{scene.content.subtitle || String(min)}</span>
          <span>{scene.content.placeholder || String(max)}</span>
        </div>
      </div>
      <NextBtn palette={palette} onClick={onNext} />
    </>
  );
}

function RankingScene({ scene, palette, answer, onAnswer, onNext }) {
  const opts = scene.options || [];
  const [order, setOrder] = useState(() => answer || opts.map(o => o.id));
  const [dragging, setDragging] = useState(null);

  function handleDrop(targetId) {
    if (dragging == null || dragging === targetId) return;
    const newOrder = [...order];
    const from = newOrder.indexOf(dragging);
    const to = newOrder.indexOf(targetId);
    newOrder.splice(from, 1);
    newOrder.splice(to, 0, dragging);
    setOrder(newOrder);
    onAnswer(newOrder);
    setDragging(null);
  }

  const labelById = Object.fromEntries(opts.map(o => [o.id, o.label]));

  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{scene.content.title || 'Rank these'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2 }}>{scene.content.body}</div>}
      <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        {order.map((id, i) => (
          <div key={id}
            draggable
            onDragStart={() => setDragging(id)}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(id)}
            style={{
              padding: '14px 16px', borderRadius: 12, cursor: 'grab',
              background: palette.surface, border: `1.5px solid ${palette.border}`,
              display: 'flex', alignItems: 'center', gap: 12, fontSize: 14,
              opacity: dragging === id ? 0.4 : 1,
            }}>
            <span style={{ fontFamily: 'DM Mono', fontSize: 11, color: palette.accent, width: 18 }}>{i + 1}</span>
            <span style={{ flex: 1 }}>{labelById[id] || id}</span>
            <span style={{ color: palette.text2, fontSize: 18 }}>⠿</span>
          </div>
        ))}
      </div>
      <NextBtn palette={palette} onClick={onNext} />
    </>
  );
}

function MatrixScene({ scene, palette, answer, onAnswer, onNext }) {
  const rows = scene.options?.filter(o => o.row) || scene.options || [];
  const cols = scene.meta?.columns || ['Agree', 'Neutral', 'Disagree'];
  const current = answer || {};
  const allAnswered = rows.length > 0 && rows.every(r => current[r.id] != null);

  function setCell(rowId, col) {
    const next = { ...current, [rowId]: col };
    onAnswer(next);
  }

  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{scene.content.title || 'Rate each item'}</div>
      <div style={{ marginTop: 16, flex: 1, overflowY: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `1fr ${cols.map(() => '70px').join(' ')}`, gap: 6, fontSize: 12 }}>
          <div/>
          {cols.map(c => <div key={c} style={{ textAlign: 'center', fontFamily: 'DM Mono', fontSize: 10, color: palette.text2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{c}</div>)}
          {rows.map(r => (
            <>
              <div key={r.id + '_label'} style={{ fontSize: 13, paddingTop: 8 }}>{r.label}</div>
              {cols.map(c => {
                const isSel = current[r.id] === c;
                return (
                  <div key={r.id + c} style={{ display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
                    <button onClick={() => setCell(r.id, c)} style={{
                      width: 28, height: 28, borderRadius: '50%', cursor: 'pointer',
                      background: isSel ? palette.accent : palette.surface,
                      border: `2px solid ${isSel ? palette.accent : palette.border}`,
                      transition: 'all 0.1s',
                    }}/>
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
      <NextBtn palette={palette} disabled={scene.validation?.required && !allAnswered} onClick={onNext} />
    </>
  );
}

function MediaScene({ scene, palette, answer, onAnswer, onNext }) {
  const opts = scene.options || [];
  const selected = answer ?? null;
  return (
    <>
      {scene.content.eyebrow && <div style={{ fontSize: 11, fontFamily: 'DM Mono', letterSpacing: '0.1em', color: palette.text2, marginBottom: 10, textTransform: 'uppercase' }}>{scene.content.eyebrow}</div>}
      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{scene.content.title || 'Pick one'}</div>
      {scene.content.body && <div style={{ marginTop: 8, fontSize: 14, color: palette.text2 }}>{scene.content.body}</div>}
      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: 1 }}>
        {opts.slice(0, 4).map(o => {
          const isSel = selected === o.id;
          return (
            <button key={o.id} onClick={() => onAnswer(o.id)} style={{
              borderRadius: 14, overflow: 'hidden', cursor: 'pointer', padding: 0,
              border: `3px solid ${isSel ? palette.accent : 'transparent'}`, background: 'transparent',
              transition: 'border-color 0.12s',
            }}>
              {o.url ? (
                <img src={o.url} alt={o.label} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}/>
              ) : (
                <div style={{ background: palette.surface, border: `1px solid ${palette.border}`, aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: palette.text2 }}>{o.label || 'Option'}</div>
              )}
            </button>
          );
        })}
      </div>
      <NextBtn palette={palette} disabled={!selected && scene.validation?.required} onClick={onNext} />
    </>
  );
}

function ExitScene({ scene, palette }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
      <div style={{ fontSize: 56 }}>✓</div>
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>{scene.content.title || 'Thank you!'}</div>
      {scene.content.body && <div style={{ fontSize: 15, color: palette.text2, lineHeight: 1.6, maxWidth: 280 }}>{scene.content.body}</div>}
      {scene.content.subtitle && <div style={{ fontSize: 13, color: palette.text2, marginTop: 8 }}>{scene.content.subtitle}</div>}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────
const SCENE_COMPONENTS = { cover: CoverScene, mcq: MCQScene, yn: YNScene, rating: RatingScene, text: TextScene, slider: SliderScene, ranking: RankingScene, matrix: MatrixScene, media: MediaScene, exit: ExitScene };

export function InteractiveScene({ scene, themePreset, answer, onAnswer, onNext, onBack, progress, totalScenes, currentIndex }) {
  const palette = getPalette(themePreset, scene?.styleOverrides);
  const eyebrowTone = scene?.styleOverrides?.eyebrowTone || 'default';
  const Component = SCENE_COMPONENTS[scene.type];
  if (!Component) return <div style={{ padding: 32, color: palette.text2 }}>Scene type "{scene.type}" not yet supported.</div>;

  // Apply eyebrow tone to scene content before passing to component
  const sceneWithTone = eyebrowTone === 'hidden'
    ? { ...scene, content: { ...scene.content, eyebrow: '' } }
    : eyebrowTone === 'subtle'
    ? { ...scene, _eyebrowSubtle: true }
    : scene;

  const showProgress = scene.type !== 'cover' && scene.type !== 'exit';

  return (
    <SceneShell palette={palette} showProgress={showProgress} progress={progress} totalScenes={totalScenes} currentIndex={currentIndex}>
      <Component scene={sceneWithTone} palette={palette} answer={answer} onAnswer={onAnswer} onNext={onNext} onBack={onBack}/>
      {scene.type !== 'cover' && scene.type !== 'exit' && onBack && currentIndex > 0 && (
        <button onClick={onBack} style={{
          marginTop: 10, background: 'none', border: 'none', color: palette.text2,
          fontSize: 13, cursor: 'pointer', padding: '6px 0',
        }}>← Back</button>
      )}
    </SceneShell>
  );
}
