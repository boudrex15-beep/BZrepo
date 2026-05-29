import { useState } from 'react';

function highlightJson(obj) {
  const json = JSON.stringify(obj, null, 2);
  const esc = json.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return esc
    .replace(/("(?:[^"\\]|\\.)*"\s*:)/g, '<span class="k">$1</span>')
    .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="s">$1</span>')
    .replace(/:\s*(-?\d+(?:\.\d+)?)/g, ': <span class="n">$1</span>')
    .replace(/:\s*(true|false|null)/g, ': <span class="p">$1</span>');
}

export function SchemaDrawer({ open, survey, scene, onClose }) {
  const [mode, setMode] = useState('survey');
  const [copied, setCopied] = useState(false);

  const data = mode === 'scene' ? scene : survey;
  const html = data ? highlightJson(data) : '{}';

  const copy = () => {
    try {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch (e) {}
  };

  return (
    <div className={'ed-drawer' + (open ? ' is-open' : '')}>
      <div className="ed-drawer-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Live schema</div>
          <div className="ed-seg" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.08)' }}>
            <button className={'ed-seg-btn' + (mode === 'survey' ? ' is-active' : '')} onClick={() => setMode('survey')} style={{ color: mode === 'survey' ? '#fff' : 'rgba(255,255,255,0.55)', background: mode === 'survey' ? 'rgba(255,255,255,0.1)' : 'transparent' }}>Survey</button>
            <button className={'ed-seg-btn' + (mode === 'scene' ? ' is-active' : '')} onClick={() => setMode('scene')} style={{ color: mode === 'scene' ? '#fff' : 'rgba(255,255,255,0.55)', background: mode === 'scene' ? 'rgba(255,255,255,0.1)' : 'transparent' }}>Selected scene</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="ed-btn" data-size="sm" onClick={copy} style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.12)' }}>{copied ? '✓ Copied' : 'Copy JSON'}</button>
          <button className="ed-btn" data-variant="ghost" data-size="sm" onClick={onClose} style={{ color: '#d7d2c5' }}>✕</button>
        </div>
      </div>
      <div className="ed-drawer-body ed-scroll">
        <div style={{ marginBottom: 12, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', borderLeft: '2px solid #ddc7a3', fontFamily: 'Inter Tight', fontSize: 11.5, color: '#a8a497', lineHeight: 1.5 }}>
          Data contract: <span className="k" style={{ color: '#ddc7a3' }}>src/spec.js</span> · Renderers: <span className="k" style={{ color: '#ddc7a3' }}>src/themes.jsx</span>
        </div>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }} dangerouslySetInnerHTML={{ __html: html }}/>
      </div>
    </div>
  );
}
