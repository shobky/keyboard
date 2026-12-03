import { Fragment, type ReactNode } from 'react';
import { useSettings } from '../settings/store';
import { formatParts } from './format';
import { MESSAGES, translator, type MessageKey } from './translate';

/** The translator for the interface language, re-rendering when it changes. */
export const useT = () => {
  const locale = useSettings((s) => s.uiLanguage);
  return { t: translator(locale), locale };
};

/** A message whose params are React nodes, for styled values such as the finger name and key. */
export const T = ({ k, params }: { k: MessageKey; params: Readonly<Record<string, ReactNode>> }) => {
  const locale = useSettings((s) => s.uiLanguage);
  return (
    <>
      {formatParts(MESSAGES[locale][k], params).map((part, i) => (
        <Fragment key={i}>{'param' in part ? params[part.param] : part.text}</Fragment>
      ))}
    </>
  );
};
