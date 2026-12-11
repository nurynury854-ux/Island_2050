// A citizen's face with a speech bubble: who is talking, how they feel, what it is about, and what they say.
// Used on the left side of the event pop-up and the term report.
import CitizenAvatar from '../CitizenAvatar.jsx';
import { CITIZENS } from '../../game/citizens.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

export default function CitizenReaction({ reaction, size = 64 }) {
  const { t } = useLang();
  const { citizen, mood, text, about } = reaction;

  return (
    <div className={`reaction reaction-${mood}`}>
      <CitizenAvatar id={citizen} mood={mood} size={size} />
      <div className="reaction-bubble">
        <div className="reaction-name">
          {t(CITIZENS[citizen].name)}{' '}
          {/* In the report: what they are reacting to. In an event: their job. */}
          {about ? (
            <span className="reaction-about">
              · {about.icon} {t(about.title)}
            </span>
          ) : (
            <span>· {t(CITIZENS[citizen].role)}</span>
          )}
        </div>
        <p>{t('“{text}”', { text: t(text) })}</p>
      </div>
    </div>
  );
}
