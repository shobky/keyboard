import { useT } from '../../i18n/useT';
import { useProgress } from '../../progress/store';

/** Where progress lives, and a way to start over. */
export const ProgressSettings = () => {
  const { t } = useT();
  const reset = useProgress((s) => s.reset);
  const onReset = () => {
    if (window.confirm(t('settings.resetConfirm'))) reset();
  };
  return (
    <section className="mb-10" aria-labelledby="settings-progress">
      <h2 id="settings-progress" className="mb-4 text-lg text-text">
        {t('settings.group.progress')}
      </h2>
      <div className="flex flex-col items-start gap-3 rounded bg-sub-alt/40 p-5">
        <p className="text-sm text-sub">{t('settings.progressHint')}</p>
        <button
          type="button"
          onClick={onReset}
          className="rounded bg-error px-3 py-1.5 text-sm text-bg focus-visible:outline-2 focus-visible:outline-main"
        >
          {t('settings.resetProgress')}
        </button>
      </div>
    </section>
  );
};
