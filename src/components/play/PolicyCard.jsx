// One policy card in the game. Click to select/unselect it.
import { motion } from 'framer-motion';
import { SdgChip, EffectList, formatMoney } from '../Bits.jsx';
import { YEARS_PER_TURN } from '../../game/constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

export default function PolicyCard({ policy, selected, disabledReason, onToggle, tourId }) {
  const { t } = useLang();
  const locked = Boolean(disabledReason) && !selected;
  const oneTime = { ...policy.instant };
  for (const [k, v] of Object.entries(policy.onComplete)) oneTime[k] = (oneTime[k] ?? 0) + v;

  return (
    <motion.button
      type="button"
      layout
      className={`policy-card ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}`}
      onClick={onToggle}
      disabled={locked}
      whileHover={locked ? undefined : { y: -3 }}
      aria-pressed={selected}
      data-tour={tourId}
    >
      <div className="policy-top">
        <span className="policy-icon" aria-hidden="true">
          {policy.icon}
        </span>
        <span className="policy-category">{t(policy.category)}</span>
        {selected && <span className="policy-check">✓</span>}
      </div>
      <h4>{t(policy.name)}</h4>
      <p className="policy-desc">{t(policy.description)}</p>

      <div className="policy-effects">
        <EffectList effects={oneTime} />
        <EffectList effects={policy.perTurn} suffix={t('/term')} />
      </div>

      <div className="policy-footer">
        <div className="policy-sdgs">
          {policy.sdgs.map((id) => (
            <SdgChip key={id} id={id} />
          ))}
        </div>
        <div className="policy-costs">
          <span className="policy-cost">{policy.cost === 0 ? t('Free') : formatMoney(policy.cost)}</span>
          <span className="muted">
            {policy.upkeep < 0
              ? t('earns {money}/term', { money: formatMoney(-policy.upkeep) })
              : t('upkeep {money}/term', { money: formatMoney(policy.upkeep) })}
            {policy.buildTime > 0 && ` · ${t('builds {n} yrs', { n: policy.buildTime * YEARS_PER_TURN })}`}
          </span>
        </div>
      </div>

      {locked && <div className="policy-lock">🔒 {t(disabledReason)}</div>}
    </motion.button>
  );
}
