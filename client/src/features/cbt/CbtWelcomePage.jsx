import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const SUBJECTS = [
  { name: 'Mathematics', code: 'MTH', desc: 'Algebra, Calculus & Geometry' },
  { name: 'English Language', code: 'ENG', desc: 'Comprehension, Lexis & Oral' },
  { name: 'Physics', code: 'PHY', desc: 'Mechanics, Electricity & Waves' },
  { name: 'Chemistry', code: 'CHM', desc: 'Organic, Inorganic & Physical' },
  { name: 'Biology', code: 'BIO', desc: 'Genetics, Ecology & Anatomy' },
  { name: 'Economics', code: 'ECO', desc: 'Micro, Macro & Public Finance' },
  { name: 'Government', code: 'GOV', desc: 'Constitution & Public Admin' },
  { name: 'Literature in English', code: 'LIT', desc: 'Drama, Poetry & Prose' }
];

const EXAM_TYPES = [
  { id: 'WAEC', label: 'WAEC', sub: 'SSCE Syllabus' },
  { id: 'JAMB', label: 'JAMB / UTME', sub: 'Tertiary Entry' },
  { id: 'NECO', label: 'NECO', sub: 'National Exams' },
  { id: 'POST-UTME', label: 'POST-UTME', sub: 'University Screening' },
  { id: 'INTERNAL', label: 'Academy Mock', sub: 'Internal Test' }
];

const QUESTION_COUNTS = [10, 15, 20, 40];
const DURATIONS = [15, 20, 30, 45];

export default function CbtWelcomePage({ candidate, onStartExam, onSwitchCandidate, onViewHistory }) {
  const { logout } = useAuth();

  const profile = candidate?.profile || {};
  const fullName = profile.fullName || 'Candidate';
  const surname = profile.surname || fullName.trim().split(/\s+/).slice(-1)[0];
  const targetClass = profile.targetClass || 'Senior Secondary (SS3)';
  const candidateId = candidate?.id ? `STU-${candidate.id.slice(0, 8).toUpperCase()}` : 'STU-VERIFIED';

  const registeredSubjects =
    Array.isArray(profile.selectedSubjects) && profile.selectedSubjects.length > 0
      ? profile.selectedSubjects
      : ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology'];

  const [selectedExamType, setSelectedExamType] = useState('WAEC');
  const [selectedSubject, setSelectedSubject] = useState(registeredSubjects[0] || 'Mathematics');
  const [questionCount, setQuestionCount] = useState(15);
  const [durationMinutes, setDurationMinutes] = useState(20);

  const activeExamMeta = EXAM_TYPES.find((e) => e.id === selectedExamType) || EXAM_TYPES[0];

  const handleLaunch = () => {
    onStartExam({
      examType: selectedExamType,
      subject: selectedSubject,
      questionCount: parseInt(questionCount, 10),
      durationMinutes: parseInt(durationMinutes, 10),
      candidateInfo: {
        fullName,
        surname,
        candidateId,
        avatarUrl: profile.avatarUrl,
        email: candidate?.email,
        targetClass
      }
    });
  };

  return (
    <div className="cbt-setup-page">
      <div className="cbt-setup-container">
        {/* ── Candidate Strip (Compact, No Duplicate Dashboard CTA) ── */}
        <header className="cbt-candidate-strip">
          <div className="cbt-candidate-identity">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={fullName} className="cbt-strip-avatar" />
            ) : (
              <div className="cbt-strip-avatar">{fullName.charAt(0).toUpperCase()}</div>
            )}
            <div className="cbt-strip-info">
              <div className="cbt-strip-name-row">
                <h1 className="cbt-strip-name">{fullName}</h1>
                <span className="cbt-strip-status">
                  <span className="cbt-strip-dot" />
                  Verified Candidate
                </span>
              </div>
              <div className="cbt-strip-meta">
                <span>ID: <strong>{candidateId}</strong></span>
                <span className="cbt-meta-sep">·</span>
                <span>{targetClass}</span>
                {candidate?.email && (
                  <>
                    <span className="cbt-meta-sep">·</span>
                    <span>{candidate.email}</span>
                  </>
                )}
                {profile.phone && (
                  <>
                    <span className="cbt-meta-sep">·</span>
                    <span>{profile.phone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="cbt-strip-actions">
            <button type="button" onClick={onViewHistory} className="cbt-strip-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Past Attempts
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                onSwitchCandidate();
              }}
              className="cbt-strip-btn cbt-strip-btn-muted"
            >
              Switch Candidate
            </button>
          </div>
        </header>

        {/* ── Main 2-Column Exam Configuration Grid ── */}
        <div className="cbt-setup-grid">
          {/* Left Column: Exam Body & Subject Selection */}
          <div className="cbt-setup-main">
            {/* Step 1: Examination Category */}
            <section className="cbt-setup-card">
              <div className="cbt-setup-card-head">
                <span className="cbt-step-num">01</span>
                <div>
                  <h2 className="cbt-setup-title">Examination Body</h2>
                  <p className="cbt-setup-desc">Select the syllabus format for this examination session.</p>
                </div>
              </div>

              <div className="cbt-exam-selector-grid">
                {EXAM_TYPES.map((et) => {
                  const active = selectedExamType === et.id;
                  return (
                    <button
                      key={et.id}
                      type="button"
                      onClick={() => setSelectedExamType(et.id)}
                      className={`cbt-exam-option ${active ? 'active' : ''}`}
                    >
                      <span className="cbt-exam-option-label">{et.label}</span>
                      <span className="cbt-exam-option-sub">{et.sub}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Subject Selection */}
            <section className="cbt-setup-card">
              <div className="cbt-setup-card-head">
                <span className="cbt-step-num">02</span>
                <div className="cbt-setup-head-row">
                  <div>
                    <h2 className="cbt-setup-title">Select Subject</h2>
                    <p className="cbt-setup-desc">Choose one subject to begin. Enrolled subjects are marked.</p>
                  </div>
                  <span className="cbt-enrolled-count">
                    {registeredSubjects.length} enrolled
                  </span>
                </div>
              </div>

              <div className="cbt-subject-grid">
                {SUBJECTS.map((sub) => {
                  const isSelected = selectedSubject.toLowerCase() === sub.name.toLowerCase();
                  const isEnrolled = registeredSubjects.some(
                    (r) => r.toLowerCase().trim() === sub.name.toLowerCase().trim()
                  );

                  return (
                    <button
                      key={sub.name}
                      type="button"
                      onClick={() => setSelectedSubject(sub.name)}
                      className={`cbt-subject-card ${isSelected ? 'selected' : ''}`}
                    >
                      <div className="cbt-subject-code">{sub.code}</div>
                      <div className="cbt-subject-body">
                        <div className="cbt-subject-name">
                          <span>{sub.name}</span>
                          {isEnrolled && <span className="cbt-subject-tag">Enrolled</span>}
                        </div>
                        <div className="cbt-subject-desc">{sub.desc}</div>
                      </div>
                      <div className="cbt-subject-radio">
                        {isSelected && <span className="cbt-subject-radio-dot" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Session Summary & Launch */}
          <aside className="cbt-summary-card">
            <div className="cbt-summary-head">
              <div className="cbt-summary-eyebrow">Session Setup</div>
              <h3 className="cbt-summary-title">Examination Summary</h3>
            </div>

            <div className="cbt-summary-body">
              <div className="cbt-summary-row">
                <span className="cbt-summary-label">Exam Body</span>
                <span className="cbt-summary-val">{activeExamMeta.label}</span>
              </div>
              <div className="cbt-summary-row">
                <span className="cbt-summary-label">Subject</span>
                <span className="cbt-summary-val">{selectedSubject}</span>
              </div>

              <div className="cbt-summary-divider" />

              <div className="cbt-control-group">
                <label className="cbt-control-label">Questions</label>
                <div className="cbt-segmented">
                  {QUESTION_COUNTS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`cbt-seg-btn ${questionCount === count ? 'active' : ''}`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cbt-control-group">
                <label className="cbt-control-label">Time Limit</label>
                <div className="cbt-segmented">
                  {DURATIONS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`cbt-seg-btn ${durationMinutes === mins ? 'active' : ''}`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" onClick={handleLaunch} className="cbt-launch-btn">
                <span>Start Examination</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>

              <div className="cbt-summary-notes">
                <div className="cbt-note-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                  <span>Full-screen exam interface</span>
                </div>
                <div className="cbt-note-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <line x1="8" y1="6" x2="16" y2="6" />
                    <line x1="8" y1="10" x2="16" y2="10" />
                    <line x1="8" y1="14" x2="12" y2="14" />
                  </svg>
                  <span>On-screen calculator included</span>
                </div>
                <div className="cbt-note-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>Auto-submitted when time expires</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
