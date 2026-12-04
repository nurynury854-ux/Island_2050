// The event pop-up: what happened, and what you do about it.
import Modal from '../Modal.jsx';
import CitizenAvatar from '../CitizenAvatar.jsx';
import { EffectList } from '../Bits.jsx';
import { CITIZENS } from '../../game/citizens.js';
import { termLabel } from '../../game/constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

export default function EventModal({ game, onChoose }) {
  const { t } = useLang();
  const event = game.pendingEvent;
  const quote = event.citizen;

  return (
    <Modal label={t(event.title)}>
      <div className="event">
        <div className="event-icon" aria-hidden="true">
          {event.icon}
        </div>
        <span className="kicker">
          {t('Event')} · {termLabel(game.turn)}
        </span>
        <h2>{t(event.title)}</h2>
        <p className="event-desc">{t(event.description)}</p>

        {Object.keys(event.base).length > 0 && (
          <div className="event-impact">
            <span className="event-impact-label">{t('Impact')}</span>
            <EffectList effects={event.base} />
          </div>
        )}

        {quote && (
          <div className="quote">
            <CitizenAvatar id={quote.citizen} mood={quote.mood} size={52} />
            <div>
              <div className="quote-name">
                {t(CITIZENS[quote.citizen].name)} · <span className="muted">{t(CITIZENS[quote.citizen].role)}</span>
              </div>
              <p>{t('“{text}”', { text: t(quote.text) })}</p>
            </div>
          </div>
        )}

        <div className="event-choices">
          <span className="event-impact-label">{event.choices.length > 1 ? t('What do you do?') : ''}</span>
          {event.choices.map((choice, i) => (
            <button key={i} className="choice" onClick={() => onChoose(i)} autoFocus={i === 0}>
              <span className="choice-label">{t(choice.label)}</span>
              <span className="choice-hint">{t(choice.hint)}</span>
              <EffectList effects={choice.effects} />
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
