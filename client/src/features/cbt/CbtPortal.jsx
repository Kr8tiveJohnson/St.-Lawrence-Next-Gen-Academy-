import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CbtCandidateLogin from './CbtCandidateLogin';
import CbtWelcomePage from './CbtWelcomePage';
import CbtExamHall from './CbtExamHall';
import CbtResultsModal from './CbtResultsModal';
import CbtHistoryView from './CbtHistoryView';
import QuestionBankManager from './QuestionBankManager';
import { goToDashboard } from './navigation';
import logoImg from '../../assets/St. Lawrence Next Gen Academy logo.png';
import './cbt.css';

export default function CbtPortal() {
  const { user, isTeacher, isAdmin, logout } = useAuth();
  const [candidate, setCandidate] = useState(user || null);

  // Sync logged in user from AuthContext
  useEffect(() => {
    if (user) {
      setCandidate(user);
    }
  }, [user]);

  const isTeacherOrAdmin = isTeacher || isAdmin;

  // Navigation mode: 'home_login' | 'welcome' | 'active_exam' | 'results' | 'history' | 'bank'
  const [view, setView] = useState(user ? 'welcome' : 'home_login');

  // Exam parameters
  const [selectedExam, setSelectedExam] = useState('JAMB');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [durationMinutes, setDurationMinutes] = useState(20);

  // Active exam state
  const [questions, setQuestions] = useState([]);
  const [loadingExam, setLoadingExam] = useState(false);
  const [examError, setExamError] = useState('');

  // Results state
  const [lastResult, setLastResult] = useState(null);

  // Candidate verified callback
  const handleCandidateVerified = (verifiedCandidate) => {
    setCandidate(verifiedCandidate);
    setView('welcome');
  };

  // Launch Exam from Welcome Page
  const handleStartExam = async ({ examType, subject, questionCount, durationMinutes: mins }) => {
    setExamError('');
    setLoadingExam(true);
    setSelectedExam(examType);
    setSelectedSubject(subject);
    setDurationMinutes(mins);

    try {
      const res = await client.post('/cbt/exam/start', {
        examType,
        subject,
        questionCount,
        durationMinutes: mins
      });

      if (!res.data.questions || res.data.questions.length === 0) {
        alert('No questions found for this selection in the database. Please select another subject or seed questions.');
        setLoadingExam(false);
        return;
      }

      setQuestions(res.data.questions);
      setView('active_exam');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start examination. Please check connection to server.');
    } finally {
      setLoadingExam(false);
    }
  };

  // Exam Finish / Submit
  const handleExamFinish = async ({ answers, timeSpentSeconds }) => {
    try {
      const res = await client.post('/cbt/exam/submit', {
        examType: selectedExam,
        subject: selectedSubject,
        timeSpentSeconds,
        answers
      });
      setLastResult(res.data);
      setView('results');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to grade submission.');
      setView('welcome');
    }
  };

  // View: Active Exam Hall
  if (view === 'active_exam') {
    const candidateName = candidate?.profile?.fullName || user?.profile?.fullName || 'Exam Candidate';
    return (
      <CbtExamHall
        examMeta={{
          examType: selectedExam,
          subject: selectedSubject,
          candidateName,
          candidateSurname: candidate?.profile?.surname
        }}
        questions={questions}
        durationMinutes={durationMinutes}
        onExamFinish={handleExamFinish}
        onExamExit={() => {
          if (window.confirm('Are you sure you want to quit this exam session? Current progress will be lost.')) {
            setView('welcome');
          }
        }}
      />
    );
  }

  // View: Past Exam Attempts
  if (view === 'history') {
    return <CbtHistoryView onBack={() => setView(candidate ? 'welcome' : 'home_login')} />;
  }

  // View: Teacher/Admin Question Bank Manager
  if (view === 'bank') {
    return <QuestionBankManager onBack={() => setView(candidate ? 'welcome' : 'home_login')} />;
  }

  const activeCandidate = candidate || user;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {/* ── Standard Academy CBT Topbar ── */}
      <header className="cbt-topbar">
        <div className="cbt-brand">
          <img
            src={logoImg}
            alt="St. Lawrence Logo"
            className="cbt-topbar-logo"
            style={{
              height: '36px',
              width: 'auto',
              maxHeight: '36px',
              objectFit: 'contain',
              borderRadius: '6px'
            }}
          />
          <div className="cbt-brand-text">
            <h1>St. Lawrence Next Gen Academy</h1>
            <span>CBT Examination & Testing Centre</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {activeCandidate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '4px' }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--gold)',
                color: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                {(activeCandidate.profile?.fullName || activeCandidate.email || 'S').charAt(0).toUpperCase()}
              </div>
              <span className="cbt-topbar-username" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff' }}>
                {activeCandidate.profile?.fullName || activeCandidate.email || 'Candidate'}
              </span>
            </div>
          )}

          {activeCandidate && (
            <button
              type="button"
              onClick={() => setView('history')}
              className="cbt-topbar-btn"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              History
            </button>
          )}

          {isTeacherOrAdmin && (
            <button
              type="button"
              onClick={() => setView('bank')}
              className="cbt-topbar-btn cbt-topbar-btn-gold"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              Question Bank
            </button>
          )}

          <button
            type="button"
            onClick={goToDashboard}
            className="cbt-topbar-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Dashboard
          </button>

          {activeCandidate && (
            <button
              type="button"
              onClick={() => {
                if (typeof logout === 'function') logout();
                setCandidate(null);
                setView('home_login');
              }}
              className="cbt-topbar-btn cbt-topbar-btn-danger"
            >
              Sign Out
            </button>
          )}
        </div>
      </header>

      {/* ── Main View Switcher ── */}
      {view === 'home_login' || !activeCandidate ? (
        <CbtCandidateLogin
          onCandidateVerified={handleCandidateVerified}
          onGoToBank={() => setView('bank')}
        />
      ) : (
        <CbtWelcomePage
          candidate={activeCandidate}
          onStartExam={handleStartExam}
          onSwitchCandidate={() => setView('home_login')}
          onViewHistory={() => setView('history')}
        />
      )}

      {/* Results Modal */}
      {view === 'results' && lastResult && (
        <CbtResultsModal
          result={lastResult}
          onClose={() => setView('welcome')}
          onRetake={() => setView('welcome')}
        />
      )}
    </div>
  );
}
