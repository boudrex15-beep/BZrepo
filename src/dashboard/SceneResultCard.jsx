import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';

const ACCENT = '#2a5cd6';
const ACCENT_SOFT = 'rgba(42,92,214,0.12)';

// ── Helpers ───────────────────────────────────────────────────
function countValues(answers) {
  const counts = {};
  for (const v of answers) {
    const key = v == null ? '(no answer)' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

function Empty() {
  return <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ed-text-4)', fontSize: 12 }}>No responses yet</div>;
}

// ── Chart components per scene type ──────────────────────────

function ChoiceChart({ answers, options = [] }) {
  if (!answers.length) return <Empty/>;
  const counts = countValues(answers);
  const data = options.length
    ? options.map(o => ({ name: o.label || o.id, value: counts[o.id] || 0, id: o.id }))
    : Object.entries(counts).map(([k, v]) => ({ name: k, value: v, id: k }));
  const total = answers.length;
  return (
    <div>
      <ResponsiveContainer width="100%" height={Math.max(120, data.length * 44)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, left: 0, bottom: 0 }}>
          <XAxis type="number" hide/>
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: 'var(--ed-text-2)' }} tickLine={false} axisLine={false}/>
          <Tooltip formatter={(v) => [`${v} (${Math.round(v / total * 100)}%)`, 'Responses']} contentStyle={{ fontSize: 12 }}/>
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => <Cell key={i} fill={i === 0 ? ACCENT : ACCENT_SOFT}/>)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {data.map(d => (
          <div key={d.id} style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>
            <b style={{ color: 'var(--ed-text)' }}>{d.name}</b>: {d.value} ({Math.round(d.value / total * 100)}%)
          </div>
        ))}
      </div>
    </div>
  );
}

function RatingChart({ answers, points = 10 }) {
  if (!answers.length) return <Empty/>;
  const start = points === 11 ? 0 : 1;
  const nums = Array.from({ length: points }, (_, i) => start + i);
  const counts = countValues(answers.map(Number));
  const data = nums.map(n => ({ name: String(n), value: counts[String(n)] || 0 }));
  const total = answers.length;
  const avg = (answers.reduce((s, v) => s + Number(v), 0) / total).toFixed(1);

  return (
    <div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
        <div><div style={{ fontSize: 28, fontWeight: 800, color: ACCENT }}>{avg}</div><div style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>avg / {points === 11 ? 10 : points}</div></div>
        <div><div style={{ fontSize: 28, fontWeight: 800 }}>{total}</div><div style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>responses</div></div>
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--ed-text-3)' }} tickLine={false} axisLine={false}/>
          <YAxis hide/>
          <Tooltip formatter={(v) => [`${v} (${Math.round(v / total * 100)}%)`, 'Responses']} contentStyle={{ fontSize: 12 }}/>
          <Bar dataKey="value" fill={ACCENT} radius={[3, 3, 0, 0]}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function NPSChart({ answers }) {
  if (!answers.length) return <Empty/>;
  const nums = answers.map(Number);
  const promoters  = nums.filter(n => n >= 9).length;
  const passives   = nums.filter(n => n >= 7 && n <= 8).length;
  const detractors = nums.filter(n => n <= 6).length;
  const total = nums.length;
  const nps = Math.round(((promoters - detractors) / total) * 100);
  const data = [
    { name: 'Promoters (9–10)', value: promoters, fill: '#2f8d5b' },
    { name: 'Passives (7–8)',   value: passives,  fill: '#c4bfb2' },
    { name: 'Detractors (0–6)', value: detractors,fill: '#c87a1a' },
  ];
  return (
    <div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 12, alignItems: 'flex-end' }}>
        <div><div style={{ fontSize: 36, fontWeight: 800, color: nps >= 0 ? '#2f8d5b' : '#c87a1a' }}>{nps > 0 ? '+' : ''}{nps}</div><div style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>NPS score</div></div>
        {data.map(d => (
          <div key={d.name}><div style={{ fontSize: 18, fontWeight: 700, color: d.fill }}>{d.value}</div><div style={{ fontSize: 10, color: 'var(--ed-text-3)' }}>{d.name.split(' ')[0]}</div></div>
        ))}
      </div>
      <div style={{ display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden', gap: 1 }}>
        {data.map(d => d.value > 0 && (
          <div key={d.name} style={{ flex: d.value, background: d.fill }}/>
        ))}
      </div>
    </div>
  );
}

function TextResponses({ answers }) {
  if (!answers.length) return <Empty/>;
  const texts = answers.filter(a => a && typeof a === 'string' && a.trim());
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
      {texts.map((t, i) => (
        <div key={i} style={{ padding: '10px 12px', background: 'var(--ed-surface-2)', borderRadius: 8, fontSize: 13, color: 'var(--ed-text)', lineHeight: 1.5, border: '1px solid var(--ed-border)' }}>
          "{t}"
        </div>
      ))}
      {texts.length === 0 && <Empty/>}
    </div>
  );
}

function SliderChart({ answers }) {
  if (!answers.length) return <Empty/>;
  const nums = answers.map(Number).filter(n => !isNaN(n));
  const avg = (nums.reduce((s, v) => s + v, 0) / nums.length).toFixed(1);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  // Bucket into 10 bins
  const range = (max - min) || 1;
  const bins = Array.from({ length: 10 }, (_, i) => ({ name: String(Math.round(min + (i / 10) * range)), value: 0 }));
  for (const n of nums) {
    const idx = Math.min(9, Math.floor(((n - min) / range) * 10));
    bins[idx].value++;
  }
  return (
    <div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
        <div><div style={{ fontSize: 28, fontWeight: 800, color: ACCENT }}>{avg}</div><div style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>avg</div></div>
        <div><div style={{ fontSize: 28, fontWeight: 800 }}>{min}–{max}</div><div style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>range</div></div>
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={bins} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ed-text-3)' }} tickLine={false} axisLine={false}/>
          <YAxis hide/>
          <Bar dataKey="value" fill={ACCENT} radius={[3, 3, 0, 0]}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function RankingChart({ answers, options = [] }) {
  if (!answers.length) return <Empty/>;
  // Calculate average rank position for each option
  const sums = {}, counts = {};
  for (const ans of answers) {
    if (!Array.isArray(ans)) continue;
    ans.forEach((id, idx) => {
      sums[id] = (sums[id] || 0) + (idx + 1);
      counts[id] = (counts[id] || 0) + 1;
    });
  }
  const data = options
    .map(o => ({ name: o.label || o.id, avg: counts[o.id] ? (sums[o.id] / counts[o.id]).toFixed(1) : '—' }))
    .sort((a, b) => Number(a.avg) - Number(b.avg));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {data.map((d, i) => (
        <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', background: i === 0 ? ACCENT_SOFT : 'var(--ed-surface-2)', borderRadius: 8, border: '1px solid var(--ed-border)' }}>
          <span style={{ fontFamily: 'DM Mono', fontSize: 13, fontWeight: 700, color: ACCENT, width: 18 }}>#{i + 1}</span>
          <span style={{ flex: 1, fontSize: 13 }}>{d.name}</span>
          <span style={{ fontSize: 11, color: 'var(--ed-text-3)' }}>avg pos: {d.avg}</span>
        </div>
      ))}
    </div>
  );
}

function MatrixChart({ answers, options = [], columns = [] }) {
  if (!answers.length) return <Empty/>;
  // answers is array of objects: { rowId: colValue }
  const tally = {}; // tally[rowId][col] = count
  for (const ans of answers) {
    if (!ans || typeof ans !== 'object') continue;
    for (const [rowId, col] of Object.entries(ans)) {
      if (!tally[rowId]) tally[rowId] = {};
      tally[rowId][col] = (tally[rowId][col] || 0) + 1;
    }
  }
  const rows = options.filter(o => o.row);
  const cols = columns.length ? columns : ['Agree', 'Neutral', 'Disagree'];
  const total = answers.length;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--ed-text-3)', fontWeight: 500, borderBottom: '1px solid var(--ed-border)' }}></th>
            {cols.map(c => <th key={c} style={{ padding: '6px 8px', color: 'var(--ed-text-3)', fontWeight: 500, borderBottom: '1px solid var(--ed-border)', textAlign: 'center' }}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td style={{ padding: '8px 8px', color: 'var(--ed-text)', borderBottom: '1px solid var(--ed-border-2)' }}>{r.label}</td>
              {cols.map(c => {
                const count = tally[r.id]?.[c] || 0;
                const pct = total > 0 ? Math.round(count / total * 100) : 0;
                return (
                  <td key={c} style={{ padding: '8px 8px', textAlign: 'center', borderBottom: '1px solid var(--ed-border-2)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{count}</div>
                    <div style={{ fontSize: 10, color: 'var(--ed-text-3)' }}>{pct}%</div>
                  </td>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={cols.length + 1}><Empty/></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

// ── Main card ─────────────────────────────────────────────────
export function SceneResultCard({ scene, answers = [] }) {
  const type = scene.type;
  if (type === 'cover' || type === 'exit') return null;

  const spec = scene.options?.[0];
  const isRatingSpec = spec && typeof spec === 'object' && !spec.label;
  const points = isRatingSpec ? (spec.points ?? 10) : 10;
  const isNPS = points === 11;

  function renderChart() {
    switch (type) {
      case 'mcq':
      case 'yn':
      case 'media':
        return <ChoiceChart answers={answers} options={scene.options || []}/>;
      case 'rating':
        return isNPS
          ? <NPSChart answers={answers}/>
          : <RatingChart answers={answers} points={points}/>;
      case 'slider':
        return <SliderChart answers={answers}/>;
      case 'text':
        return <TextResponses answers={answers}/>;
      case 'ranking':
        return <RankingChart answers={answers} options={scene.options || []}/>;
      case 'matrix':
        return <MatrixChart answers={answers} options={scene.options || []} columns={scene.meta?.columns || []}/>;
      default:
        return <Empty/>;
    }
  }

  return (
    <div className="dash-card">
      <div className="dash-card-head">
        <div className="dash-card-eyebrow">{scene.content?.eyebrow || type}</div>
        <div className="dash-card-title">{scene.content?.title || 'Untitled scene'}</div>
        <div className="dash-card-count">{answers.length} response{answers.length !== 1 ? 's' : ''}</div>
      </div>
      <div className="dash-card-body">
        {renderChart()}
      </div>
    </div>
  );
}
