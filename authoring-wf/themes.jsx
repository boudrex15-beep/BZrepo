// ─────────────────────────────────────────────────────────────────────────────
// THEME RENDERERS
//
// Each theme registers a renderer per scene type. The Preview canvas calls
// ThemeRenderers[themePreset][scene.type](scene, theme) to draw the selected
// scene inside a phone shell.
//
// Cinematic + CleanV2 render close-to-real (matching the actual prototypes).
// Y2K + Branded render representative previews.
//
// CONTRACT (see ./spec.js → RENDERER_CONTRACT):
//   args: { scene, theme, isPreview }
//   returns: React element. Should fill its parent's box.
// ─────────────────────────────────────────────────────────────────────────────

const __THEMES = window.AuthoringSpec.THEME_PRESETS;

// ── Small utilities ─────────────────────────────────────────────────────────
function clampText(s, n) {
  if (!s) return '';
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}
function getOpts(scene) { return scene.options || []; }
function withScale({ children, scale = 0.92 }) {
  return (
    <div style={{ transform: `scale(${scale})`, transformOrigin: 'center center', width: 360 / scale, height: 778 / scale }}>
      {children}
    </div>
  );
}

// Status bar (shared)
function PreviewStatus({ darkText = false }) {
  const c = darkText ? '#111' : '#fff';
  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 48,
      padding: '14px 32px 0',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      zIndex: 30, pointerEvents: 'none',
    }}>
      <span style={{ fontFamily: '-apple-system, "SF Pro", system-ui', fontWeight: 600, fontSize: 15, color: c }}>9:41</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="0.5" fill={c}/><rect x="4" y="5" width="3" height="6" rx="0.5" fill={c}/><rect x="8" y="3" width="3" height="8" rx="0.5" fill={c}/><rect x="12" y="0" width="3" height="11" rx="0.5" fill={c}/></svg>
        <svg width="24" height="11" viewBox="0 0 24 11"><rect x="0.5" y="0.5" width="20" height="10" rx="3" stroke={c} strokeOpacity="0.55" fill="none"/><rect x="2" y="2" width="17" height="7" rx="1.5" fill={c}/></svg>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CINEMATIC THEME — dark, theater, Anton + Instrument Serif
// ════════════════════════════════════════════════════════════════════════════
const cinemaBg = (variant) => ({
  cover:  'radial-gradient(ellipse at 30% 20%, rgba(180,90,40,0.55) 0%, transparent 55%), radial-gradient(ellipse at 70% 90%, rgba(40,40,100,0.45) 0%, transparent 60%), linear-gradient(180deg, #0a0a0a 0%, #1a0a08 50%, #0a0a0a 100%)',
  mcq:    'radial-gradient(ellipse at 70% 20%, rgba(120,40,30,0.5) 0%, transparent 60%), linear-gradient(180deg, #0a0a0a 0%, #150806 60%, #0a0a0a 100%)',
  rating: 'radial-gradient(ellipse at 60% 30%, rgba(80,30,100,0.5) 0%, transparent 60%), linear-gradient(180deg, #0a0a0a 0%, #150815 60%, #0a0a0a 100%)',
  yn:     'radial-gradient(ellipse at 30% 80%, rgba(40,60,120,0.5) 0%, transparent 60%), linear-gradient(180deg, #0a0a0a 0%, #060815 60%, #0a0a0a 100%)',
  text:   'radial-gradient(ellipse at 30% 80%, rgba(40,80,60,0.4) 0%, transparent 60%), linear-gradient(180deg, #0a0a0a 0%, #050a06 60%, #0a0a0a 100%)',
  exit:   'radial-gradient(ellipse at 50% 30%, rgba(212,165,116,0.18) 0%, transparent 60%), linear-gradient(180deg, #050505 0%, #0a0a0a 100%)',
})[variant] || '#0a0a0a';

function CinemaShell({ children, bg, eyebrow, sceneTitle }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, color: '#fafaf6' }}>
      <PreviewStatus/>
      {/* Top film strip cue */}
      <div style={{ position: 'absolute', top: 56, left: 22, right: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 5 }}>
        <div style={{ fontFamily: 'DM Mono', fontSize: 10, letterSpacing: '0.25em', color: '#d4a574', textTransform: 'uppercase' }}>
          {eyebrow || '—'}
        </div>
        <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 13, color: '#888' }}>{sceneTitle}</div>
      </div>
      <div style={{ position: 'absolute', top: 92, left: 22, right: 22, bottom: 24, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

const CinematicTheme = {
  cover: (scene) => (
    <div style={{ position: 'absolute', inset: 0, background: cinemaBg('cover'), color: '#fafaf6' }}>
      <PreviewStatus/>
      <div style={{ position: 'absolute', inset: '60px 22px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 16, color: '#d4a574' }}>
            {scene.content.eyebrow || 'a survey in three acts'}
          </div>
          <div style={{ marginTop: 12, height: 1, background: '#d4a574', width: 48 }}/>
          <div style={{ marginTop: 22, fontFamily: 'Anton', fontSize: 52, lineHeight: 0.88, color: '#fafaf6', textTransform: 'uppercase' }}>
            {scene.content.title || 'Untitled cover'}
          </div>
          <div style={{ marginTop: 14, fontFamily: 'DM Mono', fontSize: 10, color: '#aaa', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            · 4 scenes · ~ 3 min
          </div>
        </div>
        <div>
          {scene.content.body && (
            <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 15, color: '#ccc', lineHeight: 1.4, marginBottom: 22 }}>
              "{scene.content.body}"
            </div>
          )}
          <div style={{ padding: '15px 18px', border: '1px solid #d4a574', color: '#d4a574', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ display: 'inline-block', width: 0, height: 0, borderLeft: '12px solid #d4a574', borderTop: '8px solid transparent', borderBottom: '8px solid transparent' }}/>
              <span style={{ fontFamily: 'Anton', fontSize: 15, letterSpacing: '0.3em', textTransform: 'uppercase' }}>Press Play</span>
            </div>
            <span style={{ fontFamily: 'DM Mono', fontSize: 9, letterSpacing: '0.15em', opacity: 0.65 }}>↵ ENTER</span>
          </div>
        </div>
      </div>
    </div>
  ),

  mcq: (scene) => (
    <CinemaShell bg={cinemaBg('mcq')} eyebrow={scene.content.eyebrow || 'ACT I · SCENE 01'} sceneTitle="the question">
      <div style={{ marginTop: 4, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 15, color: '#d4a574' }}>first things first —</div>
      <div style={{ marginTop: 4, fontFamily: 'Anton', fontSize: 32, lineHeight: 0.96, textTransform: 'uppercase' }}>
        {scene.content.title || 'Untitled question'}
      </div>
      <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {getOpts(scene).slice(0, 4).map((o) => (
          <div key={o.id} style={{ padding: '11px 12px', border: '1px solid rgba(212,165,116,0.25)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 24, height: 24, border: '1px solid rgba(212,165,116,0.4)', color: '#d4a574', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Mono', fontSize: 10 }}>{o.id}</div>
            <div>
              <div style={{ fontFamily: 'Anton', fontSize: 15, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{clampText(o.label, 28) || 'Option'}</div>
              {o.sublabel && <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 11, color: '#888' }}>{o.sublabel}</div>}
            </div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ padding: '14px 16px', border: '1px solid #d4a574', background: '#d4a574', color: '#0a0a0a', fontFamily: 'Anton', fontSize: 14, letterSpacing: '0.3em', textTransform: 'uppercase', textAlign: 'center' }}>
        Next Scene →
      </div>
    </CinemaShell>
  ),

  yn: (scene) => (
    <CinemaShell bg={cinemaBg('yn')} eyebrow={scene.content.eyebrow || 'ACT I · SCENE 02'} sceneTitle="the devotion">
      <div style={{ marginTop: 4, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 15, color: '#d4a574' }}>a question of love —</div>
      <div style={{ marginTop: 6, fontFamily: 'Anton', fontSize: 36, lineHeight: 0.94, textTransform: 'uppercase' }}>
        {scene.content.title || 'Yes / No?'}
      </div>
      <div style={{ marginTop: 16, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 13, color: '#888' }}>
        {scene.content.body || ''}
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {(getOpts(scene).length ? getOpts(scene) : [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]).slice(0, 2).map((o, i) => (
          <div key={o.id} style={{ padding: '30px 8px', border: `1px solid ${i === 0 ? '#d4a574' : '#888'}`, color: i === 0 ? '#d4a574' : '#888', textAlign: 'center' }}>
            <div style={{ fontFamily: 'Anton', fontSize: 30, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{o.label}</div>
            {o.sublabel && <div style={{ marginTop: 4, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 11, opacity: 0.8 }}>{o.sublabel}</div>}
          </div>
        ))}
      </div>
    </CinemaShell>
  ),

  rating: (scene) => {
    const v = 8;
    return (
      <CinemaShell bg={cinemaBg('rating')} eyebrow={scene.content.eyebrow || 'ACT II · SCENE 03'} sceneTitle="the rating">
        <div style={{ marginTop: 4, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 15, color: '#d4a574' }}>on a scale from</div>
        <div style={{ marginTop: 4, fontFamily: 'Anton', fontSize: 34, lineHeight: 0.94, textTransform: 'uppercase' }}>
          {scene.content.title || 'Forgettable → Unforgettable'}
        </div>
        <div style={{ flex: 1 }}/>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontFamily: 'Anton', fontSize: 80, lineHeight: 0.9 }}>{v}</div>
          <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 14, color: '#d4a574' }}>"a real one."</div>
        </div>
        <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 36, background: i < v ? '#d4a574' : '#1f1f1f', border: '1px solid ' + (i < v ? '#d4a574' : '#333'), position: 'relative' }}>
              <div style={{ position: 'absolute', top: 2, left: '50%', transform: 'translateX(-50%)', width: 2, height: 2, borderRadius: '50%', background: '#000' }}/>
              <div style={{ position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)', width: 2, height: 2, borderRadius: '50%', background: '#000' }}/>
            </div>
          ))}
        </div>
        <div style={{ padding: '12px 16px', border: '1px solid #d4a574', color: '#d4a574', fontFamily: 'Anton', fontSize: 13, letterSpacing: '0.3em', textTransform: 'uppercase', textAlign: 'center' }}>Next Scene →</div>
      </CinemaShell>
    );
  },

  text: (scene) => (
    <CinemaShell bg={cinemaBg('text')} eyebrow={scene.content.eyebrow || 'ACT II · SCENE 04'} sceneTitle="the memory">
      <div style={{ marginTop: 4, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 15, color: '#d4a574' }}>in your own words —</div>
      <div style={{ marginTop: 4, fontFamily: 'Anton', fontSize: 32, lineHeight: 0.94, textTransform: 'uppercase' }}>
        {scene.content.title || 'What made it yours?'}
      </div>
      <div style={{ marginTop: 18, flex: 1, background: 'rgba(212,165,116,0.05)', border: '1px solid rgba(212,165,116,0.25)', padding: '14px 16px', color: '#fafaf6', fontFamily: 'Cormorant Garamond', fontStyle: 'italic', fontSize: 17, lineHeight: 1.4 }}>
        <span style={{ color: '#888' }}>{scene.content.placeholder || 'the smell, the song, the broken chair you always sat in…'}</span>
      </div>
      <div style={{ marginTop: 14, padding: '14px 16px', border: '1px solid #d4a574', background: '#d4a574', color: '#0a0a0a', fontFamily: 'Anton', fontSize: 14, letterSpacing: '0.3em', textTransform: 'uppercase', textAlign: 'center' }}>
        Roll Credits →
      </div>
    </CinemaShell>
  ),

  exit: (scene) => (
    <div style={{ position: 'absolute', inset: 0, background: cinemaBg('exit'), color: '#fafaf6' }}>
      <PreviewStatus/>
      <div style={{ position: 'absolute', top: 56, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 16, color: '#d4a574' }}>and so —</div>
        <div style={{ marginTop: 10, fontFamily: 'Anton', fontSize: 80, color: '#fafaf6', textTransform: 'uppercase', lineHeight: 0.86 }}>
          {scene.content.title || 'Fin.'}
        </div>
        <div style={{ marginTop: 10, fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 13, color: '#aaa', padding: '0 32px', lineHeight: 1.4 }}>
          "{scene.content.body || 'thank you — for telling us a story.'}"
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 24, left: 22, right: 22 }}>
        <div style={{ padding: '13px 18px', border: '1px solid #d4a574', background: '#d4a574', color: '#0a0a0a', fontFamily: 'Anton', fontSize: 14, letterSpacing: '0.3em', textTransform: 'uppercase', textAlign: 'center' }}>Read the results</div>
        <div style={{ marginTop: 8, padding: '10px 16px', border: '1px solid rgba(212,165,116,0.3)', color: '#d4a574', fontFamily: 'DM Mono', fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', textAlign: 'center' }}>↻ Take it again</div>
      </div>
    </div>
  ),
};

// ════════════════════════════════════════════════════════════════════════════
// CLEAN v2 THEME — light, editorial, ambient orbs, step dots
// ════════════════════════════════════════════════════════════════════════════
const cleanTint = (variant) => ({
  cover:  ['#f3d4bd', '#e8d5c4'],
  mcq:    ['#c8d6ec', '#dde4f0'],
  rating: ['#d6c5e8', '#e6dcef'],
  yn:     ['#c6dec3', '#dde6d6'],
  text:   ['#f0caa8', '#ead6c0'],
  exit:   ['#ecd49a', '#e6d9bd'],
})[variant] || ['#e8e3d6', '#efebde'];

function CleanShell({ children, variant, showChrome = true, currentStep, totalSteps = 4 }) {
  const [a, b] = cleanTint(variant);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', color: '#111' }}>
      {/* Ambient orb */}
      <div style={{
        position: 'absolute', width: 360, height: 360,
        left: '50%', top: '50%',
        transform: 'translate(-78%, -68%)',
        background: `radial-gradient(circle, ${a}, transparent 65%)`,
        filter: 'blur(40px)', borderRadius: '50%',
        mixBlendMode: 'multiply', opacity: 0.55,
        pointerEvents: 'none',
      }}/>
      <div style={{
        position: 'absolute', width: 320, height: 320,
        left: '50%', top: '50%',
        transform: 'translate(-22%, -32%)',
        background: `radial-gradient(circle, ${b}, transparent 65%)`,
        filter: 'blur(40px)', borderRadius: '50%',
        mixBlendMode: 'multiply', opacity: 0.55,
        pointerEvents: 'none',
      }}/>
      <PreviewStatus darkText/>
      {showChrome && (
        <div style={{ position: 'absolute', top: 56, left: 22, right: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ width: 28, height: 28, borderRadius: 100, color: '#57544c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="12" height="12" viewBox="0 0 14 14"><path d="M 9 2.5 L 4 7 L 9 11.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div style={{ fontFamily: 'DM Mono', fontSize: 10, color: '#918d83', letterSpacing: '0.08em' }}>
              <span style={{ color: '#111' }}>{String(currentStep || 1).padStart(2, '0')}</span> / {String(totalSteps).padStart(2, '0')}
            </div>
            <div style={{ width: 28 }}/>
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 5 }}>
            {Array.from({ length: totalSteps }).map((_, i) => {
              const isCurrent = i + 1 === currentStep;
              const isDone = i + 1 < currentStep;
              return (
                <div key={i} style={{
                  width: isCurrent ? 22 : 7, height: 7, borderRadius: 100,
                  background: isDone || isCurrent ? '#111' : '#e8e3d6',
                }}/>
              );
            })}
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', top: showChrome ? 110 : 56, left: 22, right: 22, bottom: 22, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

function CleanEyebrow({ children }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '5px 11px 5px 9px', borderRadius: 100,
      background: '#fff', border: '1px solid #e8e3d6',
      fontFamily: 'DM Mono', fontSize: 10, letterSpacing: '0.12em',
      color: '#57544c', textTransform: 'uppercase',
      alignSelf: 'flex-start',
    }}>{children}</div>
  );
}

const CleanV2Theme = {
  cover: (scene) => (
    <CleanShell variant="cover" showChrome={false}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 20, height: 20, borderRadius: 6, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 12 }}>n</div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Acme Research</div>
        </div>
        <div style={{ fontFamily: 'DM Mono', fontSize: 9.5, color: '#918d83', letterSpacing: '0.12em' }}>OPEN · LIVE</div>
      </div>
      <div style={{ flex: 0.4 }}/>
      <div style={{ fontFamily: 'DM Mono', fontSize: 10, color: '#918d83', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10 }}>
        — {scene.content.eyebrow || 'A 4-question study · ~ 3 min'}
      </div>
      <div style={{ fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 40, letterSpacing: '-0.03em', lineHeight: 0.98 }}>
        {scene.content.title || 'Untitled cover'}
      </div>
      <div style={{ marginTop: 16, fontSize: 14, lineHeight: 1.5, color: '#57544c' }}>
        {scene.content.body || 'A short anonymous check-in. No wrong answers.'}
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ marginBottom: 14, padding: '8px 12px', background: '#fff', border: '1px solid #e8e3d6', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 6, height: 6, borderRadius: 100, background: '#2f8d5b' }}/>
        <div style={{ fontFamily: 'DM Mono', fontSize: 10, color: '#57544c', letterSpacing: '0.06em', textTransform: 'uppercase' }}>LIVE</div>
        <div style={{ flex: 1, fontSize: 12, color: '#57544c' }}>· just answered in <b style={{ color: '#111' }}>Lisbon, PT</b></div>
      </div>
      <div style={{ width: '100%', padding: '15px 20px', borderRadius: 100, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 14.5 }}>
        <span>Begin check-in</span>
        <span style={{ width: 26, height: 26, borderRadius: 100, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
      </div>
    </CleanShell>
  ),

  mcq: (scene) => (
    <CleanShell variant="mcq" currentStep={1}>
      <CleanEyebrow>{scene.content.eyebrow || 'Question 1 · pick one'}</CleanEyebrow>
      <div style={{ marginTop: 12, fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', lineHeight: 1.08 }}>
        {scene.content.title || 'Untitled question'}
      </div>
      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {getOpts(scene).slice(0, 4).map((o) => (
          <div key={o.id} style={{ padding: '12px 12px', minHeight: 100, background: '#fff', border: '1.5px solid #e8e3d6', borderRadius: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, border: '1.5px solid #e8e3d6' }}/>
              <div style={{ fontFamily: 'DM Mono', fontSize: 10, color: '#918d83' }}>{o.id}</div>
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2 }}>{clampText(o.label, 26)}</div>
              {o.sublabel && <div style={{ fontSize: 11, color: '#57544c', marginTop: 2 }}>{clampText(o.sublabel, 28)}</div>}
            </div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ width: '100%', padding: '14px 20px', borderRadius: 100, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 14 }}>
        <span>Continue</span>
        <span style={{ width: 24, height: 24, borderRadius: 100, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>→</span>
      </div>
    </CleanShell>
  ),

  yn: (scene) => (
    <CleanShell variant="yn" currentStep={3}>
      <CleanEyebrow>{scene.content.eyebrow || 'Question 3 · yes or no'}</CleanEyebrow>
      <div style={{ marginTop: 12, fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 26, letterSpacing: '-0.025em', lineHeight: 1.05 }}>
        {scene.content.title || 'Yes / No question?'}
      </div>
      {scene.content.body && <div style={{ marginTop: 10, fontSize: 13, color: '#57544c', lineHeight: 1.45 }}>{scene.content.body}</div>}
      <div style={{ flex: 1 }}/>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {(getOpts(scene).length ? getOpts(scene) : [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]).slice(0, 2).map((o) => (
          <div key={o.id} style={{ padding: '28px 14px', background: '#fff', border: '1.5px solid #e8e3d6', borderRadius: 20, textAlign: 'center' }}>
            <div style={{ fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 32, letterSpacing: '-0.025em', lineHeight: 1 }}>{o.label}</div>
            {o.sublabel && <div style={{ marginTop: 6, fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 12, color: '#57544c' }}>{o.sublabel}</div>}
          </div>
        ))}
      </div>
    </CleanShell>
  ),

  rating: (scene) => {
    const v = 7;
    const dist = [0.18, 0.28, 0.45, 0.62, 0.78, 0.95, 0.85, 0.7, 0.5, 0.32];
    return (
      <CleanShell variant="rating" currentStep={2}>
        <CleanEyebrow>{scene.content.eyebrow || 'Question 2 · scale of 1 — 10'}</CleanEyebrow>
        <div style={{ marginTop: 12, fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', lineHeight: 1.08 }}>
          {scene.content.title || 'Rating question?'}
        </div>
        <div style={{ flex: 0.4 }}/>
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <div style={{ fontFamily: 'Inter Tight', fontWeight: 800, fontSize: 70, letterSpacing: '-0.05em', lineHeight: 0.9 }}>
            {v}<span style={{ fontSize: 28, color: '#c4bfb2', fontWeight: 500 }}> /10</span>
          </div>
          <div style={{ marginTop: 4, fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 15, color: '#57544c' }}>"Pretty steady."</div>
        </div>
        <div style={{ position: 'relative', height: 80, padding: '12px', borderRadius: 12, background: '#faf8f3', border: '1px solid #e8e3d6' }}>
          <div style={{ position: 'absolute', left: 10, right: 10, bottom: 16, top: 10, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 3, alignItems: 'end' }}>
            {dist.map((h, i) => (
              <div key={i} style={{
                height: `${h * 100}%`, borderRadius: '3px 3px 0 0',
                background: i + 1 === v ? '#111' : 'rgba(17,17,16,0.16)',
              }}/>
            ))}
          </div>
          <div style={{ position: 'absolute', left: 12, right: 12, bottom: 4, display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Mono', fontSize: 9, color: '#918d83' }}>
            <span>1</span><span>5</span><span>10</span>
          </div>
        </div>
        <div style={{ flex: 1 }}/>
        <div style={{ width: '100%', padding: '14px 20px', borderRadius: 100, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 14 }}>
          <span>Continue</span>
          <span style={{ width: 24, height: 24, borderRadius: 100, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
        </div>
      </CleanShell>
    );
  },

  text: (scene) => (
    <CleanShell variant="text" currentStep={4}>
      <CleanEyebrow>{scene.content.eyebrow || 'Question 4 · open text'}</CleanEyebrow>
      <div style={{ marginTop: 12, fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', lineHeight: 1.08 }}>
        {scene.content.title || 'Open text question?'}
      </div>
      <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {['One fewer meeting…', 'A clean Monday…', 'Less Slack pings…'].map((p) => (
          <div key={p} style={{ padding: '6px 12px', background: '#fff', border: '1px solid #e8e3d6', borderRadius: 100, fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 12, color: '#57544c' }}>+ {p}</div>
        ))}
      </div>
      <div style={{ marginTop: 14, flex: 1, background: '#faf8f3', border: '1.5px solid #e8e3d6', borderRadius: 16, padding: '14px 16px', fontSize: 15.5, color: '#918d83' }}>
        {scene.content.placeholder || 'Honestly, even just…'}
      </div>
      <div style={{ marginTop: 14, width: '100%', padding: '14px 20px', borderRadius: 100, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 14 }}>
        <span>Submit</span>
        <span style={{ width: 24, height: 24, borderRadius: 100, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
      </div>
    </CleanShell>
  ),

  exit: (scene) => (
    <CleanShell variant="exit" showChrome={false}>
      <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
        <div style={{ width: 50, height: 50, borderRadius: 12, background: '#fff', border: '1px solid #e8e3d6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="34" height="34" viewBox="0 0 40 40">
            {Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2; return <circle key={i} cx={20 + Math.cos(a) * 16} cy={20 + Math.sin(a) * 16} r="1.2" fill="#111"/>; })}
            <path d="M 20 6 A 14 14 0 0 1 32 20" stroke="#111" strokeWidth="1.4" fill="none"/>
            <circle cx="20" cy="20" r="5" stroke="#111" strokeWidth="1.4" fill="#111"/>
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: 'DM Mono', fontSize: 10, color: '#918d83', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{scene.content.eyebrow || "That's a wrap"}</div>
          <div style={{ marginTop: 4, fontFamily: 'Inter Tight', fontWeight: 700, fontSize: 26, letterSpacing: '-0.025em', lineHeight: 1 }}>
            {scene.content.title || 'Thanks, truly.'}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 14, fontSize: 13.5, color: '#57544c' }}>
        {scene.content.body || "You're respondent #2,874. Here's how your answers compare."}
      </div>
      <div style={{ marginTop: 14, background: '#fff', border: '1px solid #e8e3d6', borderRadius: 16, padding: '14px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, paddingBottom: 10, borderBottom: '1px dashed #e8e3d6' }}>
          {[['YOUR TIME', '2m 47s'], ['AVERAGE', '3m 42s'], ['RANK', 'Top 14%']].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: 'DM Mono', fontSize: 9, color: '#918d83', letterSpacing: '0.1em' }}>{k}</div>
              <div style={{ marginTop: 2, fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ paddingTop: 12 }}>
          <div style={{ fontFamily: 'DM Mono', fontSize: 9, color: '#918d83', letterSpacing: '0.1em', marginBottom: 6 }}>YOUR ANSWERS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 12, rowGap: 5, fontSize: 12.5 }}>
            <span style={{ color: '#918d83' }}>Q1</span><span>—</span>
            <span style={{ color: '#918d83' }}>Q2</span><span>—</span>
            <span style={{ color: '#918d83' }}>Q3</span><span>—</span>
            <span style={{ color: '#918d83' }}>Q4</span><span style={{ fontFamily: 'Fraunces', fontStyle: 'italic' }}>"—"</span>
          </div>
        </div>
      </div>
      <div style={{ flex: 1 }}/>
      <div style={{ width: '100%', padding: '14px 20px', borderRadius: 100, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 14 }}>
        <span>Read what we learned</span>
        <span style={{ width: 24, height: 24, borderRadius: 100, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
      </div>
    </CleanShell>
  ),
};

// ════════════════════════════════════════════════════════════════════════════
// Y2K + BRANDED — representative previews (lighter touch)
// ════════════════════════════════════════════════════════════════════════════
function GenericPreview({ scene, palette, fonts, label }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: palette.bg, color: palette.text, padding: '60px 22px 22px', fontFamily: fonts.body.family }}>
      <PreviewStatus darkText={palette.text === '#111' || palette.text === '#1a0033'}/>
      <div style={{ display: 'inline-block', padding: '4px 10px', background: palette.surface, border: `1px solid ${palette.border}`, borderRadius: 100, fontFamily: 'DM Mono', fontSize: 10, color: palette.text2, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        {scene.content.eyebrow || label}
      </div>
      <div style={{ marginTop: 14, fontFamily: fonts.heading.family, fontWeight: fonts.heading.weight, fontSize: 36, lineHeight: 1.02, textTransform: fonts.heading.transform || 'none' }}>
        {scene.content.title || 'Untitled scene'}
      </div>
      {scene.content.body && <div style={{ marginTop: 14, fontSize: 14, color: palette.text2, lineHeight: 1.5 }}>{scene.content.body}</div>}
      {getOpts(scene).length > 0 && (
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {getOpts(scene).slice(0, 4).map((o) => (
            <div key={o.id} style={{ padding: '12px 14px', background: palette.surface, border: `1.5px solid ${palette.border}`, borderRadius: 10, fontSize: 14 }}>
              <b style={{ marginRight: 8, color: palette.accent }}>{o.id || ''}</b>{o.label}
            </div>
          ))}
        </div>
      )}
      <div style={{ position: 'absolute', bottom: 24, left: 22, right: 22, padding: '14px 18px', background: palette.accent, color: palette.bg, borderRadius: 100, textAlign: 'center', fontWeight: 600, fontSize: 14 }}>
        Continue
      </div>
    </div>
  );
}

const Y2KTheme = {
  cover: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Cover"/>,
  mcq: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Pick one"/>,
  yn: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Yes / No"/>,
  rating: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Rate"/>,
  text: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Open text"/>,
  exit: (scene) => <GenericPreview scene={scene} palette={__THEMES.y2k.palette} fonts={__THEMES.y2k.fonts} label="Wrap"/>,
};
const BrandedTheme = {
  cover: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Cover"/>,
  mcq: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Pick one"/>,
  yn: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Yes / No"/>,
  rating: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Rate"/>,
  text: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Open text"/>,
  exit: (scene) => <GenericPreview scene={scene} palette={{ ...__THEMES.branded.palette, accent: '#2a5cd6' }} fonts={{ ...__THEMES.branded.fonts, heading: { family: 'Inter Tight', weight: 700 } }} label="Wrap"/>,
};

window.ThemeRenderers = {
  cinematic: CinematicTheme,
  cleanV2: CleanV2Theme,
  y2k: Y2KTheme,
  branded: BrandedTheme,
};
