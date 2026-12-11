import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import CitizenAvatar from '../components/CitizenAvatar.jsx';
import { DIFFICULTIES, DEFAULT_ISLAND_NAME, MAX_POLICIES_PER_TURN } from '../game/constants.js';
import { CITIZENS } from '../game/citizens.js';
import { useGame } from '../game/GameContext.jsx';
import { formatMoney } from '../components/Bits.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Setup.css';

export default function Setup() {
  const { game, newGame } = useGame();
  const navigate = useNavigate();
  const { t, lang } = useLang();
  // The default name in Chinese is 蓬萊, the same name in Chinese characters.
  const [islandName, setIslandName] = useState(lang === 'zh' ? '蓬萊' : DEFAULT_ISLAND_NAME);
  const [difficulty, setDifficulty] = useState('standard');
  // Switching language while the default name is untouched switches the name too.
  useEffect(() => {
    setIslandName((n) => (n === DEFAULT_ISLAND_NAME || n === '蓬萊' ? (lang === 'zh' ? '蓬萊' : DEFAULT_ISLAND_NAME) : n));
  }, [lang]);
  const inProgress = game && game.phase !== 'ended';

  function start(e) {
    e.preventDefault();
    newGame({ islandName: islandName.slice(0, 24), difficulty });
    navigate('/play');
  }

  return (
    <div className="setup">
      <div className="container setup-inner">
        <form className="setup-form card" onSubmit={start}>
          <span className="kicker">{t('New game')}</span>
          <h1>{t('Take office')}</h1>

          <label className="field">
            <span className="field-label">{t('Name your island')}</span>
            <input
              value={islandName}
              onChange={(e) => setIslandName(e.target.value)}
              maxLength={24}
              placeholder={lang === 'zh' ? '蓬萊' : DEFAULT_ISLAND_NAME}
            />
            <span className="field-hint">
              {t('This name will appear in the Hall of Islands.')}
            </span>
          </label>

          <fieldset className="field">
            <legend className="field-label">{t('Difficulty')}</legend>
            <div className="difficulty-options">
              {Object.entries(DIFFICULTIES).map(([id, d]) => (
                <label key={id} className={`difficulty ${difficulty === id ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="difficulty"
                    value={id}
                    checked={difficulty === id}
                    onChange={() => setDifficulty(id)}
                  />
                  <b>{t(d.label)}</b>
                  <span>{t(d.blurb)}</span>
                  <small>{t('Starting budget {money}', { money: formatMoney(d.startBudget) })}</small>
                </label>
              ))}
            </div>
          </fieldset>

          {inProgress && (
            <p className="setup-warning">
              ⚠️ {t('You have a game in progress on')} <b>{game.islandName}</b> ({game.history.at(-1).year}).{t(' ')}
              {t('Starting a new one will replace it.')}
              {t(' ')}
              <Link to="/play">{t('Continue it instead')}</Link>
            </p>
          )}

          <button className="btn btn-primary btn-start setup-start" type="submit">
            <span aria-hidden="true">▶</span> {t('Start playing')}
          </button>
        </form>

        <aside className="setup-side">
          <div className="advisor-card">
            <CitizenAvatar id="advisor" mood="neutral" size={96} showBadge={false} />
            <div>
              <div className="advisor-name">{t(CITIZENS.advisor.name)}</div>
              <p>
                {t('“Welcome, Leader. Three things to know:”')}
              </p>
            </div>
          </div>
          <ul className="rules">
            <li>
              <b>{t('📜 Up to {n} policies', { n: MAX_POLICIES_PER_TURN })}</b>{t(' ')}
              {t('per term. Each term is 2 years.')}
            </li>
            <li>
              <b>{t('🌀 One event')}</b> {t('per term, like a typhoon or a drought.')}
            </li>
            <li>
              <b>{t('🗳 Elections')}</b> {t('every 4 years. Stay above 35% approval.')}
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
