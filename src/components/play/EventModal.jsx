// The event pop-up: what happened, who is affected (left), and what you do about it (right).
import Modal from '../Modal.jsx';
import CitizenReaction from './CitizenReaction.jsx';
import { EffectList } from '../Bits.jsx';
import { termLabel } from '../../game/constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

export default function EventModal({ game, onChoose }) {
  const { t } = useLang();
  const event = game.pendingEvent;
  const quote = event.citizen;

  return (
    <Modal wide label={t(event.title)}>
      <div className="event">
        <div className="event-head">
          <div className="event-icon" aria-hidden="true">
            {event.icon}
          </div>
          <div>
            <span className="kicker">
              {t('Event')} · {termLabel(game.turn)}
            </span>
            <h2>{t(event.title)}</h2>
          </div>
        </div>
        <p className="event-desc">{t(event.description)}</p>

        {Object.keys(event.base).length > 0 && (
          <div className="event-impact">
            <span className="event-impact-label">{t('Impact')}</span>
            <EffectList effects={event.base} />
          </div>
        )}

        <div className={`event-body ${quote ? '' : 'event-body-single'}`}>
          {quote && (
            <section className="people">
              <h3>{t('How people feel')}</h3>
              <CitizenReaction reaction={quote} size={76} />
            </section>
          )}

          <section className="event-choices">
            <h3>{t(event.choices.length > 1 ? 'What do you do?' : 'Your response')}</h3>
            {event.choices.map((choice, i) => (
              <button key={i} className="choice" onClick={() => onChoose(i)} autoFocus={i === 0}>
                <span className="choice-label">{t(choice.label)}</span>
                <span className="choice-hint">{t(choice.hint)}</span>
                <EffectList effects={choice.effects} />
              </button>
            ))}
          </section>
        </div>
      </div>
    </Modal>
  );
}
