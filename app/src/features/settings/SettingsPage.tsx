import { useT } from '../../i18n/useT';
import type { MessageKey } from '../../i18n/translate';
import { useSettings, type Settings } from '../../settings/store';
import { FIELD_GROUPS, type Field } from './fields';
import { ProgressSettings } from './ProgressSettings';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-main';

// The one narrow cast: a field's key and value are correlated by FIELD_GROUPS, which TS cannot see through a union.
const patch = (key: keyof Settings, value: Settings[keyof Settings]): Partial<Settings> =>
  ({ [key]: value }) as Partial<Settings>;

const Hint = ({ k }: { k?: MessageKey }) => {
  const { t } = useT();
  return k ? <span className="block text-sm text-sub">{t(k)}</span> : null;
};

const FieldControl = ({ field }: { field: Field }) => {
  const settings = useSettings();
  const { t } = useT();
  if (field.kind === 'toggle') {
    return (
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          className={`mt-1 accent-main ${FOCUS}`}
          checked={settings[field.key]}
          onChange={(e) => settings.set(patch(field.key, e.currentTarget.checked))}
        />
        <span>
          <span className="text-text">{t(field.label)}</span>
          <Hint k={field.hint} />
        </span>
      </label>
    );
  }
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-text">{t(field.label)}</legend>
      <Hint k={field.hint} />
      {field.options.map((option) => (
        <label key={option.value} className="flex cursor-pointer items-center gap-3">
          <input
            type="radio"
            name={field.key}
            className={`accent-main ${FOCUS}`}
            checked={settings[field.key] === option.value}
            onChange={() => settings.set(patch(field.key, option.value))}
          />
          <span className="text-sub" lang={field.key === 'uiLanguage' ? option.value : undefined}>
            {t(option.label)}
          </span>
        </label>
      ))}
    </fieldset>
  );
};

export const SettingsPage = () => {
  const { t } = useT();
  return (
    <section className="fade-in">
      <title>{`${t('settings.title')} · ${t('brand')}`}</title>
      <h1 className="mb-8 text-3xl text-main">{t('settings.title')}</h1>
      {FIELD_GROUPS.map((group) => (
        <section key={group.id} className="mb-10" aria-labelledby={`settings-${group.id}`}>
          <h2 id={`settings-${group.id}`} className="mb-4 text-lg text-text">
            {t(group.title)}
          </h2>
          <div className="flex flex-col gap-5 rounded bg-sub-alt/40 p-5">
            {group.fields.map((field) => (
              <FieldControl key={field.key} field={field} />
            ))}
          </div>
        </section>
      ))}
      <ProgressSettings />
    </section>
  );
};
