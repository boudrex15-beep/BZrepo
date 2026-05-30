import { useState } from 'react';
import { formatTime } from '../hooks/useDashboardData';

const PAGE_SIZE = 10;

export function ResponsesTable({ responses }) {
  const [page, setPage] = useState(0);
  const total = responses.length;
  const pages = Math.ceil(total / PAGE_SIZE);
  const slice = responses.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="dash-table-wrap">
      <table className="dash-table">
        <thead>
          <tr>
            <th>Respondent</th>
            <th>Started</th>
            <th>Time taken</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {slice.map(r => (
            <tr key={r.id}>
              <td className="dash-mono">{r.respondent_id?.slice(0, 12)}…</td>
              <td>{formatDate(r.started_at)}</td>
              <td>{formatTime(r.time_taken_ms)}</td>
              <td>
                <span className={'dash-status dash-status--' + r.status}>{r.status}</span>
              </td>
            </tr>
          ))}
          {slice.length === 0 && (
            <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--ed-text-3)', padding: '24px 0' }}>No responses yet.</td></tr>
          )}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="dash-pagination">
          <button className="ed-btn" data-size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ fontSize: 12, color: 'var(--ed-text-3)' }}>Page {page + 1} of {pages}</span>
          <button className="ed-btn" data-size="sm" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
