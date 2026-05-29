// ─────────────────────────────────────────────────────────────────────────────
// CANVAS PREVIEW
// Renders the selected scene inside a phone shell, using the currently
// selected theme's renderer (see ./themes.jsx).
// ─────────────────────────────────────────────────────────────────────────────

function PreviewCanvas({ scene, themePreset, fitMode = 'fit', onChangeFit }) {
  // Compute scale so the 360×778 phone fits the canvas area.
  const wrapRef = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  React.useEffect(() => {
    const recalc = () => {
      const w = wrapRef.current?.parentElement?.clientWidth || window.innerWidth - 248 - 348;
      const h = wrapRef.current?.parentElement?.clientHeight || window.innerHeight - 52 - 88;
      // Phone is 360w x 778h plus padding
      const padW = 80, padH = 80;
      const sx = (w - padW) / 360;
      const sy = (h - padH) / 778;
      const s = fitMode === '100' ? 1 : Math.min(1, Math.min(sx, sy));
      setScale(Math.max(0.4, s));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    if (wrapRef.current?.parentElement) ro.observe(wrapRef.current.parentElement);
    window.addEventListener('resize', recalc);
    return () => { window.removeEventListener('resize', recalc); ro.disconnect(); };
  }, [fitMode]);

  const renderer = (window.ThemeRenderers || {})[themePreset];
  const sceneRenderer = renderer && renderer[scene?.type];

  return (
    <div ref={wrapRef} style={{
      transform: `scale(${scale})`,
      transformOrigin: 'center',
    }}>
      <div className="ed-phone-frame">
        <div className="ed-phone-screen">
          <div className="ed-phone-island"/>
          <div className="ed-phone-home"/>
          {sceneRenderer
            ? sceneRenderer(scene)
            : (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#666', padding: 24, textAlign: 'center' }}>
                <div style={{ fontFamily: 'DM Mono', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>NO PREVIEW</div>
                <div style={{ fontSize: 13 }}>Renderer not found for<br/><b>{themePreset} / {scene?.type}</b></div>
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}

// ── Floating canvas tools ──────────────────────────────────────────────────
function CanvasTools({ themePreset, scene, scenes, sceneIdx, fitMode, onChangeFit, onPrev, onNext }) {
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

function CanvasOverlay({ themePreset, fitMode, onChangeFit, onOpenSchema, onOpenPreview }) {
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

Object.assign(window, { PreviewCanvas, CanvasTools, CanvasOverlay });
