import React, { useState, useEffect, useRef, useCallback } from 'react';
import CbtQuestionPalette from './CbtQuestionPalette';
import CbtCalculator from './CbtCalculator';
import logoImg from '../../assets/St. Lawrence Next Gen Academy logo.png';

export default function CbtExamHall({
  examMeta,
  questions,
  durationMinutes,
  onExamFinish,
  onExamExit
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [secondsRemaining, setSecondsRemaining] = useState(durationMinutes * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [fontSize, setFontSize] = useState('normal'); // 'normal' | 'large'
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef(null);
  const totalSeconds = durationMinutes * 60;

  const handleAutoSubmit = useCallback(() => {
    if (submitting) return;
    setSubmitting(true);
    const timeSpent = totalSeconds - secondsRemaining;
    onExamFinish({ answers, timeSpentSeconds: timeSpent });
  }, [submitting, totalSeconds, secondsRemaining, answers, onExamFinish]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [handleAutoSubmit]);

  const currentQ = questions[currentIndex] || {};
  const isFlagged = flagged.has(currentQ.id);
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const isLast = currentIndex === questions.length - 1;

  const handleSelectOption = (optId) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optId
    }));
  };

  const handleToggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQ.id)) next.delete(currentQ.id);
      else next.add(currentQ.id);
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showSubmitModal || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd', 'e'].includes(key)) {
        const exists = (currentQ.options || []).some((o) => o.id.toUpperCase() === key.toUpperCase());
        if (exists) handleSelectOption(key.toUpperCase());
      } else if (key === 'n' || e.key === 'ArrowRight') {
        if (currentIndex < questions.length - 1) setCurrentIndex((i) => i + 1);
      } else if (key === 'p' || e.key === 'ArrowLeft') {
        if (currentIndex > 0) setCurrentIndex((i) => i - 1);
      } else if (key === 'r' || key === 'f') {
        handleToggleFlag();
      } else if (key === 's' && e.ctrlKey) {
        e.preventDefault();
        setShowSubmitModal(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isTimeWarning = secondsRemaining <= 300;
  const formatTimer = () => `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleManualSubmit = () => {
    setSubmitting(true);
    const timeSpent = totalSeconds - secondsRemaining;
    onExamFinish({ answers, timeSpentSeconds: timeSpent });
  };

  const progressPct = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const questionFontSize = fontSize === 'large' ? '1.14rem' : '1rem';

  const topicLabel =
    currentQ.topic && !currentQ.topic.toLowerCase().includes('past question')
      ? currentQ.topic
      : null;

  return (
    <div className="cbt-hall-shell">
      {/* ── Crisp Institutional Topbar ── */}
      <header className="cbt-hall-topbar">
        <div className="cbt-hall-brand">
          <img src={logoImg} alt="St. Lawrence" className="cbt-hall-logo" />
          <div>
            <div className="cbt-hall-subject">{examMeta.subject || 'Examination'}</div>
            <div className="cbt-hall-session">
              {examMeta.examType || 'CBT'} · {questions.length} Questions
              {examMeta.candidateName ? ` · ${examMeta.candidateName}` : ''}
            </div>
          </div>
        </div>

        <div className={`cbt-hall-timer ${isTimeWarning ? 'is-warning' : ''}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>{formatTimer()}</span>
        </div>

        <div className="cbt-hall-tools">
          <button
            type="button"
            onClick={() => setShowCalculator((prev) => !prev)}
            className={`cbt-topbar-btn ${showCalculator ? 'cbt-topbar-btn-gold' : ''}`}
            title="Toggle Calculator"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="10" x2="16" y2="10" />
              <line x1="8" y1="14" x2="12" y2="14" />
            </svg>
            Calculator
          </button>

          <div className="cbt-font-toggle" role="group" aria-label="Text size">
            <button
              type="button"
              onClick={() => setFontSize('normal')}
              className={`cbt-font-btn ${fontSize === 'normal' ? 'active' : ''}`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontSize('large')}
              className={`cbt-font-btn ${fontSize === 'large' ? 'active' : ''}`}
            >
              A+
            </button>
          </div>

          <button type="button" onClick={onExamExit} className="cbt-topbar-btn cbt-topbar-btn-danger">
            Quit
          </button>
        </div>
      </header>

      {/* ── Main Exam Workspace ── */}
      <main className="cbt-hall-main">
        <section className="cbt-sheet">
          {/* Thin top progress bar */}
          <div className="cbt-sheet-progress">
            <div className="cbt-sheet-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="cbt-sheet-body">
            {/* Meta Row */}
            <div className="cbt-sheet-meta">
              <div className="cbt-sheet-qmeta">
                <span className="cbt-sheet-qcount">
                  Question {currentIndex + 1} <span className="cbt-sheet-qtotal">of {questions.length}</span>
                </span>
                <span className={`cbt-badge cbt-badge-${(examMeta.examType || 'JAMB').toLowerCase()}`}>
                  {examMeta.examType}
                </span>
                {currentQ.year && (
                  <span className="cbt-sheet-year">{currentQ.year}</span>
                )}
              </div>

              {topicLabel && (
                <span className="cbt-sheet-topic">{topicLabel}</span>
              )}
            </div>

            {/* Optional Reading Passage */}
            {currentQ.passageText && (
              <div className="cbt-sheet-passage">
                <div className="cbt-sheet-passage-label">Passage</div>
                <p>{currentQ.passageText}</p>
              </div>
            )}

            {/* Question Prompt */}
            <div className="cbt-sheet-question" style={{ fontSize: questionFontSize }}>
              {currentQ.questionText}
            </div>

            {/* Optional Diagram / Image */}
            {currentQ.imageUrl && (
              <div className="cbt-sheet-image">
                <img src={currentQ.imageUrl} alt="Question diagram" />
              </div>
            )}

            {/* Options */}
            <div className="cbt-sheet-options">
              {(currentQ.options || []).map((opt) => {
                const isSelected = answers[currentQ.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`cbt-answer-row ${isSelected ? 'is-selected' : ''}`}
                  >
                    <span className="cbt-answer-key">{opt.id}</span>
                    <span className="cbt-answer-text" style={{ fontSize: fontSize === 'large' ? '1.05rem' : '0.94rem' }}>
                      {opt.text}
                    </span>
                    <span className="cbt-answer-check" aria-hidden="true">
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Keyboard Shortcut Strip */}
            <div className="cbt-shortcut-bar">
              <span><kbd>A</kbd>–<kbd>D</kbd> Answer</span>
              <span><kbd>P</kbd> Previous</span>
              <span><kbd>N</kbd> Next</span>
              <span><kbd>F</kbd> Flag</span>
            </div>

            {/* Action Footer */}
            <div className="cbt-sheet-footer">
              <div className="cbt-sheet-nav-btns">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="cbt-sheet-btn"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  Previous
                </button>

                <button
                  type="button"
                  onClick={handleToggleFlag}
                  className={`cbt-sheet-btn ${isFlagged ? 'is-flagged' : ''}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={isFlagged ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                    <line x1="4" y1="22" x2="4" y2="15" />
                  </svg>
                  {isFlagged ? 'Flagged' : 'Flag for review'}
                </button>
              </div>

              {isLast ? (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="cbt-sheet-btn cbt-sheet-btn-primary"
                >
                  Review & Submit
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="cbt-sheet-btn cbt-sheet-btn-primary"
                >
                  Next Question
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Navigator Panel */}
        <CbtQuestionPalette
          questions={questions}
          currentIndex={currentIndex}
          answers={answers}
          flagged={flagged}
          onSelectIndex={setCurrentIndex}
          onSubmitClick={() => setShowSubmitModal(true)}
        />
      </main>

      {showCalculator && <CbtCalculator onClose={() => setShowCalculator(false)} />}

      {/* ── Submit Confirmation Modal ── */}
      {showSubmitModal && (
        <div className="cbt-modal-backdrop">
          <div className="cbt-modal-card cbt-confirm-card">
            <h3 className="cbt-confirm-title">Submit Examination</h3>
            <p className="cbt-confirm-desc">
              Review your progress before finalizing. Submitted answers cannot be edited.
            </p>

            <div className="cbt-confirm-stats">
              <div className="cbt-confirm-stat">
                <span className="cbt-confirm-stat-label">Answered</span>
                <strong className="cbt-confirm-stat-val is-ok">{answeredCount}</strong>
              </div>
              <div className="cbt-confirm-stat">
                <span className="cbt-confirm-stat-label">Unanswered</span>
                <strong className="cbt-confirm-stat-val is-miss">{unansweredCount}</strong>
              </div>
              <div className="cbt-confirm-stat">
                <span className="cbt-confirm-stat-label">Flagged</span>
                <strong className="cbt-confirm-stat-val is-flag">{flagged.size}</strong>
              </div>
            </div>

            <div className="cbt-confirm-actions">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="cbt-sheet-btn"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={handleManualSubmit}
                disabled={submitting}
                className="cbt-nav-submit-btn"
                style={{ width: 'auto', padding: '0 20px' }}
              >
                {submitting ? 'Grading…' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
