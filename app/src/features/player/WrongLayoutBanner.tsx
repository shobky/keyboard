import { T, useT } from '../../i18n/useT';

export const WrongLayoutBanner = ({ onEmulate }: { onEmulate: () => void }) => {
  const { t } = useT();
  return (
    <div role="alert" className="fade-in flex items-center justify-between gap-4 rounded bg-sub-alt px-4 py-3 text-sm">
      <span>
        <T k="banner.wrongLayout" params={{ layout: <b>{t('banner.layoutName')}</b> }} />
      </span>
      <button
        type="button"
        className="shrink-0 rounded bg-main px-3 py-1 text-bg focus-visible:outline-2 focus-visible:outline-main focus-visible:outline-offset-2"
        onClick={(e) => {
          onEmulate();
          e.currentTarget.blur();
        }}
      >
        {t('banner.emulate')}
      </button>
    </div>
  );
};
