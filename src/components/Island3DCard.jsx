// ─────────────────────────────────────────────────────────────
//  The info card on the 3D island page, shown when you click
//  something: a project (wind farm, MRT…) or a place (the city,
//  the reservoir…). Projects show their policy; places explain
//  what makes them look the way they do and which policies help.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EffectList, Meter, SdgChip } from './Bits.jsx';
import { POLICY_BY_ID } from '../game/policies.js';
import { STAT_INFO, yearOfTurn } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';

// The places on the island: what they show, and the policies that change them.
const PLACES = {
  city: {
    icon: '🏙️',
    title: 'The city',
    text: 'Most people live here. It grows taller as the economy grows, and smog gathers over it when the air is bad.',
    stats: ['gdp', 'airQuality'],
    policies: ['mrt', 'evSubsidy', 'greenBuilding', 'solar'],
  },
  reservoir: {
    icon: '💧',
    title: 'The reservoir',
    text: 'Fresh water for homes, farms and factories. It shrinks when water runs low and grows back when it recovers.',
    stats: ['water'],
    policies: ['waterRecycling', 'smartIrrigation', 'reforestation'],
  },
  paddies: {
    icon: '🌾',
    title: 'Rice paddies',
    text: 'Green when there is enough water, brown in a drought. Farms and chip fabs need the same water.',
    stats: ['water'],
    policies: ['smartIrrigation', 'waterRecycling'],
  },
  forest: {
    icon: '🌲',
    title: 'Forests and mountains',
    text: 'The forest thins out and the land turns brown when the ecosystem is unhealthy. Healthy forests also hold water and protect against landslides.',
    stats: ['ecosystem'],
    policies: ['reforestation', 'wetland', 'fishingQuota'],
  },
  coal: {
    icon: '🏭',
    title: 'Coal power plant',
    text: 'Burns imported coal for electricity: the biggest source of emissions and smog on the island.',
    closedText: 'Closed. No more smoke, but the workers who ran it needed new jobs.',
    stats: ['emissions', 'airQuality'],
    policies: ['coalPhaseOut'],
  },
};

/** Green when the stat is in good shape, yellow when so-so, red when bad. */
function statColor(key, value) {
  const goodness = STAT_INFO[key].goodWhenHigh ? value : 100 - value;
  return goodness >= 55 ? 'var(--leaf-500)' : goodness >= 35 ? 'var(--sun-400)' : 'var(--coral-500)';
}

/**
 * info:     what was clicked ({ kind: 'project' | 'place', id })
 * stats, features: the island version being shown
 * game:     the player's game when "Your island" is shown (for the years), otherwise null
 * year:     the year being shown
 */
export default function Island3DCard({ info, stats, features, game, year, onClose }) {
  const { t } = useLang();
  return (
    <motion.aside
      key={`${info.kind}-${info.id}`}
      className="i3d-panel i3d-card"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      <button className="i3d-card-close" onClick={onClose} aria-label={t('Close')}>
        ✕
      </button>
      {info.kind === 'project' ? (
        <ProjectInfo id={info.id} features={features} game={game} year={year} />
      ) : (
        <PlaceInfo id={info.id} stats={stats} features={features} />
      )}
    </motion.aside>
  );
}

function ProjectInfo({ id, features, game, year }) {
  const { t } = useLang();
  const policy = POLICY_BY_ID[id];
  const status = features[id] ?? 'none';
  const oneTime = { ...policy.instant };
  for (const [k, v] of Object.entries(policy.onComplete)) oneTime[k] = (oneTime[k] ?? 0) + v;

  // On your own island: when you started it, and when it was (or will be) finished
  const yours = game?.policies[id];
  let when = null;
  if (yours) {
    const started = yearOfTurn(yours.enactedTurn);
    const ready = yearOfTurn(yours.completeTurn + 1);
    when = status === 'none' ? t('You start it in {year}.', { year: started }) : t('Started {start} · finished {ready}', { start: started, ready });
  }

  return (
    <>
      <div className="i3d-card-head">
        <span className="i3d-card-icon">{policy.icon}</span>
        <div>
          <span className="kicker">{t(policy.category)}</span>
          <h2>{t(policy.name)}</h2>
        </div>
      </div>
      <div className={`i3d-status i3d-status-${status}`}>
        {status === 'done' ? `✅ ${t('Built')}` : status === 'building' ? `🚧 ${t('Under construction')}` : t('Not built yet in {year}', { year })}
        {when && <span>{when}</span>}
      </div>
      <p>{t(policy.description)}</p>
      <div className="i3d-card-effects">
        <EffectList effects={oneTime} />
        <EffectList effects={policy.perTurn} suffix={t('/term')} />
      </div>
      <div className="i3d-card-sdgs">
        {policy.sdgs.map((s) => (
          <SdgChip key={s} id={s} />
        ))}
      </div>
      <p className="i3d-card-real">
        🌏 {t(policy.learn.summary)}
      </p>
      <Link to={`/learn#${id}`} className="i3d-card-link">
        {t('Read more on the Learn page →')}
      </Link>
    </>
  );
}

function PlaceInfo({ id, stats, features }) {
  const { t } = useLang();
  const place = PLACES[id];
  const closed = id === 'coal' && features.coalPhaseOut === 'done';
  return (
    <>
      <div className="i3d-card-head">
        <span className="i3d-card-icon">{place.icon}</span>
        <div>
          <span className="kicker">{t('On the island')}</span>
          <h2>{t(place.title)}</h2>
        </div>
      </div>
      <p>{t(closed ? place.closedText : place.text)}</p>
      <ul className="i3d-stats">
        {place.stats.map((key) => (
          <li key={key}>
            <span>
              {STAT_INFO[key].icon} {t(STAT_INFO[key].label)}
            </span>
            <Meter value={stats[key]} color={statColor(key, stats[key])} height={7} />
            <b>{Math.round(stats[key])}</b>
          </li>
        ))}
      </ul>
      <h3 className="i3d-card-sub">{t(place.policies.length > 1 ? 'Policies that change it' : 'The policy that changes it')}</h3>
      <ul className="i3d-card-policies">
        {place.policies.map((pid) => {
          const status = features[pid] ?? 'none';
          return (
            <li key={pid}>
              <Link to={`/learn#${pid}`}>
                {POLICY_BY_ID[pid].icon} {t(POLICY_BY_ID[pid].name)}
              </Link>
              <span className={`i3d-tag i3d-tag-${status}`}>
                {status === 'done' ? `✓ ${t('Built')}` : status === 'building' ? `🚧 ${t('Building')}` : t('Not built')}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
