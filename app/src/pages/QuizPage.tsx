import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useLocale } from '../App';
import { QUESTIONS } from '../core/questions';
import { t } from '../i18n';
import { useQuizStore } from '../store/quizStore';
import { useThemeStore } from '../store/themeStore';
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
    if (answers[11] === 3) {
      useThemeStore.getState().unlockNotice();
    }
    submit();
    navigate(`/${locale}/result${search}`);
  };

  return (
    <main className="page-shell">
      <section className="page-card quiz-card">
        <p aria-live="polite">{progress}</p>
        <progress aria-label={progress} value={answeredCount} max={QUESTIONS.length} />

        <fieldset>
          <legend>{t(locale, `q.${question.id}.text`)}</legend>
          {OPTION_KEYS.map((optionKey, optionIndex) => (
            <label className="option" key={optionKey}>
              <input
                type="radio"
                name={question.id}
                checked={answers[index] === optionIndex}
                onChange={() => answer(optionIndex)}
              />
              {t(locale, `q.${question.id}.${optionKey}`)}
            </label>
          ))}
        </fieldset>

        <div className="page-actions">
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
    </main>
  );
}
