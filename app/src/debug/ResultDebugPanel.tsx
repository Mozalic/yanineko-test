import { useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { RESULT_IDS } from '../core/types';
import { t, type Locale } from '../i18n';
import { DEBUG_HIDDEN_IDS, type DebugEndingId } from './resultPreview';

export interface ResultDebugPanelProps {
  locale: Locale;
  selectedEnding: DebugEndingId | null;
  hasActualOutcome: boolean;
}

export function ResultDebugPanel({
  locale,
  selectedEnding,
  hasActualOutcome,
}: ResultDebugPanelProps) {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const optionsId = useId();

  const choose = (ending: DebugEndingId | null) => {
    const next = new URLSearchParams(params);
    if (ending === null) next.delete('ending');
    else next.set('ending', ending);
    setParams(next, { replace: true });
  };

  const endingChoice = (ending: DebugEndingId) => (
    <label className="result-debug-ending" key={ending}>
      <input
        type="radio"
        name="result-debug-ending"
        checked={selectedEnding === ending}
        onChange={() => choose(ending)}
      />
      <span>{t(locale, `result.${ending}.title`)}</span>
    </label>
  );

  return (
    <aside className="result-debug-panel">
      <button
        type="button"
        className="result-debug-toggle"
        aria-expanded={open}
        aria-controls={optionsId}
        onClick={() => setOpen((value) => !value)}
      >
        {t(locale, 'debug.toggle')}
      </button>
      <div id={optionsId} className="result-debug-options" hidden={!open}>
        <label className="result-debug-ending">
          <input
            type="radio"
            name="result-debug-ending"
            checked={selectedEnding === null && hasActualOutcome}
            disabled={!hasActualOutcome}
            onChange={() => choose(null)}
          />
          <span>{t(locale, 'debug.actual')}</span>
        </label>
        <fieldset>
          <legend>{t(locale, 'debug.regularGroup')}</legend>
          {RESULT_IDS.map(endingChoice)}
        </fieldset>
        <fieldset>
          <legend>{t(locale, 'debug.hiddenGroup')}</legend>
          {DEBUG_HIDDEN_IDS.map(endingChoice)}
        </fieldset>
      </div>
    </aside>
  );
}
