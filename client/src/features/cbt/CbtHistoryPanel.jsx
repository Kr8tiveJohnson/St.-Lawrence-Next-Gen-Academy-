import React, { useEffect, useState, useMemo } from 'react';
import client from '../../api/client';

const EXAM_FILTERS = ['ALL', 'WAEC', 'JAMB', 'NECO', 'POST-UTME', 'INTERNAL'];

function formatDuration(totalSeconds) {
  const secs = Math.max(0, Number(totalSeconds) || 0);
  const hrs = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${rem}s`;
  return `${rem}s`;
}

function getAccuracyColor(pct) {
  if (pct >= 70) return { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0' };
  if (pct >= 50) return { bg: '#fffbeb', text: '#b45309', border: '#fde68a' };
  return { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' };
}

export default function CbtHistoryPanel({ scope = 'me', title, subtitle, showLaunch = true }) {
  const [attempts, setAttempts] = useState([]);
  const [summary, setSummary] = useState({
    totalAttempts: 0,
    averageAccuracy: 0,
    bestScore: 0,
    totalTimeSeconds: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [examFilter, setExamFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const isAll = scope === 'all';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const endpoint = isAll ? '/cbt/attempts/all' : '/cbt/attempts/me';

    client
      .get(endpoint)
      .then((res) => {
        if (!active) return;
        const list = res.data?.attempts || [];
        setAttempts(list);
        if (res.data?.summary) {
          setSummary(res.data.summary);
        } else {
          const total = list.length;
          const avg = total ? list.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / total : 0;
          const best = total ? Math.max(...list.map((a) => Number(a.percentage) || 0)) : 0;
          const time = list.reduce((s, a) => s + (Number(a.timeSpentSeconds) || 0), 0);
          setSummary({
            totalAttempts: total,
            averageAccuracy: Number(avg.toFixed(1)),
            bestScore: Number(best.toFixed(1)),
            totalTimeSeconds: time
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.error || 'Unable to load CBT examination history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAll]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((att) => {
      if (examFilter !== 'ALL' && (att.examType || '').toUpperCase() !== examFilter) return false;
      if (!q) return true;
      const name = att.user?.profile?.fullName || '';
      const email = att.user?.email || '';
      return (
        (att.subject || '').toLowerCase().includes(q) ||
        (att.examType || '').toLowerCase().includes(q) ||
        name.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q)
      );
    });
  }, [attempts, examFilter, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
            {title || (isAll ? 'CBT Examination History (All Candidates)' : 'CBT Examination History')}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>
            {subtitle || 'Review past examination attempts, time used, and accuracy metrics.'}
          </p>
        </div>

        {showLaunch && (
          <a
            href="/cbt"
            style={{
              height: '38px',
              padding: '0 16px',
              background: '#101c44',
              color: '#ffffff',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.82rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px'
            }}
          >
            <span>Open CBT Portal</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
        )}
      </div>

      {/* KPI Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        {[
          { label: 'Total Attempts', value: summary.totalAttempts },
          { label: 'Average Accuracy', value: `${summary.averageAccuracy}%` },
          { label: 'Best Score', value: `${summary.bestScore}%` },
          { label: 'Total Time Used', value: formatDuration(summary.totalTimeSeconds) }
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '16px 18px'
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
              {kpi.label}
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {EXAM_FILTERS.map((code) => {
            const active = examFilter === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setExamFilter(code)}
                style={{
                  height: '32px',
                  padding: '0 12px',
                  borderRadius: '7px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: active ? '1px solid #101c44' : '1px solid #cbd5e1',
                  background: active ? '#101c44' : '#ffffff',
                  color: active ? '#ffffff' : '#475569'
                }}
              >
                {code}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isAll ? 'Search candidate, subject, or exam...' : 'Filter by subject...'}
          style={{
            height: '34px',
            minWidth: '220px',
            padding: '0 12px',
            borderRadius: '7px',
            border: '1px solid #cbd5e1',
            fontSize: '0.82rem',
            color: '#0f172a',
            background: '#ffffff',
            outline: 'none'
          }}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '44px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
          Loading examination history…
        </div>
      ) : error ? (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px 18px', color: '#991b1b', fontSize: '0.86rem', fontWeight: 600 }}>
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '48px 24px', textAlign: 'center' }}>
          <h3 style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px' }}>
            No CBT attempts recorded yet
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.86rem', margin: '0 0 18px' }}>
            Completed WAEC, JAMB, NECO, POST-UTME, and mock examinations will appear here automatically.
          </p>
          {showLaunch && (
            <a
              href="/cbt"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: '38px',
                padding: '0 18px',
                background: '#101c44',
                color: '#ffffff',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.82rem'
              }}
            >
              Start Practice Examination
            </a>
          )}
        </div>
      ) : (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {isAll && <th style={thStyle}>Candidate</th>}
                <th style={thStyle}>Exam Body</th>
                <th style={thStyle}>Subject</th>
                <th style={thStyle}>Score</th>
                <th style={thStyle}>Accuracy</th>
                <th style={thStyle}>Time Used</th>
                <th style={thStyle}>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((att) => {
                const badge = getAccuracyColor(Number(att.percentage) || 0);
                const dateStr = new Date(att.createdAt).toLocaleDateString('en-NG', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });
                return (
                  <tr key={att.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    {isAll && (
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>
                          {att.user?.profile?.fullName || 'Candidate'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                          {att.user?.email || '—'}
                        </div>
                      </td>
                    )}
                    <td style={tdStyle}>
                      <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '5px', fontSize: '0.72rem', fontWeight: 700, background: '#f1f5f9', color: '#1e293b', border: '1px solid #e2e8f0' }}>
                        {att.examType}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, fontWeight: 600, color: '#0f172a' }}>{att.subject}</td>
                    <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#0f172a' }}>
                      {att.score} / {att.totalQuestions}
                    </td>
                    <td style={tdStyle}>
                      <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '6px', fontSize: '0.76rem', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", background: badge.bg, color: badge.text, border: `1px solid ${badge.border}` }}>
                        {att.percentage}%
                      </span>
                    </td>
                    <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", color: '#475569' }}>
                      {formatDuration(att.timeSpentSeconds)}
                    </td>
                    <td style={{ ...tdStyle, color: '#64748b', whiteSpace: 'nowrap' }}>{dateStr}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle = {
  padding: '11px 16px',
  fontSize: '0.7rem',
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#64748b',
  whiteSpace: 'nowrap'
};

const tdStyle = {
  padding: '13px 16px',
  verticalAlign: 'middle'
};
