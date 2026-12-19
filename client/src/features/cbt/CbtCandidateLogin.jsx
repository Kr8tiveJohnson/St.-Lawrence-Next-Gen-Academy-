import React, { useState } from 'react';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { goToDashboard } from './navigation';
import logoImg from '../../assets/St. Lawrence Next Gen Academy logo.png';

const EXAM_BODIES = [
  { code: 'WAEC', meta: 'SSCE Syllabus' },
  { code: 'JAMB / UTME', meta: 'Tertiary Entry' },
  { code: 'NECO', meta: 'National Exams' },
  { code: 'POST-UTME', meta: 'University Screening' }
];

export default function CbtCandidateLogin({ onCandidateVerified, onGoToBank }) {
  const { user, candidate, verifySurname, isTeacherOrAdmin } = useAuth();
  const [surname, setSurname] = useState(
    candidate?.profile?.surname || (user?.profile?.fullName ? user.profile.fullName.trim().split(/\s+/).slice(-1)[0] : '')
  );
  const [email, setEmail] = useState(candidate?.email || user?.email || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!surname.trim()) {
      setErrorMsg('Please enter your registered surname to continue.');
      return;
    }

    setLoading(true);
    try {
      let data;
      if (typeof verifySurname === 'function') {
        data = await verifySurname(surname.trim(), email.trim());
      } else {
        const res = await client.post('/cbt/verify-candidate', { surname: surname.trim(), email: email.trim() });
        data = res.data;
        if (data && data.token) {
          localStorage.setItem('token', data.token);
        }
      }
      if (data && data.user) {
        onCandidateVerified(data.user);
      }
    } catch (err) {
      console.error('Candidate verification error:', err);
      const serverMsg = err.response?.data?.error;
      if (serverMsg) {
        setErrorMsg(serverMsg);
      } else {
        setErrorMsg(
          `No registered student account was found with surname "${surname}". Please sign in using the surname linked to your St. Lawrence Next Gen Academy profile.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const detectedName = candidate?.profile?.fullName || user?.profile?.fullName;
  const detectedSurname =
    candidate?.profile?.surname || (detectedName ? detectedName.trim().split(/\s+/).slice(-1)[0] : '');

  return (
    <div className="cbt-auth-page">
      <div className="cbt-auth-shell">
        {/* ── Left Institutional Panel ── */}
        <aside className="cbt-auth-aside">
          <div>
            <div className="cbt-auth-aside-brand">
              <img
                src={logoImg}
                alt="St. Lawrence Next Gen Academy"
                className="cbt-auth-logo-img"
              />
              <div>
                <div className="cbt-auth-aside-name">St. Lawrence Next Gen Academy</div>
                <div className="cbt-auth-aside-sub">CBT Examination Centre</div>
              </div>
            </div>

            <div className="cbt-auth-aside-eyebrow">Assessment Platform</div>
            <h2 className="cbt-auth-aside-title">
              Computer-Based Testing Portal
            </h2>
            <p className="cbt-auth-aside-desc">
              Sit timed mock examinations aligned with West African examination syllabi. Results are graded automatically with full answer review.
            </p>

            <div className="cbt-exam-body-grid">
              {EXAM_BODIES.map((body) => (
                <div key={body.code} className="cbt-exam-body-card">
                  <div className="cbt-exam-body-code">{body.code}</div>
                  <div className="cbt-exam-body-meta">{body.meta}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="cbt-auth-aside-footer">
            <span className="cbt-auth-aside-spec">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Timed sessions
            </span>
            <span className="cbt-auth-aside-spec">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              Instant grading
            </span>
            <span className="cbt-auth-aside-spec">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Verified pool
            </span>
          </div>
        </aside>

        {/* ── Right Candidate Form Panel ── */}
        <section className="cbt-auth-main">
          <button type="button" onClick={goToDashboard} className="cbt-auth-back">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Dashboard
          </button>

          <h1 className="cbt-auth-title">Candidate Sign In</h1>
          <p className="cbt-auth-subtitle">
            Verify your student record to select an examination body and load your subjects.
          </p>

          {detectedName && (
            <div className="cbt-handover-box">
              <div>
                <span className="cbt-handover-tag">Signed-in Student</span>
                <strong className="cbt-handover-name">{detectedName}</strong>
                <span className="cbt-handover-surname">Surname: <strong>{detectedSurname}</strong></span>
              </div>
              <button
                type="button"
                className="cbt-handover-btn"
                onClick={() => {
                  setSurname(detectedSurname);
                  verifySurname(detectedSurname, user?.email || '')
                    .then((res) => {
                      if (res && res.user) onCandidateVerified(res.user);
                    })
                    .catch(() => {});
                }}
              >
                Continue →
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="cbt-alert-banner">
              <svg className="cbt-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <div className="cbt-alert-text">
                <strong>Candidate record not found</strong>
                <p>{errorMsg}</p>
                <a href="/login" className="cbt-alert-link">
                  Go to Academy Sign In
                </a>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="cbt-auth-form">
            <div className="cbt-field-group">
              <label className="cbt-field-label" htmlFor="surnameInput">
                Candidate Surname <span className="cbt-req">*</span>
              </label>
              <div className="cbt-field-control">
                <span className="cbt-field-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  id="surnameInput"
                  type="text"
                  className="cbt-field-input"
                  placeholder="Enter your registered surname"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  autoFocus
                  required
                  autoComplete="family-name"
                />
              </div>
              <div className="cbt-field-hint">
                Matches the surname on your St. Lawrence Academy account.
              </div>
            </div>

            <div className="cbt-field-group">
              <label className="cbt-field-label" htmlFor="emailInput">
                Registered Email <span className="cbt-opt">(Optional)</span>
              </label>
              <div className="cbt-field-control">
                <span className="cbt-field-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="emailInput"
                  type="email"
                  className="cbt-field-input"
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="cbt-field-hint">
                Used only to disambiguate candidates sharing the same surname.
              </div>
            </div>

            <button type="submit" className="cbt-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="cbt-btn-spinner" />
                  <span>Verifying Candidate…</span>
                </>
              ) : (
                <>
                  <span>Continue to Exam Setup</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="cbt-auth-admin-row">
            <span>© {new Date().getFullYear()} St. Lawrence Next Gen Academy</span>
            {isTeacherOrAdmin && onGoToBank ? (
              <button type="button" onClick={onGoToBank} className="cbt-auth-admin-btn">
                Question Bank →
              </button>
            ) : (
              <a href="/" className="cbt-auth-admin-btn">
                Main Website
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
