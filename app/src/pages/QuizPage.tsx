import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useLocale } from '../App';
import { QUESTIONS } from '../core/questions';
import { t } from '../i18n';
import { useQuizStore } from '../store/quizStore';
import { fmt } from '../utils/format';

const OPTION_KEYS = ['a', 'b', 'c', 'd'] as const;

export function QuizPage() {
  const locale = useLocale();
  const { search } = useLocation();
  const navigate = useNavigate();
  const answers = useQuizStore((state) => state.answers);
  const index = useQuizStore((state) => state.index);
  const answer = useQuizStore((state) => state.answer);
  const next = useQuizStore((state) => state.next);
  const prev = useQuizStore((state) => state.prev);
  const submit = useQuizStore((state) => state.submit);

  useEffect(() => {
    useQuizStore.getState().hydrateDraft();
  }, []);

  const question = QUESTIONS[index];
  const isLast = index === QUESTIONS.length - 1;
  const answeredCount = answers.filter((value) => value !== null).length;
  const allAnswered = answeredCount === QUESTIONS.length;
  const progress = fmt(t(locale, 'quiz.progress'), {
    n: index + 1,
    total: QUESTIONS.length,
  });

  const finish = () => {
    submit();
    navigate(`/${locale}/result${search}`);
  };

  return (
    <main className="page-shell quiz-page">
      <div className="quiz-layout">
        <aside className="quiz-progress-ticket" aria-label={t(locale, 'quiz.progressRegion')}>
          <p aria-live="polite">{progress}</p>
          <progress aria-label={progress} value={answeredCount} max={QUESTIONS.length} />
          <span className="progress-count">{answeredCount} / {QUESTIONS.length}</span>
          <img
            className="scene-decor quiz-decor"
            src="/generated/ui/decor-quiz.png"
            alt=""
            aria-hidden="true"
          />
        </aside>

        <section className="page-card paper-sheet quiz-card">
          <fieldset>
            <legend>{t(locale, `q.${question.id}.text`)}</legend>
            <div className="option-list">
              {OPTION_KEYS.map((optionKey, optionIndex) => {
                const selected = answers[index] === optionIndex;
                return (
                  <label className="option" key={optionKey}>
                    <input
                      type="radio"
                      name={question.id}
                      checked={selected}
                      onChange={() => answer(optionIndex)}
                    />
                    <span className="option-mark" aria-hidden="true">
                      {optionKey.toUpperCase()}
                    </span>
                    <span className="option-copy">{t(locale, `q.${question.id}.${optionKey}`)}</span>
                    {selected && (
                      <span className="selection-stamp">✓ {t(locale, 'quiz.selected')}</span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="page-actions quiz-actions">
            <button type="button" onClick={prev} disabled={index === 0}>
              {t(locale, 'quiz.prev')}
            </button>
            {isLast ? (
              <button type="button" onClick={finish} disabled={!allAnswered}>
                {t(locale, 'quiz.finish')}
              </button>
            ) : (
              <button type="button" onClick={next} disabled={answers[index] === null}>
                {t(locale, 'quiz.next')}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
