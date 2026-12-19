import React from 'react';

export default function CbtQuestionPalette({
  questions,
  currentIndex,
  answers,
  flagged,
  onSelectIndex,
  onSubmitClick
}) {
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;
  const unansweredCount = questions.length - answeredCount;
  const pct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  return (
    <aside className="cbt-nav-panel">
      <div className="cbt-nav-head">
        <div>
          <h3 className="cbt-nav-title">Question Navigator</h3>
          <span className="cbt-nav-sub">{answeredCount} of {questions.length} answered</span>
        </div>
        <span className="cbt-nav-pct">{pct}%</span>
      </div>

      <div className="cbt-nav-progress">
        <div className="cbt-nav-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="cbt-nav-grid">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = !!answers[q.id];
          const isFlagged = flagged.has(q.id);

          const classes = ['cbt-nav-num'];
          if (isAnswered) classes.push('is-answered');
          if (isFlagged) classes.push('is-flagged');
          if (isCurrent) classes.push('is-current');

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={classes.join(' ')}
              title={`Question ${idx + 1}${isAnswered ? ' (Answered)' : ''}${isFlagged ? ' (Flagged)' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="cbt-nav-legend">
        <div className="cbt-legend-row">
          <span className="cbt-swatch cbt-swatch-answered" />
          <span>Answered</span>
          <strong className="cbt-legend-count">{answeredCount}</strong>
        </div>
        <div className="cbt-legend-row">
          <span className="cbt-swatch cbt-swatch-unanswered" />
          <span>Unanswered</span>
          <strong className="cbt-legend-count">{unansweredCount}</strong>
        </div>
        <div className="cbt-legend-row">
          <span className="cbt-swatch cbt-swatch-flagged" />
          <span>Flagged for review</span>
          <strong className="cbt-legend-count">{flaggedCount}</strong>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmitClick}
        className="cbt-nav-submit-btn"
      >
        Submit Examination
      </button>
    </aside>
  );
}
