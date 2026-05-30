import { useState, useEffect, useRef } from 'react';
import { ThemeRenderers } from '../themes.jsx';

const BG_TINT_COLORS = {
  peach:    '#f3d4bd',
  blue:     '#c8d6ec',
  lavender: '#d6c5e8',
  sage:     '#c6dec3',
  gold:     '#ecd49a',
};

// Dark themes need a different blend approach
const DARK_PRESETS = new Set(['cinematic']);

export function PreviewCanvas({ scene, themePreset, fitMode = 'fit', sceneIndex = 0, totalScenes = 1 }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const recalc = () => {
      const w = wrapRef.current?.parentElement?.clientWidth  || window.innerWidth  - 248 - 348;
      const h = wrapRef.current?.parentElement?.clientHeight || window.innerHeight - 52  - 88;
      const sx = (w - 80) / 360;
      const sy = (h - 80) / 778;
      const s = fitMode === '100' ? 1 : Math.min(1, Math.min(sx, sy));
      setScale(Math.max(0.4, s));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    if (wrapRef.current?.parentElement) ro.observe(wrapRef.current.parentElement);
    window.addEventListener('resize', recalc);
    return () => { window.removeEventListener('resize', recalc); ro.disconnect(); };
  }, [fitMode]);

  const renderer = ThemeRenderers[themePreset];
  const sceneRenderer = renderer && renderer[scene?.type];
  // Annotate scene with position context so renderers can show accurate counters
  const sceneWithContext = scene ? { ...scene, _sceneIndex: sceneIndex, _totalScenes: totalScenes } : scene;
  const overrides = scene?.styleOverrides || {};
  const tintColor = overrides.background ? BG_TINT_COLORS[overrides.background] : null;
  const accentColor = overrides.accent || null;
  const isDark = DARK_PRESETS.has(themePreset);

  return (
    <div ref={wrapRef} style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
      <div className="ed-phone-frame">
        <div className="ed-phone-screen">
          <div className="ed-phone-island"/>
          <div className="ed-phone-home"/>
          {sceneRenderer
            ? sceneRenderer(sceneWithContext)
            : (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#666', padding: 24, textAlign: 'center' }}>
                <div style={{ fontFamily: 'DM Mono', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>NO PREVIEW</div>
                <div style={{ fontSize: 13 }}>Renderer not found for<br/><b>{themePreset} / {scene?.type}</b></div>
              </div>
            )
          }
          {/* Background tint overlay */}
          {tintColor && (
            <div style={{
              position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 50,
              background: tintColor,
              opacity: isDark ? 0.18 : 0.32,
              mixBlendMode: isDark ? 'screen' : 'multiply',
              borderRadius: 'inherit',
            }}/>
          )}
          {/* Style override badges */}
          {(tintColor || accentColor) && (
            <div style={{
              position: 'absolute', bottom: 36, left: 10, zIndex: 60,
              display: 'flex', gap: 4, pointerEvents: 'none',
            }}>
              {tintColor && (
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: tintColor, border: '1.5px solid rgba(255,255,255,0.7)', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} title={`Background: ${overrides.background}`}/>
              )}
              {accentColor && (
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: accentColor, border: '1.5px solid rgba(255,255,255,0.7)', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} title={`Accent: ${accentColor}`}/>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CanvasTools({ scene, scenes, sceneIdx, fitMode, onPrev, onNext }) {
  return (
    <div className="ed-canvas-tools">
      <div className="ed-pill"><span className="ed-dot is-live"/>Live preview</div>
      <div className="ed-pill ed-mono">
        {String(sceneIdx + 1).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')} · <b style={{ color: 'var(--ed-text)' }}>{scene?.type}</b>
      </div>
      <button className="ed-btn" data-size="sm" onClick={onPrev} disabled={sceneIdx === 0}>← Prev</button>
      <button className="ed-btn" data-size="sm" onClick={onNext} disabled={sceneIdx >= scenes.length - 1}>Next →</button>
    </div>
  );
}

export function CanvasOverlay({ fitMode, onChangeFit, onOpenSchema, onOpenPreview }) {
  return (
    <div className="ed-canvas-overlay">
      <div className="ed-seg">
        <button className={'ed-seg-btn' + (fitMode === 'fit' ? ' is-active' : '')} onClick={() => onChangeFit('fit')}>Fit</button>
        <button className={'ed-seg-btn' + (fitMode === '100' ? ' is-active' : '')} onClick={() => onChangeFit('100')}>100%</button>
      </div>
      <button className="ed-btn" data-size="sm" onClick={onOpenPreview}>
        <svg className="ed-ic" width="13" height="13" viewBox="0 0 13 13"><path d="M 2 6.5 H 11 M 8 3.5 L 11 6.5 L 8 9.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Open standalone
      </button>
      <button className="ed-btn" data-size="sm" onClick={onOpenSchema}>
        <svg className="ed-ic" width="12" height="12" viewBox="0 0 13 13"><path d="M 2 3 H 11 M 2 6.5 H 11 M 2 10 H 11" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round"/></svg>
        Schema
      </button>
    </div>
  );
}
