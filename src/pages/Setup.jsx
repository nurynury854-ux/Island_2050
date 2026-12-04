import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import CitizenAvatar from '../components/CitizenAvatar.jsx';
import { DIFFICULTIES, DEFAULT_ISLAND_NAME, TOTAL_TURNS, MAX_POLICIES_PER_TURN } from '../game/constants.js';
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
              {t('“Penglai” (蓬萊) is an old poetic name for a mythical island paradise.')}{t(' ')}
              {t('When you finish, your island appears on the global Hall of Islands under this name.')}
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

          <button className="btn btn-primary btn-lg" type="submit">
            {t('Begin in 2026 →')}
          </button>
        </form>

        <aside className="setup-side">
          <div className="advisor-card">
            <CitizenAvatar id="advisor" mood="neutral" size={96} showBadge={false} />
            <div>
              <div className="advisor-name">{t(CITIZENS.advisor.name)}</div>
              <p>
                {t('“Welcome, Leader. I’ll be at your side for the next 24 years. Here’s what you need to know before we begin.”')}
              </p>
            </div>
          </div>
          <ul className="rules">
            <li>
              <b>{t('🗓 {n} terms', { n: TOTAL_TURNS })}</b> {t('of 2 years each, from 2026 to 2050.')}
            </li>
            <li>
              <b>{t('📜 Up to {n} policies', { n: MAX_POLICIES_PER_TURN })}</b>{t(' ')}
              {t('per term, if you can afford them. Some take years to build.')}
            </li>
            <li>
              <b>{t('🌀 One event')}</b> {t('every term. Your earlier choices decide how much it hurts.')}
            </li>
            <li>
              <b>{t('🗳 Elections')}</b> {t('every 4 years. Below 35% approval and you’re out.')}
            </li>
            <li>
              <b>{t('📊 Six SDGs')}</b> {t('are scored at the end. Aim for balance, not perfection.')}
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
