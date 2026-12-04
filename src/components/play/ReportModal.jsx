// End-of-term report: what changed, who reacted, and (sometimes) the election result.
import { motion } from 'framer-motion';
import Modal from '../Modal.jsx';
import CitizenAvatar from '../CitizenAvatar.jsx';
import { formatMoney } from '../Bits.jsx';
import { CITIZENS } from '../../game/citizens.js';
import { POLICY_BY_ID } from '../../game/policies.js';
import { STAT_INFO, TOTAL_TURNS, yearOfTurn } from '../../game/constants.js';
import { useEffect } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { electionSound } from '../../audio/sound.js';

const ROWS = ['approval', 'gdp', 'emissions', 'renewable', 'water', 'airQuality', 'ecosystem', 'resilience'];

export default function ReportModal({ game, onContinue }) {
  const { t, lang } = useLang();
  const r = game.report;
  const isLast = game.turn + 1 >= TOTAL_TURNS;
  const lostElection = r.election && !r.election.won;
  const budgetChange = r.after.budget - r.before.budget;

  // The election result has a sound, timed with its pop-in animation (0.6 s).
  useEffect(() => {
    if (!r.election) return;
    const timer = setTimeout(() => electionSound(r.election.won), 600);
    return () => clearTimeout(timer);
  }, [r.election]);

  let buttonText = t('Continue to {year} →', { year: yearOfTurn(game.turn + 1) });
  if (lostElection) buttonText = t('Accept the result');
  else if (isLast) buttonText = t('See your 2050 →');

  return (
    <Modal wide label={`${t('Term report')} ${r.term}`}>
      <div className="report">
        <span className="kicker">{t('Term report')}</span>
        <h2>{r.term}</h2>
        <p className="report-event">
          {r.event.icon} {t(r.event.title)}
          {t(': you chose')} <b>{lang === 'en' ? r.event.choice.toLowerCase() : t(r.event.choice)}</b>
          {t('.')}
        </p>

        {r.completed.length > 0 && (
          <div className="report-completed">
            {r.completed.map((id) => (
              <div key={id}>
                ✅ <b>{t(POLICY_BY_ID[id].name)}</b> {t('is finished and now active!')}
              </div>
            ))}
          </div>
        )}

        <div className="report-grid">
          <div>
            <h4>{t('What changed')}</h4>
            <table className="report-table">
              <tbody>
                {ROWS.map((key) => {
                  const before = Math.round(r.before.stats[key]);
                  const after = Math.round(r.after.stats[key]);
                  const diff = after - before;
                  const info = STAT_INFO[key];
                  const good = info.goodWhenHigh ? diff > 0 : diff < 0;
                  return (
                    <tr key={key}>
                      <td>
                        {info.icon} {t(info.label)}
                      </td>
                      <td className="muted">{before}</td>
                      <td>→ {after}</td>
                      <td className={diff === 0 ? 'muted' : good ? 'good' : 'bad'}>
                        {diff > 0 ? '+' : ''}
                        {diff === 0 ? '–' : diff}
                      </td>
                    </tr>
                  );
                })}
                <tr className="report-budget">
                  <td>💰 {t('Budget')}</td>
                  <td className="muted">{formatMoney(r.before.budget)}</td>
                  <td>→ {formatMoney(r.after.budget)}</td>
                  <td className={budgetChange >= 0 ? 'good' : 'bad'}>
                    {budgetChange >= 0 ? '+' : ''}
                    {formatMoney(budgetChange)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="muted small">
              {t('Taxes {income} · Upkeep {upkeep} · Spending & events make up the rest', {
                income: formatMoney(r.income),
                upkeep: formatMoney(r.upkeep),
              })}
            </p>
          </div>

          <div>
            <h4>{t('What people are saying')}</h4>
            <div className="report-quotes">
              {r.reactions.map((q, i) => (
                <motion.div
                  key={i}
                  className="quote"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.25 }}
                >
                  <CitizenAvatar id={q.citizen} mood={q.mood} size={48} />
                  <div>
                    <div className="quote-name">{t(CITIZENS[q.citizen].name)}</div>
                    <p>{t('“{text}”', { text: t(q.text) })}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {r.election && (
          <motion.div
            className={`election ${r.election.won ? 'won' : 'lost'}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            <span className="election-icon">🗳</span>
            <div>
              <b>{t('Election {year}', { year: r.election.year })}</b>
              <div>
                {r.election.won
                  ? t('You were re-elected with {n}% approval.', { n: r.election.approval })
                  : t('With only {n}% approval, the people have voted you out.', { n: r.election.approval })}
              </div>
            </div>
          </motion.div>
        )}

        <div className="report-actions">
          <button className="btn btn-primary btn-lg" onClick={onContinue} autoFocus>
            {buttonText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
