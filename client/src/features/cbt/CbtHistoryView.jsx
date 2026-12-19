import React from 'react';
import CbtHistoryPanel from './CbtHistoryPanel';
import { goToDashboard } from './navigation';

export default function CbtHistoryView({ onBack }) {
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', padding: '28px 20px 48px' }}>
      <div style={{ maxWidth: '1060px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              height: '34px',
              padding: '0 14px',
              borderRadius: '7px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#1e293b',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            ← Back to Exam Setup
          </button>
          <button
            type="button"
            onClick={goToDashboard}
            style={{
              height: '34px',
              padding: '0 14px',
              borderRadius: '7px',
              border: '1px solid #101c44',
              background: '#101c44',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Dashboard
          </button>
        </div>

        <CbtHistoryPanel scope="me" showLaunch={false} />
      </div>
    </div>
  );
}
